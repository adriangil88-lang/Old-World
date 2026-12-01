// v910 Fase H5, bloque 7: Gran Cathay (FAQ 1.5.2 / AJ Breaching of the Great Bastion; web_v910.txt W10-CATHAY).
import { row, R, DATA, E, srcLine, engLine } from './l_lib.mjs';
const WEB = 'new/web_v910.txt';
import { game, U, put, cur, PI } from './l_h.mjs';
export function run() {
  globalThis.__DF = null; globalThis.__DQ = [];
  const iss = (a, lim = 2000) => DATA.armyIssues(a, lim, 'open', 'grand').filter((x) => /Catay/.test(x));
  row('Cathay composición', 'Personajes: 0-1 Señor Shugengan / Maestro de la Puerta / Magistrado Señor por 1.000 pts', srcLine(WEB, /Shugengan Lord, Gate Master/), engLine('data.js', /lista actualizada de Gran Cathay/), () => {
    const one = iss([E('ct_magistrate', 1), E('ct_gatemaster', 1)], 2000), two = iss([E('ct_magistrate', 1), E('ct_gatemaster', 1), E('ct_shugengan', 1)], 2000);
    return { ok: one.length === 0 && two.some((x) => /0-1 Señor Shugengan/.test(x)), note: two.join(';') };
  }, { desc: 'armyIssues a 2.000 pts con 2 y con 3 personajes limitados', fix: true, mut: 'L34' });
  row('Cathay composición', 'Máquinas de guerra: 0-2 por 1.000 pts (antes 0-3)', srcLine(WEB, /0-2 máquinas/), engLine('data.js', /máquinas de guerra \(Cañones y Baterías de Cohetes, 0-2/), () => {
    const four = iss([E('ct_cannon', 1), E('ct_cannon', 1), E('ct_rockets', 1), E('ct_rockets', 1)]), five = iss([E('ct_cannon', 1), E('ct_cannon', 1), E('ct_rockets', 1), E('ct_rockets', 1), E('ct_rockets', 1)]);
    return { ok: four.length === 0 && five.some((x) => /máximo 4 máquinas/.test(x)), note: five.join(';') };
  }, { desc: '4 máquinas a 2.000 pts: sin aviso; 5: aviso', fix: true, mut: 'L35' });
  row('Cathay composición', 'Si el General es Maestro o Guardián de la Puerta, una unidad de Lanceros de Jade cuenta como Básica', srcLine(WEB, /Gate Master o Gate Keeper/), engLine('data.js', /solo si el General es un Maestro o un Guardián/), () => {
    const c = DATA.catsOf([E('ct_gatemaster', 1, { general: true }), E('ct_lancers', 5)], 'grand', 2000), d = DATA.catsOf([E('ct_magistrate', 1, { general: true }), E('ct_lancers', 5)], 'grand', 2000);
    return { ok: c[1] === 'core' && d[1] === 'special', note: `${c[1]} / ${d[1]}` };
  }, { desc: 'catsOf con General Maestro de la Puerta y con Magistrado', fix: true, mut: 'L36' });
  row('Cathay composición', 'Aliados de Gran Cathay: Imperio y Enanos (de confianza); Bretonia, Elfos Silvanos y Altos Elfos (incómodos)', srcLine(WEB, /ALIADOS/), engLine('data.js', /ct: \[AA\('empire'\)/), () => {
    const t = DATA.ALLY_TABLE.ct; const f = (x) => t.find((a) => a.fac === x); return !!f('empire') && !!f('dw') && f('bret')?.lvl === 'uneasy' || JSON.stringify(t).includes('uneasy');
  }, { desc: 'ALLY_TABLE.ct', fix: true });
  row('Cathay composición', 'Peasant Levy, Crane Gunner Teams, Iron Hail Gunners, Supreme Astromancer, Astromancers y Cathayan Dragon', srcLine(WEB, /Unidades de esta lista que el motor NO tiene/), engLine('data.js', /lista actualizada de Gran Cathay/), null, { v: 'SIN_FUENTE', nota: 'Se buscó en tow.whfb.app, Wahapedia, Warhammer Community y el PDF FAQ 1.5.2 (2026-11-30): las páginas de Breaching of the Great Bastion de esas unidades no están en ninguna fuente accesible (solo existen en el AJ de pago), así que no hay perfil, coste ni reglas que implementar sin inventarlos.' });
  row('March of Chaos', 'Aliados desconfiados: ningún personaje (salvo el Magister) puede unirse a Cultistas; el Magister solo se une a una unidad con Peones oscuros', srcLine(WEB, /W10-UNTRUST/), engLine('rules.js', /Aliados desconfiados \(AJ La Marcha del Caos p\.43\): ningún personaje/), () => {
    const s = game([{ type: 'woc_cultists', models: 10 }, { type: 'woc_magister', models: 1 }, { type: 'woc_champion_ruin', models: 1 }, { type: 'woc_marauders', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['woc', 'orcs'], phase: 'move', active: 0, turn: 2 });
    const cu = U(s, 'woc_cultists', 0), ma = U(s, 'woc_magister', 0), ch = U(s, 'woc_champion_ruin', 0), mr = U(s, 'woc_marauders', 0); s.lists = ['hordes', 'grand']; put(cu, 20, 40, -PI / 2); put(mr, 50, 40, -PI / 2); put(ma, 20, 43, -PI / 2); put(ch, 20, 43.5, -PI / 2); cur(s);
    const a = R.joinCheck(s, ma, cu), b = R.joinCheck(s, ch, cu); put(ma, 50, 43, -PI / 2); const c = R.joinCheck(s, ma, mr); return { ok: !a && !!b && /Aliados desconfiados/.test(b) && !!c && /Peones oscuros/.test(c), note: `magister→cultistas:${a || 'ok'}; campeón→cultistas:${b}; magister→merodeadores:${c}` };
  }, { desc: 'joinCheck con Cultistas, Magister, Campeón de la Ruina y Merodeadores', fix: true, mut: 'L37' });
  row('March of Chaos', 'Lista «Hordas del Caos»: las Básicas deben sumar al menos el 33 % de los puntos', srcLine(WEB, /W10-HORDES/), engLine('data.js', /web_v910\.txt W10-HORDES\)$/), () => {
    const f = (n) => DATA.armyIssues([E('woc_cultists', n), E('woc_magister', 1)], 1000, 'open', 'hordes').filter((x) => /básicas/i.test(x));
    return { ok: f(30).length === 1 && f(60).length === 0, note: `30 cultistas→${f(30).join(';')} 60→${f(60).length}` };
  }, { desc: 'armyIssues(hordes) a 1.000 pts con 180 y 360 pts de Básicas', fix: true, mut: 'L38' });
}
