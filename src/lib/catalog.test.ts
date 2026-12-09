// node src/lib/catalog.test.ts
import assert from 'node:assert/strict';
import { MENU } from '../data/menu.ts';
import { fromDraft, parsePrice, safeImage, slugify, toDraft, uniqueId, validate } from './catalog.ts';

assert.equal(slugify('Pão de Queijo Recheado!'), 'pao-de-queijo-recheado');
assert.equal(slugify('  Café   c/ leite  '), 'cafe-c-leite');
assert.equal(slugify('!!!'), '');
assert.equal(uniqueId('Pão de queijo', ['pao-de-queijo', 'pao-de-queijo-2']), 'pao-de-queijo-3');
assert.equal(uniqueId('???', []), 'produto');

assert.equal(parsePrice('12'), 12);
assert.equal(parsePrice('12,5'), 12.5);
assert.equal(parsePrice('R$ 1.234,90'), 1234.9);
assert.equal(parsePrice('9.90'), 9.9);
assert.equal(parsePrice('0'), 0);
for (const bad of ['', 'abc', '-3', '12,345', '1,2,3', '100000']) assert.equal(parsePrice(bad), null, bad);

assert.ok(safeImage('img/pao-de-queijo-960.webp'));
assert.ok(safeImage('img/pao-frances-960.jpg'));
assert.ok(safeImage('https://xyz.supabase.co/storage/v1/object/public/produtos/a.webp'));
assert.ok(safeImage('data:image/webp;base64,AAAA'));
for (const bad of ['javascript:alert(1)', 'http://inseguro.com/a.jpg', '../segredo', 'img/../x', 'data:text/html;base64,AAAA']) assert.ok(!safeImage(bad), bad);

// ida e volta pelo formulário não muda o produto
const pq = MENU[0];
// campos vazios (tag/img undefined) não contam: compara como JSON
const norm = (o: object) => JSON.parse(JSON.stringify(o));
assert.deepEqual(norm(fromDraft(toDraft(pq), pq.id, 10)), norm({ ...pq, available: true, sort: 10 }));

const ok = toDraft(pq);
assert.deepEqual(validate(ok), {});
assert.deepEqual(Object.keys(validate({ ...ok, name: ' ', price: 'dez', img: 'javascript:x', unit: '' })).sort(), ['img', 'name', 'price', 'unit']);
// sem foto pode (usa a da categoria) e volta como undefined
assert.deepEqual(validate({ ...ok, img: '' }), {});
assert.equal(fromDraft({ ...ok, img: '' }, 'x', 0).img, undefined);
// kit sem foto: ida e volta igual
const kit = MENU.find((m) => m.id === 'kit-festa')!;
assert.deepEqual(norm(fromDraft(toDraft(kit), kit.id, 5)), norm({ ...kit, available: true, sort: 5 }));
assert.ok(validate({ ...ok, tag: 'x'.repeat(31) }).tag);

console.log('catalog.test ok');
