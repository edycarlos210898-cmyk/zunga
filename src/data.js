// Dados de design de A Zunga (MVP).
// Todos os valores são valores de jogo, não preços reais de Angola.
// Tempo: 1 segundo real = 1 minuto de jogo (um dia de jogo dura 24 minutos reais).

export const START_MONEY = 5000;
export const START_GAME_MINUTE = 6 * 60; // o jogo começa às 06:00
export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000; // no máximo 8h de progresso offline
export const OFFLINE_REPORT_MIN_MS = 30 * 1000; // ausências mais curtas não mostram relatório

export const PRODUCTS = {
  banana: {
    id: 'banana', name: 'Banana', plural: 'bananas', emoji: '🍌', family: 'fruta',
    lot: 20, cost: 180, price: 300, shelfMin: 40, demand: 1.0, unlockSold: 0,
  },
  laranja: {
    id: 'laranja', name: 'Laranja', plural: 'laranjas', emoji: '🍊', family: 'fruta',
    lot: 20, cost: 200, price: 350, shelfMin: 60, demand: 0.9, unlockSold: 20,
  },
  tomate: {
    id: 'tomate', name: 'Tomate', plural: 'tomates', emoji: '🍅', family: 'horticola',
    lot: 25, cost: 120, price: 220, shelfMin: 35, demand: 1.1, unlockSold: 60,
  },
  ginguba: {
    id: 'ginguba', name: 'Ginguba', plural: 'saquinhos de ginguba', emoji: '🥜', family: 'snack',
    lot: 30, cost: 90, price: 200, shelfMin: 240, demand: 0.8, unlockSold: 120,
  },
  abacate: {
    id: 'abacate', name: 'Abacate', plural: 'abacates', emoji: '🥑', family: 'fruta',
    lot: 12, cost: 450, price: 800, shelfMin: 25, demand: 0.7, unlockSold: 250,
  },
};

export const PRODUCT_ORDER = ['banana', 'laranja', 'tomate', 'ginguba', 'abacate'];

export const PRICE_TIERS = {
  barato: { id: 'barato', label: 'Barato', price: 0.75, demand: 1.5 },
  normal: { id: 'normal', label: 'Normal', price: 1.0, demand: 1.0 },
  caro: { id: 'caro', label: 'Caro', price: 1.3, demand: 0.6 },
};

// Evolução física de cada ponto de venda.
export const STAGES = [
  { name: 'Uma bacia', slots: 1, cap: 1, traffic: 1.0, cost: 0 },
  { name: 'Duas bacias', slots: 2, cap: 1, traffic: 1.05, cost: 6000 },
  { name: 'Mesa improvisada', slots: 3, cap: 2, traffic: 1.15, cost: 30000 },
  { name: 'Ponto fixo com guarda-sol', slots: 4, cap: 2, traffic: 1.3, cost: 90000 },
  { name: 'Bancada simples', slots: 5, cap: 3, traffic: 1.5, cost: 250000 },
];

// curve: [horaInício, horaFim, multiplicador]; fora destes intervalos vale 1 de dia e 0.25 de noite.
export const LOCATIONS = {
  rua: {
    id: 'rua', name: 'Rua do Bairro', short: 'Rua', emoji: '🏘️', traffic: 1.0, unlockCost: 0,
    desc: 'Pouco movimento, mas é aqui que tudo começa.',
    affinity: {},
    curve: [[6, 9, 1.3], [17, 20, 1.3]],
    backdrop: ['🏠', '🌳', '🏠', '🏚️', '🌴', '🏠'],
  },
  padaria: {
    id: 'padaria', name: 'Frente da Padaria', short: 'Padaria', emoji: '🥖', traffic: 1.5, unlockCost: 25000,
    desc: 'Muita gente de manhã cedo e ao fim da tarde.',
    affinity: { ginguba: 1.4, banana: 1.2 },
    curve: [[5, 9, 2.0], [17, 21, 1.8], [11, 15, 0.7]],
    backdrop: ['🏠', '🥖', '🏪', '🌴', '🏠'],
  },
  paragem: {
    id: 'paragem', name: 'Paragem do Lotador', short: 'Paragem', emoji: '🚐', traffic: 2.2, unlockCost: 90000,
    desc: 'Hora de ponta é uma loucura. Passageiros com pressa e sede.',
    affinity: { laranja: 1.3, ginguba: 1.5, tomate: 0.7 },
    curve: [[6, 8, 2.2], [16, 19, 2.2], [10, 15, 0.8]],
    backdrop: ['🚐', '🏢', '🚏', '🌴', '🚐'],
  },
};

export const LOCATION_ORDER = ['rua', 'padaria', 'paragem'];

export const STAFF = {
  rosa: {
    id: 'rosa', name: 'Mana Rosa', emoji: '👩🏾', hireCost: 15000, rate: 1.0,
    bonusFamily: 'fruta', bonusMult: 1.2,
    desc: 'Especialidade: fruta. +20% vendas de fruta.',
    line: 'Mana, deixa comigo. Banana não fica na bacia!',
  },
  teresa: {
    id: 'teresa', name: 'Kota Teresa', emoji: '👵🏿', hireCost: 45000, rate: 1.25,
    bonusFamily: null, bonusMult: 1,
    desc: 'Conhece toda a gente. +25% clientes.',
    line: 'Toda a gente aqui compra comigo, filha.',
    requiresPonto: 'padaria',
  },
};

export const STAFF_ORDER = ['rosa', 'teresa'];
export const STAFF_COMMISSION = 0.15; // as vendedoras ficam com 15% do que vendem
export const STAFF_BASE_RATE = 0.06; // clientes por segundo com movimento normal

export const GROSSISTA = {
  name: 'Grossista do Mercado',
  unlockCost: 50000,
  discount: 0.25,
  lotsPerBox: 2,
  deliveryMs: 3 * 60 * 1000,
  minStage: 2,
};

export const EVENTS = {
  calor: {
    id: 'calor', name: 'Muito calor', emoji: '☀️', desc: 'Fruta fresca dispara.',
    traffic: 1.0, demand: { laranja: 1.6, banana: 1.3, abacate: 1.2 },
  },
  chuva: {
    id: 'chuva', name: 'Chuva', emoji: '🌧️', desc: 'Menos gente na rua, mas a paragem enche.',
    traffic: 0.6, locTraffic: { paragem: 1.6 }, demand: {},
  },
  salario: {
    id: 'salario', name: 'Dia de salário', emoji: '💵', desc: 'Clientes aceitam preços mais altos.',
    traffic: 1.2, demand: {}, caroOk: true,
  },
};

export const EVENT_DURATION_MS = 3 * 60 * 1000;
export const EVENT_GAP_MIN_MS = 5 * 60 * 1000;
export const EVENT_GAP_MAX_MS = 10 * 60 * 1000;
export const FIRST_EVENT_MS = 4 * 60 * 1000;

// Sequência do MVP (passos 1–15 do conceito).
export const MISSIONS = [
  { id: 'buy_banana', text: 'Compra a tua primeira bacia de banana', hint: 'Abre "Stock" e compra à vizinha.', reward: 0 },
  { id: 'first_customer', text: 'Toca num cliente interessado e serve-o', hint: 'Quem tem um balão quer comprar. Depois toca na bacia.', reward: 500 },
  { id: 'pregao', text: 'Faz um pregão PERFEITO', hint: 'Segura o botão 📣 e solta na zona verde.', reward: 500 },
  { id: 'esgotou', text: 'Vende 20 bananas', hint: 'Esgota a primeira bacia.', reward: 1000 },
  { id: 'segunda_bacia', text: 'Compra a segunda bacia', hint: 'Em "Melhorias".', reward: 1000 },
  { id: 'laranja', text: 'Vende 10 laranjas', hint: 'Põe laranja na segunda bacia.', reward: 1500 },
  { id: 'combo', text: 'Faz um COMBO x3', hint: 'Serve clientes seguidos, rápido.', reward: 2000 },
  { id: 'hire', text: 'Contrata a Mana Rosa', hint: 'Em "Equipa". Ela vende sozinha.', reward: 0 },
  { id: 'auto', text: 'Deixa a equipa vender 30 produtos sozinha', hint: 'Mantém as bacias cheias.', reward: 3000 },
  { id: 'offline', text: 'Fecha o jogo e volta para recolher as vendas', hint: 'Sai pelo menos 30 segundos. A equipa continua.', reward: 3000 },
  { id: 'mesa', text: 'Monta a mesa improvisada', hint: 'Em "Melhorias". Mais bacias e mais stock.', reward: 5000 },
  { id: 'padaria', text: 'Abre o segundo ponto: Frente da Padaria', hint: 'Em "Melhorias".', reward: 5000 },
  { id: 'assign_padaria', text: 'Põe alguém a vender na Padaria', hint: 'Em "Equipa", escolhe o ponto.', reward: 5000 },
  { id: 'grossista', text: 'Desbloqueia o Grossista do Mercado', hint: 'Em "Melhorias". Caixas mais baratas.', reward: 0 },
  { id: 'entrega', text: 'Recebe a primeira entrega do grossista', hint: 'Encomenda uma caixa em "Stock".', reward: 10000 },
];
