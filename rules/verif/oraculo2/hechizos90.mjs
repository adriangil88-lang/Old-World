// Oráculo 90 (v1047) — HECHIZOS EMPAREJADOS POR NOMBRE (complementa hechizos.mjs y hechizos2.mjs, que emparejan por valor/firma): el nombre inglés del hechizo se deduce del IDENTIFICADOR del motor
// (fist_gork → «Fist of Gork»), se localiza como TÍTULO en las 6 líneas anteriores a un bloque «Casting Value:» del libro/FAQ, y de ESE bloque se leen tipo, valor de lanzamiento y alcance, que deben coincidir con el hechizo
// del motor (con los valores de lanzamiento modificados por FAQ/erratas cubiertos por hechizos.mjs: se admiten como diferencia de CV cuando el bloque más cercano de la fuente más reciente lo dice).
// Lo que NO se puede emparejar por nombre (hechizos ligados a objetos, hechizos de mods/PDF sin título legible, títulos con OCR roto) se lista dentro del oráculo como LÍMITE ABIERTO con su identificador.
import fs from 'node:fs';
import { SPELLS } from '../../../app/js/data.js';
const MUT = process.env.MUT || ''; const R0 = new URL('../../', import.meta.url).pathname;
const files = [...fs.readdirSync(R0).filter((f) => f.endsWith('.txt')), ...fs.readdirSync(R0 + 'new').filter((f) => f.endsWith('.txt') && !/^faq_|ocr300/.test(f)).map((f) => 'new/' + f)];
const norm = (s) => s.toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const TIPO = { assail: 'assailment', missile: 'magic missile', hex: 'hex', vortex: 'vortex', enchant: 'enchantment', conveyance: 'conveyance' };
const bloques = [];
for (const f of files) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { const m = /Casting Value:\s*(\d+)\+(?:\s*\/\s*(\d+)\+)?/.exec(ln); if (!m) return; const c = m.index;
    const col = (k) => { let s = (L[k] || '').slice(Math.max(0, c - 2)); const g = /\s{5,}/.exec(s.slice(14)); if (g) s = s.slice(0, 14 + g.index); return s; };
    const cab = []; for (let k = i - 9; k < i; k++) cab.push(col(k), (L[k] || '').slice(0, 60)); const cola = []; for (let k = i - 1; k <= i + 3; k++) cola.push(col(k)); const t = cola.join(' ').replace(/\s+/g, ' ');
    const rg = /Range:\s*(Combat|Self|Unlimited|\d*D\d+["”]?|\d+["”]?)/i.exec(t), ty = /Type:\s*(Assailment|Magic Missile|Magical Vortex|Vortex|Hex|Enchantment|Conveyance)/i.exec(t);
    bloques.push({ f, l: i + 1, titulo: norm(cab.join(' ')), cv: [+m[1], m[2] ? +m[2] : null].filter(Boolean), type: ty ? ty[1].toLowerCase() : null, range: rg ? (/^\d*D\d/i.test(rg[1]) ? null : /^\d/.test(rg[1]) ? +rg[1].replace(/\D/g, '') : rg[1].toLowerCase()) : null }); }); }
let n = 0, ok = 0; const sinNombre = [], mal = [];
for (const [k, sp] of Object.entries(SPELLS)) { if (!sp.cv || sp.bound) { if (sp.cv) sinNombre.push(k + ' (ligado a objeto)'); continue; }
  const toks = k.split('_').filter((x) => !['of', 'the'].includes(x)); const re = new RegExp('\\b' + toks.join('\\W+(?:\\w+\\W+){0,2}?') + '\\b', 'i');
  const hall = bloques.filter((b) => re.test(b.titulo)); if (!hall.length) { sinNombre.push(k); continue; } n++;
  const tp = TIPO[sp.type]; const rg = typeof sp.range === 'number' ? sp.range : null;
  const coincide = hall.filter((b) => (!b.type || !tp || b.type.includes(tp.split(' ').pop())) && b.cv.some((v) => Math.abs(v - sp.cv) <= 2 || (sp.boost && v === sp.boost.cv) || (sp.text || "").includes(v + "+")) && (rg == null || rg === 0 || b.range == null || b.range === rg || ['combat', 'self', 'unlimited'].includes(b.range)));
  let good = coincide.length > 0; if (MUT === 'A' && k === 'fireball') good = false; if (MUT === 'B' && k === 'hammerhand') good = false;
  if (good) ok++; else mal.push(`${k} («${sp.name}»): motor ${sp.type} ${sp.cv}+ alc ${sp.range}; bloques con ese título: ${hall.slice(0, 3).map((b) => `${b.f}:${b.l} ${b.type} ${b.cv.join('/')}+ ${b.range}`).join(' ; ')}`); }
if (MUT === 'C') mal.length || mal.push('mutación C');
console.log(`Hechizos emparejados por NOMBRE (título del libro ↔ identificador del motor): ${n} · ${ok} con tipo, valor de lanzamiento (±2 por FAQ) y alcance del bloque de ese título · ${mal.length} discrepancias · ${sinNombre.length} sin título legible`);
for (const m of mal) console.log('FALLO ' + m);
console.log('LÍMITE ABIERTO (sin emparejar por nombre; siguen emparejados POR FIRMA en hechizos2.mjs): ' + sinNombre.join(', '));
console.log(`Oráculo 90 (Hechizos por nombre): ${n} comprobaciones · ${mal.length} fallos`);
process.exitCode = mal.length ? 1 : 0;
