// v947 — oráculo 2: Chequeo de Liderazgo y Reagrupar (Core p.97, «Rally Fleeing Units», Insurmountable Losses, Steadying Rhythm p.201) recalculados desde el texto
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-moral-reagrupar', 'Core p.97 / p.114 / p.201 (reagrupar)', 'Ld 2-10 × 12 proporciones de bajas × con/sin músico × 36 tiradas: 2D6 ≤ Ld, doble 6 siempre falla, doble 1 siempre pasa, −1 Ld por debajo de la mitad, solo doble 1 por debajo de un cuarto, +1 Ld con músico (máx. 10)', () => { const r = run('moral.mjs'); ok(r.code === 0 && /7776 combinaciones comprobadas, 0 fallos/.test(r.out), r.out.slice(-400)); });
