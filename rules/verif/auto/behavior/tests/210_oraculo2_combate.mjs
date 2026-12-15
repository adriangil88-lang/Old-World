// v947 — oráculo 2: resultado de combate (Core p.151-153, tabla de tipos p.105, FAQ p.101/190) y prueba de ruptura (Core p.154) recalculados desde el texto del libro
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-combate-ruptura', 'Core p.152-154 (resultado de combate y prueba de ruptura)', 'marcador (filas, estandarte, flanco/retaguardia, Orden de combate, Infantería masiva, Disrupción) y ruptura (natural > Ld, retrocede en buen orden, doble 1) para Ld 4-10 × 36 tiradas × 9 escenarios', () => { const r = run('combate.mjs'); ok(r.code === 0 && /Marcadores comprobados: 9/.test(r.out) && /fallan 0/.test(r.out), r.out.slice(-400)); });
