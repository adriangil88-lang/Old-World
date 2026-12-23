// Oráculo 30 (v1029) — PERFILES DE CATHAY desde cathay_notes.md (transcripción a mano de las imágenes del libro: el OCR de cathay_aj.txt tiene las tablas rotas y el Oráculo 3 no audita Cathay).
// Cada caso lleva una ANCLA: la frase exacta de las notas de la que sale cada número (si las notas cambian, el oráculo lo dice). Se combinan jinete+montura / máquina+dotación como el libro:
// Atributos de montura (A, I si el jinete no la tiene...), W de la máquina + W de la dotación, +puntos de la montura (Warhorse +16), Cargador ogro (+35, +1 M a la dotación, A y H sumados).
// MUT=A|B|C|D: un valor de la tabla cambiado → debe discrepar.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const NOTES = fs.readFileSync(new URL('../../new/cathay_notes.md', import.meta.url), 'utf8');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const KEYS = ['WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
// [id, ancla en las notas, {M (suelo), fly?, WS..Ld, ppm}]
const C = [
  ['ct_shugengan', 'Shugengan Lord: M- 6 3 4 5 7 6 4 9 220', { M: 8, fly: 9, WS: 6, BS: 3, S: 4, T: 5, W: 7, I: 6, A: 4 + 3, Ld: 9, ppm: 220 }], // Longma M8 A3 (misma línea)
  ['ct_shugengan_gen', 'General: 5 3 4 5 6 5 3 8 145', { M: 8, fly: 9, WS: 5, BS: 3, S: 4, T: 5, W: 6, I: 5, A: 3 + 3, Ld: 8, ppm: 145 }],
  ['ct_gatemaster', 'Gate Master: 4 7 4 4 4 3 4 3 9 80', { M: 4, WS: 7, BS: 4, S: 4, T: 4, W: 3, I: 4, A: 3, Ld: 9, ppm: 80 }],
  ['ct_gatemaster_horse', 'Cathayan Warhorse +16', { M: 7, WS: 7, BS: 4, S: 4, T: 4, W: 3, I: 4, A: 3 + 1, Ld: 9, ppm: 80 + 16 }], // Warhorse M7 WS3 S3 I3 A1
  ['ct_gatekeeper', 'Gate Keeper 4 6 4 4 4 2 4 2 8 45', { M: 4, WS: 6, BS: 4, S: 4, T: 4, W: 2, I: 4, A: 2, Ld: 8, ppm: 45 }],
  ['ct_gatekeeper_horse', 'Cathayan Warhorse +16', { M: 7, WS: 6, BS: 4, S: 4, T: 4, W: 2, I: 4, A: 2 + 1, Ld: 8, ppm: 45 + 16 }],
  ['ct_magistrate', 'Lord Magistrate: 4 5 4 3 3 3 4 2 9 65', { M: 4, WS: 5, BS: 4, S: 3, T: 3, W: 3, I: 4, A: 2, Ld: 9, ppm: 65 }],
  ['ct_strategist', 'Strategist 4 4 4 3 3 2 3 1 9 40', { M: 4, WS: 4, BS: 4, S: 3, T: 3, W: 2, I: 3, A: 1, Ld: 9, ppm: 40 }],
  ['ct_jade', 'Jade Warrior: 4 4 3 3 3 1 3 1 8 pts 8', { M: 4, WS: 4, BS: 3, S: 3, T: 3, W: 1, I: 3, A: 1, Ld: 8, ppm: 8 }],
  ['ct_lancers', 'Jade Lancer: M- 4 3 3 3 1 3 1 8, 20 pts', { M: 7, WS: 4, BS: 3, S: 3, T: 3, W: 1, I: 3, A: 1 + 1, Ld: 8, ppm: 20 }],
  ['ct_sentinel', 'Cathayan Sentinel: M6 WS5 BS1 S6 T6 W6 I3 A3 Ld10, 230 pts', { M: 6, WS: 5, BS: 1, S: 6, T: 6, W: 6, I: 3, A: 3, Ld: 10, ppm: 230 }],
  ['ct_sentinel_jade', 'Jade +20', { M: 6, WS: 5, BS: 1, S: 6, T: 6, W: 6, I: 3, A: 3, Ld: 10, ppm: 250 }],
  ['ct_sentinel_obsidian', 'Obsidian +25', { M: 6, WS: 5, BS: 1, S: 6, T: 6, W: 6, I: 3, A: 3, Ld: 10, ppm: 255 }],
  ['ct_sentinel_granite', 'Granite +35', { M: 6, WS: 5, BS: 1, S: 6, T: 6, W: 6, I: 3, A: 3, Ld: 10, ppm: 265 }],
  ['ct_sentinel_warpstone', 'Warpstone +40', { M: 6, WS: 5, BS: 1, S: 6, T: 6, W: 6, I: 3, A: 3, Ld: 10, ppm: 270 }],
  ['ct_miaoying', 'Dragon M8 WS8 BS3 S7 T6 W7 I6 A6 Ld10', { M: 8, fly: 9, WS: 8, BS: 3, S: 7, T: 6, W: 7, I: 6, A: 6, Ld: 10, ppm: 485 }],
  ['ct_miaoying_h', 'Human M4 WS7 BS5 S4 T4 W7 I7 A4 Ld10', { M: 4, WS: 7, BS: 5, S: 4, T: 4, W: 7, I: 7, A: 4, Ld: 10, ppm: 485 }],
  // máquinas: T y H de la máquina (T6 H3) + dotación de 3 (A1 cada uno, H1 cada uno que no cuenta: la máquina lleva la H)
  ['ct_cannon', 'Grand Cannon: 130 pts', { M: 4, WS: 3, BS: 3, S: 3, T: 6, W: 3, I: 3, A: 3, Ld: 7, ppm: 130 }],
  ['ct_rockets', 'Fire Rain Rocket Battery: 130 pts', { M: 4, WS: 3, BS: 3, S: 3, T: 6, W: 3, I: 3, A: 3, Ld: 7, ppm: 130 }],
  ['ct_cannon_ogre', 'Ogre Loader: M4 WS3 BS3 S4 T4 W3 I2 A3 Ld8, +35', { M: 5, WS: 3, BS: 3, S: 3, T: 6, W: 3 + 3, I: 3, A: 3 + 3, Ld: 7, ppm: 130 + 35 }], // «dotación +1 M»
  ['ct_cannon_ogre_gp', 'gunpowder bombs +8', { M: 5, WS: 3, BS: 3, S: 3, T: 6, W: 6, I: 3, A: 6, Ld: 7, ppm: 130 + 35 + 8 }],
  ['ct_rockets_ogre', 'Ogre Loader: M4 WS3 BS3 S4 T4 W3 I2 A3 Ld8, +35', { M: 5, WS: 3, BS: 3, S: 3, T: 6, W: 6, I: 3, A: 6, Ld: 7, ppm: 130 + 35 }],
  ['ct_rockets_ogre_gp', 'gunpowder bombs +8', { M: 5, WS: 3, BS: 3, S: 3, T: 6, W: 6, I: 3, A: 6, Ld: 7, ppm: 130 + 35 + 8 }],
  ['ct_lanterns', 'Sky Lantern: heavy chariot 100x100, AV 4+, 135 pts', { M: 8, WS: 3, BS: 4, S: 5, W: 7, I: 3, Ld: 8, ppm: 135 }],
];
for (const [id, anc, e] of C) { const u = DATA.UNITS[id]; if (!u) { bad(`${id}: no existe en el motor`); continue; }
  if (!NOTES.includes(anc)) { bad(`${id}: la ancla «${anc}» ya no está en cathay_notes.md`); continue; }
  const got = { M: u.gM ?? u.M, WS: u.WS, BS: u.BS, S: u.S, T: u.T, W: u.W, I: u.I, A: u.A, Ld: u.Ld, ppm: u.ppm };
  const exp = { ...e }; if (MUT === 'A' && id === 'ct_sentinel') exp.T = 7; if (MUT === 'B' && id === 'ct_cannon_ogre') exp.ppm = 130 + 36; if (MUT === 'C' && id === 'ct_gatekeeper_horse') exp.A = 2; if (MUT === 'D' && id === 'ct_shugengan') exp.fly = 8;
  for (const k of ['M', ...KEYS, 'ppm']) { if (exp[k] === undefined) continue; n++; if (got[k] !== exp[k]) bad(`${id}: ${k} libro ${exp[k]} · motor ${got[k]} (ancla «${anc}»)`); }
  if (exp.fly) { n++; if (u.M !== exp.fly) bad(`${id}: Volar (${exp.fly}) libro · motor M ${u.M}`); } }
// Linterna Celeste: las notas transcritas dicen «T5» pero faq_cathay.txt corrige «Sky Lantern: Change the Toughness characteristic to ‘4’» (la FAQ manda sobre el libro): se lee del texto
const FAQ = fs.readFileSync(new URL('../../new/faq_cathay.txt', import.meta.url), 'utf8').replace(/\s+/g, ' '); const ft = /Sky Lantern: Change the Toughness characteristic to ‘(\d)’/.exec(FAQ); n++;
if (!ft) bad('FAQ: ya no está la errata de la Resistencia de la Linterna Celeste'); else for (const id of ['ct_lanterns', 'ct_lanterns_amb', 'ct_lanterns_hail', 'ct_lanterns_amb_hail']) { n++; if (DATA.UNITS[id].T !== (MUT === 'E' ? +ft[1] + 1 : +ft[1])) bad(`${id}: Resistencia FAQ ${ft[1]} · motor ${DATA.UNITS[id].T}`); }
for (const id of ['ct_levy', 'ct_levy_bow', 'ct_crane', 'ct_ironhail', 'ct_astromancer', 'ct_supreme']) n += 0;
console.log('LÍMITE ABIERTO: Leva Campesina, Artilleros Grulla, Fusileros Granizo de Hierro y Astromantes no tienen perfil en cathay_notes.md ni OCR legible: no se comparan');
console.log(`Oráculo 30 (perfiles de Cathay): ${C.length} unidades · ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
