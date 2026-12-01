// v901 — Fase C8, libro 2 (Armies of Grand Cathay AJ + notas leídas de imágenes + FAQ 1.5.1), tramo A: perfiles, puntos y opciones de cada entrada.
import { c5, add5, na5, sf5, setBook5, srcRef, srcRefIn, R, DATA, UN, game, U, cur, rl, dl, dU, cost, statsRow, eff, iss, mk } from './c8_h.mjs';
const NOTES = 'rules/new/cathay_notes.md', AJ = 'rules/new/cathay_aj.txt';
const N = (rx) => srcRefIn(NOTES, rx), A = (rx) => srcRefIn(AJ, rx);
const KS = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
// [id, nombre, notas-rx, perfil motor (M WS BS S T W I A Ld), puntos, comentario]
const U_ = [
  ['ct_gatekeeper', 'Guardián de la Puerta', /^Gate Master: .*Gate Keeper/m, [4, 6, 4, 4, 4, 2, 4, 2, 8], 45, ''],
  ['ct_gatekeeper_horse', 'Guardián de la Puerta a caballo', /Cathayan Warhorse: M7/, [7, 6, 4, 4, 4, 2, 4, 3, 8], 61, 'el Caballo de guerra cathayano (M7 HA3 F3 I3 A1) se suma: M7, A 2+1, +16 pts'],
  ['ct_gatemaster', 'Maestro de la Puerta', /^Gate Master: /, [4, 7, 4, 4, 4, 3, 4, 3, 9], 80, ''],
  ['ct_gatemaster_horse', 'Maestro de la Puerta a caballo', /Cathayan Warhorse: M7/, [7, 7, 4, 4, 4, 3, 4, 4, 9], 96, 'caballo +16 pts, A 3+1'],
  ['ct_magistrate', 'Magistrado Señor', /^Lord Magistrate: /, [4, 5, 4, 3, 3, 3, 4, 2, 9], 65, ''],
  ['ct_strategist', 'Estratega', /^Lord Magistrate: .*Strategist/, [4, 4, 4, 3, 3, 2, 3, 1, 9], 40, ''],
  ['ct_shugengan', 'Señor Shugengan (jinete + Longma)', /^Shugengan Lord: /, [9, 6, 3, 4, 5, 7, 6, 7, 9], 220, 'Vuelo (9) fija M 9; A = 4 del jinete + 3 del Gran Espíritu Longma'],
  ['ct_shugengan_gen', 'General Shugengan', /General: 5 3 4 5 6 5 3 8 145/, [9, 5, 3, 4, 5, 6, 5, 6, 8], 145, 'A = 3 + 3 del Longma'],
  ['ct_jade', 'Guerrero de Jade (alabardas)', /^Jade Warrior: /, [4, 4, 3, 3, 3, 1, 3, 1, 8], 8, ''],
  ['ct_jade_spear', 'Guerrero de Jade (escudos)', /^Jade Warrior: /, [4, 4, 3, 3, 3, 1, 3, 1, 8], 8, ''],
  ['ct_lancers', 'Lancero de Jade', /^Jade Lancer: /, [7, 4, 3, 3, 3, 1, 3, 2, 8], 20, 'M7 y A 1+1 del Caballo de guerra cathayano (incluido en los 20 pts)'],
  ['ct_miaoying_h', 'Miao Ying (Humana)', /^Miao Ying 485/, [4, 7, 5, 4, 4, 7, 7, 4, 10], 485, ''],
  ['ct_miaoying', 'Miao Ying (Dragón)', /^Miao Ying 485/, [9, 8, 3, 7, 6, 7, 6, 6, 10], 485, 'Volar (9)'],
  ['ct_lanterns', 'Linterna Celeste', /^Sky Lantern: heavy chariot/, [8, 3, 4, 5, 4, 7, 3, 6, 8], 135, 'FAQ 1.5.1 p.34: Resistencia 4 (notas leen 5); 4 artilleros A1 + Linterna A2'],
  ['ct_sentinel', 'Centinela Cathayano', /^Cathayan Sentinel: /, [6, 5, 1, 6, 6, 6, 3, 3, 10], 230, ''],
  ['ct_cannon', 'Gran Cañón Cathayano', /^Grand Cannon: /, [4, 3, 3, 3, 6, 3, 3, 3, 7], 130, 'máquina T6 H3; dotación de 3 (A3)'],
  ['ct_rockets', 'Batería de Cohetes Lluvia de Fuego', /^Fire Rain Rocket Battery: /, [4, 3, 3, 3, 6, 3, 3, 3, 7], 130, ''],
];
export function units() {
  setBook5('cathay', 'CT', AJ);
  for (const [id, nm, rx, p, pts, com] of U_) {
    KS.forEach((k, i) => c5(`${nm}: ${k} ${p[i]}`, N(rx), () => statsRow(id, KS.map((_, j) => (j === i ? p[j] : null))), dU(id), null, com));
    c5(`${nm}: coste ${pts} pts`, N(rx), () => { const m = UN[id].min > 1 ? UN[id].min : 1; const c = cost(id, m); return c === pts * m || `motor ${c} (${m} mod.) libro ${pts * m}`; }, dU(id));
  }
}
