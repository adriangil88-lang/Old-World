// Oráculo 13 (v1011) — TEXTO de efecto de cada objeto mágico/estandarte/arma/armadura/talismán/arcano/mejora del motor contra su bloque impreso.
// Localiza cada objeto SOLO por su nombre inglés (como el Oráculo 8), toma el bloque de SU columna (cabecera «….NN points» → siguiente cabecera) y exige:
//  (adelante) todo número del texto del motor (dados, «N+», «N"», ±N, enteros ≤ 99 que no sean el coste) está en alguno de los bloques del objeto o en la FAQ/errata;
//  (inverso)  todo «N+», «N"», ±N, dado del bloque impreso está en el texto del motor.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { DATA, SRC_FILES, src } = L; const R = new URL('../../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const nt = (t) => t.replace(/[−–]/g, '-').replace(/[”“]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\b1D(\d)/g, 'D$1');
const FAQ = nt(['new/web_v907.txt', 'new/web_v910.txt', 'new/web_v911.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_core.txt', 'new/faq_cathay.txt'].filter((f) => fs.existsSync(R + 'rules/' + f)).map((f) => fs.readFileSync(R + 'rules/' + f, 'utf8')).join('\n'));
const files = [...new Set([...SRC_FILES, 'core.txt', 'aj_beasts.txt', 'aj_chaos.txt', 'aj_dwarfs.txt', 'aj_empire.txt', 'aj_orcs.txt', 'aj_tk.txt', 'aj_westerland.txt', 'aj_wood.txt'])].filter((f) => fs.existsSync(R + 'rules/' + f));
const tok = (t) => [...new Set((nt(t).replace(/\b[\w.]+\.(?:txt|md):\d+(?:-\d+)?/g, ' ').replace(/\d+\s*(?:points?|pts|puntos)/gi, ' ').match(/\d*D\d+(?:\+\d+)?|\d+\+|\d+"|[+-]\d+|\b\d+\b/g) || []).map((x) => x.replace(/^1D/, 'D')))];
// la ventana de columna arrastra el texto del OBJETO VECINO: se corta en la segunda cabecera «Título ….. NN points» (se recortan 40 caracteres del título)
const cutNext = (t) => { const hs = [...t.matchAll(/\.{3,}\s*(?:\+?\d+\s*points?|Free)/gi)]; return hs.length > 1 ? t.slice(0, Math.max(0, hs[1].index - 40)) : t; };
// Excepciones del sentido INVERSO (cifras del bloque que NO son del objeto): cada una lleva el archivo y la frase que lo prueba (se comprueba por regex en cada ejecución).
const EXCI = {
  ct_icon: { all: 1, f: 'new/faq_cathay.txt', rx: /Icon of Heavenly Fury: Change the Points to '45'/, why: 'la errata de Cathay sustituye coste y frases 2ª y 3ª (Ld propio); el bloque del libro es el original' },
  bedazzling: { tk: ['6+'], f: 'new/core_rulebook.txt', rx: /Bedazzling Helm\.+\s*60 points\s+6\+ Ward save against any wounds/, why: '«6+ Ward save» es del objeto de la columna vecina (misma línea de cabecera)' },
  r_skalf: { tk: ['12"'], f: 'fof.txt', rx: /Skalf Blackhammer\.+65 points/, why: '12" es de la tabla de arma vecina; la runa no tiene alcance' },
  r_burning: { tk: ['D6'], f: 'fof.txt', rx: /D6 Rune Of Burning/, why: '«D6» es el rótulo de margen de la tabla de runas' },
  tk_ptra: { tk: ['D3'], f: 'rh.txt', rx: /Leadership test\. If this test is failed, the enemy unit suffers D3/, why: 'D3 es del objeto vecino (Estandarte), no del Escudo de Ptra' },
  del_ruin: { tk: ['24"'], f: 'new/leg_darkelves.txt', rx: /Lifetaker 24"/, why: '24" es del arco Lifetaker (tabla vecina)' },
  lml_scimitar: { tk: ['12"'], f: 'new/leg_lizardmen.txt', rx: /Ranged 12"/, why: '12" es del Báculo del Sol Perdido (tabla vecina)' },
  okl_scars: { tk: ['3"'], f: 'new/leg_ogres.txt', rx: /spells\) by 3"/, why: '3" cierra la frase del objeto anterior' },
  skl_skavenbrew: { tk: ['18"'], f: 'new/leg_skaven.txt', rx: /Casting Value: 8\+ Skavenbrew\*\.+20 points Range: 18"/, why: '«Range: 18"» es del hechizo del Demonio de la Tormenta (columna vecina)' },
  favour_gods: { tk: ['24"'], f: 'rh.txt', rx: /within 24" of them makes a Casting roll/, why: '24" es del Títere Infernal (errata RH: 15", ya en el motor)' },
  infernal_puppet: { tk: ['24"'], f: 'new/faq_rh.txt', rx: /within 15" of them makes a Casting roll/, why: 'la errata de RH sustituye 24" por 15" (el motor lleva 15")' },
  kv_stoicism: { tk: ['D3'], f: 'fof.txt', rx: /apply a \+D3 modifier to/, why: '+D3 es de la Virtud vecina (carga)' },
  aj_hellaxe: { tk: ['30"'], f: 'new/aj_westerland_ocr300.txt', rx: /Sword of Sorrow 30" 5 -1/, why: '30" es del arco Sword of Sorrow (tabla vecina)' },
  wailing_arrow: { tk: ['D6'], f: 'fof.txt', rx: /roll an extra D6 when making the Dispel roll/, why: 'D6 es de la runa vecina (Equilibrio)' },
  empaj_magnifier: { all: 1, f: 'new/aj_empire2.txt', rx: /Twin-Tailed Wand/, why: 'el bloque arrastra la Varita de Doble Cola (columna vecina)' },
  storm_daemon: { all: 1, f: 'new/leg_skaven.txt', rx: /Type: Magic Missile Casting Value: 8\+[\s\S]{0,500}D3\+1 Strength 5 hits/, why: 'cuerpo del hechizo ligado: lo audita el Oráculo 10 (hechizos2.mjs)' },
  hand_dust: { all: 1, f: 'new/leg_vampires.txt', rx: /Casting Value: 9\+[\s\S]{0,900}2D6 Strength 5 hits/, why: 'cuerpo del hechizo ligado: lo audita el Oráculo 10 (hechizos2.mjs)' },
};
let nExcI = 0;
let n = 0, ok = 0, sinBloque = 0, sinNum = 0, nInv = 0, okInv = 0, exc = 0; const bad = [], badInv = [], sin = [];
// Excepciones documentadas: cuerpo arrastrado del objeto vecino de la misma columna o cifra que el motor transcribe de la errata/FAQ (verificadas por regex en la FAQ).
const EXC = {
  spelleater: { tk: ['+0'], f: 'new/core_rulebook.txt', rx: /Spelleater Axe\s+Combat\s+S\s+-1/ }, // «F+0» del motor = «S» (sin modificador) de la tabla del libro
  tkaj_conqueror: { tk: ['+100'], f: 'new/aj_tk2.txt', rx: /bonus of 100 Victory Points/ }, // el motor escribe «+100 PV»; el libro «a bonus of 100 Victory Points»
  tkaj_phazerakt: { tk: ['2D6+3'], f: 'new/aj_tk2.txt', rx: /2D6\+3 Summoned Skeleton Warriors/ }, // la ventana de columna corta «2D6+3»; la frase está en el libro
};
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (typeof it.cost !== 'number' || k === '__plain' || !it.text) continue;
  const rxs = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rxs) { sin.push(k + ' (sin nombre inglés)'); sinBloque++; continue; }
  const rx = new RegExp(rxs.replace(/\u2019|'/g, "[’']"), 'i'); const blocks = [];
  for (const f of files) { const Ls = src(f); for (let i = 0; i < Ls.length; i++) { const m = rx.exec(Ls[i]); if (!m) continue; const c = L.costFrom(Ls, i, m.index, m[0].length) ?? L.lookahead(Ls, i); if (c == null) continue; blocks.push({ f, line: i + 1, c, t: cutNext(nt(L.block(f, i + 1, 14, m.index))) }); } }
  const good = blocks.filter((b) => b.c === it.cost); const use = good.length ? good : blocks;
  if (!use.length) { sin.push(`${k} (sin bloque con cifra legible)`); sinBloque++; continue; }
  const all = use.map((b) => b.t).join(' ') + ' ' + FAQ.slice(0, 0);
  const tk = tok(it.text).filter((x) => !(/^\d+$/.test(x) && +x === it.cost) && !(/^\d+$/.test(x) && +x >= 100)); n++;
  if (!tk.length) { sinNum++; } else {
    const faltan = tk.filter((x) => !use.some((b) => nt(b.t).includes(x)) && !FAQ.includes(x));
    if (MUT === 'T' && k === 'sword_battle') faltan.push('99"');
    if (faltan.length) { const ex = EXC[k]; if (ex && faltan.every((x) => ex.tk.includes(x)) && ex.rx.test(fs.readFileSync(R + 'rules/' + ex.f, 'utf8'))) exc++; else bad.push(`${k} «${it.name}»: el motor lleva ${tk.join(' ')} y el libro (${use[0].f}:${use[0].line}) no trae ${faltan.join(' ')}`); } else ok++; }
  const best = use.map((b) => ({ b, falta: tok(b.t.replace(/\d+\s*[-–]\s*\d+/g, ' ')).filter((x) => (/^\d+\+$/.test(x) || /"$/.test(x) || /^\d*D\d/.test(x)) && x !== 'D6' && !nt(it.text).includes(x)) })).sort((a, b) => a.falta.length - b.falta.length)[0];
  nInv++; if (MUT === 'U' && nInv === 5) best.falta.push('77"');
  const xi = EXCI[k]; if (best.falta.length && xi && (xi.all || best.falta.every((x) => xi.tk.includes(x))) && xi.rx.test(nt(fs.readFileSync(R + 'rules/' + xi.f, 'utf8')).replace(/\s+/g, ' '))) { nExcI++; best.falta.length = 0; if (process.env.WHY) console.log('EXC ' + k + ': ' + xi.why); okInv++; }
  else if (!best.falta.length) okInv++; else badInv.push(`${k} «${it.name}»: el bloque (${best.b.f}:${best.b.line}) trae ${best.falta.join(' ')} y el texto del motor no`);
}
for (const b of badInv) console.log('REVISAR ' + b);
console.log(`Oráculo 13 (texto de objetos): ${n} objetos con bloque · ${ok} con todos los números del motor en el libro · ${sinNum} sin números en su texto · ${exc} excepciones · ${bad.length} discrepancias · inverso: ${okInv}/${nInv} (${nExcI} con excepción probada por frase) · ${badInv.length} por revisar`);
for (const b of bad) console.log('FALLO ' + b);
console.log('LÍMITES: el dado simple «D6» no se exige en sentido inverso (el motor lo dice «dado»); el cuerpo de los hechizos ligados lo audita el Oráculo 10; los números de perfil (F+1, FP) los audita el Oráculo 2 (items3/4/6).');
console.log(`LÍMITES: ${sinBloque} objetos sin bloque legible (OCR/sin nombre inglés): ${sin.join(' · ')}.`);
process.exitCode = bad.length || badInv.length ? 1 : 0;
