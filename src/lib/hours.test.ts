// node src/lib/hours.test.ts
import assert from 'node:assert/strict';
import { SCHEDULE, status } from './hours.ts';

// horários em Brasília (UTC-3): 2026-11-23 é segunda-feira
const at = (iso: string) => status(new Date(iso + '-03:00'));

assert.deepEqual(at('2026-11-23T06:00'), { open: false, label: 'Fechado · abre hoje às 6h30' });
assert.deepEqual(at('2026-11-23T06:30'), { open: true, label: 'Aberto agora · até as 19h' });
assert.deepEqual(at('2026-11-23T18:20'), { open: true, label: 'Aberto · fecha em 40 min' });
assert.deepEqual(at('2026-11-23T19:00'), { open: false, label: 'Fechado · abre amanhã às 6h30' });
// sábado à noite: domingo abre mais tarde e fecha ao meio-dia
assert.deepEqual(at('2026-11-28T20:00'), { open: false, label: 'Fechado · abre amanhã às 7h' });
assert.deepEqual(at('2026-11-29T11:30'), { open: true, label: 'Aberto · fecha em 30 min' });
assert.deepEqual(at('2026-11-29T12:00'), { open: false, label: 'Fechado · abre amanhã às 6h30' });
// o fuso do aparelho não importa: 9h30 UTC é 6h30 em Guaíra
assert.equal(status(new Date('2026-11-24T09:30Z')).open, true);
assert.equal(status(new Date('2026-11-24T09:29Z')).open, false);

// dia fechado é pulado até o próximo aberto
const saved = SCHEDULE[0];
SCHEDULE[0] = null;
assert.deepEqual(at('2026-11-28T20:00'), { open: false, label: 'Fechado · abre segunda às 6h30' });
SCHEDULE[0] = saved;

console.log('hours.test ok');
