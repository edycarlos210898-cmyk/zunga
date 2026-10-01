// Interface e ciclo de jogo de A Zunga.
import * as E from './engine.js';
import {
  PRODUCTS, PRODUCT_ORDER, PRICE_TIERS, STAGES, LOCATIONS, LOCATION_ORDER,
  STAFF, STAFF_ORDER, GROSSISTA, EVENTS, MISSIONS, OFFLINE_REPORT_MIN_MS,
} from './data.js';

const SAVE_KEY = 'azunga.save.v1';
const QUEUE_MAX = 3;
const COMBO_WINDOW_MS = 6000;
const PREGAO_COOLDOWN_MS = 4000;
const PREGAO_HALF_PERIOD_MS = 700;
const MAX_PASSERS = 10;
const PEOPLE = ['🚶🏿‍♀️', '🚶🏾‍♂️', '🚶🏿', '🚶🏽‍♀️', '🚶🏾', '🚶🏿‍♂️', '🧑🏾‍🦯', '🚶🏾‍♀️'];
const FACES = ['👩🏿', '👨🏾', '👩🏾‍🦱', '👴🏿', '👨🏿‍🦲', '👩🏽', '🧑🏾', '👵🏾', '👨🏿', '🧕🏾'];

const $ = (id) => document.getElementById(id);
const fmt = E.formatKz;

// ---------- Save ----------

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? E.loadState(raw, Date.now()) : null;
  } catch {
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, E.serialize(state));
  } catch {
    // sem armazenamento (modo privado): o jogo continua, só não guarda
  }
}

let state = loadSave();
const isNewGame = !state;
if (!state) state = E.createState(Date.now());

// ---------- Estado local (só visual / sessão) ----------

let passers = [];
let queue = [];
let nextId = 1;
let passerAcc = 0;
const combo = { count: 0, lastAt: 0 };
const pregao = { holding: false, startAt: 0, cooldownUntil: 0, boostUntil: 0 };
const liveReport = E.createReport(0, 0);
let lastFrame = performance.now();
let lastHud = 0;
let lastMissionCheck = 0;
let prevSold = state.totals.sold;
let prevEvent = state.event?.id ?? null;
let openSheet = null;
let pointerInSheet = false;
let sheetHtml = '';
let modalOpen = false;
const htmlCache = new Map();

function setHtml(el, html) {
  if (htmlCache.get(el) === html) return;
  htmlCache.set(el, html);
  el.innerHTML = html;
}

function activePonto() {
  return state.pontos[state.activePonto];
}

// ---------- Feedback ----------

function toast(text, kind = '', ms = 2600) {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = text;
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 450);
}

function floater(text, xPct, yPct, kind = '') {
  const el = document.createElement('div');
  el.className = `floater ${kind}`;
  el.textContent = text;
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function splash(text) {
  const el = $('splash');
  el.textContent = text;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

function bumpMoney() {
  const el = $('money');
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

let speechTimer = 0;
function say(text, ms = 1600) {
  const el = document.querySelector('.stall .seller');
  if (!el) return;
  el.querySelector('.speech')?.remove();
  const b = document.createElement('span');
  b.className = 'speech';
  b.textContent = text;
  el.appendChild(b);
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => b.remove(), ms);
}

function act(result, okText) {
  if (!result.ok) {
    toast(result.msg, 'bad');
    return false;
  }
  if (okText) toast(okText, 'good');
  afterChange();
  return true;
}

function afterChange() {
  htmlCache.clear();
  renderAll(Date.now());
  if (openSheet) renderSheet(true);
  save();
}

// ---------- Passantes ----------

function spawnPasser(now, { interested = null, auto = false } = {}) {
  if (passers.length >= MAX_PASSERS) return;
  const ponto = activePonto();
  const stocked = E.stockedProducts(ponto);
  const isInterested = interested ?? (stocked.length > 0 && Math.random() < E.interestChance(state, state.activePonto));
  let pid = null;
  if (isInterested && stocked.length) {
    const ws = stocked.map((p) => E.productWeight(state, state.activePonto, p));
    let r = Math.random() * ws.reduce((a, b) => a + b, 0);
    pid = stocked.find((p, i) => (r -= ws[i]) < 0) ?? stocked[0];
  }
  const dir = Math.random() < 0.5 ? 1 : -1;
  const el = document.createElement('div');
  const p = {
    id: nextId++, el, dir,
    x: dir === 1 ? -6 : 106,
    speed: 11 + Math.random() * 7,
    lane: Math.random() < 0.5 ? 4 : 18,
    interested: isInterested && !!pid,
    auto: auto && !!pid,
    pid,
    bornAt: now,
  };
  el.className = `passer ${dir === 1 ? 'right' : 'left'}`;
  el.style.bottom = `${p.lane}%`;
  el.innerHTML = `<span class="body">${PEOPLE[Math.floor(Math.random() * PEOPLE.length)]}</span>`;
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    tapPasser(p);
  });
  $('road').appendChild(el);
  passers.push(p);
  refreshPasserBubble(p);
}

function refreshPasserBubble(p) {
  p.el.classList.toggle('interested', p.interested);
  p.el.classList.toggle('auto', p.auto);
  let b = p.el.querySelector('.bubble');
  if (!p.interested) {
    b?.remove();
    return;
  }
  if (!b) {
    b = document.createElement('span');
    b.className = 'bubble';
    p.el.appendChild(b);
  }
  b.textContent = `💬${PRODUCTS[p.pid].emoji}`;
}

function removePasser(p) {
  p.el.remove();
  passers = passers.filter((q) => q !== p);
}

function clearScene(returnStock = true) {
  for (const p of passers) p.el.remove();
  passers = [];
  for (const c of queue) if (returnStock) returnOrderUnits(c);
  queue = [];
  combo.count = 0;
  htmlCache.clear();
}

function tapPasser(p) {
  if (!p.interested) {
    floater('🙂 Só a passear', p.x, 60, 'bad');
    return;
  }
  if (queue.length >= QUEUE_MAX) {
    toast('A fila está cheia! Serve primeiro.', 'bad', 1500);
    return;
  }
  if (joinQueue(p)) removePasser(p);
}

function updatePassers(now, dt) {
  const ponto = activePonto();
  const stocked = E.stockedProducts(ponto);
  const boost = (now < pregao.boostUntil ? 1.3 : 1) * (1 + 0.12 * comboActive(now));
  passerAcc += E.passerRate(state, state.activePonto, now) * boost * dt;
  if (passerAcc > 3) passerAcc = 3;
  while (passerAcc >= 1) {
    passerAcc -= 1;
    spawnPasser(now);
  }
  for (const p of [...passers]) {
    p.x += p.dir * p.speed * dt;
    p.el.style.left = `${p.x}%`;
    if (p.interested && !stocked.includes(p.pid)) {
      p.interested = false;
      p.auto = false;
      refreshPasserBubble(p);
    }
    if (p.auto && p.x > 32 && p.x < 68 && queue.length < QUEUE_MAX) {
      if (joinQueue(p)) {
        removePasser(p);
        continue;
      }
    }
    if (p.x < -10 || p.x > 110) removePasser(p);
  }
}

// ---------- Fila de clientes ----------

function reservedUnits() {
  const r = {};
  for (const c of queue) for (const [pid, n] of Object.entries(c.need)) r[pid] = (r[pid] ?? 0) + n;
  return r;
}

function joinQueue(p) {
  const items = E.generateOrder(state, state.activePonto, Math.random, reservedUnits());
  if (!items) {
    floater('😕 Acabou...', p.x, 60, 'bad');
    return true;
  }
  const units = Object.values(items).reduce((a, b) => a + b, 0);
  const now = Date.now();
  const caro = Object.keys(items).some((pid) => state.prices[pid] === 'caro');
  const salario = state.event && EVENTS[state.event.id].caroOk;
  const haggleChance = salario ? 0.05 : caro ? 0.5 : 0.12;
  queue.push({
    id: nextId++,
    face: FACES[Math.floor(Math.random() * FACES.length)],
    items,
    need: { ...items },
    given: {},
    createdAt: now,
    patienceMs: 12000 + 1500 * units,
    haggle: Math.random() < haggleChance ? 'ask' : null,
    discount: 0,
  });
  renderQueue(now);
  renderSlots(now);
  return true;
}

function returnOrderUnits(c) {
  const ponto = activePonto();
  for (const [pid, bornAts] of Object.entries(c.given)) E.returnUnits(ponto, pid, bornAts);
  c.given = {};
}

function comboActive(now) {
  return now - combo.lastAt <= COMBO_WINDOW_MS ? combo.count : 0;
}

function serve(pid) {
  const now = Date.now();
  const ponto = activePonto();
  if (E.stockQty(ponto, pid) === 0) {
    openSheetFor('stock');
    return;
  }
  const c = queue.find((o) => o.haggle !== 'ask' && (o.need[pid] ?? 0) > 0);
  if (!c) {
    shakeSlot(pid);
    const waiting = queue.find((o) => o.haggle === 'ask');
    toast(waiting ? 'Responde primeiro à cliente que quer desconto.' : `Ninguém pediu ${PRODUCTS[pid].emoji} agora.`, '', 1300);
    return;
  }
  const [bornAt] = E.takeUnits(ponto, pid, 1);
  (c.given[pid] ??= []).push(bornAt);
  c.need[pid] -= 1;
  const soldOut = E.stockQty(ponto, pid) === 0;
  if (Object.values(c.need).every((n) => n === 0)) finishOrder(c, now);
  if (soldOut) {
    splash(`ESGOTOU! ${PRODUCTS[pid].emoji}`);
    say('Esgotou!');
  }
  renderQueue(now);
  renderSlots(now);
}

function finishOrder(c, now) {
  combo.count = now - combo.lastAt <= COMBO_WINDOW_MS ? combo.count + 1 : 1;
  combo.lastAt = now;
  state.stats.bestCombo = Math.max(state.stats.bestCombo, combo.count);
  const tip = Math.min(0.25, 0.05 * (combo.count - 1));
  const amount = E.completeOrder(state, c.items, { discount: c.discount, tip });
  queue = queue.filter((o) => o !== c);
  floater(`+${fmt(amount)}`, 50, 38);
  bumpMoney();
  if (combo.count >= 2) {
    const el = $('combo');
    el.textContent = `COMBO x${combo.count}`;
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
  }
}

function updateQueue(now) {
  let changed = false;
  for (const c of [...queue]) {
    if (now - c.createdAt > c.patienceMs) {
      returnOrderUnits(c);
      queue = queue.filter((o) => o !== c);
      E.adjustReputation(state, -3);
      floater('😤 Desistiu', 50, 30, 'bad');
      combo.count = 0;
      changed = true;
    }
  }
  if (changed) renderSlots(now);
  renderQueue(now);
  const el = $('combo');
  if (!comboActive(now)) el.textContent = '';
}

function resolveHaggle(id, accept) {
  const c = queue.find((o) => o.id === id);
  if (!c || c.haggle !== 'ask') return;
  if (accept) {
    c.discount = 0.15;
    c.haggle = 'done';
    E.adjustReputation(state, 0.5);
    floater('🤝 Feito!', 50, 30);
  } else if (Math.random() < 0.5) {
    queue = queue.filter((o) => o !== c);
    E.adjustReputation(state, -1);
    floater('🙄 Foi embora', 50, 30, 'bad');
  } else {
    c.haggle = 'done';
    floater('😅 Tá bom, mana', 50, 30);
  }
  c.createdAt = Math.max(c.createdAt, Date.now() - c.patienceMs * 0.3);
  renderQueue(Date.now());
}

// ---------- Pregão ----------

function pregaoValue(now) {
  const phase = (now - pregao.startAt) / PREGAO_HALF_PERIOD_MS;
  const frac = phase % 1;
  return Math.floor(phase) % 2 === 0 ? frac : 1 - frac;
}

function pregaoCall() {
  const names = E.stockedProducts(activePonto()).slice(0, 2).map((pid) => PRODUCTS[pid].name);
  if (!names.length) return 'Mana, vem ver!';
  return names.length === 1 ? `${names[0]}! ${names[0]}!` : `${names[0]}! ${names[1]} fresquinha!`;
}

function startPregao(ev) {
  ev.preventDefault();
  const now = Date.now();
  if (now < pregao.cooldownUntil || pregao.holding) return;
  pregao.holding = true;
  pregao.startAt = now;
  $('pregaoBtn').classList.add('holding');
  $('pregaoBtn').setPointerCapture?.(ev.pointerId);
}

function endPregao() {
  if (!pregao.holding) return;
  const now = Date.now();
  pregao.holding = false;
  pregao.cooldownUntil = now + PREGAO_COOLDOWN_MS;
  $('pregaoBtn').classList.remove('holding');
  if (now - pregao.startAt < 150) return;
  const v = pregaoValue(now);
  const hasStock = E.stockedProducts(activePonto()).length > 0;
  say(pregaoCall());
  if (!hasStock) {
    toast('Não tens nada para vender! Compra stock primeiro.', 'bad');
    return;
  }
  if (v >= 0.72 && v <= 0.9) {
    floater('PERFEITO! 📣', 50, 22);
    state.stats.perfectPregoes += 1;
    pregao.boostUntil = now + 20000;
    for (let i = 0; i < 3; i++) setTimeout(() => spawnPasser(Date.now(), { interested: true, auto: true }), i * 450);
  } else if (v >= 0.55) {
    floater('BOM 📣', 50, 22);
    spawnPasser(now, { interested: true, auto: true });
  } else {
    floater('Ninguém ouviu...', 50, 22, 'bad');
  }
}

function updatePregao(now) {
  const btn = $('pregaoBtn');
  const needle = $('needle');
  const label = $('pregaoLabel');
  if (pregao.holding) {
    needle.style.left = `${pregaoValue(now) * 100}%`;
    label.textContent = '📣 Solta na zona verde!';
  } else if (now < pregao.cooldownUntil) {
    btn.classList.add('cooldown');
    label.textContent = `📣 A recuperar a voz... ${Math.ceil((pregao.cooldownUntil - now) / 1000)}`;
  } else {
    btn.classList.remove('cooldown');
    label.textContent = '📣 Segura para o pregão';
    needle.style.left = '0%';
  }
}

// ---------- Render principal ----------

function skyGradient(hour) {
  if (hour >= 22 || hour < 5) return 'linear-gradient(#0d1b3a, #283a6b)';
  if (hour < 7) return 'linear-gradient(#f7a35c, #fbd3a0)';
  if (hour < 17) return 'linear-gradient(#5ab3e8, #bfe6fb)';
  if (hour < 19) return 'linear-gradient(#f08a4b, #fbd09a)';
  return 'linear-gradient(#3c2a5c, #c06a5a)';
}

function renderHud(now) {
  $('money').textContent = fmt(state.money);
  $('rep').textContent = `⭐ ${Math.round(state.reputation)}`;
  const hour = E.gameHour(state, now);
  $('clock').textContent = `${E.isNight(hour) ? '🌙' : '☀️'} Dia ${E.gameDay(state, now)} · ${E.formatClock(state, now)}`;
  const ev = state.event ? EVENTS[state.event.id] : null;
  const evEl = $('event');
  evEl.hidden = !ev;
  if (ev) evEl.textContent = `${ev.emoji} ${ev.name} · ${E.formatDuration(state.event.endsAt - now)}`;
  $('sky').style.background = skyGradient(hour);

  const m = E.currentMission(state);
  setHtml($('missionBanner'), m
    ? `<span class="tag">${state.missionIndex + 1}/${MISSIONS.length}</span><span class="text">${m.text}<span class="hint">${m.hint}</span></span>`
    : '<span class="tag">✓</span><span class="text">MVP concluído! Continua a crescer.<span class="hint">Paragem, Kota Teresa, bancada simples…</span></span>');

  const tabs = LOCATION_ORDER.map((id) => {
    const p = state.pontos[id];
    const loc = LOCATIONS[id];
    if (!p.unlocked) return `<button class="ponto-tab locked" data-ponto="${id}">🔒 ${loc.short}</button>`;
    const staff = E.staffAt(state, id).map((sid) => STAFF[sid].emoji).join('');
    const stock = E.stockedProducts(p).length ? '' : ' ⚠️';
    return `<button class="ponto-tab ${id === state.activePonto ? 'active' : ''}" data-ponto="${id}">${loc.emoji} ${loc.short}${staff ? ' ' + staff : ''}${stock}</button>`;
  }).join('');
  setHtml($('pontoTabs'), tabs);

  const canAfford = (n) => state.money >= n;
  const ponto = activePonto();
  const next = E.nextStage(ponto);
  const melhoria = (next && canAfford(next.cost))
    || LOCATION_ORDER.some((id) => !state.pontos[id].unlocked && canAfford(LOCATIONS[id].unlockCost))
    || (!state.grossista && E.canUnlockGrossista(state) && canAfford(GROSSISTA.unlockCost));
  const equipa = STAFF_ORDER.some((sid) => !state.staff[sid].hired && E.canHire(state, sid) && canAfford(STAFF[sid].hireCost))
    || STAFF_ORDER.some((sid) => state.staff[sid].hired && !state.staff[sid].ponto);
  const stock = ponto.slots.some((pid) => !pid || E.stockQty(ponto, pid) === 0);
  for (const btn of $('tabbar').children) {
    const k = btn.dataset.sheet;
    btn.classList.toggle('badge', (k === 'melhorias' && melhoria) || (k === 'equipa' && equipa) || (k === 'stock' && stock));
  }
}

function renderScene() {
  const loc = LOCATIONS[state.activePonto];
  setHtml($('backdrop'), loc.backdrop.map((e) => `<span>${e}</span>`).join(''));
  const ponto = activePonto();
  const stage = ponto.stage;
  const helpers = E.staffAt(state, state.activePonto).map((sid) => `<span class="helper" title="${STAFF[sid].name}">${STAFF[sid].emoji}</span>`).join('');
  const props = [];
  const goods = ponto.slots.filter((pid) => pid && E.stockQty(ponto, pid) > 0).map((pid) => PRODUCTS[pid].emoji).join('');
  props.push(`<span class="goods">${goods || '🧺'}</span>`);
  if (stage >= 3) props.push('<span class="prop">⛱️</span>');
  setHtml($('stall'), `
    ${stage >= 4 ? '<span class="roof"></span>' : ''}
    ${stage >= 2 ? '<span class="table"></span>' : ''}
    <span class="seller">👩🏿</span>${helpers}${props.join('')}`);
}

function renderSlots(now) {
  const ponto = activePonto();
  const wanted = new Set();
  for (const c of queue) {
    if (c.haggle === 'ask') continue;
    for (const [pid, n] of Object.entries(c.need)) if (n > 0) wanted.add(pid);
  }
  const html = ponto.slots.map((pid, i) => {
    if (!pid) return `<button class="slot empty" data-slot="${i}"><div class="pile">🧺</div><div class="add">+ Produto</div></button>`;
    const p = PRODUCTS[pid];
    const qty = E.stockQty(ponto, pid);
    const cap = E.slotCapacity(ponto, pid);
    if (qty === 0) {
      return `<button class="slot empty" data-slot="${i}" data-pid="${pid}"><div class="pile">${p.emoji}</div><div class="qty">0/${cap}</div><div class="add">Comprar</div></button>`;
    }
    const f = E.freshness(ponto, pid, now) ?? 1;
    const fc = f < 0.15 ? 'bad' : f < 0.35 ? 'warn' : '';
    const pile = p.emoji.repeat(Math.min(5, Math.ceil((qty / cap) * 5)));
    const tier = state.prices[pid] === 'normal' ? '' : ` · ${PRICE_TIERS[state.prices[pid]].label}`;
    return `<button class="slot ${wanted.has(pid) ? 'wanted' : ''}" data-slot="${i}" data-pid="${pid}">
      <div class="pile">${pile}</div>
      <div class="qty">${qty}/${cap}</div>
      <div class="price">${fmt(E.unitPrice(state, pid))}${tier}</div>
      <div class="fresh"><i class="${fc}" style="width:${Math.round(f * 100)}%"></i></div>
    </button>`;
  }).join('');
  setHtml($('slots'), html);
}

function shakeSlot(pid) {
  const el = $('slots').querySelector(`[data-pid="${pid}"]`);
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function renderQueue(now) {
  const html = queue.map((c) => {
    const items = Object.entries(c.items).map(([pid, qty]) => {
      const left = c.need[pid];
      return `<span class="item ${left === 0 ? 'done' : ''}">${PRODUCTS[pid].emoji}<b>×${left > 0 ? left : qty}</b></span>`;
    }).join('');
    const p = Math.max(0, 1 - (now - c.createdAt) / c.patienceMs);
    const val = E.orderValue(state, c.items, c.discount);
    const haggle = c.haggle === 'ask'
      ? `<div class="haggle">“Mana, baixa só um pouco.”<div class="btns"><button class="yes" data-haggle="${c.id}" data-accept="1">−15%</button><button class="no" data-haggle="${c.id}" data-accept="0">Não</button></div></div>`
      : '';
    return `<div class="order">
      <div class="who"><span class="face">${c.face}</span><span class="val">${fmt(val)}</span></div>
      <div class="items">${items}</div>
      <div class="patience"><i class="${p < 0.3 ? 'low' : ''}" style="width:${Math.round(p * 50) * 2}%"></i></div>
      ${haggle}
    </div>`;
  }).join('');
  setHtml($('queue'), html);
}

function renderAll(now) {
  renderHud(now);
  renderScene();
  renderSlots(now);
  renderQueue(now);
}

// ---------- Folhas (Stock, Equipa, Melhorias, Missões) ----------

const SHEET_TITLES = {
  stock: () => `🧺 Stock · ${LOCATIONS[state.activePonto].name}`,
  equipa: () => '👥 Equipa',
  melhorias: () => '🛠️ Melhorias',
  missoes: () => '📋 Missões',
};

function freshText(ponto, pid, now) {
  const ms = E.msUntilSpoil(ponto, pid, now);
  if (ms === null) return '';
  const f = E.freshness(ponto, pid, now);
  const cls = f < 0.35 ? 'bad-text' : 'small';
  return `<span class="${cls}">⏳ estraga em ${E.formatDuration(ms)}</span>`;
}

function stockSheet(now) {
  const ponto = activePonto();
  const out = [`<p class="small">${STAGES[ponto.stage].name} · ${ponto.slots.length} bacia(s), cada uma leva ${STAGES[ponto.stage].cap} lote(s).</p>`];
  ponto.slots.forEach((pid, i) => {
    if (!pid) {
      out.push(`<div class="card"><b>Bacia ${i + 1} vazia</b><div class="small">Escolhe o que vender:</div><div class="chips-row">${productChips(ponto, i)}</div></div>`);
      return;
    }
    const p = PRODUCTS[pid];
    const qty = E.stockQty(ponto, pid);
    const cap = E.slotCapacity(ponto, pid);
    const pending = E.pendingQty(state, state.activePonto, pid);
    const free = E.freeSpace(state, state.activePonto, pid);
    const units = Math.min(p.lot, free);
    const lotCost = Math.round(units * p.cost);
    const f = E.freshness(ponto, pid, now);
    const fc = f === null ? '' : f < 0.15 ? 'bad' : f < 0.35 ? 'warn' : '';
    const tiers = Object.values(PRICE_TIERS).map((t) => {
      const price = Math.round((p.price * t.price) / 10) * 10;
      return `<button class="${state.prices[pid] === t.id ? 'on' : ''}" data-action="price" data-pid="${pid}" data-tier="${t.id}">${t.label}<br>${fmt(price)}</button>`;
    }).join('');
    let box = '';
    if (state.grossista) {
      const q = E.boxQuote(state, state.activePonto, pid);
      box = `<button class="btn alt" data-action="box" data-pid="${pid}" ${q.units < p.lot || state.money < q.cost ? 'disabled' : ''}>🚚 Grossista · ${q.units} un · ${fmt(q.cost)} · 3 min</button>`;
    }
    const margin = E.unitPrice(state, pid) - p.cost;
    out.push(`<div class="card">
      <div class="row"><span class="big">${p.emoji}</span><div class="grow"><b>${p.name}</b> <span class="small">${qty}/${cap}${pending ? ` · +${pending} a caminho` : ''}</span><br>${freshText(ponto, pid, now) || '<span class="small">Bacia vazia</span>'}</div></div>
      ${f !== null ? `<div class="bar"><i class="${fc}" style="width:${Math.round(f * 100)}%"></i></div>` : ''}
      <div class="seg">${tiers}</div>
      <div class="small" style="margin-top:4px">Custa ${fmt(p.cost)}/un · margem ${margin >= 0 ? '' : '<span class="bad-text">'}${fmt(margin)}/un${margin >= 0 ? '' : '</span>'} · validade ${E.formatDuration(p.shelfMin * 60000)}</div>
      <div class="btns">
        <button class="btn" data-action="buy" data-pid="${pid}" ${units <= 0 || state.money < lotCost ? 'disabled' : ''}>${units > 0 ? `Comprar à vizinha · ${units} un · ${fmt(lotCost)}` : 'Bacia cheia'}</button>
        ${box}
      </div>
      <div class="btns">
        ${qty > 0 ? `<button class="btn ghost" data-action="discard" data-pid="${pid}">🗑 Deitar fora</button>` : ''}
        ${qty === 0 && !pending ? `<button class="btn ghost" data-action="clearslot" data-slot="${i}">↺ Trocar produto</button>` : ''}
      </div>
    </div>`);
  });
  const deliveries = state.deliveries.filter((d) => d.ponto === state.activePonto);
  if (deliveries.length) {
    out.push('<div class="section-title">A caminho</div>');
    for (const d of deliveries) {
      out.push(`<div class="card row"><span class="big">🚚</span><div class="grow">${d.qty} ${PRODUCTS[d.pid].plural}<br><span class="small">chega em ${E.formatDuration(d.arriveAt - now)}</span></div></div>`);
    }
  }
  const locked = PRODUCT_ORDER.filter((pid) => !E.isProductUnlocked(state, pid));
  if (locked.length) {
    out.push('<div class="section-title">Próximos produtos</div>');
    out.push(`<div class="card small">${locked.map((pid) => `🔒 ${PRODUCTS[pid].emoji} ${PRODUCTS[pid].name}: vende ${PRODUCTS[pid].unlockSold} produtos (${state.totals.sold}/${PRODUCTS[pid].unlockSold})`).join('<br>')}</div>`);
  }
  return out.join('');
}

function productChips(ponto, index) {
  return PRODUCT_ORDER.map((pid) => {
    const p = PRODUCTS[pid];
    if (!E.isProductUnlocked(state, pid)) return `<button class="pchip" disabled>🔒 ${p.emoji}</button>`;
    const used = ponto.slots.includes(pid);
    return `<button class="pchip" data-action="setslot" data-slot="${index}" data-pid="${pid}" ${used ? 'disabled' : ''}>${p.emoji} ${p.name}</button>`;
  }).join('');
}

function equipaSheet(now) {
  const out = ['<p class="small">A equipa vende sozinha — mesmo com o jogo fechado — enquanto houver stock. Fica com 15% do que vende.</p>'];
  for (const sid of STAFF_ORDER) {
    const def = STAFF[sid];
    const st = state.staff[sid];
    let body;
    if (!st.hired) {
      const can = E.canHire(state, sid);
      body = can
        ? `<button class="btn green block" data-action="hire" data-sid="${sid}" ${state.money < def.hireCost ? 'disabled' : ''}>Contratar · ${fmt(def.hireCost)}</button>`
        : `<div class="small">🔒 Abre primeiro: ${LOCATIONS[def.requiresPonto].name}</div>`;
    } else {
      const chips = LOCATION_ORDER.filter((id) => state.pontos[id].unlocked).map((id) =>
        `<button class="pchip ${st.ponto === id ? 'on' : ''}" data-action="assign" data-sid="${sid}" data-ponto="${id}">${LOCATIONS[id].emoji} ${LOCATIONS[id].short}</button>`).join('');
      const rate = E.staffRate(state, sid, now) * 3600;
      const where = st.ponto
        ? (E.stockedProducts(state.pontos[st.ponto]).length
          ? `<span class="good-text">≈ ${Math.round(rate)} clientes/hora agora</span>`
          : '<span class="bad-text">Sem stock! Está parada.</span>')
        : '<span class="small">A descansar.</span>';
      body = `<div class="small">A vender em:</div><div class="chips-row">${chips}<button class="pchip ${st.ponto ? '' : 'on'}" data-action="assign" data-sid="${sid}" data-ponto="">😴 Descansar</button></div><div style="margin-top:6px">${where}</div>`;
    }
    out.push(`<div class="card ${!st.hired && !E.canHire(state, sid) ? 'dim' : ''}">
      <div class="row"><span class="big">${def.emoji}</span><div class="grow"><b>${def.name}</b><br><span class="small">${def.desc}</span></div></div>
      <p class="small" style="font-style:italic">“${def.line}”</p>
      ${body}
    </div>`);
  }
  out.push('<div class="section-title">Em breve</div><div class="card dim small">💪 Paulo (logística) · 🌙 Dona Isabel (noite) · 🤝 Amiga Joana (negociação) · repositor, comprador, gerente…</div>');
  return out.join('');
}

function melhoriasSheet() {
  const out = [];
  const ponto = activePonto();
  const loc = LOCATIONS[state.activePonto];
  const next = E.nextStage(ponto);
  const cur = STAGES[ponto.stage];
  out.push(`<div class="section-title">${loc.emoji} ${loc.name}</div>`);
  if (next) {
    const perks = [];
    if (next.slots > cur.slots) perks.push(`+${next.slots - cur.slots} bacia`);
    if (next.cap > cur.cap) perks.push(`${next.cap}× stock por bacia`);
    if (next.traffic > cur.traffic) perks.push(`+${Math.round((next.traffic / cur.traffic - 1) * 100)}% movimento`);
    out.push(`<div class="card"><div class="row"><span class="big">⬆️</span><div class="grow"><b>${next.name}</b><br><span class="small">Agora: ${cur.name} · ${perks.join(' · ')}</span></div></div>
      <div class="btns"><button class="btn green" data-action="stage" ${state.money < next.cost ? 'disabled' : ''}>Melhorar · ${fmt(next.cost)}</button></div></div>`);
  } else {
    out.push(`<div class="card"><b>${cur.name}</b> <span class="small">— o máximo deste MVP.</span></div>`);
  }

  out.push('<div class="section-title">Pontos de venda</div>');
  for (const id of LOCATION_ORDER) {
    const l = LOCATIONS[id];
    const p = state.pontos[id];
    const action = p.unlocked
      ? (id === state.activePonto ? '<span class="good-text">Estás aqui</span>' : `<button class="btn ghost" data-action="goto" data-ponto="${id}">Ir para lá</button>`)
      : `<button class="btn green" data-action="unlock" data-ponto="${id}" ${state.money < l.unlockCost ? 'disabled' : ''}>Abrir · ${fmt(l.unlockCost)}</button>`;
    out.push(`<div class="card ${p.unlocked ? '' : 'dim'}"><div class="row"><span class="big">${l.emoji}</span><div class="grow"><b>${l.name}</b><br><span class="small">${l.desc} Movimento ×${l.traffic}.</span></div>${action}</div></div>`);
  }

  out.push('<div class="section-title">Fornecedores</div>');
  out.push('<div class="card"><div class="row"><span class="big">👩🏾‍🌾</span><div class="grow"><b>Comerciante vizinha</b><br><span class="small">Entrega na hora, preço normal.</span></div><span class="good-text">Activo</span></div></div>');
  const g = state.grossista
    ? '<span class="good-text">Activo</span>'
    : E.canUnlockGrossista(state)
      ? `<button class="btn green" data-action="grossista" ${state.money < GROSSISTA.unlockCost ? 'disabled' : ''}>Conhecer · ${fmt(GROSSISTA.unlockCost)}</button>`
      : `<span class="small">🔒 Precisas de ${STAGES[GROSSISTA.minStage].name.toLowerCase()}</span>`;
  out.push(`<div class="card ${state.grossista || E.canUnlockGrossista(state) ? '' : 'dim'}"><div class="row"><span class="big">🚚</span><div class="grow"><b>${GROSSISTA.name}</b><br><span class="small">Caixas de ${GROSSISTA.lotsPerBox} lotes com ${GROSSISTA.discount * 100}% de desconto. Entrega em 3 min — chega mesmo com o jogo fechado.</span></div>${g}</div></div>`);

  out.push('<div class="section-title">O caminho até ao império</div>');
  out.push('<div class="card dim small">🏪 Quiosque → 🏬 Loja → 📦 Armazém → 🚛 Distribuição → 🏟️ Mercado próprio → 🌍 Rede. Prestígio: <b>Nome</b> → <b>Influência</b> → <b>Legado da Família</b>.</div>');
  return out.join('');
}

function missoesSheet() {
  const out = [];
  MISSIONS.forEach((m, i) => {
    const done = i < state.missionIndex;
    const cur = i === state.missionIndex;
    out.push(`<div class="card ${cur ? 'current' : done ? '' : 'dim'}"><div class="row"><span class="big">${done ? '✅' : cur ? '👉' : '▫️'}</span><div class="grow"><b>${i + 1}. ${m.text}</b>${cur ? `<br><span class="small">${m.hint}</span>` : ''}</div>${m.reward ? `<span class="small">+${fmt(m.reward)}</span>` : ''}</div></div>`);
  });
  const t = state.totals;
  out.push(`<div class="section-title">O teu negócio</div><div class="stats">
    <div>Vendido<b>${t.sold}</b></div><div>Clientes<b>${t.customers}</b></div>
    <div>Ganho total<b>${fmt(t.earned)}</b></div><div>Estragado<b>${t.spoiled}</b></div>
    <div>Reputação<b>⭐ ${Math.round(state.reputation)}</b></div><div>Melhor combo<b>x${state.stats.bestCombo}</b></div>
  </div>`);
  return out.join('');
}

const SHEETS = { stock: stockSheet, equipa: equipaSheet, melhorias: melhoriasSheet, missoes: missoesSheet };

function openSheetFor(name) {
  openSheet = name;
  $('sheet').hidden = false;
  $('sheetBackdrop').hidden = false;
  renderSheet(true);
  $('sheetBody').scrollTop = 0;
}

function closeSheet() {
  openSheet = null;
  sheetHtml = '';
  $('sheet').hidden = true;
  $('sheetBackdrop').hidden = true;
}

function renderSheet(force = false) {
  if (!openSheet) return;
  if (pointerInSheet && !force) return;
  const now = Date.now();
  $('sheetTitle').textContent = SHEET_TITLES[openSheet]();
  const html = SHEETS[openSheet](now);
  if (html === sheetHtml && !force) return;
  sheetHtml = html;
  $('sheetBody').innerHTML = html;
}

function onSheetAction(target) {
  const btn = target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  const { action, pid, slot, tier, sid, ponto } = btn.dataset;
  const now = Date.now();
  const here = state.activePonto;
  switch (action) {
    case 'buy': {
      const r = E.buyLot(state, here, pid, now);
      if (act(r)) floater(`−${fmt(r.cost)}`, 50, 40, 'bad');
      break;
    }
    case 'box':
      act(E.orderBox(state, here, pid, now), '🚚 Encomenda feita! Chega em 3 minutos.');
      break;
    case 'price':
      act(E.setPriceTier(state, pid, tier));
      break;
    case 'discard':
      if (confirm(`Deitar fora ${E.stockQty(activePonto(), pid)} ${PRODUCTS[pid].plural}?`)) {
        returnAllFromQueue();
        act(E.discardStock(state, here, pid));
      }
      break;
    case 'setslot':
      act(E.setSlotProduct(state, here, Number(slot), pid));
      break;
    case 'clearslot':
      act(E.setSlotProduct(state, here, Number(slot), null));
      break;
    case 'hire':
      if (act(E.hireStaff(state, sid, here), `${STAFF[sid].name} entrou na equipa!`)) say(STAFF[sid].line, 2500);
      break;
    case 'assign':
      act(E.assignStaff(state, sid, ponto || null));
      break;
    case 'stage': {
      const r = E.upgradeStage(state, here);
      if (act(r)) splash(r.stage.name.toUpperCase());
      break;
    }
    case 'unlock':
      if (act(E.unlockPonto(state, ponto), `Novo ponto: ${LOCATIONS[ponto].name}!`)) goTo(ponto);
      break;
    case 'goto':
      goTo(ponto);
      closeSheet();
      break;
    case 'grossista':
      if (act(E.unlockGrossista(state))) toast('Grossista: “Se levares caixas faço outro preço.”', 'story', 4000);
      break;
  }
}

function returnAllFromQueue() {
  for (const c of queue) returnOrderUnits(c);
  queue = [];
}

function goTo(pontoId) {
  if (pontoId === state.activePonto) return;
  clearScene(true);
  if (act(E.setActivePonto(state, pontoId))) {
    toast(`${LOCATIONS[pontoId].emoji} ${LOCATIONS[pontoId].name}`);
  }
}

// ---------- Missões e desbloqueios ----------

const UNLOCK_LINES = {
  laranja: 'Amiga: “Mana, ouvi que no mercado a laranja está barata.”',
  tomate: 'Vizinha: “Tomate sai todos os dias. Toda a gente cozinha.”',
  ginguba: 'Kota: “Ginguba torrada vende bem ao fim da tarde.”',
  abacate: 'Fornecedor: “Abacate dá lucro… se venderes antes de amolecer.”',
};

function checkProgress() {
  const sold = state.totals.sold;
  for (const pid of E.newlyUnlockedProducts(prevSold, sold)) {
    toast(`Nova oportunidade: ${PRODUCTS[pid].emoji} ${PRODUCTS[pid].name}!`, 'good', 3500);
    if (UNLOCK_LINES[pid]) setTimeout(() => toast(UNLOCK_LINES[pid], 'story', 4500), 600);
  }
  prevSold = sold;

  const evId = state.event?.id ?? null;
  if (evId && evId !== prevEvent) toast(`${EVENTS[evId].emoji} ${EVENTS[evId].name}: ${EVENTS[evId].desc}`, 'story', 4000);
  prevEvent = evId;

  const done = E.checkMissions(state);
  for (const m of done) {
    toast(`✅ ${m.text}${m.reward ? ` · +${fmt(m.reward)}` : ''}`, 'good', 3200);
    const b = $('missionBanner');
    b.classList.remove('flash');
    void b.offsetWidth;
    b.classList.add('flash');
  }
  if (done.length) {
    bumpMoney();
    if (state.missionIndex >= MISSIONS.length) {
      showModal(`<h2>🎉 MVP concluído!</h2><p class="lead">Da bacia à rede de pontos com fornecedor. Este é o núcleo de A Zunga.</p>
        <p class="small">Continua: abre a Paragem do Lotador, contrata a Kota Teresa, monta uma bancada simples e experimenta preços diferentes em cada evento.</p>
        <button class="btn green block" data-close>Continuar a vender</button>`);
    }
    save();
  }
}

// ---------- Offline ----------

function handleAway(now) {
  const from = state.lastTick;
  clearScene(true);
  const report = E.createReport(from, now);
  E.advance(state, now, Math.random, report);
  report.log = [];
  const nothing = !report.customers && !Object.keys(report.spoiled).length && !report.deliveries;
  if (nothing && now - from < 2 * 60 * 1000) return;
  showOfflineReport(report, now);
}

function showOfflineReport(r, now) {
  const lines = [];
  for (const pid of PRODUCT_ORDER) if (r.sold[pid]) lines.push(`<li>${PRODUCTS[pid].emoji} ${r.sold[pid]} ${PRODUCTS[pid].plural} vendidas</li>`);
  if (r.customers) lines.push(`<li>👥 ${r.customers} clientes</li>`);
  const spoiled = Object.entries(r.spoiled);
  for (const [pid, n] of spoiled) lines.push(`<li>🗑 ${n} ${PRODUCTS[pid].plural} estragaram</li>`);
  if (r.deliveries) lines.push(`<li>🚚 ${r.deliveries} entrega(s) do grossista chegaram${r.refunded ? ` (${fmt(r.refunded)} devolvidos por falta de espaço)` : ''}</li>`);

  const problems = [];
  for (const [id, ms] of Object.entries(r.stockoutMs)) {
    if (ms >= 60000) problems.push(`A banca de ${LOCATIONS[id].name} ficou ${E.formatDuration(ms)} sem stock.`);
  }
  for (const id of LOCATION_ORDER) {
    const p = state.pontos[id];
    if (!p.unlocked) continue;
    for (const pid of p.slots) {
      if (!pid) continue;
      const q = E.stockQty(p, pid);
      const cap = E.slotCapacity(p, pid);
      if (q > 0 && q / cap < 0.25) problems.push(`${PRODUCTS[pid].name} quase a acabar em ${LOCATIONS[id].short}.`);
      const f = E.freshness(p, pid, now);
      if (f !== null && f < 0.2) problems.push(`${PRODUCTS[pid].name} em ${LOCATIONS[id].short} está quase a estragar — baixa o preço.`);
    }
  }
  if (!STAFF_ORDER.some((sid) => state.staff[sid].hired && state.staff[sid].ponto)) {
    problems.push('Ninguém da equipa estava a vender. Contrata alguém para vender enquanto estás fora.');
  }

  showModal(`<h2>ENQUANTO ESTIVESTE FORA</h2>
    <p class="lead">🕐 ${E.formatDuration(r.to - r.from)}${r.capped ? ' (máximo de 8h contado)' : ''}</p>
    <ul>${lines.join('') || '<li>Nada se vendeu…</li>'}</ul>
    ${r.earned ? `<div class="total">+${fmt(r.earned)}</div>` : ''}
    ${problems.length ? `<div class="problems">${problems.slice(0, 4).map((p) => `<p>⚠️ ${p}</p>`).join('')}</div>` : ''}
    <button class="btn green block" data-collect="${r.customers > 0 ? 1 : 0}">RECOLHER</button>`);
}

function showModal(html) {
  modalOpen = true;
  $('modal').innerHTML = html;
  $('modalBackdrop').hidden = false;
}

function closeModal() {
  modalOpen = false;
  $('modalBackdrop').hidden = true;
}

// ---------- Ciclo ----------

function consumeLiveLog() {
  for (const e of liveReport.log) {
    if (e.ponto !== state.activePonto) continue;
    if (e.type === 'autoSale') {
      floater(`+${fmt(e.amount)} ${STAFF[e.staff].emoji}`, 58 + Math.random() * 20, 45, 'auto');
      if (E.stockQty(activePonto(), e.pid) === 0) splash(`ESGOTOU! ${PRODUCTS[e.pid].emoji}`);
    } else if (e.type === 'spoiled') {
      toast(`🗑 ${e.qty} ${PRODUCTS[e.pid].plural} estragaram!`, 'bad');
    } else if (e.type === 'delivery') {
      toast(`🚚 Chegaram ${e.qty} ${PRODUCTS[e.pid].plural}!`, 'good');
    }
  }
  for (const e of liveReport.log) {
    if (e.ponto !== state.activePonto && e.type === 'delivery') toast(`🚚 Entrega em ${LOCATIONS[e.ponto].short}: ${e.qty} ${PRODUCTS[e.pid].plural}`, 'good');
  }
  liveReport.log.length = 0;
}

function frame() {
  const now = Date.now();
  const perf = performance.now();
  const dt = Math.min(0.1, (perf - lastFrame) / 1000);
  lastFrame = perf;

  if (now - state.lastTick >= OFFLINE_REPORT_MIN_MS) {
    handleAway(now);
    renderAll(now);
  } else {
    E.advance(state, now, Math.random, liveReport);
    if (liveReport.log.length) {
      consumeLiveLog();
      renderSlots(now);
    }
  }

  if (!modalOpen) {
    updatePassers(now, dt);
    updateQueue(now);
  }
  updatePregao(now);

  if (now - lastHud > 250) {
    lastHud = now;
    renderHud(now);
    renderScene();
    renderSlots(now);
  }
  if (now - lastMissionCheck > 400) {
    lastMissionCheck = now;
    checkProgress();
    renderSheet();
  }
  requestAnimationFrame(frame);
}

// ---------- Eventos de input ----------

function bind() {
  $('slots').addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('.slot');
    if (!el) return;
    ev.preventDefault();
    const pid = el.dataset.pid;
    if (!pid) {
      openSheetFor('stock');
      return;
    }
    serve(pid);
  });

  $('queue').addEventListener('pointerdown', (ev) => {
    const b = ev.target.closest('[data-haggle]');
    if (!b) return;
    ev.preventDefault();
    resolveHaggle(Number(b.dataset.haggle), b.dataset.accept === '1');
  });

  const pb = $('pregaoBtn');
  pb.addEventListener('pointerdown', startPregao);
  pb.addEventListener('pointerup', endPregao);
  pb.addEventListener('pointercancel', endPregao);
  pb.addEventListener('contextmenu', (ev) => ev.preventDefault());

  $('tabbar').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-sheet]');
    if (!b) return;
    if (openSheet === b.dataset.sheet) closeSheet();
    else openSheetFor(b.dataset.sheet);
  });

  $('pontoTabs').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ponto]');
    if (!b) return;
    const id = b.dataset.ponto;
    if (!state.pontos[id].unlocked) openSheetFor('melhorias');
    else goTo(id);
  });

  $('missionBanner').addEventListener('click', () => openSheetFor('missoes'));
  $('sheetClose').addEventListener('click', closeSheet);
  $('sheetBackdrop').addEventListener('click', closeSheet);
  const body = $('sheetBody');
  body.addEventListener('pointerdown', () => { pointerInSheet = true; });
  window.addEventListener('pointerup', () => { pointerInSheet = false; });
  window.addEventListener('pointercancel', () => { pointerInSheet = false; });
  body.addEventListener('click', (ev) => onSheetAction(ev.target));

  $('modal').addEventListener('click', (ev) => {
    const collect = ev.target.closest('[data-collect]');
    if (collect) {
      if (collect.dataset.collect === '1') state.stats.offlineCollects += 1;
      closeModal();
      bumpMoney();
      checkProgress();
      save();
      return;
    }
    if (ev.target.closest('[data-close]')) closeModal();
    const reset = ev.target.closest('[data-reset]');
    if (reset && confirm('Apagar todo o progresso e recomeçar com uma bacia?')) {
      try { localStorage.removeItem(SAVE_KEY); } catch { /* ignora */ }
      state = E.createState(Date.now());
      prevSold = 0;
      clearScene(false);
      closeModal();
      closeSheet();
      afterChange();
      intro();
    }
  });

  $('settingsBtn').addEventListener('click', () => {
    const t = state.totals;
    showModal(`<h2>A Zunga</h2><p class="lead">Da bacia ao mercado.</p>
      <div class="stats">
        <div>Vendido<b>${t.sold}</b></div><div>Ganho total<b>${fmt(t.earned)}</b></div>
        <div>Pela equipa<b>${t.autoSold}</b></div><div>Estragado<b>${t.spoiled + t.discarded}</b></div>
      </div>
      <p class="small">O jogo guarda sozinho neste navegador. 1 segundo real = 1 minuto no jogo. O progresso offline conta até 8 horas.</p>
      <p class="small">Valores em Kz são valores de jogo, não preços reais.</p>
      <div class="btns"><button class="btn ghost" data-reset>Recomeçar do zero</button><button class="btn green" data-close>Fechar</button></div>`);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });
  window.addEventListener('pagehide', save);
  setInterval(save, 5000);
}

function intro() {
  showModal(`<h2>🍌 A Zunga</h2>
    <p class="lead">“Hoje tens uma bacia, algumas bananas e vontade de fazer render.”</p>
    <ul>
      <li>🧺 Compra stock à vizinha.</li>
      <li>💬 Toca nas pessoas com balão para as chamar.</li>
      <li>🍌 Toca na bacia certa para servir — rápido dá COMBO.</li>
      <li>📣 Segura o pregão e solta na zona verde.</li>
      <li>⏳ Fruta estraga. Baixa o preço antes que seja tarde.</li>
    </ul>
    <button class="btn green block" data-close>Começar com 5.000 Kz</button>`);
}

// ---------- Arranque ----------

bind();
const bootNow = Date.now();
if (isNewGame) {
  renderAll(bootNow);
  intro();
} else if (bootNow - state.lastTick >= OFFLINE_REPORT_MIN_MS) {
  handleAway(bootNow);
} else {
  E.advance(state, bootNow);
}
renderAll(bootNow);
requestAnimationFrame(frame);
