// v947 — oráculo 2: combates múltiples y terreno elevado
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-combate-multiple-colina', 'Core p.152-153 (Combates múltiples, Terreno elevado)', 'filas: solo la mayor; estandarte único; flanco/retaguardia una vez por unidad enemiga; Orden de combate por unidad; Disrupción por flanco con FU 5+; terreno elevado: gana la fila de combate más alta, misma altura se anula', () => { const r = run('combate2.mjs'); ok(r.code === 0 && /468 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
