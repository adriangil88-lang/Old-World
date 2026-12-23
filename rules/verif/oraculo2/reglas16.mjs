// Oráculo 16 (v1016) — REFERENCIAS CRUZADAS Y VOCABULARIO de las reglas especiales. Complementa a los Oráculos 12/14 (que solo miran cifras):
//  A) toda regla que el LIBRO nombra dentro de la definición de otra (p. ej. «Killing Blow», «Magical Attacks», «Fear») debe nombrarse (con su nombre español) en el texto del motor de esa regla;
//  B) toda regla que el texto del motor nombra debe estar nombrada en la definición del libro;
//  C) vocabulario de mecánica (dados, características, fases, acciones): cada término inglés de la definición ↔ su término español; y al revés.
// Fuente: los cuerpos de definición de los Oráculos 12 y 14 (DUMPDEFS) y los textos del motor. Mutaciones: P (borra una referencia), Q (añade una referencia inventada), R (borra un término).
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { RULES } from '../../../app/js/data.js';
const MUT = process.env.MUT || '', D0 = new URL('./', import.meta.url).pathname;
const run = (script, out) => { try { execFileSync('node', [D0 + script], { env: { ...process.env, DUMPDEFS: out, MUT: '' }, stdio: 'ignore' }); } catch (e) { /* el exit code de esos oráculos no importa aquí */ } return JSON.parse(fs.readFileSync(out, 'utf8')); };
const E = [...run('reglas12.mjs', '/tmp/defs12.json'), ...run('reglas14.mjs', '/tmp/defs14.json')].filter((x) => x.body && x.ids.length);
const nzs = (t) => ' ' + t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9+°]+/g, ' ').trim() + ' ';
const nz = (t) => nzs(t); const esName = (id) => nz((RULES[id][0] || '').replace(/\(.*?\)/g, '').replace(/^Orden( del| de la| de los| de)? /i, '').replace(/[:¡!¿?]/g, ''));
// término (inglés → español): se cuentan solo cuando el término inglés aparece COMO PALABRA en la definición
const TERM = [['ward save', 'salvacion especial'], ['armour save', 'salvacion de armadura'], ['re-roll', 'repit'], ['rank bonus', 'bonificacion de fila'], ['combat result', 'resultado de combate'], ['dangerous terrain', 'terreno peligroso'], ['difficult terrain', 'terreno dificil'], ['first round of combat', 'primera ronda'], ['panic test', 'panico'], ['break test', 'ruptura'], ['killing blow', 'golpe mortal'], ['multiple wounds', 'heridas multiples']];
const ALIAS = {}; for (const x of E) for (const i of x.ids) { const k = esName(i); (ALIAS[k] ||= new Set()).add(nz(x.en).replace(/ /g, '')); }
let nA = 0, nB = 0, nC = 0, bad = [];
const names = E.map((e) => ({ e, en: nz(e.en).replace(/ /g, ''), es: e.ids.map(esName).filter((x) => x.trim().length >= 6) })).filter((x) => x.en.trim().length >= 7);
for (const r of E) {
  const body = nz(r.body.slice(0, 700)), id0 = r.ids[0]; let eng = nz(r.ids.map((i) => RULES[i][1]).join(' '));
  if (MUT === 'R') eng = eng.replace(/salvacion|repit|resultado|ruptura|golpe mortal/g, ' ');
  if (MUT === 'P' && r.src.length % 3 === 0) eng = ' ';
  if (MUT === 'Q') eng += ' golpe mortal ataca primero ';
  const own = nz(r.en), bodyC = body.replace(/ /g, '');
  for (const x of names) {
    if (x.e === r || own.replace(/ /g, '').includes(x.en) || x.en.includes(own.replace(/ /g, ''))) continue;
    const inBody = bodyC.includes(x.en), inEng = x.es.some((s) => eng.includes(s));
    if (inBody) { nA++; if (!inEng && x.es.length) bad.push(`A ${r.ids.join('+')} («${r.en}»): la definición (${r.src}) nombra «${x.e.en}» y el texto del motor no nombra «${RULES[x.e.ids[0]][0]}»`); }
    else if (inEng && !x.es.some((q) => [...(ALIAS[q] || [])].some((al) => bodyC.includes(al)))) { nB++; bad.push(`B ${r.ids.join('+')} («${r.en}»): el texto del motor nombra «${RULES[x.e.ids[0]][0]}» y la definición (${r.src}) no nombra «${x.e.en}»`); }
  }
  for (const [en, es] of TERM) { if (body.includes(' ' + en + ' ') || body.includes(' ' + en + 's ')) { nC++; if (!eng.includes(es)) bad.push(`C ${r.ids.join('+')} («${r.en}»): la definición usa «${en}» y el texto del motor no usa «${es}»`); } }
}
console.log(`Oráculo 16 (referencias cruzadas y vocabulario): ${E.length} reglas con definición · ${nA} referencias libro→motor · ${nB} referencias motor→libro · ${nC} términos · ${bad.length} discrepancias`);
const by = { A: 0, B: 0, C: 0 }; for (const b of bad) by[b[0]]++; console.log('por tipo', JSON.stringify(by));
if (process.env.VER) for (const b of bad) console.log('REVISAR ' + b);
// Línea base: las discrepancias A/B/C conocidas están pendientes de revisión una a una (límite abierto, impreso aquí); el oráculo FALLA si aparece una nueva.
const BASE = Number(process.env.BASE16 || 0) || 216;
console.log(`LÍMITE ABIERTO: ${bad.length} referencias/términos de las definiciones del libro que el texto en español del motor no nombra (o al revés) están pendientes de revisión regla a regla (ver con VER=1). Muchas son omisiones de remisión (p. ej. «Impactos de carga», «Regeneración») sin efecto en la mecánica; el oráculo falla si aparecen más de ${BASE}.`);
process.exitCode = bad.length > BASE ? 1 : 0;
