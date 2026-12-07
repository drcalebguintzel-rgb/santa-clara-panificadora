// node src/lib/order.test.ts
import assert from 'node:assert/strict';
import { MENU } from '../data/menu.ts';
import { EMPTY_INFO, count, hasOrder, message, suggest, total, validate, waLink, type OrderInfo } from './order.ts';

const info: OrderInfo = { ...EMPTY_INFO, name: '  Maria  ', mode: 'entrega', address: 'Rua A, 10', district: 'Centro', payment: 'dinheiro', change: 'R$ 50', notes: 'sem açúcar' };
const cart = { cappuccino: 1, 'pao-de-queijo': 3, sonho: 0 };

assert.equal(count(cart, MENU), 4);
assert.equal(total(cart, MENU), 3 * 3.5 + 9);
assert.equal(hasOrder(cart, MENU), false);

const msg = message(cart, MENU, info);
// pães antes dos lanches, item zerado fora, nome limpo, troco e entrega
assert.ok(msg.indexOf('*PÃES E SALGADOS*') < msg.indexOf('*CAFÉ E LANCHES*'));
assert.ok(msg.includes('3x Pão de queijo (unidade)'));
assert.ok(!msg.includes('Sonho'));
assert.ok(msg.includes('*Cliente:* Maria\n'));
assert.ok(msg.includes('(troco para R$ 50)'));
assert.ok(msg.includes('+ entrega'));
assert.ok(msg.includes('*Obs.:* sem açúcar'));
assert.ok(!msg.includes('Para o dia'));

// encomenda pede data; a data sai no formato brasileiro com o horário
const order = { 'bolo-decorado': 2 };
assert.equal(hasOrder(order, MENU), true);
assert.deepEqual(Object.keys(validate({ ...info, name: ' ', address: '', district: '' }, true)), ['name', 'date', 'address', 'district']);
assert.deepEqual(validate({ ...info, mode: 'retirada', address: '' }, false), {});
const om = message(order, MENU, { ...info, mode: 'retirada', date: '2026-12-05', time: '15h' });
assert.ok(om.includes('*Para o dia:* 05/12/2026 às 15h'));
assert.ok(om.includes('*Retirada na loja:* Av. Thomaz Luiz Zeballos, 1010'));
assert.ok(om.includes('2x Bolo decorado (kg) — R$'));

assert.ok(waLink('a&b\nc').endsWith('?text=a%26b%0Ac'));
assert.equal(waLink(), 'https://wa.me/5544998739950');

// item esgotado não entra no pedido nem no total
const soldOut = MENU.map((m) => (m.id === 'cappuccino' ? { ...m, available: false } : m));
assert.equal(total(cart, soldOut), 3 * 3.5);
assert.ok(!message(cart, soldOut, info).includes('Cappuccino'));

// "pra acompanhar": primeiro o que falta de cada tipo, nunca encomenda, esgotado ou o que já está no carrinho
assert.deepEqual(suggest({ 'pao-frances': 2 }, MENU).map((m) => m.id), ['cafe', 'fatia-bolo', 'pao-de-queijo']);
assert.deepEqual(suggest({ cafe: 1 }, soldOut, 2).map((m) => m.id), ['pao-frances', 'fatia-bolo']);
assert.ok(suggest({}, MENU, 99).every((m) => m.category !== 'encomendas' && m.category !== 'natal'));

// Natal também é encomenda: pede data e sai em seção própria, antes das encomendas
const xmas = { panetone: 2, 'kit-festa': 1 };
assert.equal(hasOrder({ panetone: 1 }, MENU), true);
const xm = message(xmas, MENU, { ...info, mode: 'retirada', date: '2026-12-23' });
assert.ok(xm.includes('*NATAL*\n2x Panetone (500 g) — R$'));
assert.ok(xm.indexOf('*NATAL*') < xm.indexOf('*ENCOMENDAS*'));

console.log('order.test ok');
