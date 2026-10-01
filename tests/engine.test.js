import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import { PRODUCTS, STAFF_COMMISSION, GROSSISTA, MISSIONS } from '../src/data.js';

const T0 = 1_700_000_000_000;
const seq = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test('estado inicial: 5.000 Kz, uma bacia de banana na rua, 06:00', () => {
  const s = E.createState(T0);
  assert.equal(s.money, 5000);
  assert.deepEqual(s.pontos.rua.slots, ['banana']);
  assert.equal(E.formatClock(s, T0), '06:00');
  assert.equal(E.formatClock(s, T0 + 90_000), '07:30');
});

test('a primeira bacia dá 2.400 Kz de lucro a preço normal', () => {
  const s = E.createState(T0);
  const r = E.buyLot(s, 'rua', 'banana', T0);
  assert.ok(r.ok);
  assert.equal(r.cost, 3600);
  assert.equal(E.stockQty(s.pontos.rua, 'banana'), 20);
  E.takeUnits(s.pontos.rua, 'banana', 20);
  const earned = E.completeOrder(s, { banana: 20 });
  assert.equal(earned - r.cost, 2400);
  assert.equal(s.totals.sold, 20);
});

test('não se compra além da capacidade nem sem dinheiro', () => {
  const s = E.createState(T0);
  assert.ok(E.buyLot(s, 'rua', 'banana', T0).ok);
  assert.equal(E.buyLot(s, 'rua', 'banana', T0).ok, false);
  E.takeUnits(s.pontos.rua, 'banana', 5);
  const top = E.buyLot(s, 'rua', 'banana', T0);
  assert.equal(top.units, 5);
  s.money = 0;
  E.takeUnits(s.pontos.rua, 'banana', 1);
  assert.equal(E.buyLot(s, 'rua', 'banana', T0).ok, false);
});

test('stock sai do mais antigo e pode voltar ordenado', () => {
  const s = E.createState(T0);
  const p = s.pontos.rua;
  p.stock.banana = [{ qty: 2, bornAt: 1 }, { qty: 3, bornAt: 5 }];
  const taken = E.takeUnits(p, 'banana', 3);
  assert.deepEqual(taken, [1, 1, 5]);
  E.returnUnits(p, 'banana', taken);
  assert.deepEqual(p.stock.banana, [{ qty: 2, bornAt: 1 }, { qty: 3, bornAt: 5 }]);
});

test('a banana estraga depois da validade e baixa a reputação', () => {
  const s = E.createState(T0);
  E.buyLot(s, 'rua', 'banana', T0);
  const shelf = PRODUCTS.banana.shelfMin * 60_000;
  const report = E.createReport(T0, T0 + shelf);
  E.advance(s, T0 + shelf, () => 0.5, report);
  assert.equal(E.stockQty(s.pontos.rua, 'banana'), 0);
  assert.equal(report.spoiled.banana, 20);
  assert.ok(s.reputation < 50);
});

test('preço caro vende mais caro e atrai menos', () => {
  const s = E.createState(T0);
  E.buyLot(s, 'rua', 'banana', T0);
  const normal = E.appeal(s, 'rua');
  E.setPriceTier(s, 'banana', 'caro');
  assert.equal(E.unitPrice(s, 'banana'), 390);
  assert.ok(E.appeal(s, 'rua') < normal);
  E.setPriceTier(s, 'banana', 'barato');
  assert.equal(E.unitPrice(s, 'banana'), 230);
  assert.ok(E.appeal(s, 'rua') > normal);
});

test('a equipa vende sozinha offline, com comissão, e regista ruptura', () => {
  const s = E.createState(T0);
  s.money = 100_000;
  E.buyLot(s, 'rua', 'banana', T0);
  assert.ok(E.hireStaff(s, 'rosa', 'rua').ok);
  const before = s.money;
  const end = T0 + 30 * 60_000;
  const report = E.createReport(T0, end);
  E.advance(s, end, seq(0.1, 0.2, 0.3), report);
  assert.equal(report.sold.banana, 20);
  assert.equal(E.stockQty(s.pontos.rua, 'banana'), 0);
  const expected = Math.round(20 * 300 * (1 - STAFF_COMMISSION));
  assert.ok(Math.abs(s.money - before - expected) <= 20, `ganho ${s.money - before} vs ${expected}`);
  assert.ok(report.stockoutMs.rua > 0);
  assert.equal(s.totals.autoSold, 20);
});

test('o progresso offline tem limite de 8h', () => {
  const s = E.createState(T0);
  const report = E.createReport(T0, T0 + 48 * 3600_000);
  E.advance(s, T0 + 48 * 3600_000, Math.random, report);
  assert.equal(report.capped, true);
  assert.equal(s.lastTick, T0 + 48 * 3600_000);
});

test('o grossista entrega a caixa com desconto depois de 3 minutos', () => {
  const s = E.createState(T0);
  s.money = 500_000;
  assert.equal(E.orderBox(s, 'rua', 'banana', T0).ok, false);
  assert.equal(E.unlockGrossista(s).ok, false); // precisa de mesa
  E.upgradeStage(s, 'rua');
  E.upgradeStage(s, 'rua');
  assert.ok(E.unlockGrossista(s).ok);
  const r = E.orderBox(s, 'rua', 'banana', T0);
  assert.ok(r.ok);
  assert.equal(r.units, 40);
  assert.equal(r.cost, Math.round(40 * 180 * (1 - GROSSISTA.discount)));
  assert.equal(E.buyLot(s, 'rua', 'banana', T0).ok, false); // espaço reservado
  E.advance(s, T0 + GROSSISTA.deliveryMs, () => 0.9);
  assert.equal(E.stockQty(s.pontos.rua, 'banana'), 40);
  assert.equal(s.stats.deliveriesReceived, 1);
});

test('não se troca o produto de uma bacia com stock', () => {
  const s = E.createState(T0);
  E.buyLot(s, 'rua', 'banana', T0);
  assert.equal(E.setSlotProduct(s, 'rua', 0, null).ok, false);
  E.discardStock(s, 'rua', 'banana');
  assert.equal(E.setSlotProduct(s, 'rua', 0, 'laranja').ok, false); // bloqueada
  s.totals.sold = 20;
  assert.ok(E.setSlotProduct(s, 'rua', 0, 'laranja').ok);
});

test('pedidos só usam stock disponível e não reservado', () => {
  const s = E.createState(T0);
  assert.equal(E.generateOrder(s, 'rua', Math.random), null);
  E.buyLot(s, 'rua', 'banana', T0);
  for (let i = 0; i < 50; i++) {
    const o = E.generateOrder(s, 'rua', Math.random, { banana: 18 });
    assert.ok(o.banana >= 1 && o.banana <= 2);
  }
  assert.equal(E.generateOrder(s, 'rua', Math.random, { banana: 20 }), null);
});

test('as missões seguem a ordem e pagam recompensas', () => {
  const s = E.createState(T0);
  assert.equal(E.checkMissions(s).length, 0);
  E.buyLot(s, 'rua', 'banana', T0);
  E.takeUnits(s.pontos.rua, 'banana', 2);
  E.completeOrder(s, { banana: 2 });
  const done = E.checkMissions(s);
  assert.deepEqual(done.map((m) => m.id), ['buy_banana', 'first_customer']);
  assert.equal(E.currentMission(s).id, 'pregao');
  assert.equal(MISSIONS.length, 15);
});

test('save sobrevive a JSON e ignora lixo', () => {
  const s = E.createState(T0);
  E.buyLot(s, 'rua', 'banana', T0);
  const back = E.loadState(E.serialize(s), T0);
  assert.deepEqual(back, s);
  assert.equal(E.loadState('{nope', T0), null);
  assert.equal(E.loadState('{"version":99}', T0), null);
});

test('formatação em Kz', () => {
  assert.equal(E.formatKz(128400), '128.400 Kz');
  assert.equal(E.formatKz(-500), '-500 Kz');
  assert.equal(E.formatDuration(4 * 3600_000 + 12 * 60_000), '4h 12m');
});
