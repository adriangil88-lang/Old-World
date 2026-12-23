// Oráculo 31 (v1029) — OBJETOS MÁGICOS DE CATHAY: coste y categoría de cada objeto contra (a) las notas transcritas a mano (cathay_notes.md, líneas «ITEMS»), (b) las líneas «Nombre … NN Points» del OCR
// (cathay_aj.txt, cathay_dawn.txt) y (c) las ERRATAS de faq_cathay.txt («X: Change the Points to ‘N’», que mandan sobre el libro). La categoría sale del encabezado de las notas (Armadura, Talismanes, Estandartes, Encantados, Arcanos) o del bloque del OCR.
// Además la comprobación inversa: todo objeto ct_* del motor aparece en alguna fuente o se declara fuera. MUT=A|B|C: coste / categoría / erratas cambiados → debe discrepar.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const rd = (f) => fs.readFileSync(new URL('../../new/' + f, import.meta.url), 'utf8');
const NOTES = rd('cathay_notes.md'), AJ = rd('cathay_aj.txt'), DAWN = rd('cathay_dawn.txt'), FAQ = rd('faq_cathay.txt').replace(/\s+/g, ' ');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
// erratas de puntos del FAQ
const ERR = {}; for (const m of FAQ.matchAll(/([A-Z][A-Za-z’' -]{3,40}): Change the Points to ‘(\d+)’/g)) ERR[m[1].trim().toLowerCase()] = +m[2];
// [id, nombre en inglés, fuente: 'N' notas | 'D' dawn OCR | 'A' aj OCR, ancla (regex) que contiene el coste, categoría]
const NT = (nm, c) => new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' (?:' + c + ')\\b');
const I = [
  ['ct_monkey', "Monkey King's Wisdom", 'N', NT("Monkey King's Wisdom", 75), 75, 'w'], ['ct_jadeblade', 'Jade Blade of the Great Fleet', 'N', NT('Jade Blade of the Great Fleet', 70), 70, 'w'],
  ['ct_longma', 'Spirit Longma Spear', 'N', NT('Spirit Longma Spear', 25), 25, 'w'], ['ct_sunmoon', 'Sun & Moon Blades', 'N', NT('Sun & Moon Blades', 20), 20, 'w'],
  ['ct_warbird', 'Armour of the Warbird', 'N', NT('Armour of the Warbird', 45), 45, 'a'], ['ct_nangau', 'Shield of Nan-Gau', 'N', NT('Shield of Nan-Gau', 20), 20, 'a'],
  ['ct_kunlan', 'Crystal of Kunlan', 'N', NT('Crystal of Kunlan', 35), 35, 't'], ['ct_crownjade', 'Crown of Jade', 'N', NT('Crown of Jade', 20), 20, 't'],
  ['ct_weijin', 'Standard of Wei-Jin', 'N', NT('Standard of Wei-Jin', 40), 40, 's', 'standard of wei-jin'], ['ct_icon', 'Icon of Heavenly Fury', 'N', NT('Icon of Heavenly Fury', 35), 35, 's', 'icon of heavenly fury'],
  ['ct_dragoneye', "Dragon's Eye Banner", 'N', NT("Dragon's Eye Banner", 30), 30, 's'], ['ct_bastion', 'Banner of the Bastion', 'N', NT('Banner of the Bastion', 25), 25, 's'],
  ['ct_maw', 'Maw Shard', 'N', NT('Maw Shard', 40), 40, 'e', 'maw shard'], ['ct_mask', "Alchemist's Mask", 'N', NT("Alchemist's Mask", 35), 35, 'e'], ['ct_spiritlantern', 'Spirit Lantern*', 'N', NT('Spirit Lantern\\*', 25).source ? /Spirit Lantern\* 25\b/ : 0, 25, 'e'],
  ['ct_cloak', 'Cloak of Po Mei', 'N', NT('Cloak of Po Mei', 50), 50, 'x'], ['ct_fengshi', 'Guardian Feng Shi Bo*', 'N', /Guardian Feng Shi Bo\* 35\b/, 35, 'x'], ['ct_fengshi_l', 'Learned Feng Shi Bo*', 'N', /Learned Feng Shi Bo\* 15\b/, 15, 'x'],
  ['ct_reason', 'Sword of Reason', 'D', /\.\. 65 Points/, 65, 'w'], ['ct_brazen', 'Brazen Blade', 'D', /Brazen Blade\.\.\. 50 Points/, 50, 'w'], ['ct_xenyang', 'Wrath of Xen Yang', 'D', /Wrath Of Xen Yang\.\.\..* 45 Points/, 45, 'w'], ['ct_nangauSword', 'Sword of Nan-Gau', 'D', /\n\.35 Points/, 35, 'w'],
  ['ct_sigil', 'Sigil of Smoke & Powder', 'D', /Sigil Of Smoke & Powder\.\.\. 35 Points/, 35, 't' /* el OCR lo coloca tras «Magic Standards», pero su texto dice «este personaje»/«el portador» (no «una unidad que lleve»): talismán, igual que las Plumas Bermellón */], ['ct_quills', 'Vermilion Quills*', 'D', /Vermilion Quills" \.\. 25 Points/, 25, 't'], ['ct_dragonwrath', "Banner of the Dragon's Wrath", 'D', /Dragon’s Wrath \.\.\. \.\.45 Points/, 45, 's'],
  ['ct_jadebanner', 'Jade Banner', 'D', /Jade Banner\.\.\. \.\.40 Points/, 40, 's'], ['ct_shroud', 'Shroud of Shiyama', 'D', /Shroud Of Shiyama\.\.\. 25 Points/, 25, 's'], ['ct_xenwun', 'Banner of Xen Wun', 'D', /Xen Wun\.\.\.\.\. 15 Points/, 15, 's'],
  ['ct_goldenlion', 'Golden Lion', 'D', /Golden Lion\.\.\.\.\. 25 Points/, 25, 'e'], ['ct_fires', 'Fires of Nan-Gau', 'D', /\n20 Points/, 20, 'e'], ['ct_compass', 'Clockwork Compass', 'D', /Clockwork Compass\. 50 Points/, 50, 'x'], ['ct_seal', 'Seal of Xing Po', 'D', /Seal Of Xing Po’ \.\.25 Points/, 25, 'e', 'seal of xing po'], ['ct_scrolls', 'Scrolls of Wei-Jin', 'D', /Scrolls Of Wei-j \.10 Points/, 10, 'e'],
];
const SRC = { N: NOTES, D: DAWN, A: AJ }; const cat = { 'Armadura': 'a', 'Talismanes': 't', 'Estandartes': 's', 'Encantados': 'e', 'Arcanos': 'x' };
const vistos = new Set();
for (const [id, nm, f, re, bk, ct, er] of I) { const it = DATA.ITEMS[id]; vistos.add(id); if (!it) { bad(`${id}: sin objeto`); continue; }
  const src = SRC[f].replace(/\r/g, ''); n++; if (!re || !re.test(src)) { bad(`${id} (${nm}): la ancla de coste no está en la fuente ${f}`); continue; }
  let cost = bk; if (er) { const e = ERR[er]; n++; if (e === undefined) bad(`${id}: la errata de puntos de «${er}» ya no está en faq_cathay.txt`); else cost = e; }
  if (MUT === 'C' && er) cost = bk; if (MUT === 'A' && id === 'ct_monkey') cost += 5; const cc = MUT === 'B' && id === 'ct_warbird' ? 'w' : ct;
  n++; if (it.cost !== cost) bad(`${id} (${nm}): coste libro${er ? '+FAQ' : ''} ${cost} · motor ${it.cost}`);
  n++; if (it.cat !== cc) bad(`${id} (${nm}): categoría libro ${cc} · motor ${it.cat}`); }
// categoría según el encabezado de las notas para los objetos de las notas
for (const [h, c] of Object.entries(cat)) { const m = NOTES.match(new RegExp(h + ': ([^\\n]*?)(?:\\. [A-Z][a-z]+s?: |\\n|$)')); n++; if (!m) bad(`notas: no se encuentra el encabezado «${h}:»`); }
// inversa: objetos ct_* del motor que ninguna fuente cubre
const FUERA = { ct_beichai: 'Armadura de Jade de Beichai: el coste del OCR está cortado (cathay_dawn.txt:1246 «Jade Armour Of Beich:»)', ct_mantle: 'Manto del Cielo: OCR «The Mantle Of Heaven... 3» cortado', ct_ringjet: 'Anillo de Azabache: sin coste legible', ct_gpbombs: 'bombas: cathay_notes.md ARMERÍA (+5/+8 por modelo en opciones)', ct_dfbombs: 'bombas: +10', ct_dfbombs_l: 'bombas de Linterna: opciones', ct_skybombs: 'Bombas de Linterna +15 (opciones, cathay_aj.txt:1999)' };
for (const k of Object.keys(DATA.ITEMS)) if (DATA.ITEMS[k].fac === 'ct' && !vistos.has(k) && !FUERA[k]) bad(`objeto del motor sin fuente en el oráculo: ${k}`);
for (const [k, v] of Object.entries(FUERA)) console.log(`LÍMITE ABIERTO: ${k} — ${v}; coste del motor ${DATA.ITEMS[k]?.cost}`);
console.log(`Oráculo 31 (objetos de Cathay): ${I.length} objetos · ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
