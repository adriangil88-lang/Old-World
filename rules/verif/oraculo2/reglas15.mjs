// Oráculo 15 (v1015/v1016) — las 20 reglas del motor SIN encabezado propio en los libros (variantes de Odio/Indómito, sub-efectos de las Órdenes de Caballería,
// Timmm-berrr!, Carro, Chayal, Juicio). REDACCIÓN COMPLETA, cláusula a cláusula: cada regla se transcribe a mano como lista de cláusulas
// [regex del texto español del motor ↔ fragmentos literales del libro que la respaldan (fichero + frase)]. Se exige, en los dos sentidos:
//  1) cada fragmento del libro existe y los de una misma cláusula están cerca unos de otros;
//  2) cada cláusula declarada aparece en el texto del motor;
//  3) NO sobra texto: quitando del texto del motor todas las cláusulas declaradas y las palabras vacías no puede quedar ninguna palabra (lo no respaldado por el libro);
//  4) las cifras del texto del motor == las impresas (D3, D6, N+, N", ±N, enteros).
// Mutaciones: A (cambia una cifra), B (cambia una cláusula), C (fragmento inexistente), D (añade una frase inventada al texto del motor).
import fs from 'node:fs';
import { RULES } from '../../../app/js/data.js';
const R0 = new URL('../../', import.meta.url).pathname, MUT = process.env.MUT || '';
const norm = (t) => t.toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
const lines = {}; const L = (f) => (lines[f] ||= fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n').map(norm));
const IC = 'Gran Maestre, Maestre de Capítulo o unidad de Caballeros del Círculo Interior de la Orden';
const IC_EN = (o) => ['aj_empire.txt', 'circle knights belonging to the order of the ' + o];
const HATE = [[/Repite las tiradas para impactar falladas/, [['core.txt', 'any failed rolls to hit made against a hated']]], [/en la primera ronda de combate/, [['core.txt', 'enemy during the first round of combat.']]]];
// id: { nums: cifras impresas, c: [[regex ES, [[fichero, fragmento], …]], …] }
const T = {
  timber: { nums: ['0', 'D6', '1'], c: [[/Al quedar a 0 Heridas/, [['core.txt', 'reduced to zero wounds']]], [/el ganador de una tirada enfrentada elige uno de sus arcos \(frontal, lateral o trasero\)/, [['core.txt', 'roll-off chooses one of its arcs (front, flank or rear)']]], [/para que caiga sobre él/, [['core.txt', 'for it to']]], [/las unidades dentro de ese arco y en contacto de peana con este modelo sufren D6 impactos/, [['core.txt', 'within the chosen arc and in base'], ['core.txt', 'suffer d6 hits, each using the strength']]], [/con la Fuerza de este modelo y Penetración −1/, [['core.txt', 'characteristic of this model, with an ap of -1']]], [/después se retira el modelo del juego/, [['core.txt', 'are resolved, this model is removed from play']]]] },
  indom1: { nums: ['1'], c: [[/Reduce en 1/, [['new/leg_vampires.txt', 'indomitable (x)'], ['new/leg_vampires.txt', 'reduces the number of wounds'], ['new/leg_vampires.txt', 'by the number shown']]], [/las Heridas perdidas por Inestable/, [['new/leg_vampires.txt', 'unstable special rule']]]] },
  indom2: { nums: ['2'], c: [[/Reduce en 2/, [['new/leg_vampires.txt', 'indomitable (x)'], ['new/leg_vampires.txt', 'reduces the number of wounds'], ['new/leg_vampires.txt', 'by the number shown']]], [/las Heridas perdidas por Inestable/, [['new/leg_vampires.txt', 'unstable special rule']]]] },
  hatredDwarfs: { nums: [], c: [...HATE, [/contra Enanos/, [['rh.txt', 'hatred (dwarfs)']]]] },
  hatredOrcs: { nums: [], c: [...HATE, [/contra Orcos y Goblins/, [['aj_dwarfs.txt', 'hatred (orcs & goblins)']]]] },
  hatredChaos: { nums: [], c: [...HATE, [/contra Guerreros del Caos, Manadas de Bestias y modelos Daemónicos/, [['aj_empire.txt', 'hatred (warriors of chaos, beastmen brayherds & daemonic models)']]]] },
  hatredUndead: { nums: [], c: [...HATE, [/contra modelos No muertos/, [['aj_empire.txt', 'hatred (undead models)']]]] },
  hatredHeart: { nums: [], c: [...HATE, [/contra magos enemigos y Orcos y Goblins/, [['aj_empire.txt', 'hatred (enemy wizards, orcs & goblins)']]]] },
  chariot: { nums: ['D3', '1', '360'], c: [[/Perfil dividido \(carro, tripulación y bestias son un solo modelo\)/, [['core.txt', 'split profile (chariots): a chariot consists of several models'], ['core.txt', 'together making a single model']]], [/Ruedas herradas/, [['core.txt', 'iron shod wheels']]], [/el terreno difícil cuenta como peligroso/, [['core.txt', 'difficult terrain as dangerous terrain']]], [/los obstáculos lineales son intransitables/, [['core.txt', 'linear obstacles as impassable terrain']]], [/un 1 en el chequeo de Terreno peligroso cuesta D3 Heridas/, [['core.txt', 'rolls a 1 when making a dangerous terrain'], ['core.txt', 'loses d3 wounds']]], [/Ruedas que arrollan/, [['core.txt', 'churning wheels']]], [/solo se le puede unir un personaje que también tenga esta regla/, [['core.txt', 'can only be joined by a character that also has this']]], [/Plataforma de tiro/, [['core.txt', 'firing platform']]], [/visión de 360° para disparar y lanzar hechizos/, [['core.txt', '360° vision arc'], ['core.txt', 'purposes of shooting and casting spells']]]] },
  panther1: { nums: ['1'], c: [[/Puede repetir un único dado/, [['aj_empire.txt', 'may re-roll a single dice']]], [/que saque 1 natural/, [['aj_empire.txt', 'that rolls a natural 1 when making']]], [/en la tirada de carga/, [['aj_empire.txt', 'a charge roll, before discarding']]], [/antes de descartar dados/, [['aj_empire.txt', 'before discarding any dice that are required']]]] },
  pantherOnly: { nums: [], c: [[/Solo puede unirse a una unidad de la Orden de los Caballeros Pantera/, [['aj_empire.txt', 'may only join a unit that belongs to the'], ['aj_empire.txt', 'order of the knights panther.']]]] },
  juicioMW: { nums: ['2'], c: [[/Heridas múltiples \(2\)/, [['aj_empire.txt', 'judgement'], ['aj_empire.txt', 'multiple wounds (2)']]]] },
  wardNM6: { nums: ['6'], c: [[/Salvación especial 6\+/, [['aj_empire.txt', '6+ ward save against any wounds suffered that']]], [/contra heridas de ataques no mágicos/, [['aj_empire.txt', 'caused by a non-magical']]]] },
  wardFlame5: { nums: ['5'], c: [[new RegExp(IC), [['aj_empire.txt', 'in addition, a grand master, chapter master or unit of inner'], IC_EN('white wolf')]], [/salvación especial 5\+/, [['aj_empire.txt', '5+ ward save against any wounds suffered that']]], [/contra heridas de ataques con Ataques flamígeros/, [['aj_empire.txt', 'caused by an attack that has the flaming attacks']]]] },
  heartInit: { nums: ['1'], c: [[/\+1 Iniciativa/, [['aj_empire.txt', 'have +1 initiative']]], [/durante la primera ronda de cualquier combate/, [['aj_empire.txt', 'during the first round of any combat']]]] },
  heartOnly: { nums: [], c: [[/Solo se le pueden unir/, [['aj_empire.txt', 'can only be joined by a']]], [/un Gran Maestre o un Maestre de Capítulo de la Orden del Corazón Ardiente/, [['aj_empire.txt', 'grand master or chapter master'], ['aj_empire.txt', 'belonging to the order of the fiery heart, a lector of']]], [/un Lector de Sigmar o un Sacerdote de Sigmar/, [['aj_empire.txt', 'a lector of'], ['aj_empire.txt', 'sigmar or a priest of sigmar']]]] },
  rr1HitC: { nums: ['1'], c: [[new RegExp(IC), [['aj_empire.txt', 'in addition, a grand master, chapter master or unit of inner'], IC_EN('fiery heart')]], [/repite los 1 naturales para impactar/, [['aj_empire.txt', 'may re-roll any rolls to hit or to wound of a natural 1']]], [/en la Fase de Combate/, [['aj_empire.txt', 'made during the combat phase']]]] },
  rr1WoundC: { nums: ['1'], c: [[new RegExp(IC), [['aj_empire.txt', 'in addition, a grand master, chapter master or unit of inner'], IC_EN('fiery heart')]], [/repite los 1 naturales para herir/, [['aj_empire.txt', 'may re-roll any rolls to hit or to wound of a natural 1']]], [/en la Fase de Combate/, [['aj_empire.txt', 'made during the combat phase']]]] },
  sunCR: { nums: ['1'], c: [[new RegExp(IC), [['aj_empire.txt', 'in addition, a grand master, chapter master or unit of inner'], IC_EN('blazing sun')]], [/puede reclamar \+1 punto de resultado de combate/, [['aj_empire.txt', 'may claim an additional bonus of +1 combat result point']]], [/al calcularlo en un turno en que carga/, [['aj_empire.txt', 'when calculating its combat result during a turn in which it']]], [/\(no acumulable\)/, [['aj_empire.txt', 'this bonus is not cumulative']]]] },
  chayal: { nums: ['2', '3', '1'], c: [[/Arma a dos manos/, [['new/aj_highelves.txt', 'killing blow, requires two hands']]], [/F\+2, Penetración −3/, [['new/aj_highelves.txt', 'chayal combat s+2 -3']]], [/Golpe mortal/, [['new/aj_highelves.txt', 'killing blow']]], [/el portador repite los 1 naturales para impactar/, [['new/aj_highelves.txt', 'the wielder of chayal may re-roll any rolls to hit of a natural 1']]], [/durante la fase de Combate/, [['new/aj_highelves.txt', 'combat phase.']]]] },
};
const STOP = new Set('de la el los las y o a en un una que se le su sus por con del al es son para este esta ese esa uno sobre ella él lo'.split(' '));
const nums = (t) => (t.replace(/[−–]/g, '-').match(/\bD[36]\b|\d+/g) || []);
let bad = [], n = 0, frag = 0, cls = 0;
for (const id of Object.keys(T)) {
  n++; const { nums: pr, c } = T[id]; let eng = RULES[id]?.[1]; if (eng == null) { bad.push(`${id}: no existe en el motor`); continue; }
  if (MUT === 'A' && id === 'sunCR') eng = eng.replace('+1', '+2');
  if (MUT === 'B' && id === 'wardFlame5') eng = eng.replace(/flamígeros/i, 'fríos');
  if (MUT === 'D' && id === 'panther1') eng += ' Además, ignora el pánico.';
  const C = c.map(([r, f]) => [r, MUT === 'C' && id === 'panther1' ? [...f, ['aj_empire.txt', 'fragmento que no existe en ningun libro']] : f]);
  let rest = eng;
  for (const [r, fr] of C) {
    cls++;
    if (!r.test(eng)) { bad.push(`${id}: al texto del motor le falta la cláusula ${r}`); continue; }
    rest = rest.replace(new RegExp(r.source, 'g'), ' ');
    // fragmentos: cada uno existe; los del mismo fichero, cerca del primero (cualquier aparición vale)
    const f0 = fr[0], Lf = L(f0[0]); const occ = []; Lf.forEach((l, i) => { if (l.includes(f0[1])) occ.push(i); });
    if (!occ.length) { bad.push(`${id}: «${f0[1]}» no está en ${f0[0]}`); continue; }
    let ok = false, why = '';
    for (const o of occ) { const miss = fr.slice(1).filter(([f, t]) => { const Lg = L(f); for (let i = Math.max(0, o - 40); i < Math.min(Lg.length, o + 60); i++) if (Lg[i].includes(t)) return false; return true; }); if (!miss.length) { ok = true; break; } why = miss[0][1]; }
    if (ok) frag++; else bad.push(`${id}: el fragmento «${why}» no está cerca de «${f0[1]}»`);
  }
  const left = rest.replace(/[^\p{L}\p{N}+°]+/gu, ' ').split(' ').filter((w) => w && !STOP.has(w.toLowerCase()) && !/^[+\d]/.test(w));
  if (left.length) bad.push(`${id}: texto del motor sin respaldo en una cláusula declarada: «${left.join(' ')}»`);
  const e = nums(eng), want = new Set(pr);
  for (const w of pr) if (!e.includes(w)) bad.push(`${id}: el libro imprime ${w} y el texto del motor no lo trae`);
  for (const x of new Set(e)) if (!want.has(x)) bad.push(`${id}: el texto del motor trae ${x}, que no está entre las cifras impresas [${pr.join(',')}]`);
}
console.log(`Oráculo 15 (redacción completa de variantes y sub-efectos): ${n} reglas · ${cls} cláusulas · ${frag} con sus fragmentos del libro localizados · ${bad.length} discrepancias`);
for (const b of bad) console.log('FALLO ' + b);
console.log('LÍMITES: cláusulas y fragmentos transcritos a mano (20 reglas, ' + cls + ' cláusulas); el vínculo cláusula↔fragmento lo fija la transcripción, no el análisis lingüístico; los objetivos de «Odio (X)» se contrastan con la cita del libro, y a qué unidades se asigna cada regla lo audita el oráculo de composición, no este.');
process.exitCode = bad.length ? 1 : 0;
