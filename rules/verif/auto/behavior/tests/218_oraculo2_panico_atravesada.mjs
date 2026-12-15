// v949 — oráculo 2: Pánico por unidad atravesada («Fled Through»)
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-panico-atravesada', 'Core p.160 «Fled Through» + p.133 + p.145 Escaramuzadores', 'Una unidad atravesada por un amigo que huye o retrocede hace Pánico (Ld 2D6), huye alejándose del enemigo más cercano que no huye, no lo hacen las que ya huyen o están trabadas, los Escaramuzadores no causan Pánico a unidades en formación y se encadena', () => { const r = run('panico2.mjs'); ok(r.code === 0 && /302 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
