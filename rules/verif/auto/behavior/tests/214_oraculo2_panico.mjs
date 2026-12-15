// v947 — oráculo 2: Pánico, Miedo y Terror recalculados desde el texto del libro
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-panico-miedo-terror', 'Core p.160-161 / Miedo y Terror', 'bajas graves (>25 % de la FU, retrocede si queda más de la mitad, si no huye), amigo destruido/en huida a 6" con FU 5+, Miedo al cargar, Terror al ser cargado, Ld 2D6 (doble 6 falla, doble 1 pasa); Terror −1 Ld en la ruptura', () => { const r = run('panico.mjs'); ok(r.code === 0 && /671 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
