// Interface e ciclo de jogo de A Zunga.
import * as E from './engine.js';
import * as A from './art.js';
import {
  PRODUCTS, PRODUCT_ORDER, PRICE_TIERS, STAGES, LOCATIONS, LOCATION_ORDER,
  STAFF, STAFF_ORDER, GROSSISTA, EVENTS, MISSIONS, OFFLINE_REPORT_MIN_MS,
} from './data.js';

const SAVE_KEY = 'azunga.save.v1';
const QUEUE_MAX = 3;
const COMBO_WINDOW_MS = 6000;
const PREGAO_COOLDOWN_MS = 4000;
const PREGAO_HALF_PERIOD_MS = 700;
const MAX_PASSERS = 9;
const SVGNS = 'http://www.w3.org/2000/svg';

// Geometria da cena (coordenadas do SVG 400 × 400).
const STALL_SCALE = 1.15;
const STALL_BASE = [200, 318];
const LANES = [
  { feet: 280, scale: 0.74, layer: 'walkersBack' },
  { feet: 384, scale: 0.98, layer: 'walkersFront' },
];
const FG_SPOTS = [70, 200, 330];
const FG_SCALE = 0.82;
const LOC_ICON = { rua: 'home', padaria: 'bread', paragem: 'truck' };
const EVENT_ICON = { calor: 'hot', chuva: 'rain', salario: 'bag' };

const $ = (id) => document.getElementById(id);
const fmt = E.formatKz;
const { icon, productIcon } = A;

A.installSprite();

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

// ---------- Estado local (visual / sessão) ----------

let passers = [];
let queue = [];
let nextId = 1;
let passerAcc = 0;
const combo = { count: 0, lastAt: 0 };
const pregao = { holding: false, startAt: 0, cooldownUntil: 0, boostUntil: 0, shoutUntil: 0 };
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
let worldPonto = null;
let nextTrafficAt = Date.now() + 8000;
const htmlCache = new Map();
const fgNodes = new Map();

function setHtml(el, html) {
  if (htmlCache.get(el) === html) return;
  htmlCache.set(el, html);
  el.innerHTML = html;
}

function activePonto() {
  return state.pontos[state.activePonto];
}

// Converte um ponto do mundo SVG para píxeis dentro da cena.
function worldToScene(x, y) {
  const svg = $('world');
  const m = svg.getScreenCTM();
  const r = $('scene').getBoundingClientRect();
  if (!m) return { x: r.width / 2, y: r.height / 2 };
  const p = new DOMPoint(x, y).matrixTransform(m);
  return { x: p.x - r.left, y: p.y - r.top };
}

function stallToWorld(x, y) {
  return [STALL_BASE[0] + (x - STALL_BASE[0]) * STALL_SCALE, STALL_BASE[1] + (y - STALL_BASE[1]) * STALL_SCALE];
}

// ---------- Feedback ----------

function toast(text, kind = '', ms = 2600, ico = '') {
  for (const t of $('toasts').children) {
    if (t.dataset.text === text && !t.classList.contains('out')) return;
  }
  placeToasts();
  const el = document.createElement('div');
  el.dataset.text = text;
  el.className = `toast ${kind}`;
  el.innerHTML = `${ico}<span>${text}</span>`;
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 450);
}

// Os avisos ficam no fundo da rua; com um painel aberto passam para o topo do ecrã.
function placeToasts() {
  const box = $('toasts');
  const app = $('app').getBoundingClientRect();
  const covered = openSheet || modalOpen;
  box.classList.toggle('top', !!covered);
  box.style.top = covered ? '64px' : `${$('scene').getBoundingClientRect().bottom - app.top - 46}px`;
}

const STORY_LOOKS = {};
function story(who, text, ms = 4500) {
  STORY_LOOKS[who] ??= A.makeLook(seeded(who.length * 97 + who.charCodeAt(0)));
  toast(`<b>${who}:</b> “${text}”`, 'story', ms, A.avatar(STORY_LOOKS[who]));
}

function seeded(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function floaterAt(text, x, y, kind = '') {
  const el = document.createElement('div');
  el.className = `floater ${kind}`;
  el.innerHTML = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function floaterWorld(text, wx, wy, kind = '') {
  const p = worldToScene(wx, wy);
  floaterAt(text, p.x, p.y, kind);
}

function splash(html) {
  const el = $('splash');
  el.innerHTML = `<div>${A.burst()}<div class="stxt">${html}</div></div>`;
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

// Notas e moedas voam da banca até ao contador de dinheiro.
function flyMoney(amount, from) {
  const app = $('app').getBoundingClientRect();
  const scene = $('scene').getBoundingClientRect();
  const target = $('moneyIco').getBoundingClientRect();
  const sx = scene.left - app.left + from.x;
  const sy = scene.top - app.top + from.y;
  const tx = target.left - app.left + target.width / 2;
  const ty = target.top - app.top + target.height / 2;
  const n = Math.min(7, 2 + Math.floor(Math.log10(Math.max(10, amount)) * 1.2));
  for (let i = 0; i < n; i++) {
    const isNote = i % 3 === 1;
    const el = document.createElement('div');
    el.className = `flyer${isNote ? ' note' : ''}`;
    el.innerHTML = isNote ? A.note('', i % 2 === 0) : A.coin();
    $('flyers').appendChild(el);
    const dx = (Math.random() - 0.5) * 90;
    const up = 40 + Math.random() * 50;
    const anim = el.animate([
      { transform: `translate(${sx}px, ${sy}px) scale(.4) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${sx + dx}px, ${sy - up}px) scale(1.1) rotate(${dx}deg)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${tx}px, ${ty}px) scale(.55) rotate(${dx * 3}deg)`, opacity: 0.9 },
    ], { duration: 650 + i * 70, easing: 'cubic-bezier(.4,0,.6,1)', delay: i * 45 });
    anim.onfinish = () => {
      el.remove();
      bumpMoney();
    };
  }
}

let speechEl = null;
let speechTimer = 0;
function say(text, ms = 1700) {
  speechEl?.remove();
  const [wx, wy] = stallToWorld(200, 196);
  const p = worldToScene(wx, wy);
  speechEl = document.createElement('div');
  speechEl.className = 'speech';
  speechEl.textContent = text;
  speechEl.style.left = `${Math.max(70, Math.min($('scene').clientWidth - 70, p.x))}px`;
  speechEl.style.top = `${Math.max(30, p.y)}px`;
  $('floaters').appendChild(speechEl);
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => speechEl?.remove(), ms);
}

function act(result, okText, ico = '') {
  if (!result.ok) {
    toast(result.msg, 'bad', 2400, icon('warn'));
    return false;
  }
  if (okText) toast(okText, 'good', 2600, ico);
  afterChange();
  return true;
}

function afterChange() {
  htmlCache.clear();
  renderAll(Date.now());
  if (openSheet) renderSheet(true);
  save();
}

// ---------- Mundo (cenário, céu, banca) ----------

function buildWorld() {
  const id = state.activePonto;
  worldPonto = `${id}:${activePonto().stage}`;
  const bg = A.background(id);
  $('bg').innerHTML = bg.base;
  $('clouds').innerHTML = A.clouds();
  $('stars').innerHTML = A.stars();
  const ponto = activePonto();
  const [lx, ly] = A.stallLightPos(ponto.stage);
  const [gx, gy] = stallToWorld(lx, ly);
  $('lights').innerHTML = `${bg.lights}<circle cx="${gx}" cy="${gy}" r="34" fill="url(#glow)" opacity=".8"/>`;
  $('traffic').innerHTML = '';
  for (const k of ['stall', 'fg']) htmlCache.delete(k);
}

function updateSky(now) {
  const minute = E.gameMinute(state, now);
  const sky = A.skyAt(minute);
  $('skyTop').setAttribute('stop-color', sky.top);
  $('skyBot').setAttribute('stop-color', sky.bottom);
  $('world').style.setProperty('--far', sky.far);
  const rainy = state.event?.id === 'chuva';
  $('nightTint').setAttribute('opacity', (sky.dark + (rainy ? 0.12 : 0)).toFixed(3));
  const lights = Math.max(0, Math.min(1, (sky.dark - 0.08) / 0.3));
  $('lights').setAttribute('opacity', lights.toFixed(2));
  $('stars').setAttribute('opacity', Math.max(0, Math.min(1, (sky.dark - 0.25) / 0.2)).toFixed(2));

  const h = minute / 60;
  let body = '';
  if (h >= 5.5 && h <= 18.8) {
    const t = (h - 5.5) / 13.3;
    const x = 30 + t * 340;
    const y = 225 - Math.sin(t * Math.PI) * 120;
    const warm = h < 7 || h > 17.5;
    body = `<circle cx="${x}" cy="${y}" r="40" fill="url(#sunglow)"/><circle cx="${x}" cy="${y}" r="17" fill="${warm ? '#ffb35c' : '#ffd84d'}" stroke="#3b2416" stroke-width="2.5"/>`;
  } else {
    const t = ((h + 24 - 19) % 24) / 10.5;
    const x = 40 + t * 320;
    const y = 200 - Math.sin(Math.min(1, t) * Math.PI) * 110;
    body = `<g transform="translate(${x - 16} ${y - 16}) scale(1.1)"><use href="#i-moon" width="32" height="32"/></g>`;
  }
  setHtml($('sun'), body);

  const w = $('weather');
  const cls = state.event?.id === 'chuva' ? 'weather chuva' : state.event?.id === 'calor' ? 'weather calor' : 'weather';
  if (w.className !== cls) w.className = cls;
}

function renderStall() {
  const ponto = activePonto();
  const goods = ponto.slots.map((pid) => ({
    pid,
    fill: pid ? E.stockQty(ponto, pid) / E.slotCapacity(ponto, pid) : 0,
  }));
  const helpers = E.staffAt(state, state.activePonto).map((sid) => A.STAFF_LOOKS[sid]);
  const shout = Date.now() < pregao.shoutUntil;
  const key = `${ponto.stage}|${goods.map((g) => `${g.pid}:${Math.ceil(g.fill * 10)}`).join(',')}|${helpers.length}${E.staffAt(state, state.activePonto).join()}|${shout}`;
  if (htmlCache.get('stall') === key) return;
  htmlCache.set('stall', key);
  $('stallLayer').innerHTML = A.stall(ponto.stage, goods, { shout, helpers });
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
  const lane = LANES[auto ? 1 : Math.random() < 0.45 ? 0 : 1];
  const look = A.makeLook();
  const p = {
    id: nextId++,
    dir,
    look,
    lane,
    x: dir === 1 ? -40 : 440,
    speed: (34 + Math.random() * 22) * (lane.scale + 0.1),
    interested: isInterested && !!pid,
    auto: auto && !!pid,
    pid,
  };
  const g = document.createElementNS(SVGNS, 'g');
  g.setAttribute('class', 'walker walking');
  g.innerHTML = `<rect x="2" y="-8" width="60" height="134" fill="#000" fill-opacity="0"/><g transform="${dir === -1 ? 'translate(64 0) scale(-1 1)' : ''}">${A.person(look)}</g><g class="bubble-slot"></g>`;
  g.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    tapPasser(p);
  });
  p.el = g;
  $(lane.layer).appendChild(g);
  placePasser(p);
  passers.push(p);
  refreshPasserBubble(p);
}

function placePasser(p) {
  const s = p.lane.scale;
  p.el.setAttribute('transform', `translate(${(p.x - 32 * s).toFixed(1)} ${(p.lane.feet - 125 * s).toFixed(1)}) scale(${s})`);
}

function refreshPasserBubble(p) {
  const slot = p.el.querySelector('.bubble-slot');
  if (!p.interested) {
    slot.innerHTML = '';
    return;
  }
  const ring = p.auto ? '#2a9d6f' : '#3b2416';
  slot.innerHTML = `<g transform="translate(32 -2)"><g class="wbubble">
    <path d="M-14 -32 h28 a7 7 0 0 1 7 7 v14 a7 7 0 0 1 -7 7 h-8 l-6 7 l-6 -7 h-8 a7 7 0 0 1 -7 -7 v-14 a7 7 0 0 1 7 -7 Z" fill="#fff" stroke="${ring}" stroke-width="3" stroke-linejoin="round"/>
    <use href="#p-${p.pid}" x="-12" y="-30" width="24" height="24"/>
  </g></g>`;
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
  for (const node of fgNodes.values()) node.remove();
  fgNodes.clear();
  combo.count = 0;
  htmlCache.clear();
}

function tapPasser(p) {
  const [wx, wy] = [p.x, p.lane.feet - 130 * p.lane.scale];
  if (!p.interested) {
    floaterWorld('Só a passear…', wx, wy, 'bad');
    return;
  }
  if (queue.length >= QUEUE_MAX) {
    toast('A fila está cheia! Serve primeiro.', 'bad', 1500, icon('warn'));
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
    placePasser(p);
    if (p.interested && !stocked.includes(p.pid)) {
      p.interested = false;
      p.auto = false;
      refreshPasserBubble(p);
    }
    if (p.auto && p.x > 130 && p.x < 270 && queue.length < QUEUE_MAX) {
      if (joinQueue(p)) {
        removePasser(p);
        continue;
      }
    }
    if (p.x < -50 || p.x > 450) removePasser(p);
  }
}

function updateTraffic(now) {
  if (now < nextTrafficAt) return;
  const busy = state.activePonto === 'paragem';
  nextTrafficAt = now + (busy ? 12000 : 30000) + Math.random() * 15000;
  const g = document.createElementNS(SVGNS, 'g');
  g.setAttribute('class', 'drive');
  g.innerHTML = A.van(0, 372, { scale: 0.82 });
  $('traffic').appendChild(g);
  setTimeout(() => g.remove(), 5600);
}

// ---------- Fila de clientes ----------

function reservedUnits() {
  const r = {};
  for (const c of queue) for (const [pid, n] of Object.entries(c.need)) r[pid] = (r[pid] ?? 0) + n;
  return r;
}

function freeSpot() {
  for (let i = 0; i < QUEUE_MAX; i++) if (!queue.some((c) => c.spot === i)) return i;
  return -1;
}

function joinQueue(p) {
  const items = E.generateOrder(state, state.activePonto, Math.random, reservedUnits());
  if (!items) {
    floaterWorld('Acabou…', p.x, p.lane.feet - 130 * p.lane.scale, 'bad');
    return true;
  }
  const units = Object.values(items).reduce((a, b) => a + b, 0);
  const now = Date.now();
  const caro = Object.keys(items).some((pid) => state.prices[pid] === 'caro');
  const salario = state.event && EVENTS[state.event.id].caroOk;
  const haggleChance = salario ? 0.05 : caro ? 0.5 : 0.12;
  queue.push({
    id: nextId++,
    spot: freeSpot(),
    look: p.look,
    items,
    need: { ...items },
    given: {},
    createdAt: now,
    patienceMs: 12000 + 1500 * units,
    haggle: Math.random() < haggleChance ? 'ask' : null,
    discount: 0,
  });
  renderQueue(now);
  renderFg();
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
    toast(waiting ? 'Responde primeiro à cliente que quer desconto.' : 'Ninguém pediu isso agora.', '', 1300, productIcon(pid));
    return;
  }
  const [bornAt] = E.takeUnits(ponto, pid, 1);
  (c.given[pid] ??= []).push(bornAt);
  c.need[pid] -= 1;
  const soldOut = E.stockQty(ponto, pid) === 0;
  if (Object.values(c.need).every((n) => n === 0)) finishOrder(c, now);
  if (soldOut) {
    splash(`ESGOTOU! ${productIcon(pid)}`);
    say('Esgotou!');
  }
  renderQueue(now);
  renderSlots(now);
  renderStall();
}

function finishOrder(c, now) {
  combo.count = now - combo.lastAt <= COMBO_WINDOW_MS ? combo.count + 1 : 1;
  combo.lastAt = now;
  state.stats.bestCombo = Math.max(state.stats.bestCombo, combo.count);
  const tip = Math.min(0.25, 0.05 * (combo.count - 1));
  const amount = E.completeOrder(state, c.items, { discount: c.discount, tip });
  queue = queue.filter((o) => o !== c);
  const from = worldToScene(FG_SPOTS[c.spot], 300);
  floaterAt(`+${fmt(amount)}`, from.x, from.y - 20, 'big');
  flyMoney(amount, from);
  renderFg();
  if (combo.count >= 2) {
    const el = $('combo');
    el.innerHTML = `${icon('fire')}COMBO x${combo.count}`;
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
      const p = worldToScene(FG_SPOTS[c.spot], 300);
      floaterAt('Desistiu!', p.x, p.y, 'bad');
      combo.count = 0;
      changed = true;
    }
  }
  if (changed) {
    renderSlots(now);
    renderFg();
  }
  renderQueue(now);
  if (!comboActive(now)) $('combo').textContent = '';
}

function resolveHaggle(id, accept) {
  const c = queue.find((o) => o.id === id);
  if (!c || c.haggle !== 'ask') return;
  const p = worldToScene(FG_SPOTS[c.spot], 300);
  if (accept) {
    c.discount = 0.15;
    c.haggle = 'done';
    E.adjustReputation(state, 0.5);
    floaterAt('Feito!', p.x, p.y);
  } else if (Math.random() < 0.5) {
    queue = queue.filter((o) => o !== c);
    E.adjustReputation(state, -1);
    floaterAt('Foi embora…', p.x, p.y, 'bad');
    renderFg();
  } else {
    c.haggle = 'done';
    floaterAt('Tá bom, mana', p.x, p.y);
  }
  c.createdAt = Math.max(c.createdAt, Date.now() - c.patienceMs * 0.3);
  renderQueue(Date.now());
}

// Clientes à espera, de costas, em primeiro plano.
function renderFg() {
  const ids = new Set(queue.map((c) => c.id));
  for (const [id, node] of fgNodes) {
    if (ids.has(id)) continue;
    fgNodes.delete(id);
    const inner = node.firstElementChild;
    inner?.setAttribute('class', 'fg-out');
    setTimeout(() => node.remove(), 420);
  }
  for (const c of queue) {
    if (fgNodes.has(c.id)) continue;
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('transform', `translate(${FG_SPOTS[c.spot] - 70 * FG_SCALE} 308) scale(${FG_SCALE})`);
    g.innerHTML = `<g class="fg-in">${A.personBack(c.look)}</g>`;
    $('fgCustomers').appendChild(g);
    fgNodes.set(c.id, g);
  }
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
  pregao.shoutUntil = now + 1600;
  renderStall();
  setTimeout(renderStall, 1650);
  say(pregaoCall());
  const [wx, wy] = stallToWorld(200, 170);
  if (!hasStock) {
    toast('Não tens nada para vender! Compra stock primeiro.', 'bad', 2400, icon('basket'));
    return;
  }
  if (v >= 0.72 && v <= 0.9) {
    floaterWorld('PERFEITO!', wx, wy - 30, 'big');
    state.stats.perfectPregoes += 1;
    pregao.boostUntil = now + 20000;
    for (let i = 0; i < 3; i++) setTimeout(() => spawnPasser(Date.now(), { interested: true, auto: true }), i * 450);
  } else if (v >= 0.55) {
    floaterWorld('BOM!', wx, wy - 30);
    spawnPasser(now, { interested: true, auto: true });
  } else {
    floaterWorld('Ninguém ouviu…', wx, wy - 30, 'bad');
  }
}

function updatePregao(now) {
  const btn = $('pregaoBtn');
  const label = $('pregaoLabel');
  if (pregao.holding) {
    $('needle').style.left = `${pregaoValue(now) * 100}%`;
    label.textContent = 'Solta na zona verde!';
  } else if (now < pregao.cooldownUntil) {
    btn.classList.add('cooldown');
    label.textContent = `A recuperar a voz… ${Math.ceil((pregao.cooldownUntil - now) / 1000)}`;
  } else {
    btn.classList.remove('cooldown');
    label.textContent = 'Segura para o pregão';
    $('needle').style.left = '0%';
  }
}

// ---------- Render HUD ----------

function renderHud(now) {
  $('moneyVal').textContent = fmt(state.money);
  setHtml($('rep'), `${icon('star')}${Math.round(state.reputation)}`);
  const hour = E.gameHour(state, now);
  setHtml($('clock'), `${icon(E.isNight(hour) ? 'moon' : 'sun')}Dia ${E.gameDay(state, now)} · ${E.formatClock(state, now)}`);

  const ev = state.event ? EVENTS[state.event.id] : null;
  $('eventBanner').hidden = !ev;
  if (ev) setHtml($('eventBanner'), `${icon(EVENT_ICON[ev.id])}${ev.name} · ${E.formatDuration(state.event.endsAt - now)}`);

  const m = E.currentMission(state);
  const pct = Math.round((state.missionIndex / MISSIONS.length) * 100);
  setHtml($('missionBanner'), m
    ? `${icon('clipboard')}<span class="text"><b>${m.text}</b><span class="hint">${m.hint}</span></span><span class="count">${state.missionIndex + 1}/${MISSIONS.length}</span><span class="progress"><i style="width:${pct}%"></i></span>`
    : `${icon('check')}<span class="text"><b>MVP concluído! Continua a crescer.</b><span class="hint">Paragem, Kota Teresa, bancada simples…</span></span><span class="progress"><i style="width:100%"></i></span>`);

  const tabs = LOCATION_ORDER.map((id) => {
    const p = state.pontos[id];
    const loc = LOCATIONS[id];
    if (!p.unlocked) return `<button class="ponto-tab locked" data-ponto="${id}">${icon('lock')}${loc.short}</button>`;
    const staff = E.staffAt(state, id).length ? icon('people', 'mini') : '';
    const warn = E.stockedProducts(p).length ? '' : icon('warn', 'mini');
    return `<button class="ponto-tab ${id === state.activePonto ? 'active' : ''}" data-ponto="${id}">${icon(LOC_ICON[id])}${loc.short}${staff}${warn}</button>`;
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
    btn.classList.toggle('on', openSheet === k);
  }
}

function renderSlots(now) {
  const ponto = activePonto();
  const wanted = new Set();
  for (const c of queue) {
    if (c.haggle === 'ask') continue;
    for (const [pid, n] of Object.entries(c.need)) if (n > 0) wanted.add(pid);
  }
  const html = ponto.slots.map((pid, i) => {
    if (!pid) return `<button class="slot empty" data-slot="${i}">${A.bowl(null, 0, i)}<span class="add">${icon('basket')}Escolher</span></button>`;
    const qty = E.stockQty(ponto, pid);
    const cap = E.slotCapacity(ponto, pid);
    if (qty === 0) {
      return `<button class="slot empty" data-slot="${i}" data-pid="${pid}">${A.bowl(null, 0, i)}<span class="add">${productIcon(pid)}Comprar</span><span class="qty out">0/${cap}</span></button>`;
    }
    const f = E.freshness(ponto, pid, now) ?? 1;
    const fc = f < 0.15 ? 'bad' : f < 0.35 ? 'warn' : '';
    const tier = state.prices[pid];
    return `<button class="slot ${wanted.has(pid) ? 'wanted' : ''}" data-slot="${i}" data-pid="${pid}">
      ${A.bowl(pid, qty / cap, i)}
      <span class="fresh"><i class="${fc}" style="width:${Math.round(f * 20) * 5}%"></i></span>
      <span class="tag ${tier}">${fmt(E.unitPrice(state, pid))}</span>
      <span class="qty ${qty / cap < 0.25 ? 'low' : ''}">${qty}/${cap}</span>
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

// Cartões de pedido: cada coluna só é recriada quando chega outro cliente,
// para a animação de entrada não se repetir; o resto actualiza-se no sítio.
function renderQueue(now) {
  const root = $('queue');
  while (root.children.length < QUEUE_MAX) root.appendChild(document.createElement('div'));
  for (let spot = 0; spot < QUEUE_MAX; spot++) {
    const col = root.children[spot];
    const c = queue.find((o) => o.spot === spot);
    if (!c) {
      if (col.dataset.id) {
        col.dataset.id = '';
        col.innerHTML = '';
      }
      continue;
    }
    const p = Math.max(0, 1 - (now - c.createdAt) / c.patienceMs);
    const mood = p < 0.3 ? 'sad' : 'happy';
    const items = Object.entries(c.items).map(([pid]) => {
      const left = c.need[pid];
      return `<span class="item ${left === 0 ? 'done' : ''}">${productIcon(pid)}<b>${left > 0 ? left : '✓'}</b></span>`;
    }).join('');
    const haggle = c.haggle === 'ask'
      ? `<div class="haggle"><span>“Baixa só um pouco?”</span><div class="btns"><button class="yes" data-haggle="${c.id}" data-accept="1">−15%</button><button class="no" data-haggle="${c.id}" data-accept="0">Não</button></div></div>`
      : '';
    const key = `${items}|${mood}|${c.haggle}|${c.discount}`;
    if (col.dataset.id !== String(c.id) || col.dataset.key !== key) {
      const fresh = col.dataset.id !== String(c.id);
      col.dataset.id = c.id;
      col.dataset.key = key;
      col.innerHTML = `<div class="order ${fresh ? 'enter' : ''} ${c.haggle === 'ask' ? 'asking' : ''}">
        <div class="top">${A.avatar(c.look, { mood })}<div class="items">${items}</div></div>
        <div class="bottom"><div class="patience"><i></i></div><span class="val">${fmt(E.orderValue(state, c.items, c.discount))}</span></div>
        ${haggle}
      </div>`;
    }
    const bar = col.querySelector('.patience i');
    bar.style.width = `${(p * 100).toFixed(1)}%`;
    bar.className = p < 0.3 ? 'low' : p < 0.6 ? 'mid' : '';
  }
}

function renderAll(now) {
  if (worldPonto !== `${state.activePonto}:${activePonto().stage}`) buildWorld();
  renderHud(now);
  updateSky(now);
  renderStall();
  renderSlots(now);
  renderQueue(now);
  renderFg();
}

// ---------- Folhas ----------

const SHEET_TITLES = {
  stock: () => `${icon('basket')}Stock · ${LOCATIONS[state.activePonto].short}`,
  equipa: () => `${icon('people')}Equipa`,
  melhorias: () => `${icon('hammer')}Melhorias`,
  missoes: () => `${icon('clipboard')}Missões`,
};

function stockSheet(now) {
  const ponto = activePonto();
  const stage = STAGES[ponto.stage];
  const out = [`<p class="small">${stage.name} · ${ponto.slots.length} bacia${ponto.slots.length > 1 ? 's' : ''}, cada uma leva ${stage.cap} lote${stage.cap > 1 ? 's' : ''}.</p>`];
  ponto.slots.forEach((pid, i) => {
    if (!pid) {
      out.push(`<div class="card"><div class="row"><span class="big-pico">${A.bowl(null, 0, i)}</span><div class="grow"><div class="title">Bacia ${i + 1} vazia</div><div class="small">Escolhe o que vender:</div></div></div><div class="chips-row">${productChips(ponto, i)}</div></div>`);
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
    const ms = E.msUntilSpoil(ponto, pid, now);
    const tiers = Object.values(PRICE_TIERS).map((t) => {
      const price = Math.round((p.price * t.price) / 10) * 10;
      return `<button class="${t.id} ${state.prices[pid] === t.id ? 'on' : ''}" data-action="price" data-pid="${pid}" data-tier="${t.id}">${t.label}<small>${fmt(price)}</small></button>`;
    }).join('');
    let box = '';
    if (state.grossista) {
      const q = E.boxQuote(state, state.activePonto, pid);
      box = `<button class="btn blue" data-action="box" data-pid="${pid}" ${q.units < p.lot || state.money < q.cost ? 'disabled' : ''}>${icon('truck')}<span class="lbl">Grossista<span class="sub">${q.units} un · ${fmt(q.cost)} · 3 min</span></span></button>`;
    }
    const margin = E.unitPrice(state, pid) - p.cost;
    out.push(`<div class="card">
      <div class="row">
        <span class="big-pico">${productIcon(pid)}</span>
        <div class="grow">
          <div class="title">${p.name} <span class="small">${qty}/${cap}${pending ? ` · +${pending} a caminho` : ''}</span></div>
          <div class="small">${ms !== null ? `<span class="inline ${f < 0.35 ? 'bad-text' : ''}">${icon('hourglass')}estraga em ${E.formatDuration(ms)}</span>` : 'Bacia vazia'}</div>
          <div class="meterbar"><i class="${fc}" style="width:${Math.round((qty / cap) * 100)}%"></i></div>
        </div>
      </div>
      <div class="seg">${tiers}</div>
      <div class="tiny" style="margin-top:5px">Custa ${fmt(p.cost)}/un · margem ${fmt(margin)}/un · validade ${E.formatDuration(p.shelfMin * 60000)}</div>
      <div class="btns">
        <button class="btn" data-action="buy" data-pid="${pid}" ${units <= 0 || state.money < lotCost ? 'disabled' : ''}>${icon('basket')}<span class="lbl">${units > 0 ? `Comprar à vizinha<span class="sub">${units} un · ${fmt(lotCost)}</span>` : 'Bacia cheia'}</span></button>
        ${box}
      </div>
      ${qty > 0 || !pending ? `<div class="btns">
        ${qty > 0 ? `<button class="btn ghost" data-action="discard" data-pid="${pid}">${icon('trash')}Deitar fora</button>` : ''}
        ${qty === 0 && !pending ? `<button class="btn ghost" data-action="clearslot" data-slot="${i}">${icon('swap')}Trocar produto</button>` : ''}
      </div>` : ''}
    </div>`);
  });
  const deliveries = state.deliveries.filter((d) => d.ponto === state.activePonto);
  if (deliveries.length) {
    out.push(`<div class="section-title">${icon('truck')}A caminho</div>`);
    for (const d of deliveries) {
      out.push(`<div class="card"><div class="row">${productIcon(d.pid, 'big-pico')}<div class="grow"><div class="title">${d.qty} ${PRODUCTS[d.pid].plural}</div><div class="small inline">${icon('clock')}chega em ${E.formatDuration(d.arriveAt - now)}</div></div></div></div>`);
    }
  }
  const locked = PRODUCT_ORDER.filter((pid) => !E.isProductUnlocked(state, pid));
  if (locked.length) {
    out.push(`<div class="section-title">${icon('lock')}Próximos produtos</div>`);
    for (const pid of locked) {
      const need = PRODUCTS[pid].unlockSold;
      out.push(`<div class="card dim"><div class="row">${productIcon(pid, 'big-pico')}<div class="grow"><div class="title">${PRODUCTS[pid].name}</div><div class="small">Vende ${need} produtos (${Math.min(state.totals.sold, need)}/${need})</div><div class="meterbar"><i style="width:${Math.min(100, (state.totals.sold / need) * 100)}%"></i></div></div></div></div>`);
    }
  }
  return out.join('');
}

function productChips(ponto, index) {
  return PRODUCT_ORDER.map((pid) => {
    const p = PRODUCTS[pid];
    if (!E.isProductUnlocked(state, pid)) return `<button class="pchip" disabled>${icon('lock')}${p.name}</button>`;
    const used = ponto.slots.includes(pid);
    return `<button class="pchip" data-action="setslot" data-slot="${index}" data-pid="${pid}" ${used ? 'disabled' : ''}>${productIcon(pid)}${p.name}</button>`;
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
        ? `<button class="btn green block" data-action="hire" data-sid="${sid}" ${state.money < def.hireCost ? 'disabled' : ''}>${icon('people')}Contratar · ${fmt(def.hireCost)}</button>`
        : `<div class="small inline">${icon('lock')}Abre primeiro: ${LOCATIONS[def.requiresPonto].name}</div>`;
    } else {
      const chips = LOCATION_ORDER.filter((id) => state.pontos[id].unlocked).map((id) =>
        `<button class="pchip ${st.ponto === id ? 'on' : ''}" data-action="assign" data-sid="${sid}" data-ponto="${id}">${icon(LOC_ICON[id])}${LOCATIONS[id].short}</button>`).join('');
      const rate = E.staffRate(state, sid, now) * 3600;
      const where = st.ponto
        ? (E.stockedProducts(state.pontos[st.ponto]).length
          ? `<span class="good-text inline">${icon('people')}≈ ${Math.round(rate)} clientes/hora agora</span>`
          : `<span class="bad-text inline">${icon('warn')}Sem stock! Está parada.</span>`)
        : '<span class="small">A descansar.</span>';
      body = `<div class="chips-row">${chips}<button class="pchip ${st.ponto ? '' : 'on'}" data-action="assign" data-sid="${sid}" data-ponto="">${icon('sleep')}Descansar</button></div><div style="margin-top:8px">${where}</div>`;
    }
    out.push(`<div class="card ${!st.hired && !E.canHire(state, sid) ? 'dim' : ''}">
      <div class="row">${A.portrait(A.STAFF_LOOKS[sid])}<div class="grow"><div class="title">${def.name}</div><div class="small">${def.desc}</div><div class="quote">“${def.line}”</div></div></div>
      <div style="margin-top:8px">${body}</div>
    </div>`);
  }
  out.push(`<div class="section-title">Em breve</div><div class="card dim small">Paulo (logística) · Dona Isabel (noite) · Amiga Joana (negociação) · repositor, comprador, gerente…</div>`);
  return out.join('');
}

function melhoriasSheet() {
  const out = [];
  const ponto = activePonto();
  const loc = LOCATIONS[state.activePonto];
  const next = E.nextStage(ponto);
  const cur = STAGES[ponto.stage];
  out.push(`<div class="section-title">${icon(LOC_ICON[state.activePonto])}${loc.name}</div>`);
  if (next) {
    const perks = [];
    if (next.slots > cur.slots) perks.push(`+${next.slots - cur.slots} bacia`);
    if (next.cap > cur.cap) perks.push(`${next.cap}× stock por bacia`);
    if (next.traffic > cur.traffic) perks.push(`+${Math.round((next.traffic / cur.traffic - 1) * 100)}% movimento`);
    out.push(`<div class="card">
      <div class="stage-preview">
        <figure>${A.stageThumb(ponto.stage)}<figcaption>Agora: ${cur.name}</figcaption></figure>
        <figure>${A.stageThumb(ponto.stage + 1)}<figcaption>Próximo: ${next.name}</figcaption></figure>
      </div>
      <div class="small" style="text-align:center">${perks.join(' · ')}</div>
      <div class="btns"><button class="btn green big" data-action="stage" ${state.money < next.cost ? 'disabled' : ''}>${icon('up')}Melhorar · ${fmt(next.cost)}</button></div>
    </div>`);
  } else {
    out.push(`<div class="card">${A.stageThumb(ponto.stage)}<p class="small" style="text-align:center"><b>${cur.name}</b> — o máximo deste MVP.</p></div>`);
  }

  out.push(`<div class="section-title">${icon('pin')}Pontos de venda</div>`);
  for (const id of LOCATION_ORDER) {
    const l = LOCATIONS[id];
    const p = state.pontos[id];
    const action = p.unlocked
      ? (id === state.activePonto ? `<span class="good-text inline">${icon('pin')}Estás aqui</span>` : `<button class="btn ghost" data-action="goto" data-ponto="${id}">Ir para lá</button>`)
      : `<button class="btn green" data-action="unlock" data-ponto="${id}" ${state.money < l.unlockCost ? 'disabled' : ''}>${icon('lock')}Abrir · ${fmt(l.unlockCost)}</button>`;
    out.push(`<div class="card ${p.unlocked ? '' : 'dim'}">${A.locationThumb(id)}<div class="row" style="margin-top:8px"><div class="grow"><div class="title">${l.name}</div><div class="small">${l.desc} Movimento ×${l.traffic}.</div></div></div><div class="btns">${action}</div></div>`);
  }

  out.push(`<div class="section-title">${icon('truck')}Fornecedores</div>`);
  out.push(`<div class="card"><div class="row">${A.avatar(A.STAFF_LOOKS.teresa)}<div class="grow"><div class="title">Comerciante vizinha</div><div class="small">Entrega na hora, preço normal.</div></div><span class="good-text inline">${icon('check')}Activa</span></div></div>`);
  const g = state.grossista
    ? `<span class="good-text inline">${icon('check')}Activo</span>`
    : E.canUnlockGrossista(state)
      ? `<button class="btn green" data-action="grossista" ${state.money < GROSSISTA.unlockCost ? 'disabled' : ''}>Conhecer · ${fmt(GROSSISTA.unlockCost)}</button>`
      : `<span class="small inline">${icon('lock')}Precisas de ${STAGES[GROSSISTA.minStage].name.toLowerCase()}</span>`;
  out.push(`<div class="card ${state.grossista || E.canUnlockGrossista(state) ? '' : 'dim'}"><div class="row">${icon('truck', 'big-pico')}<div class="grow"><div class="title">${GROSSISTA.name}</div><div class="small">Caixas de ${GROSSISTA.lotsPerBox} lotes com ${GROSSISTA.discount * 100}% de desconto. Entrega em 3 min — chega mesmo com o jogo fechado.</div></div></div><div class="btns" style="justify-content:flex-end">${g}</div></div>`);

  out.push(`<div class="section-title">${icon('star')}O caminho até ao império</div>`);
  out.push('<div class="card dim small">Quiosque → Loja → Armazém → Distribuição → Mercado próprio → Rede. Prestígio: <b>Nome</b> → <b>Influência</b> → <b>Legado da Família</b>.</div>');
  return out.join('');
}

function missoesSheet() {
  const out = [];
  MISSIONS.forEach((m, i) => {
    const done = i < state.missionIndex;
    const cur = i === state.missionIndex;
    const ico = done ? icon('check') : cur ? icon('clipboard') : icon('lock');
    out.push(`<div class="card mission-item ${cur ? 'current' : done ? '' : 'dim'}"><div class="row">${ico}<div class="grow"><div class="title" style="font-size:.98rem">${i + 1}. ${m.text}</div>${cur ? `<div class="small">${m.hint}</div>` : ''}</div>${m.reward ? `<span class="reward">${A.coin()}+${fmt(m.reward)}</span>` : ''}</div></div>`);
  });
  const t = state.totals;
  out.push(`<div class="section-title">${icon('store')}O teu negócio</div><div class="stats">
    <div>${productIcon('banana')}<span>Vendido<b>${t.sold}</b></span></div>
    <div>${icon('people')}<span>Clientes<b>${t.customers}</b></span></div>
    <div>${icon('money')}<span>Ganho total<b>${fmt(t.earned)}</b></span></div>
    <div>${icon('trash')}<span>Estragado<b>${t.spoiled}</b></span></div>
    <div>${icon('star')}<span>Reputação<b>${Math.round(state.reputation)}</b></span></div>
    <div>${icon('fire')}<span>Melhor combo<b>x${state.stats.bestCombo}</b></span></div>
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
  renderHud(Date.now());
  placeToasts();
}

function closeSheet() {
  openSheet = null;
  sheetHtml = '';
  $('sheet').hidden = true;
  $('sheetBackdrop').hidden = true;
  renderHud(Date.now());
  placeToasts();
}

function renderSheet(force = false) {
  if (!openSheet) return;
  if (pointerInSheet && !force) return;
  const now = Date.now();
  setHtml($('sheetTitle'), SHEET_TITLES[openSheet]());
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
      if (act(r)) toast(`Compraste ${r.units} ${PRODUCTS[pid].plural} · −${fmt(r.cost)}`, '', 1800, productIcon(pid));
      break;
    }
    case 'box':
      act(E.orderBox(state, here, pid, now), 'Encomenda feita! Chega em 3 minutos.', icon('truck'));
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
      if (act(E.hireStaff(state, sid, here), `${STAFF[sid].name} entrou na equipa!`, icon('people'))) {
        setTimeout(() => story(STAFF[sid].name, STAFF[sid].line, 3500), 400);
      }
      break;
    case 'assign':
      act(E.assignStaff(state, sid, ponto || null));
      break;
    case 'stage': {
      const r = E.upgradeStage(state, here);
      if (act(r)) {
        closeSheet();
        splash(r.stage.name.toUpperCase());
      }
      break;
    }
    case 'unlock':
      if (act(E.unlockPonto(state, ponto), `Novo ponto: ${LOCATIONS[ponto].name}!`, icon('pin'))) {
        goTo(ponto);
        closeSheet();
      }
      break;
    case 'goto':
      goTo(ponto);
      closeSheet();
      break;
    case 'grossista':
      if (act(E.unlockGrossista(state))) story('Grossista', 'Se levares caixas faço outro preço.');
      break;
  }
}

function returnAllFromQueue() {
  for (const c of queue) returnOrderUnits(c);
  queue = [];
  renderFg();
}

function goTo(pontoId) {
  if (pontoId === state.activePonto) return;
  clearScene(true);
  if (act(E.setActivePonto(state, pontoId))) {
    toast(LOCATIONS[pontoId].name, '', 1600, icon(LOC_ICON[pontoId]));
  }
}

// ---------- Missões e desbloqueios ----------

const UNLOCK_LINES = {
  laranja: ['Amiga', 'Mana, ouvi que no mercado a laranja está barata.'],
  tomate: ['Vizinha', 'Tomate sai todos os dias. Toda a gente cozinha.'],
  ginguba: ['Kota', 'Ginguba torrada vende bem ao fim da tarde.'],
  abacate: ['Fornecedor', 'Abacate dá lucro… se venderes antes de amolecer.'],
};

function checkProgress() {
  const sold = state.totals.sold;
  for (const pid of E.newlyUnlockedProducts(prevSold, sold)) {
    toast(`Nova oportunidade: ${PRODUCTS[pid].name}!`, 'good', 3500, productIcon(pid));
    if (UNLOCK_LINES[pid]) setTimeout(() => story(...UNLOCK_LINES[pid]), 700);
  }
  prevSold = sold;

  const evId = state.event?.id ?? null;
  if (evId && evId !== prevEvent) toast(`${EVENTS[evId].name}: ${EVENTS[evId].desc}`, '', 4000, icon(EVENT_ICON[evId]));
  prevEvent = evId;

  const done = E.checkMissions(state);
  for (const m of done) {
    toast(`${m.text}${m.reward ? ` · +${fmt(m.reward)}` : ''}`, 'good', 3200, icon('check'));
    const b = $('missionBanner');
    b.classList.remove('flash');
    void b.offsetWidth;
    b.classList.add('flash');
    if (m.reward) {
      const r = b.getBoundingClientRect();
      const s = $('scene').getBoundingClientRect();
      flyMoney(m.reward, { x: r.width / 2, y: r.top - s.top + r.height / 2 });
    }
  }
  if (done.length) {
    if (state.missionIndex >= MISSIONS.length) {
      showModal(`<h2>MVP concluído!</h2><p class="lead">Da bacia à rede de pontos com fornecedor.</p>
        ${heroScene('paragem', 4)}
        <p class="small">Continua: abre a Paragem do Lotador, contrata a Kota Teresa, monta uma bancada simples e experimenta preços diferentes em cada evento.</p>
        <button class="btn green block big" data-close>Continuar a vender</button>`);
    }
    save();
  }
}

// ---------- Offline e modais ----------

function heroScene(loc, stage, minute = 9 * 60) {
  const sky = A.skyAt(minute);
  const { base } = A.background(loc);
  const goods = PRODUCT_ORDER.map((pid) => ({ pid, fill: 0.85 }));
  return `<svg class="hero" viewBox="40 120 320 220" style="--far:${sky.far}" aria-hidden="true">
    <defs><linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.top}"/><stop offset="1" stop-color="${sky.bottom}"/></linearGradient></defs>
    <rect width="400" height="400" fill="url(#heroSky)"/>${base}
    <g transform="translate(200 318) scale(1.15) translate(-200 -318)">${A.stall(stage, goods, { shout: stage === 0 })}</g>
  </svg>`;
}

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
  for (const pid of PRODUCT_ORDER) if (r.sold[pid]) lines.push(`<li>${productIcon(pid)}${r.sold[pid]} ${PRODUCTS[pid].plural} vendidas</li>`);
  if (r.customers) lines.push(`<li>${icon('people')}${r.customers} clientes</li>`);
  for (const [pid, n] of Object.entries(r.spoiled)) lines.push(`<li>${icon('trash')}${n} ${PRODUCTS[pid].plural} estragaram</li>`);
  if (r.deliveries) lines.push(`<li>${icon('truck')}${r.deliveries} entrega(s) do grossista chegaram${r.refunded ? ` (${fmt(r.refunded)} devolvidos)` : ''}</li>`);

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

  showModal(`<h2>Enquanto estiveste fora</h2>
    <p class="lead inline" style="display:flex;justify-content:center">${icon('clock')}${E.formatDuration(r.to - r.from)}${r.capped ? ' (máximo de 8h)' : ''}</p>
    <ul>${lines.join('') || `<li>${icon('sleep')}Nada se vendeu…</li>`}</ul>
    ${r.earned ? `<div class="total">${icon('money')}+${fmt(r.earned)}</div>` : ''}
    ${problems.length ? `<div class="problems">${problems.slice(0, 4).map((p) => `<p>${icon('warn')}<span>${p}</span></p>`).join('')}</div>` : ''}
    <button class="btn green block big" data-collect="${r.customers > 0 ? 1 : 0}" data-amount="${r.earned}">${icon('bag')}Recolher</button>`);
}

function showModal(html) {
  modalOpen = true;
  $('modal').innerHTML = html;
  $('modalBackdrop').hidden = false;
  placeToasts();
}

function closeModal() {
  modalOpen = false;
  $('modalBackdrop').hidden = true;
  placeToasts();
}

// ---------- Ciclo ----------

function consumeLiveLog() {
  for (const e of liveReport.log) {
    const here = e.ponto === state.activePonto;
    if (e.type === 'autoSale' && here) {
      const helpers = E.staffAt(state, state.activePonto);
      const idx = Math.max(0, helpers.indexOf(e.staff));
      const lay = activePonto().stage >= 2 ? [138, 262] : [100, 300];
      const [wx, wy] = stallToWorld(lay[idx] ?? 260, 210);
      floaterWorld(`+${fmt(e.amount)}`, wx, wy, 'auto');
      if (E.stockQty(activePonto(), e.pid) === 0) splash(`ESGOTOU! ${productIcon(e.pid)}`);
    } else if (e.type === 'spoiled' && here) {
      toast(`${e.qty} ${PRODUCTS[e.pid].plural} estragaram!`, 'bad', 2600, icon('trash'));
    } else if (e.type === 'delivery') {
      toast(`Chegaram ${e.qty} ${PRODUCTS[e.pid].plural}${here ? '' : ` em ${LOCATIONS[e.ponto].short}`}!`, 'good', 2600, icon('truck'));
    }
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
      renderStall();
    }
  }

  if (!modalOpen) {
    updatePassers(now, dt);
    updateQueue(now);
    updateTraffic(now);
  }
  updatePregao(now);

  if (now - lastHud > 250) {
    lastHud = now;
    renderHud(now);
    updateSky(now);
    renderStall();
    renderSlots(now);
  }
  if (now - lastMissionCheck > 400) {
    lastMissionCheck = now;
    checkProgress();
    renderSheet();
  }
  requestAnimationFrame(frame);
}

// ---------- Input ----------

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
      const r = collect.getBoundingClientRect();
      const s = $('scene').getBoundingClientRect();
      closeModal();
      if (Number(collect.dataset.amount) > 0) flyMoney(Number(collect.dataset.amount), { x: r.left - s.left + r.width / 2, y: r.top - s.top });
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
      worldPonto = null;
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
        <div>${productIcon('banana')}<span>Vendido<b>${t.sold}</b></span></div>
        <div>${icon('money')}<span>Ganho total<b>${fmt(t.earned)}</b></span></div>
        <div>${icon('people')}<span>Pela equipa<b>${t.autoSold}</b></span></div>
        <div>${icon('trash')}<span>Estragado<b>${t.spoiled + t.discarded}</b></span></div>
      </div>
      <p class="small">O jogo guarda sozinho neste navegador. 1 segundo real = 1 minuto no jogo. O progresso offline conta até 8 horas.</p>
      <p class="small">Valores em Kz são valores de jogo, não preços reais.</p>
      <div class="btns"><button class="btn ghost" data-reset>${icon('swap')}Recomeçar</button><button class="btn green" data-close>Fechar</button></div>`);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });
  window.addEventListener('pagehide', save);
  window.addEventListener('resize', () => {
    htmlCache.clear();
    placeToasts();
  });
  setInterval(save, 5000);
}

function decorateStatic() {
  $('moneyIco').innerHTML = icon('money');
  $('settingsBtn').innerHTML = icon('gear');
  $('sheetClose').innerHTML = icon('close');
  $('pregaoIco').innerHTML = icon('megaphone');
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
}

function intro() {
  showModal(`<h2>A Zunga</h2>
    <p class="lead">“Hoje tens uma bacia, algumas bananas e vontade de fazer render.”</p>
    ${heroScene('rua', 0, 7 * 60)}
    <ul>
      <li>${icon('basket')}<span>Compra stock à vizinha.</span></li>
      <li>${productIcon('banana')}<span>Toca nas pessoas com balão e depois na bacia certa.</span></li>
      <li>${icon('megaphone')}<span>Segura o pregão e solta na zona verde.</span></li>
      <li>${icon('hourglass')}<span>Fruta estraga. Baixa o preço antes que seja tarde.</span></li>
    </ul>
    <button class="btn green block big" data-close>${A.coin('ico')}Começar com 5.000 Kz</button>`);
}

// ---------- Arranque ----------

decorateStatic();
bind();
const bootNow = Date.now();
buildWorld();
if (isNewGame) {
  intro();
} else if (bootNow - state.lastTick >= OFFLINE_REPORT_MIN_MS) {
  handleAway(bootNow);
} else {
  E.advance(state, bootNow);
}
renderAll(bootNow);
requestAnimationFrame(frame);
