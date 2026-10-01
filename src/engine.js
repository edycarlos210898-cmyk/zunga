// Lógica pura do jogo: estado, economia, simulação (online e offline) e missões.
// Não toca no DOM, para poder ser testada em Node.
import {
  START_MONEY, START_GAME_MINUTE, OFFLINE_CAP_MS,
  PRODUCTS, PRODUCT_ORDER, PRICE_TIERS, STAGES, LOCATIONS, LOCATION_ORDER,
  STAFF, STAFF_ORDER, STAFF_COMMISSION, STAFF_BASE_RATE, GROSSISTA,
  EVENTS, EVENT_DURATION_MS, EVENT_GAP_MIN_MS, EVENT_GAP_MAX_MS, FIRST_EVENT_MS,
  MISSIONS,
} from './data.js';

export const SAVE_VERSION = 1;
export const PASSER_BASE_RATE = 0.45; // pessoas a passar por segundo com movimento normal
export const INTEREST_BASE = 0.3;

// ---------- Estado ----------

function newPonto(id) {
  return { id, unlocked: false, stage: 0, slots: [null], stock: {}, stockoutMs: 0 };
}

export function createState(now) {
  const pontos = {};
  for (const id of LOCATION_ORDER) pontos[id] = newPonto(id);
  pontos.rua.unlocked = true;
  pontos.rua.slots = ['banana'];

  const prices = {};
  for (const pid of PRODUCT_ORDER) prices[pid] = 'normal';

  const staff = {};
  for (const sid of STAFF_ORDER) staff[sid] = { hired: false, ponto: null, acc: 0 };

  return {
    version: SAVE_VERSION,
    createdAt: now,
    lastTick: now,
    money: START_MONEY,
    reputation: 50,
    totals: { sold: 0, customers: 0, earned: 0, spoiled: 0, discarded: 0, autoSold: 0, lotsBought: 0 },
    soldByProduct: {},
    prices,
    pontos,
    activePonto: 'rua',
    staff,
    grossista: false,
    deliveries: [],
    nextDeliveryId: 1,
    missionIndex: 0,
    stats: { perfectPregoes: 0, bestCombo: 0, offlineCollects: 0, deliveriesReceived: 0 },
    event: null,
    nextEventAt: now + FIRST_EVENT_MS,
  };
}

// Junta um save antigo com os valores por omissão, para sobreviver a campos novos.
export function loadState(json, now) {
  let raw;
  try {
    raw = typeof json === 'string' ? JSON.parse(json) : json;
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object' || raw.version !== SAVE_VERSION) return null;
  const base = createState(raw.createdAt ?? now);
  const s = { ...base, ...raw };
  s.totals = { ...base.totals, ...raw.totals };
  s.stats = { ...base.stats, ...raw.stats };
  s.prices = { ...base.prices, ...raw.prices };
  s.pontos = {};
  for (const id of LOCATION_ORDER) s.pontos[id] = { ...base.pontos[id], ...(raw.pontos?.[id] ?? {}) };
  s.staff = {};
  for (const sid of STAFF_ORDER) s.staff[sid] = { ...base.staff[sid], ...(raw.staff?.[sid] ?? {}) };
  if (!s.pontos[s.activePonto]?.unlocked) s.activePonto = 'rua';
  return s;
}

export function serialize(state) {
  return JSON.stringify(state);
}

// ---------- Tempo ----------

export function gameMinute(state, now) {
  const elapsed = Math.floor((now - state.createdAt) / 1000);
  return (((elapsed + START_GAME_MINUTE) % 1440) + 1440) % 1440;
}

export function gameHour(state, now) {
  return Math.floor(gameMinute(state, now) / 60);
}

export function gameDay(state, now) {
  return Math.floor((Math.floor((now - state.createdAt) / 1000) + START_GAME_MINUTE) / 1440) + 1;
}

export function formatClock(state, now) {
  const m = gameMinute(state, now);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function isNight(hour) {
  return hour >= 22 || hour < 5;
}

export function hourMultiplier(loc, hour) {
  if (isNight(hour)) return 0.25;
  for (const [a, b, mult] of loc.curve) if (hour >= a && hour < b) return mult;
  return 1;
}

// ---------- Consultas ----------

export function stageOf(ponto) {
  return STAGES[ponto.stage];
}

export function isProductUnlocked(state, pid) {
  return state.totals.sold >= PRODUCTS[pid].unlockSold;
}

export function stockQty(ponto, pid) {
  const lots = ponto.stock[pid];
  if (!lots) return 0;
  let n = 0;
  for (const lot of lots) n += lot.qty;
  return n;
}

export function slotCapacity(ponto, pid) {
  return PRODUCTS[pid].lot * stageOf(ponto).cap;
}

export function pendingQty(state, pontoId, pid) {
  let n = 0;
  for (const d of state.deliveries) if (d.ponto === pontoId && d.pid === pid) n += d.qty;
  return n;
}

export function freeSpace(state, pontoId, pid) {
  const ponto = state.pontos[pontoId];
  return slotCapacity(ponto, pid) - stockQty(ponto, pid) - pendingQty(state, pontoId, pid);
}

// Fração de validade que resta ao lote mais antigo (1 = fresco, 0 = a estragar).
export function freshness(ponto, pid, now) {
  const lots = ponto.stock[pid];
  if (!lots || lots.length === 0) return null;
  const shelfMs = PRODUCTS[pid].shelfMin * 60 * 1000;
  return Math.max(0, 1 - (now - lots[0].bornAt) / shelfMs);
}

export function msUntilSpoil(ponto, pid, now) {
  const lots = ponto.stock[pid];
  if (!lots || lots.length === 0) return null;
  return Math.max(0, lots[0].bornAt + PRODUCTS[pid].shelfMin * 60 * 1000 - now);
}

export function unitPrice(state, pid) {
  const tier = PRICE_TIERS[state.prices[pid]] ?? PRICE_TIERS.normal;
  return Math.round((PRODUCTS[pid].price * tier.price) / 10) * 10;
}

export function unitCost(pid, discount = 0) {
  return PRODUCTS[pid].cost * (1 - discount);
}

function tierDemand(state, pid) {
  const tierId = state.prices[pid] ?? 'normal';
  if (tierId === 'caro' && state.event && EVENTS[state.event.id].caroOk) return 1;
  return PRICE_TIERS[tierId].demand;
}

export function productWeight(state, pontoId, pid, staffDef = null) {
  const p = PRODUCTS[pid];
  const loc = LOCATIONS[pontoId];
  let w = p.demand * tierDemand(state, pid) * (loc.affinity[pid] ?? 1);
  if (state.event) w *= EVENTS[state.event.id].demand[pid] ?? 1;
  if (staffDef && staffDef.bonusFamily === p.family) w *= staffDef.bonusMult;
  return w;
}

export function stockedProducts(ponto) {
  return ponto.slots.filter((pid) => pid && stockQty(ponto, pid) > 0);
}

// Quão apetecível está a banca: mais variedade e melhores preços atraem mais gente.
export function appeal(state, pontoId, staffDef = null) {
  const ponto = state.pontos[pontoId];
  let sum = 0;
  for (const pid of stockedProducts(ponto)) sum += productWeight(state, pontoId, pid, staffDef);
  return Math.min(2, sum);
}

export function reputationMultiplier(rep) {
  return 0.6 + rep / 125;
}

export function trafficFactor(state, pontoId, now) {
  const loc = LOCATIONS[pontoId];
  const ponto = state.pontos[pontoId];
  let f = loc.traffic * hourMultiplier(loc, gameHour(state, now)) * stageOf(ponto).traffic;
  f *= reputationMultiplier(state.reputation);
  if (state.event) {
    const ev = EVENTS[state.event.id];
    f *= ev.traffic * (ev.locTraffic?.[pontoId] ?? 1);
  }
  return f;
}

export function passerRate(state, pontoId, now) {
  return PASSER_BASE_RATE * trafficFactor(state, pontoId, now);
}

export function interestChance(state, pontoId) {
  return Math.min(0.85, INTEREST_BASE * appeal(state, pontoId));
}

export function staffRate(state, sid, now) {
  const st = state.staff[sid];
  if (!st.hired || !st.ponto) return 0;
  const def = STAFF[sid];
  return STAFF_BASE_RATE * def.rate * trafficFactor(state, st.ponto, now) * appeal(state, st.ponto, def);
}

export function staffAt(state, pontoId) {
  return STAFF_ORDER.filter((sid) => state.staff[sid].hired && state.staff[sid].ponto === pontoId);
}

export function currentMission(state) {
  return MISSIONS[state.missionIndex] ?? null;
}

// ---------- Mutações internas ----------

function pickWeighted(items, weights, rng) {
  let total = 0;
  for (const w of weights) total += w;
  if (total <= 0) return null;
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}

export function adjustReputation(state, delta) {
  state.reputation = Math.max(0, Math.min(100, state.reputation + delta));
}

// Tira unidades do stock, das mais antigas para as mais novas. Devolve a data de cada unidade.
export function takeUnits(ponto, pid, qty) {
  const lots = ponto.stock[pid];
  const taken = [];
  while (lots && lots.length && taken.length < qty) {
    const lot = lots[0];
    const n = Math.min(lot.qty, qty - taken.length);
    for (let i = 0; i < n; i++) taken.push(lot.bornAt);
    lot.qty -= n;
    if (lot.qty === 0) lots.shift();
  }
  return taken;
}

// Devolve unidades ao stock (cliente desistiu), mantendo os lotes ordenados por data.
export function returnUnits(ponto, pid, bornAts) {
  if (!bornAts.length) return;
  const lots = (ponto.stock[pid] ??= []);
  for (const bornAt of bornAts) {
    const same = lots.find((l) => l.bornAt === bornAt);
    if (same) same.qty += 1;
    else lots.push({ qty: 1, bornAt });
  }
  lots.sort((a, b) => a.bornAt - b.bornAt);
}

export function recordSale(state, pid, qty, amount, { auto = false } = {}) {
  state.money += amount;
  state.totals.sold += qty;
  state.totals.earned += amount;
  if (auto) state.totals.autoSold += qty;
  state.soldByProduct[pid] = (state.soldByProduct[pid] ?? 0) + qty;
}

export function createReport(from, to) {
  return {
    from, to, sold: {}, customers: 0, earned: 0, spoiled: {}, stockoutMs: {},
    deliveries: 0, refunded: 0, capped: false, log: [],
  };
}

function addTo(map, key, n) {
  map[key] = (map[key] ?? 0) + n;
}

// ---------- Simulação ----------

function stepEvents(state, t, rng) {
  if (state.event && t >= state.event.endsAt) state.event = null;
  if (!state.event && t >= state.nextEventAt) {
    const ids = Object.keys(EVENTS);
    const id = ids[Math.floor(rng() * ids.length)];
    state.event = { id, endsAt: t + EVENT_DURATION_MS };
    state.nextEventAt = t + EVENT_DURATION_MS + EVENT_GAP_MIN_MS + rng() * (EVENT_GAP_MAX_MS - EVENT_GAP_MIN_MS);
  }
}

function stepDeliveries(state, t, report) {
  if (!state.deliveries.length) return;
  const remaining = [];
  for (const d of state.deliveries) {
    if (d.arriveAt > t) {
      remaining.push(d);
      continue;
    }
    const ponto = state.pontos[d.ponto];
    let accepted = 0;
    if (ponto.slots.includes(d.pid)) {
      accepted = Math.max(0, Math.min(d.qty, slotCapacity(ponto, d.pid) - stockQty(ponto, d.pid)));
    }
    if (accepted > 0) {
      const lots = (ponto.stock[d.pid] ??= []);
      lots.push({ qty: accepted, bornAt: d.arriveAt });
      lots.sort((a, b) => a.bornAt - b.bornAt);
    }
    const refund = Math.round((d.qty - accepted) * d.unitCost);
    state.money += refund;
    state.stats.deliveriesReceived += 1;
    if (report) {
      report.deliveries += 1;
      report.refunded += refund;
      report.log.push({ type: 'delivery', ponto: d.ponto, pid: d.pid, qty: accepted, refund });
    }
  }
  state.deliveries = remaining;
}

function stepSpoilage(state, t, report) {
  for (const id of LOCATION_ORDER) {
    const ponto = state.pontos[id];
    for (const pid of Object.keys(ponto.stock)) {
      const lots = ponto.stock[pid];
      const shelfMs = PRODUCTS[pid].shelfMin * 60 * 1000;
      while (lots.length && t - lots[0].bornAt >= shelfMs) {
        const lot = lots.shift();
        state.totals.spoiled += lot.qty;
        adjustReputation(state, -0.1 * lot.qty);
        if (report) {
          addTo(report.spoiled, pid, lot.qty);
          report.log.push({ type: 'spoiled', ponto: id, pid, qty: lot.qty });
        }
      }
    }
  }
}

function autoSale(state, sid, rng, report) {
  const st = state.staff[sid];
  const def = STAFF[sid];
  const ponto = state.pontos[st.ponto];
  const options = stockedProducts(ponto);
  if (!options.length) return false;
  const weights = options.map((pid) => productWeight(state, st.ponto, pid, def));
  const pid = pickWeighted(options, weights, rng);
  const want = 1 + Math.floor(rng() * 4);
  const taken = takeUnits(ponto, pid, want).length;
  if (!taken) return false;
  const amount = Math.round(taken * unitPrice(state, pid) * (1 - STAFF_COMMISSION));
  recordSale(state, pid, taken, amount, { auto: true });
  state.totals.customers += 1;
  adjustReputation(state, 0.2);
  if (report) {
    addTo(report.sold, pid, taken);
    report.customers += 1;
    report.earned += amount;
    report.log.push({ type: 'autoSale', ponto: st.ponto, staff: sid, pid, qty: taken, amount });
  }
  return true;
}

function stepStaff(state, t, dt, rng, report) {
  for (const sid of STAFF_ORDER) {
    const st = state.staff[sid];
    if (!st.hired || !st.ponto) continue;
    const ponto = state.pontos[st.ponto];
    if (!stockedProducts(ponto).length) {
      st.acc = 0;
      ponto.stockoutMs += dt * 1000;
      if (report) addTo(report.stockoutMs, st.ponto, dt * 1000);
      continue;
    }
    st.acc += staffRate(state, sid, t) * dt;
    while (st.acc >= 1) {
      st.acc -= 1;
      if (!autoSale(state, sid, rng, report)) {
        st.acc = 0;
        break;
      }
    }
  }
}

// Um passo do mundo, no máximo de 1 segundo.
export function stepWorld(state, t, dt, rng, report) {
  stepEvents(state, t, rng);
  stepDeliveries(state, t, report);
  stepSpoilage(state, t, report);
  stepStaff(state, t, dt, rng, report);
}

// Avança o mundo do último tick até `now`. Serve tanto para frames como para tempo offline.
export function advance(state, now, rng = Math.random, report = null) {
  let t = state.lastTick;
  if (now <= t) return report;
  if (now - t > OFFLINE_CAP_MS) {
    t = now - OFFLINE_CAP_MS;
    if (report) report.capped = true;
  }
  while (t < now) {
    const step = Math.min(1000, now - t);
    t += step;
    stepWorld(state, t, step / 1000, rng, report);
  }
  state.lastTick = now;
  return report;
}

// ---------- Clientes (jogo activo) ----------

// Gera o pedido de um cliente com base no que há na banca.
// `reserved` = unidades já prometidas a outros clientes na fila.
export function generateOrder(state, pontoId, rng, reserved = {}) {
  const ponto = state.pontos[pontoId];
  const options = stockedProducts(ponto).filter((pid) => stockQty(ponto, pid) - (reserved[pid] ?? 0) > 0);
  if (!options.length) return null;
  const weights = options.map((pid) => productWeight(state, pontoId, pid));
  const kinds = options.length > 1 && rng() < 0.3 ? 2 : 1;
  const items = {};
  for (let k = 0; k < kinds; k++) {
    const pool = options.filter((pid) => !(pid in items));
    const pid = pickWeighted(pool, pool.map((p) => weights[options.indexOf(p)]), rng);
    if (!pid) break;
    const extra = state.prices[pid] === 'barato' ? 1 : 0;
    const want = 1 + Math.floor(rng() * 3) + extra;
    const available = stockQty(ponto, pid) - (reserved[pid] ?? 0);
    const qty = Math.min(want, available);
    if (qty > 0) items[pid] = qty;
  }
  return Object.keys(items).length ? items : null;
}

export function orderValue(state, items, discount = 0, tip = 0) {
  let total = 0;
  for (const [pid, qty] of Object.entries(items)) total += qty * unitPrice(state, pid);
  return Math.round(total * (1 - discount) * (1 + tip));
}

// Regista a venda de um pedido completo feito pela jogadora. Devolve o valor recebido.
export function completeOrder(state, items, { discount = 0, tip = 0 } = {}) {
  const total = orderValue(state, items, discount, tip);
  const base = orderValue(state, items, 0, 0) || 1;
  let assigned = 0;
  const entries = Object.entries(items);
  entries.forEach(([pid, qty], i) => {
    const share = i === entries.length - 1
      ? total - assigned
      : Math.round((total * qty * unitPrice(state, pid)) / base);
    assigned += share;
    recordSale(state, pid, qty, share);
  });
  state.totals.customers += 1;
  adjustReputation(state, 0.5);
  return total;
}

// ---------- Acções da jogadora ----------

const ok = (extra = {}) => ({ ok: true, ...extra });
const fail = (msg) => ({ ok: false, msg });

export function buyLot(state, pontoId, pid, now) {
  const ponto = state.pontos[pontoId];
  if (!ponto?.unlocked) return fail('Ponto fechado.');
  if (!ponto.slots.includes(pid)) return fail('Põe o produto numa bacia primeiro.');
  const units = Math.min(PRODUCTS[pid].lot, freeSpace(state, pontoId, pid));
  if (units <= 0) return fail('A bacia está cheia.');
  const cost = Math.round(units * unitCost(pid));
  if (state.money < cost) return fail('Não tens Kz suficientes.');
  state.money -= cost;
  (ponto.stock[pid] ??= []).push({ qty: units, bornAt: now });
  state.totals.lotsBought += 1;
  return ok({ units, cost });
}

export function boxQuote(state, pontoId, pid) {
  const units = Math.min(PRODUCTS[pid].lot * GROSSISTA.lotsPerBox, freeSpace(state, pontoId, pid));
  const cost = Math.round(units * unitCost(pid, GROSSISTA.discount));
  return { units, cost };
}

export function orderBox(state, pontoId, pid, now) {
  if (!state.grossista) return fail('Ainda não conheces o grossista.');
  const ponto = state.pontos[pontoId];
  if (!ponto?.unlocked || !ponto.slots.includes(pid)) return fail('Põe o produto numa bacia primeiro.');
  const { units, cost } = boxQuote(state, pontoId, pid);
  if (units < PRODUCTS[pid].lot) return fail('Não há espaço para a caixa.');
  if (state.money < cost) return fail('Não tens Kz suficientes.');
  state.money -= cost;
  state.deliveries.push({
    id: state.nextDeliveryId++, ponto: pontoId, pid, qty: units,
    unitCost: cost / units, arriveAt: now + GROSSISTA.deliveryMs,
  });
  return ok({ units, cost });
}

export function setSlotProduct(state, pontoId, index, pid) {
  const ponto = state.pontos[pontoId];
  if (!ponto?.unlocked || index < 0 || index >= ponto.slots.length) return fail('Bacia inválida.');
  const current = ponto.slots[index];
  if (current === pid) return ok();
  if (current && (stockQty(ponto, current) > 0 || pendingQty(state, pontoId, current) > 0)) {
    return fail('Vende ou deita fora o stock primeiro.');
  }
  if (pid !== null) {
    if (!PRODUCTS[pid] || !isProductUnlocked(state, pid)) return fail('Produto ainda bloqueado.');
    if (ponto.slots.includes(pid)) return fail('Esse produto já está noutra bacia.');
  }
  ponto.slots[index] = pid;
  return ok();
}

export function discardStock(state, pontoId, pid) {
  const ponto = state.pontos[pontoId];
  const qty = stockQty(ponto, pid);
  if (!qty) return fail('Não há nada para deitar fora.');
  ponto.stock[pid] = [];
  state.totals.discarded += qty;
  return ok({ qty });
}

export function setPriceTier(state, pid, tier) {
  if (!PRICE_TIERS[tier] || !PRODUCTS[pid]) return fail('Preço inválido.');
  state.prices[pid] = tier;
  return ok();
}

export function nextStage(ponto) {
  return STAGES[ponto.stage + 1] ?? null;
}

export function upgradeStage(state, pontoId) {
  const ponto = state.pontos[pontoId];
  const next = nextStage(ponto);
  if (!ponto?.unlocked || !next) return fail('Já está no máximo.');
  if (state.money < next.cost) return fail('Não tens Kz suficientes.');
  state.money -= next.cost;
  ponto.stage += 1;
  while (ponto.slots.length < next.slots) ponto.slots.push(null);
  return ok({ stage: next });
}

export function unlockPonto(state, pontoId) {
  const ponto = state.pontos[pontoId];
  const loc = LOCATIONS[pontoId];
  if (!ponto || ponto.unlocked) return fail('Já está aberto.');
  if (state.money < loc.unlockCost) return fail('Não tens Kz suficientes.');
  state.money -= loc.unlockCost;
  ponto.unlocked = true;
  return ok();
}

export function canHire(state, sid) {
  const def = STAFF[sid];
  return !def.requiresPonto || state.pontos[def.requiresPonto].unlocked;
}

export function hireStaff(state, sid, pontoId) {
  const st = state.staff[sid];
  const def = STAFF[sid];
  if (!st || st.hired) return fail('Já faz parte da equipa.');
  if (!canHire(state, sid)) return fail(`Abre primeiro: ${LOCATIONS[def.requiresPonto].name}.`);
  if (state.money < def.hireCost) return fail('Não tens Kz suficientes.');
  state.money -= def.hireCost;
  st.hired = true;
  st.ponto = state.pontos[pontoId]?.unlocked ? pontoId : null;
  st.acc = 0;
  return ok();
}

export function assignStaff(state, sid, pontoId) {
  const st = state.staff[sid];
  if (!st?.hired) return fail('Contrata primeiro.');
  if (pontoId !== null && !state.pontos[pontoId]?.unlocked) return fail('Ponto fechado.');
  st.ponto = pontoId;
  st.acc = 0;
  return ok();
}

export function canUnlockGrossista(state) {
  return LOCATION_ORDER.some((id) => state.pontos[id].stage >= GROSSISTA.minStage);
}

export function unlockGrossista(state) {
  if (state.grossista) return fail('Já conheces o grossista.');
  if (!canUnlockGrossista(state)) return fail(`Precisas de uma ${STAGES[GROSSISTA.minStage].name.toLowerCase()}.`);
  if (state.money < GROSSISTA.unlockCost) return fail('Não tens Kz suficientes.');
  state.money -= GROSSISTA.unlockCost;
  state.grossista = true;
  return ok();
}

export function setActivePonto(state, pontoId) {
  if (!state.pontos[pontoId]?.unlocked) return fail('Ponto fechado.');
  state.activePonto = pontoId;
  return ok();
}

// ---------- Missões ----------

const anyStage = (s, n) => LOCATION_ORDER.some((id) => s.pontos[id].stage >= n);

const MISSION_CHECKS = {
  buy_banana: (s) => s.totals.lotsBought >= 1,
  first_customer: (s) => s.totals.customers >= 1,
  pregao: (s) => s.stats.perfectPregoes >= 1,
  esgotou: (s) => (s.soldByProduct.banana ?? 0) >= 20,
  segunda_bacia: (s) => anyStage(s, 1),
  laranja: (s) => (s.soldByProduct.laranja ?? 0) >= 10,
  combo: (s) => s.stats.bestCombo >= 3,
  hire: (s) => s.staff.rosa.hired,
  auto: (s) => s.totals.autoSold >= 30,
  offline: (s) => s.stats.offlineCollects >= 1,
  mesa: (s) => anyStage(s, 2),
  padaria: (s) => s.pontos.padaria.unlocked,
  assign_padaria: (s) => STAFF_ORDER.some((sid) => s.staff[sid].ponto === 'padaria'),
  grossista: (s) => s.grossista,
  entrega: (s) => s.stats.deliveriesReceived >= 1,
};

// Avança as missões cumpridas, paga as recompensas e devolve as que foram concluídas agora.
export function checkMissions(state) {
  const done = [];
  while (state.missionIndex < MISSIONS.length) {
    const m = MISSIONS[state.missionIndex];
    if (!MISSION_CHECKS[m.id](state)) break;
    state.money += m.reward;
    state.missionIndex += 1;
    done.push(m);
  }
  return done;
}

export function newlyUnlockedProducts(soldBefore, soldAfter) {
  return PRODUCT_ORDER.filter((pid) => {
    const need = PRODUCTS[pid].unlockSold;
    return need > 0 && soldBefore < need && soldAfter >= need;
  });
}

// ---------- Formatação ----------

export function formatKz(n) {
  const v = Math.round(n);
  const s = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${v < 0 ? '-' : ''}${s} Kz`;
}

export function formatDuration(ms) {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (totalMin > 0) return `${m} min`;
  return `${Math.max(0, Math.round(ms / 1000))} s`;
}
