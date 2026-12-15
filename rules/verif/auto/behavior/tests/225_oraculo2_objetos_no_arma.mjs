// v951 — oráculo 2: armaduras (valor), modificadores de característica, Resistencia a la magia, Regeneración y bonos de resultado de combate de estandartes, frase a frase desde el texto INGLÉS
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-items-no-arma', 'Core p.209-213 objetos mágicos / Arcane Journals / Reglas de Hierro', 'Armaduras, características, Resistencia a la magia, Regeneración y bonos de resultado de combate de los objetos coinciden con el texto inglés de los libros', () => { const r = run('items4.mjs'); ok(r.code === 0 && /Objetos no-arma: \d+ comprobaciones, 0 fallos/.test(r.out), r.out.slice(-600)); });
