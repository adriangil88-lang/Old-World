// Oráculo 15 (v1014) — las 20 reglas del motor SIN encabezado propio en los libros (variantes de Odio/Indómito y sub-efectos de las Órdenes de Caballería,
// Timmm-berrr!, Carro, Chayal, Juicio). Independiente de los Oráculos 12/14: cada regla lleva, TRANSCRITO A MANO, (a) los fragmentos literales del libro que la
// respaldan (todos deben existir, cerca unos de otros, en el fichero indicado), (b) las cifras impresas y (c) las palabras clave que el texto en español del motor
// debe contener. Se comprueba: fragmentos en el libro · cifras del motor == cifras impresas (en los dos sentidos) · palabras clave. Mutaciones: MUT=A (cambia una cifra), B (borra una palabra clave), C (fragmento inexistente).
import fs from 'node:fs';
import { RULES } from '../../../app/js/data.js';
const R0 = new URL('../../', import.meta.url).pathname, MUT = process.env.MUT || '';
const norm = (t) => t.toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
const lines = {}; const L = (f) => (lines[f] ||= fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n').map(norm));
// id: [fichero, [fragmentos del libro], [cifras impresas (strings)], [regex de palabras clave en el texto ES]]
const T = {
  timber: ['core.txt', ['timmm-berrr!', 'roll-off chooses one of its arcs', 'suffer d6 hits, each using the strength', 'ap of -1'], ['D6', '1', '0'], [/arco/i, /impactos/i, /Fuerza/i]],
  indom1: ['new/leg_vampires.txt', ['indomitable (x)', 'reduces the number of wounds', 'unstable special rule by the number shown'], ['1'], [/Inestable/i, /Reduce en 1\b/i]],
  indom2: ['new/leg_vampires.txt', ['indomitable (x)', 'reduces the number of wounds', 'unstable special rule by the number shown'], ['2'], [/Inestable/i, /Reduce en 2\b/i]],
  hatredDwarfs: ['rh.txt', ['hatred (dwarfs)'], [], [/Enanos/i, /primera ronda/i, /repite/i]],
  hatredOrcs: ['aj_dwarfs.txt', ['hatred (orcs & goblins)'], [], [/Orcos y Goblins/i, /primera ronda/i, /repite/i]],
  hatredChaos: ['aj_empire.txt', ['hatred (warriors of chaos, beastmen brayherds & daemonic models)'], [], [/Guerreros del Caos/i, /Manadas de Bestias/i, /Dae?mónic/i]],
  hatredUndead: ['aj_empire.txt', ['hatred (undead models)'], [], [/No muertos/i]],
  hatredHeart: ['aj_empire.txt', ['hatred (enemy wizards, orcs & goblins)'], [], [/magos enemigos/i, /Orcos y Goblins/i]],
  chariot: ['core.txt', ['iron shod wheels', 'difficult terrain as dangerous terrain', 'linear obstacles as impassable terrain', 'loses d3 wounds', 'rolls a 1 when making a dangerous terrain', 'can only be joined by a character that also has this', '360° vision arc'], ['D3', '1', '360'], [/Perfil dividido/i, /terreno difícil/i, /peligroso/i, /obstáculos lineales/i, /intransitables/i, /solo se le puede unir/i, /personaje/i]],
  panther1: ['aj_empire.txt', ['may re-roll a single dice that rolls a natural 1 when making', 'before discarding any dice that are required'], ['1'], [/Repetir|Puede repetir/i, /1 natural/i, /carga/i, /antes de descartar/i]],
  pantherOnly: ['aj_empire.txt', ['may only join a unit that belongs to the', 'order of the knights panther.'], [], [/Solo/i, /Pantera/i]],
  juicioMW: ['aj_empire.txt', ['judgement', 'multiple wounds (2)'], ['2'], [/Heridas múltiples/i]],
  wardNM6: ['aj_empire.txt', ['6+ ward save against any wounds suffered that', 'caused by a non-magical'], ['6'], [/Salvación especial/i, /no mágicos/i]],
  wardFlame5: ['aj_empire.txt', ['5+ ward save against any wounds suffered that', 'flaming attacks'], ['5'], [/Salvación especial/i, /flamígeros/i]],
  heartInit: ['aj_empire.txt', ['+1 initiative during the first round of any combat'], ['1'], [/Iniciativa/i, /primera ronda/i]],
  heartOnly: ['aj_empire.txt', ['can only be joined by a grand master or chapter master', 'belonging to the order of the fiery heart, a lector of'], [], [/Gran Maestre/i, /Maestre/i, /Lector de Sigmar/i, /Sacerdote de Sigmar/i]],
  rr1HitC: ['aj_empire.txt', ['may re-roll any rolls to hit or to wound of a natural 1', 'during the combat phase'], ['1'], [/impactar/i, /1 naturales/i, /Fase de Combate/i]],
  rr1WoundC: ['aj_empire.txt', ['may re-roll any rolls to hit or to wound of a natural 1', 'during the combat phase'], ['1'], [/herir/i, /1 naturales/i, /Fase de Combate/i]],
  sunCR: ['aj_empire.txt', ['additional bonus of +1 combat result point', 'charges. this bonus is not cumulative'], ['1'], [/\+1 punto de resultado de combate/i, /carga/i, /no acumulable/i]],
  chayal: ['new/aj_highelves.txt', ['chayal', 'combat s+2', 'killing blow, requires two hands', 'may re-roll any rolls to hit of a natural 1 made during the'], ['2', '3', '1'], [/F\+2/i, /FP −3|FP -3/i, /Golpe mortal/i, /1 naturales/i, /Combate/i]],
};
const nums = (t) => (t.replace(/\bD(3|6)\b/g, ' D$1 ').replace(/[−–]/g, '-').match(/\bD[36]\b|\b\d+\b/g) || []).filter((x) => !/^[A-Z]/.test(x) || true);
let bad = [], n = 0, frag = 0;
const ids = Object.keys(T);
for (const id of ids) {
  n++; const [file, fr0, pr0, kw0] = T[id]; let fr = [...fr0], pr = [...pr0], kw = [...kw0];
  const txt = RULES[id]?.[1]; if (txt == null) { bad.push(`${id}: no existe en el motor`); continue; }
  let eng = txt;
  if (MUT === 'A' && id === 'sunCR') eng = eng.replace('+1', '+2');
  if (MUT === 'B' && id === 'wardFlame5') eng = eng.replace(/flamígeros/i, 'frios');
  if (MUT === 'C' && id === 'panther1') fr.push('fragmento que no existe en ningun libro');
  // (a) fragmentos
  const Lf = L(file); const occ = []; Lf.forEach((l, i) => { if (l.includes(fr[0])) occ.push(i); }); let ok = false, why = occ.length ? '' : `«${fr[0]}» no está en ${file}`;
  for (const first of occ) { const miss = fr.slice(1).filter((f) => { for (let i = Math.max(0, first - 40); i < Math.min(Lf.length, first + 60); i++) if (Lf[i].includes(f)) return false; return true; }); if (!miss.length) { ok = true; break; } why = `el fragmento «${miss[0]}» no está cerca de «${fr[0]}» en ${file}`; }
  if (!ok) bad.push(`${id}: ${why}`);
  if (ok) frag++;
  // (b) cifras en los dos sentidos
  const e = nums(eng).map((x) => x.replace(/^D/, 'D')), want = new Set(pr);
  for (const w of pr) if (!e.includes(w)) bad.push(`${id}: el libro imprime ${w} y el texto del motor no lo trae («${eng.slice(0, 90)}»)`);
  for (const x of e) if (!want.has(x)) bad.push(`${id}: el texto del motor trae ${x} que no está entre las cifras impresas [${pr.join(',')}]`);
  // (c) palabras clave
  for (const k of kw) if (!k.test(eng)) bad.push(`${id}: al texto del motor le falta ${k}`);
}
console.log(`Oráculo 15 (variantes y sub-efectos sin encabezado propio): ${n} reglas · ${frag} con todos sus fragmentos del libro localizados · ${bad.length} discrepancias`);
for (const b of bad) console.log('FALLO ' + b);
console.log(`LÍMITES: la transcripción de fragmentos, cifras y palabras clave es manual (20 reglas); no se comprueba la redacción completa del texto en español, solo cifras, palabras clave y la existencia de la cita en el libro; las variantes «Odio (X)» no llevan cifras, y la lista de objetivos se contrasta con la cita literal del libro.`);
process.exitCode = bad.length ? 1 : 0;
