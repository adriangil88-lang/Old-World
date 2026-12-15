// v947 — oráculo 2: valores de lanzamiento de todos los hechizos con título localizable en el texto (libros + errata FAQ)
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-valores-lanzamiento', 'Libros de reglas + erratas FAQ de valor de lanzamiento', '158 hechizos del motor (todos) comparados con el valor de lanzamiento del texto del libro/lista de ejército, con las erratas FAQ «Change the spell’s Casting Value» aplicadas', () => { const r = run('hechizos.mjs'); ok(r.code === 0 && /158 hechizos comparados con el texto, 158 coinciden, 0 fallos · 0 hechizos del motor sin título/.test(r.out), r.out.slice(-500)); });
