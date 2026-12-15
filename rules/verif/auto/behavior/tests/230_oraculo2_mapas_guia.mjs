// v958 — oráculo 2: mapas de despliegue de la Guía de juego igualado leídos de las imágenes del PDF
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || '') + String(e.stderr || ''), code: e.status || 1 }; } };
T('oraculo2-mapas-guia', 'Guía de juego igualado p.20-26 y p.40 (mapas)', 'Zonas de despliegue de Field of Glory, King of the Hill, Drawn Battlelines, Close Quarters, Chance Encounter (círculo de 18"), Encirclement y The Old Outpost (banda de 9") coinciden con los mapas', () => { const r = run('escenarios3.mjs'); ok(r.code === 0 && /escenarios3: \d+ comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
