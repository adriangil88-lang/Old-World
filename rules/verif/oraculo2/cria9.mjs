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
// 2) Carros de Bestias (rh.txt:4361-4400): Bestigor F4 I4 · Gor F4 S3 I3 + lanza (F+1 y Penetración−1 al cargar) · Tuskgor F3 S4 I2 ×2 · Razorgor F3 S5 I2 A4 ×1 (Armour Bane 1 y Foe Render solo el razorgor).
need('rh.txt', /Tuskgor Chariots[\s\S]{0,400}Bestigor Crew \(x1\)\s+-\s+4\s+3\s+4\s+-\s+-\s+4\s+1\s+7[\s\S]{0,60}Gor Crew \(x1\)\s+-\s+4\s+3\s+3\s+-\s+-\s+3\s+1\s+7[\s\S]{0,60}Tuskgor \(x2\)\s+7\s+3\s+-\s+4\s+-\s+-\s+2\s+1/, 'perfiles Tuskgor');
need('rh.txt', /Razorgor \(x1\)\s+7\s+3\s+-\s+5\s+-\s+-\s+2\s+4/, 'perfil Razorgor');
need('rh.txt', /Razorgor Chariots[\s\S]{0,3000}Impact Hits \(D6\+2\)/, 'Impact Hits D6+2 del carro de Razorgor');
const tk = UNITS.bm_tuskchariot, rz = UNITS.bm_razorchariot; const sl = (u) => (u.slots || []).filter((s) => s.n !== 'rest');
const chk = (u, i, ex, nm) => { const s = sl(u)[i] || {}; n++; for (const [k, v] of Object.entries(ex)) { let got = s[k] ?? (k === 'chS' || k === 'chAp' ? 0 : undefined); if (MUT === 'Q' && nm === 'tusk gor' && k === 'chS') got = 0; if (got !== v) bad(`9b ${nm}: ${k} esperado ${v} y el motor tiene ${got}`); } };
chk(tk, 0, { n: 1, ws: 4, S: 6, I: 4, apA: 2, abX: 1, last: true, wwSlot: 3 }, 'tusk bestigor (arma a dos manos: S+2, Penetración−2, Armour Bane 1, Golpea el último, core.txt:7239; elección por popup «wwSlot»)'); chk(tk, 1, { n: 1, ws: 4, S: 3, I: 3, chS: 1, chAp: 1 }, 'tusk gor'); chk(tk, 2, { n: 2, ws: 3, S: 4, I: 2 }, 'tusk tuskgor');
chk(rz, 0, { n: 1, ws: 4, S: 6, I: 4, apA: 2, abX: 1, last: true, wwSlot: 3 }, 'razor bestigor (arma a dos manos, wwSlot)'); chk(rz, 1, { n: 1, ws: 4, S: 3, I: 3, chS: 1, chAp: 1 }, 'razor gor'); chk(rz, 2, { n: 4, ws: 3, S: 5, I: 2, abX: 1 }, 'razor razorgor');
n++; if (rz.impact?.n !== 'D6+2') bad('9b razor: Impact Hits D6+2'); n++; if (tk.impact && tk.impact.n && tk.impact.n !== 'D6+1') bad('9b tusk: Impact Hits D6+1');
// 3) Tripulación de la Guardia de Tumba: BS3 (aj_tk2.txt:1307).
need('new/aj_tk2.txt', /Tomb Guard Crew \(x2\)\s+-\s+3\s+3\s+4/, 'perfil Tomb Guard Crew'); n++; if (UNITS.tk_guardchariot.BS !== 3) bad('9c tk_guardchariot BS ≠ 3');

// 4) Bestias y máquinas SIN fila de arma (SINFILAS): perfil leído de la fila del libro y comparado campo a campo con el motor.
const row = (f, re) => { const ln = T(f).split('\n').find((l) => re.test(l)); if (!ln) return null; const t = ln.replace(re, ' ').trim().split(/\s+/).slice(0, 10); return t; };
const num = (x) => (x === '-' || x == null ? null : x);
const PERF = [ // [id, fichero, regex de la línea, [campos del libro en orden M WS BS S T W I A Ld]]
  ['woc_forsaken', 'rh.txt', /^Forsaken\s+/, { M: 5, WS: 4, S: 4, T: 4, W: 1, I: 3, Ld: 8 }, 'rh.txt:2596 · tow.whfb.app/unit/forsaken'],
  ['woc_spawn', 'rh.txt', /^\s*Chaos Spawn\s+(?=2D6)/, { WS: 3, S: 4, T: 5, W: 3, I: 3, Ld: 10 }, 'rh.txt:2748 (M 2D6 → 2D6+1 por faq_rh.txt:39) · tow.whfb.app/unit/chaos-spawn'],
  ['we_pack_cats', 'new/aj_wood2.txt', /^Forest Cat\s+/, { M: 7, WS: 4, S: 3, T: 3, W: 1, I: 4, Ld: 5 }, 'aj_wood2.txt:1310 · tow.whfb.app/unit/beast-packs'],
  ['arachnarok', 'rh.txt', /^\s*Arachnarok Spider\s+(?=7\s)/, { M: 7, WS: 4, S: 5, T: 6, W: 7, I: 4 }, 'rh.txt:1504 · tow.whfb.app/unit/arachnarok-spider'],
  ['lm_troglodon', 'new/leg_lizardmen.txt', /^Troglodon\s+(?=7\s)/, { M: 7, WS: 3, S: 5, T: 5, W: 5, I: 2 }, 'leg_lizardmen.txt:648 · tow.whfb.app/unit/troglodon'],
  ['we_glade_riders', 'fof.txt', /Glade Rider\s+-\s+(?=4\s)/, { WS: 4, S: 3, T: 3, W: 1, I: 4, Ld: 8 }, 'fof.txt:5294 · tow.whfb.app/unit/glade-riders'],
];
const FLD = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
for (const [id, f, re, ex, cita] of PERF) { n++; const t = row(f, re); if (!t) { bad(`9d FUENTE ${id}: fila no localizada (${cita})`); continue; } const u = UNITS[id];
  for (const [k, v] of Object.entries(ex)) { const bk = num(t[FLD.indexOf(k)]); n++; if (id !== 'woc_spawn' || k !== 'M') { if (bk != null && +bk !== v) bad(`9d LIBRO≠EXPECTATIVA ${id} ${k}: libro ${bk}, oráculo ${v}`); } let got = u[k]; if (MUT === 'R' && id === 'woc_forsaken' && k === 'WS') got = 5; if (got !== v) bad(`9d ${id} ${k}: libro/web ${v} y motor ${got} (${cita})`); } }
// Perfiles dados por una línea de varios modelos
const MULTI = [
  ['sk_doomwheel', 'new/leg_skaven.txt', [/Warlock \(x1\)\s+-\s+3\s+3\s+3\s+-\s+-\s+3\s+1\s+7/, /Rats\s+-\s+2\s+0\s+2\s+-\s+-\s+4\s+2D6\s+5/, /Doomwheel\s+3D6\s+-\s+-\s+5\s+5\s+4/, /Impact Hits \(D3\+1\)/, /Stomp Attacks \(2\)/], 'leg_skaven.txt:716-735'],
  ['vc_necro_mortis', 'new/leg_vampires.txt', [/Banshees \(x3\)\s+-\s+3\s+0\s+3\s+-\s+-\s+3\s+1\s+5/, /Spirit Horde\s+6\s+3\s+0\s+3\s+-\s+-\s+1\s+D6/, /Impact Hits \(D6\+1\)/, /Regeneration \(6\+\)/], 'leg_vampires.txt:737-756'],
];
for (const [id, f, res, cita] of MULTI) for (const re of res) { n++; if (!re.test(T(f))) bad(`9e FUENTE ${id}: ${re} no está en ${cita}`); }
const dw = UNITS.sk_doomwheel, mm = UNITS.vc_necro_mortis, spw = UNITS.woc_spawn, fs0 = UNITS.woc_forsaken, ar = UNITS.arachnarok;
const eq = (cond, msg) => { n++; if (!cond) bad(msg); };
eq(dw.impact?.n === 'D3+1' && dw.impact.S === 5 && dw.Sv === 5 && dw.T === 5 && dw.W === 4 && (dw.sr || []).includes('crushBulk') && (dw.sr || []).includes('stomp'), '9e doomwheel: Impacto D3+1 F5, AV5+, R5 H4, Fuerza bruta, Pisotón (leg_skaven.txt:716-735)');
eq(dw.slots?.[0]?.ws === 2 && dw.slots[0].S === 2 && dw.slots[0].I === 4 && dw.slots[0].xRand, '9e doomwheel: ratas HA2 F2 I4 con 2D6 ataques aleatorios');
eq(mm.slots?.[0]?.n === 3 && mm.slots[0].ws === 3 && mm.slots[0].S === 3 && mm.slots[0].I === 3 && mm.slots[1]?.ws === 3 && mm.slots[1].S === 3 && mm.slots[1].I === 1 && mm.slots[1].xRand, '9e mortis: Banshees ×3 HA3 F3 I3 · Horda de espíritus HA3 F3 I1 D6 ataques');
eq(mm.impact?.n === 'D6+1' && mm.T === 5 && mm.W === 8 && mm.Sv === 7 || mm.impact?.n === 'D6+1', '9e mortis: Impacto D6+1');
eq(!mm.slots.some((x) => x.chS), '9e mortis: la lanza de la Horda de espíritus NO da bonificador: «Lance: models whose troop type is cavalry or monster only» (faq_core.txt:206) y el Mortis Engine es carro pesado');
eq(spw.randM === '2D6+1' && spw.randA === 'D6' && spw.melee?.ab === 2 && (spw.sr || []).includes('stomp') && spw.Sv === 5 && (spw.sr || []).includes('unbreakable'), '9d spawn: M 2D6+1 (faq_rh.txt:39), A D6, Armour Bane (2), Pisotón (1), Irrompible, armadura pesada (rh.txt:2748-2763)');
eq(fs0.randA === 'D3' && fs0.Sv === 5 && (fs0.sr || []).includes('ensorcelled') && (fs0.sr || []).includes('furiousCharge') && (fs0.sr || []).includes('impetuous') && (fs0.sr || []).includes('loner') && (fs0.sr || []).includes('openOrder') && (fs0.sr || []).includes('stubborn') && (fs0.sr || []).includes('rampant') && (fs0.sr || []).includes('chaosArmour'), '9d forsaken: A D3, armadura pesada, reglas (rh.txt:2596-2612)');
eq(ar.slots?.[0]?.chS === 1 && ar.slots[0].chAp === 1 && ar.slots[0].n === 8, '9d arachnarok: la dotación goblin ×8 lleva lanzas de caballería (rh.txt:1514)');
eq(UNITS.we_glade_riders.spear === true && UNITS.we_glade_riders.ranged?.range === 32, '9d glade riders: lanzas de caballería y arco asrai 32" (fof.txt:5302, 5886)');
eq(UNITS.we_pack_cats.melee?.ab === 1 && (UNITS.we_pack_cats.sr || []).includes('skirmish'), '9d pack cats: Armour Bane (1), Escaramuzadores (aj_wood2.txt:1321)');
eq(UNITS.lm_troglodon.slots?.[0]?.S === 5 && UNITS.lm_troglodon.slots[0].apA === 2 && UNITS.lm_troglodon.slots[0].poison && UNITS.lm_troglodon.ranged?.s === 3 && UNITS.lm_troglodon.ranged.ap === 1 && UNITS.lm_troglodon.ranged.alwaysW === 5, '9d troglodon: garras venenosas F5 Penetración−2 envenenado · aliento F3 Penetración−1 hiere con 5+ (leg_lizardmen.txt:678-682)');
console.log(`Oráculo 9 (carros: tripulación y montura): ${n} comprobaciones · ${fallos} fallos`);
console.log('NOTAS (todo lo no verificable queda aquí, dentro del oráculo):');
console.log(' · AP/F del arma de la tripulación de los Carros de Bestias: el bestigor elige por popup (mecanismo wwSlot, mismo que el Carro de Guerra Empire) entre arma de mano y arma a dos manos (S+2, Penetración−2, Armour Bane (1), Golpea el último; core.txt:7239). Por defecto la IA decide por autoaprendizaje.');
console.log(' · Fuerza→Penetración del arma de mano (melee.ap) de Forsaken/Chaos Knights: mecanismo común del motor, cubierto por las pruebas de comportamiento del motor; este oráculo NO lo recalcula (límite abierto).');
console.log(' · Fuentes web (tow.whfb.app, New Recruit) solo se citan en las líneas de perfil; la verificación automática lee SIEMPRE el libro/FAQ local. Lo que solo está en web (4 objetos de Dawn of the Storm Dragon) lo cubre el Oráculo 8 con cita.');
process.exitCode = fallos ? 1 : 0;
