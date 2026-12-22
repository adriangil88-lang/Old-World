// Oráculo 9 (v1006) — TRIPULACIÓN y MONTURA de carros y bestias de guerra, leídas del libro (rh.txt, fof.txt, new/*.txt) y contrastadas con tow.whfb.app (página de cada unidad).
// Comprueba por unidad: lanza de caballería (spear), perfil de cada tripulante/montura (WS/S/I) y reglas especiales. Los LÍMITES no resueltos se listan SIEMPRE dentro de este oráculo.
import fs from 'node:fs';
const R = new URL('../../../', import.meta.url).pathname;
const { UNITS } = await import(R + 'app/js/data.js');
const MUT = process.env.MUT || '';
const T = (f) => fs.readFileSync(R + 'rules/' + f, 'utf8');
let fallos = 0, n = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const need = (f, re, what) => { n++; if (!re.test(T(f))) bad(`9 FUENTE no localizada ${what} en ${f}`); };
// 1) Lanza de caballería: «Equipment: … cavalry spears» en el libro ⇒ spear:true (carros), y lo contrario.
const SPEAR = [
  ['orc_boar_chariot', 'rh.txt', /Orc Crew: Hand weapons and cavalry spears/, 'rh.txt:1364 · tow.whfb.app/unit/orc-boar-chariot'],
  ['wolf_chariot', 'rh.txt', /Goblin Crew: Hand weapons, cavalry spears and shortbows/, 'rh.txt:1414 · tow.whfb.app/unit/goblin-wolf-chariot'],
  ['he_tiranoc', 'fof.txt', /Tiranoc Charioteers: Hand weapons, cavalry spears and longbows/, 'fof.txt:6767'],
  ['tk_chariot', 'rh.txt', /Skeleton Crew: Hand weapons, cavalry spears and warbows/, 'rh.txt:6052'],
  ['de_coldchariot', 'new/leg_darkelves.txt', /Knight Charioteers: Hand weapons, cavalry spears and repeater crossbows/, 'leg_darkelves.txt:707'],
];
for (const [id, f, re, cita] of SPEAR) { n++; if (!re.test(T(f))) bad(`9 FUENTE ${id}: ${cita}`); let sp = !!UNITS[id]?.spear; if (MUT === 'P' && id === 'wolf_chariot') sp = false; if (!sp) bad(`9a LANZA ${id}: el libro da lanza de caballería a la tripulación (${cita}) y el motor no tiene spear`); }
// Sin lanza en el libro ⇒ el motor no debe darla.
const NOSPEAR = [['woc_chariot', 'rh.txt', /Chaos Charioteers: Hand weapons and halberds/], ['tk_guardchariot', 'new/aj_tk2.txt', /Tomb Guard Crew: Hand weapons, halberds and shields/]];
for (const [id, f, re] of NOSPEAR) { n++; if (!re.test(T(f))) bad(`9 FUENTE ${id}`); if (UNITS[id]?.spear) bad(`9a LANZA SOBRA ${id}: el libro no da lanza (${f})`); }
// 2) Carros de Bestias (rh.txt:4361-4400): Bestigor F4 I4 · Gor F4 S3 I3 + lanza (F+1 y FP−1 al cargar) · Tuskgor F3 S4 I2 ×2 · Razorgor F3 S5 I2 A4 ×1 (Armour Bane 1 y Foe Render solo el razorgor).
need('rh.txt', /Tuskgor Chariots[\s\S]{0,400}Bestigor Crew \(x1\)\s+-\s+4\s+3\s+4\s+-\s+-\s+4\s+1\s+7[\s\S]{0,60}Gor Crew \(x1\)\s+-\s+4\s+3\s+3\s+-\s+-\s+3\s+1\s+7[\s\S]{0,60}Tuskgor \(x2\)\s+7\s+3\s+-\s+4\s+-\s+-\s+2\s+1/, 'perfiles Tuskgor');
need('rh.txt', /Razorgor \(x1\)\s+7\s+3\s+-\s+5\s+-\s+-\s+2\s+4/, 'perfil Razorgor');
need('rh.txt', /Razorgor Chariots[\s\S]{0,3000}Impact Hits \(D6\+2\)/, 'Impact Hits D6+2 del carro de Razorgor');
const tk = UNITS.bm_tuskchariot, rz = UNITS.bm_razorchariot; const sl = (u) => (u.slots || []).filter((s) => s.n !== 'rest');
const chk = (u, i, ex, nm) => { const s = sl(u)[i] || {}; n++; for (const [k, v] of Object.entries(ex)) { let got = s[k] ?? (k === 'chS' || k === 'chAp' ? 0 : undefined); if (MUT === 'Q' && nm === 'tusk gor' && k === 'chS') got = 0; if (got !== v) bad(`9b ${nm}: ${k} esperado ${v} y el motor tiene ${got}`); } };
chk(tk, 0, { n: 1, ws: 4, S: 4, I: 4 }, 'tusk bestigor'); chk(tk, 1, { n: 1, ws: 4, S: 3, I: 3, chS: 1, chAp: 1 }, 'tusk gor'); chk(tk, 2, { n: 2, ws: 3, S: 4, I: 2 }, 'tusk tuskgor');
chk(rz, 0, { n: 1, ws: 4, S: 4, I: 4 }, 'razor bestigor'); chk(rz, 1, { n: 1, ws: 4, S: 3, I: 3, chS: 1, chAp: 1 }, 'razor gor'); chk(rz, 2, { n: 4, ws: 3, S: 5, I: 2, abX: 1 }, 'razor razorgor');
n++; if (rz.impact?.n !== 'D6+2') bad('9b razor: Impact Hits D6+2'); n++; if (tk.impact && tk.impact.n && tk.impact.n !== 'D6+1') bad('9b tusk: Impact Hits D6+1');
// 3) Tripulación de la Guardia de Tumba: BS3 (aj_tk2.txt:1307).
need('new/aj_tk2.txt', /Tomb Guard Crew \(x2\)\s+-\s+3\s+3\s+4/, 'perfil Tomb Guard Crew'); n++; if (UNITS.tk_guardchariot.BS !== 3) bad('9c tk_guardchariot BS ≠ 3');
console.log(`Oráculo 9 (carros: tripulación y montura): ${n} comprobaciones · ${fallos} fallos`);
console.log('LÍMITES DOCUMENTADOS (tow.whfb.app y libro, no resueltos en el motor):');
console.log(' · Carros de Bestias: la tripulación bestigor lleva «hand weapon and great weapon» (rh.txt:4372): la elección arma de mano/arma a dos manos por tirada de combate no se modela por ranura; el motor usa el perfil F4 I4 con arma de mano (conservador: sin F+2 ni FP−2 ni Golpea el último).');
console.log(' · Resto de unidades de la lista SINFILAS (arachnarok, troglodon, forsaken, spawn, doomwheel, glade_riders, pack_cats): reglas especiales cubiertas por el Oráculo 7; armas sin fila de perfil en el libro (arma de mano que cuenta) y comparadas con tow.whfb.app a mano.');
process.exitCode = fallos ? 1 : 0;
