// v947 — oráculo 2: lanzamiento y dispersión (Core p.108-111 + FAQ Core p.108/110) recalculados desde el texto
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-magia-lanzar-dispersar', 'Core p.108-111 + FAQ Core p.108/110 (lanzar y dispersar)', 'Nivel 1-4 × 36 tiradas: resultado = 2D6 + Nivel/2 (arriba) ≥ valor leído del libro; doble 6 siempre se lanza y no se puede dispersar; doble 1 pifia; dispersión > resultado, doble 6 desata, doble 1 supera en el Arte', () => { const r = run('magia.mjs'); ok(r.code === 0 && /864 combinaciones comprobadas, 0 fallos/.test(r.out) && /Dispersión: 720/.test(r.out), r.out.slice(-400)); });
