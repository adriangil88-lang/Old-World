// v949 — oráculo 2: fin de la batalla (duración y punto de ruptura)
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-escenarios-fin', 'Core p.287-299 Game Length / p.290 Break Point', 'Duración fija de seis rondas, duración aleatoria (D6 + ronda ≥ 10 desde la ronda 5), punto de ruptura (25 % redondeando abajo, por debajo, con reservas y persecuciones fuera de la mesa) y victoria aplastante', () => { const r = run('escenarios.mjs'); ok(r.code === 0 && /169 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
