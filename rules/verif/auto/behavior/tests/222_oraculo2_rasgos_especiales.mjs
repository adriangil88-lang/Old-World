// v949 — oráculo 2: rasgos especiales y Torre solitaria
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-rasgos-especiales', 'Core p.272-275 Special Features / p.298 Command & Control', 'Control por proximidad (FU 5+, 6", más cercana, empate disputado), +50 PV monolito/monumento, +100 PV ocupación, +200 PV adicionales en la Torre solitaria', () => { const r = run('rasgos.mjs'); ok(r.code === 0 && /60 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
