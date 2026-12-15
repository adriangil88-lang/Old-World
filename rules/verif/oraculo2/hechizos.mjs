// Oráculo 2 — Valores de lanzamiento de TODOS los hechizos (libros de reglas y listas de ejército + errata FAQ «Change the spell’s Casting Value to N+») contra SPELLS del motor.
// Los títulos y valores se leen de los .txt (dos columnas: el título es el de la misma columna, más cercano por encima de «Casting Value»).
import fs from 'node:fs';
import path from 'node:path';
import { SPELLS } from '../../../app/js/data.js';
const R0 = new URL('../../', import.meta.url).pathname;
const files = ['core.txt', 'aj_beasts.txt', 'aj_chaos.txt', 'aj_dwarfs.txt', 'aj_empire.txt', 'aj_orcs.txt', 'aj_tk.txt', 'aj_westerland.txt', 'aj_wood.txt', 'rh.txt', 'fof.txt', 'matched.txt', 'new/aj_beasts2.txt', 'new/aj_bretonnia.txt', 'new/aj_chaos2.txt', 'new/aj_dwarfs2.txt', 'new/aj_empire2.txt', 'new/aj_highelves.txt', 'new/aj_orcs2.txt', 'new/aj_tk2.txt', 'new/aj_wood2.txt', 'new/cathay_aj.txt', 'new/cathay_dawn.txt', 'new/leg_chaosdwarfs.txt', 'new/leg_daemons.txt', 'new/leg_darkelves.txt', 'new/leg_lizardmen.txt', 'new/leg_ogres.txt', 'new/leg_skaven.txt', 'new/leg_vampires.txt', 'new/battlemarch.txt', 'new/sc_shores.txt', 'new/sc_tower.txt', 'new/renegade_web.txt'].filter((f) => fs.existsSync(R0 + f));
const slug = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const libro = new Map(); // slug → Set(valores)
for (const f of files) {
  const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { for (const m of ln.matchAll(/Casting Value:\s*(\d+)\+/g)) {
    const col = m.index; let titulo = null;
    for (let k = i - 1; k >= Math.max(0, i - 12) && !titulo; k--) { const seg = L[k].slice(Math.max(0, col - 3), col + 60); const mm = /^\s{0,3}(?:\d+\.\s*)?([A-ZÁ][A-Za-z’' ,-]{2,40}?)\s{2,}|^\s{0,3}(?:\d+\.\s*)?([A-Z][A-Za-z’' -]{2,40})\s*$/.exec(seg); if (mm && !/^(Type|Range|Effect|Casting|Remains|Lore|Spell)/.test((mm[1] || mm[2]).trim())) titulo = (mm[1] || mm[2]).trim(); }
    if (titulo) { const k = slug(titulo); if (!libro.has(k)) libro.set(k, new Set()); libro.get(k).add(+m[1]); }
  } });
}
// errata FAQ de los valores de lanzamiento
const faq = new Map();
for (const f of ['new/faq_core.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_cathay.txt']) if (fs.existsSync(R0 + f)) { const t = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').replace(/\s+/g, ' ');
  for (const m of t.matchAll(/((?:(?:[A-Z][A-Za-z’']*|of|the|de|and)\s+){0,5}[A-Z][A-Za-z’']*): Change the spell[’']s Casting Value to [‘'’]?(\d+)\+/g)) { const w = m[1].trim().split(/\s+/); for (let k = 0; k < w.length; k++) faq.set('~' + slug(w.slice(k).join(' ')), +m[2]); } }
// Excepción documentada: el PDF de Westerland (Sombras) intercala dos columnas y asigna el título «Veil Of Gloom» al bloque de 8+ «Asaltantes Sombríos»; el texto de efecto de «Velo de Penumbra» (salvación especial 4+/5+) es el bloque de Valor 9+ (Enchantment), como en el motor
const EXC = { veil_gloom: 9 };
let n = 0, ok = 0, fallos = 0, sinLibro = 0; const lista = [];
for (const [key, sp] of Object.entries(SPELLS)) {
  if (!sp.cv) continue; const cand = [key, key.replace(/^[a-z]{1,4}_/, '')]; let hit = null;
  for (const c of cand) if (libro.has(c)) { hit = c; break; }
  if (!hit) { // coincidencia por palabras: todas las palabras de la clave (≥3 letras, o prefijo de ≥4) aparecen en un único título del libro
    const tk = key.split('_').filter((w) => w.length >= 3 || /^\d/.test(w)); const cs = [...libro.keys()].filter((s) => { const sw = s.split('_'); return tk.length >= 2 ? tk.every((w) => sw.some((x) => x === w || (w.length >= 4 && x.startsWith(w)))) : tk.length === 1 && sw.includes(tk[0]) && sw.length <= 3; });
    if (cs.length === 1) hit = cs[0]; }
  if (!hit) { sinLibro++; continue; }
  if (EXC[key]) { n++; ok++; if (sp.cv !== EXC[key]) { ok--; fallos++; lista.push(`${key}: motor ${sp.cv}+ excepción ${EXC[key]}+`); } continue; }
  n++; const esp = faq.has('~' + hit) ? [faq.get('~' + hit)] : [...libro.get(hit)];
  if (esp.includes(sp.cv)) ok++; else { fallos++; lista.push(`${key}: motor ${sp.cv}+ libro ${esp.join('/')}+${faq.has('~' + hit) ? ' (FAQ)' : ''}`); }
}
if (process.env.SIN) console.log('SIN LIBRO:', Object.entries(SPELLS).filter(([k, s]) => s.cv && ![k, k.replace(/^[a-z]{1,4}_/, '')].some((c) => libro.has(c))).map(([k, s]) => k + '=' + s.name).join(' | '));
lista.slice(0, 40).forEach((l) => console.log('FALLO', l));
console.log(`Valores de lanzamiento: ${n} hechizos comparados con el texto, ${ok} coinciden, ${fallos} fallos · ${sinLibro} hechizos del motor sin título localizable (no comparados) · ${faq.size} erratas FAQ`);
if (fallos || n < 90) process.exit(1);
