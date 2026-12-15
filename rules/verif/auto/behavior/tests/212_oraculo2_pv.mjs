// v947 — oráculo 2: Puntos de Victoria (Core p.285-286 + FAQ Core p.286) recalculados desde el texto
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-puntos-victoria', 'Core p.285-286 + FAQ Core p.286 (Puntos de victoria)', 'destruida 100 %, huyendo 50 % (redondeo arriba), al 25 % o menos de su FU 50 % (FAQ), El Rey ha muerto +100, victoria con 100 PV más y aplastante al doble', () => { const r = run('vp.mjs'); ok(r.code === 0 && /357 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-400)); });
