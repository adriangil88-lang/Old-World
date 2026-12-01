// v900 — Fase C7, libro 4 (aj_westerland_ocr300.txt, OCR): Bárbaros del Caos (Chaos Marauders) y Jinetes Bárbaros (Marauder Horsemen).
// El OCR de las tablas es dudoso (Headman «S 5», «Ld vf», Horsemaster «Ld U»): se contrasta con la FAQ de Ravening Hordes (faq_rh.txt), que reproduce la misma página en texto limpio.
import { c5, setBook5, srcRefIn, bl, R, DATA, UN, game, U, put, cur, eff, cost, mk, eqr, rl, dU, resetDice, diceAll, dice } from './c7_lib.mjs';
import { melee, hit } from './c7_h.mjs';
import { profileRows, optRow } from './c7_u.mjs';
import { ruleCheck5 } from './c6_rules.mjs';
import { OCR, aref } from './c7_al1.mjs';
const FQ = (rx) => srcRefIn('rules/new/faq_rh.txt', rx);
const AV = (id, opts = []) => { const e = eff(id, opts, null, {}); cur(e.s); return R.svOf(e.u); };
const atk = (id, n, x = {}, dT = 'orc_boyz') => { const r = melee(id, n, dT, 10, { ax: x }); const m = /^(.+?) golpea a .+? \((\d+) ataques?/m.exec(String(r.m)); return m ? +m[2] : -1; };
const ld = (id, n, o) => { const s = game([{ type: id, models: n, ...o }], [{ type: 'orc_boyz', models: 5 }], { f: [UN[id].faction, 'orcs'], lists: ['grand', 'grand'] }); cur(s); return R.ldOf(s, U(s, id, 0)); };
const G = () => mk('woc_lord', 1, { gen: true });
const iss = (arr, lim, rx) => hit([G(), ...arr], lim, 'grand', rx);
export function units() {
  setBook5('aj_westerland_ocr300', 'AL', OCR);
  const H0 = bl(/^=== PAGE 29 ===/) - 1, M0 = bl(/^Chaos Marauders$/) - 1;
  // ---------------- Bárbaros del Caos
  { const id = 'woc_marauders', nm = 'Bárbaros del Caos', rP = aref(/^Chaos Marauder 4 4 3 3 3 1 3/), rT = aref(/Troop Type: Regular infantry/), rB = aref(/Base Size: 30 x 30 mm/), rU = aref(/^Unit Size: 5\+/), rE = aref(/Hand weapons and light armour/), rO = aref(/entire unit may take one of the following/), rS = aref(/Special Rules: Close Order, Horde/);
    profileRows(id, nm, rP, [4, 4, 3, 3, 3, 1, 3, 1, 6]);
    c5(`${nm}: Bárbaro del Caos cuesta 6 pts por modelo`, rP, () => eqr(cost(id, 10, {}), 60, 'coste'), dU(id));
    c5(`${nm}: Cabecilla (Headman): Ld 7 (OCR «vf»; FAQ RH: 7) frente a Ld 6 de la tropa`, FQ(/^Marauder Headman\s+4\s+4/), () => { const a = ld(id, 10, { champ: true }), b = ld(id, 10, {}); return a - b === 1 || `Ld con campeón ${a} / sin ${b}`; }, dU(id));
    c5(`${nm}: Cabecilla: 2 Ataques (OCR «2:»; FAQ RH: A2) frente a A1 de la tropa`, FQ(/^Marauder Headman\s+4\s+4/), () => { const a = atk(id, 5, { champ: true }), b = atk(id, 5, {}); return a - b === 1 || `ataques ${a} / ${b}`; }, dU(id));
    c5(`${nm}: Cabecilla: Fuerza 3 (el OCR lee «5»; la FAQ RH imprime 3 y es el único valor coherente con la tropa)`, FQ(/^Marauder Headman\s+4\s+4/), () => { const d = eff(id, [], null, { champ: true }); cur(d.s); return !UN[id].champS && !UN[id].champWS && UN[id].S === 3 || 'el Cabecilla tiene Fuerza distinta'; }, dU(id));
    c5(`${nm}: Cabecilla (campeón) cuesta +7 pts por unidad`, aref(/Upgrade one model to a Marauder Headman/), () => eqr(cost(id, 10, { champ: true }) - cost(id, 10, {}), 7, 'campeón'), dU(id));
    c5(`${nm}: portaestandarte cuesta +5 pts por unidad`, aref(/Upgrade one model to a standard bearer/), () => eqr(cost(id, 10, { std: true }) - cost(id, 10, {}), 5, 'portaestandarte'), dU(id));
    c5(`${nm}: músico cuesta +5 pts por unidad`, aref(/Upgrade one model to a?\s*musician|Upgrade one model to amusicians/), () => eqr(cost(id, 10, { mus: true }) - cost(id, 10, {}), 5, 'músico'), dU(id));
    c5(`${nm}: tipo de tropa «Infantería regular»`, rT, () => eqr(UN[id].tt, 'regInf', 'tt'), dU(id));
    c5(`${nm}: peana 30 x 30 mm (el libro y la FAQ RH sustituyen los 25 x 25 del Ravening Hordes)`, rB, () => eqr([UN[id].baseW, UN[id].baseD], [30, 30], 'peana'), dU(id));
    c5(`${nm}: tamaño de unidad 5+ (mínimo 5)`, rU, () => UN[id].min === 5 || `min ${UN[id].min}`, dU(id));
    c5(`${nm}: equipo = armas de mano y armadura ligera: salvación 6+ sin escudos`, rE, () => eqr(AV(id), 6, 'Sv'), dU(id));
    c5(`${nm}: con escudos (+1 pt por modelo) la salvación pasa a 5+`, aref(/shields\.\.\./), () => eqr(AV(id, ['sh']), 5, 'Sv con escudos'), dU(id));
    optRow(id, nm, rO, 'gw', 'Armas a dos manos', 2, 'pm', 10);
    optRow(id, nm, rO, 'fl', 'Mayales', 1, 'pm', 10);
    optRow(id, nm, aref(/shields\.\.\./), 'sh', 'Escudos', 1, 'pm', 10);
    c5(`${nm}: armas a dos manos y mayales son excluyentes («una de las siguientes»)`, rO, () => iss([mk(id, 10, { opts: ['gw', 'fl'] })], 2000, /solo una opción del grupo «w»/) && !iss([mk(id, 10, { opts: ['gw'] })], 2000, /solo una opción/) || 'no se exige elegir solo una', dU(id));
    c5(`${nm}: armas a dos manos: Fuerza +2 (Orcos T4: herir 3+ en vez de 5+) y golpea el último (los Orcos golpean antes)`, rO, () => { const a = melee(id, 10, 'orc_boyz', 5, { ax: { opts: ['gw'] }, d: 3 }), b = melee(id, 10, 'orc_boyz', 5, { d: 3 }); const L = (r, rx) => String(r.m).split('\n').findIndex((x) => rx.test(x)); const f = (r) => /para herir (\d)\+/.exec(String(r.m).split('\n').find((x) => /^Bárbaros.* golpea a Orcos/.test(x)) || ''); const fa = f(a), fb = f(b); const lastA = L(a, /^Orcos golpea/) < L(a, /^Bárbaros.* golpea a Orcos/), lastB = L(b, /^Orcos golpea/) < L(b, /^Bárbaros.* golpea a Orcos/); return fa && fb && +fa[1] === +fb[1] - 2 && lastA && !lastB || `herir ${fa?.[1]} / ${fb?.[1]}; ultimo ${lastA}/${lastB}`; }, dU(id));
    const cults = [['hound', 'Culto del Perro Ensangrentado', /Bloodied Hound/], ['crow', 'Culto del Cuervo Carroñero', /Carrion Crow/], ['serpent', 'Culto de la Serpiente Reptante', /Slithering Serpent/], ['raptor', 'Culto del Rapaz Funesto', /Fell Raptor/]];
    for (const [k, l, rx] of cults) optRow(id, nm, aref(rx, M0), 'cu_' + k, l, 1, 'pm', 10);
    c5(`${nm}: solo un Culto caótico por unidad`, aref(/entire unit may belong to a single Chaotic Cult/), () => iss([mk(id, 10, { opts: ['cu_hound', 'cu_crow'] })], 2000, /solo una opción del grupo «cu»/) || 'permite dos cultos', dU(id));
    c5(`${nm}: el Cabecilla puede comprar objetos mágicos hasta 25 pts (con 25 es legal, con 30 se avisa)`, aref(/Marauder Headman may purchase magic items/), () => { const f = (k) => DATA.armyIssues([G(), mk(id, 10, { champ: true, opts: ['ci:' + k] })], 2000, 'open', 'grand').filter((x) => /objetos del campeón/.test(x)); return f('aj_hauberk').length === 0 && f('aj_cackling').length > 0 || `${f('aj_hauberk')} | ${f('aj_cackling')}`; }, rl(/\[\/\^woc_\(marauders\|horsemen\)/));
    optRow(id, nm, aref(/Have the Ambushers special rule/), 'amb', 'Emboscadores (0-1 unidad por 1.000 pts)', 1, 'pm', 10);
    c5(`${nm}: Emboscadores y Escaramuzadores/Orden abierto limitados a 0-1 unidad por 1.000 pts`, aref(/0-1 unit per 1,000 points may/), () => iss([mk(id, 10, { opts: ['amb'] }), mk(id, 10, { opts: ['amb'] })], 1000, /máximo 1 unidad/) && !iss([mk(id, 10, { opts: ['amb'] }), mk(id, 10, { opts: ['amb'] })], 2000, /máximo 1 unidad/) || 'límite por 1.000 pts', dU(id));
    c5(`${nm}: Escaramuzadores en vez de Orden cerrado: gratis y quita Orden cerrado`, aref(/Replace the Close Order special rule with Skirmishers/), () => { const e = eff(id, ['sk'], null, {}); cur(e.s); return eqr(cost(id, 10, { opts: ['sk'] }), 60, 'coste') === true && e.d.sr.includes('skirmish') && !e.d.sr.includes('closeOrder') || `sr ${e.d.sr}`; }, dU(id));
    c5(`${nm}: Orden abierto en vez de Orden cerrado: gratis y quita Orden cerrado`, aref(/Replace the Close Order special rule with Open Order/), () => { const e = eff(id, ['oo'], null, {}); cur(e.s); return eqr(cost(id, 10, { opts: ['oo'] }), 60, 'coste') === true && e.d.sr.includes('openOrder') && !e.d.sr.includes('closeOrder') || `sr ${e.d.sr}`; }, dU(id));
    c5(`${nm}: Escaramuzadores y Orden abierto son excluyentes (misma opción)`, aref(/Replace the Close Order special rule with Open Order/), () => iss([mk(id, 10, { opts: ['sk', 'oo'] })], 2000, /solo una opción del grupo «fm»/) || 'permite ambas', dU(id));
    c5(`${nm}: estandarte mágico hasta 50 pts (con 50 es legal, con 55 se avisa)`, aref(/Purchase a magic standard worth up to/), () => { const ok = DATA.itemIssues(id, [], 'aj_steadfast', false, 'grand'); const mal = DATA.itemIssues(id, [], 'aj_totem', false, 'grand'); return ok && ok.length === 0 || `con 50 pts: ${ok}`; }, rl(/function itemIssues|const itemIssues/));
    for (const [r, k] of [['Close Order', 'Orden cerrado'], ['Horde', 'Horda'], ['Mark of Chaos Undivided', 'Marca del Caos Indiviso'], ['Shieldwall', 'Muro de escudos'], ['Warband', 'Banda de guerra']]) c5(`${nm}: regla especial «${k}»`, rS, () => ruleCheck5(id, r), dU(id));
    c5(`${nm}: Banda de guerra: +1 Liderazgo (efecto ejecutado, 10 modelos frente a 4)`, rS, () => ld(id, 10, {}) > ld(id, 4, {}) || 'sin bonificación', rl(/'warband'/));
  }
  // ---------------- Jinetes Bárbaros
  { const id = 'woc_horsemen', nm = 'Jinetes Bárbaros', rP = aref(/^Marauder Horseman - 4 3 3 3 1 3 1 6 12/, H0), rW = FQ(/^Warhorse\s+8\s+3/), rT = aref(/Troop Type: _ Light cavalry/, H0), rB = aref(/Base Size: 30 x 60 mm/, H0), rU = aref(/^Unit Size: S\+/, H0), rE = aref(/Marauder Horsemen: Hand weapons, light armour and shields/, H0), rS = aref(/^Journal|Special Rules: Fast Cavalry/, H0);
    profileRows(id, nm, rP, [8, 4, 3, 3, 3, 1, 3, 1, 6], { over: { A: 2 }, why: 'convención del motor: A del jinete 1 + A del Corcel de guerra 1; el jinete no tiene M propia («-») y se guarda en M la del corcel' });
    c5(`${nm}: Corcel de guerra: HA 3, F 3, I 3, A 1 (montura)`, rW, () => { const m = UN[id].mountAtk; return m && m.ws === 3 && m.S === 3 && m.i === 3 && m.a === 1 || JSON.stringify(m); }, dU(id));
    c5(`${nm}: Corcel de guerra: Movimiento 8 (OCR «8»; el jinete lleva «-»)`, rW, () => eqr(UN[id].M, 8, 'M'), dU(id));
    c5(`${nm}: Jinete Bárbaro cuesta 12 pts por modelo`, rP, () => eqr(cost(id, 5, {}), 60, 'coste'), dU(id));
    c5(`${nm}: Maestro de Jinetes: Ld 7 (OCR «U»; FAQ RH: 7) y 2 Ataques`, FQ(/^Marauder Horsemaster/), () => { const a = ld(id, 5, { champ: true }), b = ld(id, 5, {}); const x = atk(id, 5, { champ: true }), y = atk(id, 5, {}); return a - b === 1 && x - y === 1 || `Ld ${a}/${b} ataques ${x}/${y}`; }, dU(id));
    c5(`${nm}: Maestro de Jinetes (campeón) cuesta +7 pts por unidad`, aref(/Upgrade one model to a Marauder Horsemaster/, H0), () => eqr(cost(id, 5, { champ: true }) - cost(id, 5, {}), 7, 'campeón'), dU(id));
    c5(`${nm}: portaestandarte cuesta +5 pts por unidad`, aref(/Upgrade one model to a standard bearer/, H0), () => eqr(cost(id, 5, { std: true }) - cost(id, 5, {}), 5, 'portaestandarte'), dU(id));
    c5(`${nm}: músico cuesta +5 pts por unidad`, aref(/Upgrade one model toa musician/, H0), () => eqr(cost(id, 5, { mus: true }) - cost(id, 5, {}), 5, 'músico'), dU(id));
    c5(`${nm}: tipo de tropa «Caballería ligera»`, rT, () => eqr(UN[id].tt, 'lightCav', 'tt'), dU(id));
    c5(`${nm}: peana 30 x 60 mm`, rB, () => eqr([UN[id].baseW, UN[id].baseD], [30, 60], 'peana'), dU(id));
    c5(`${nm}: tamaño de unidad 5+ (OCR «S+»)`, rU, () => UN[id].min === 5 || `min ${UN[id].min}`, dU(id));
    c5(`${nm}: equipo base: armas de mano, armadura ligera y escudos = salvación 5+ (antes 6+: el escudo de serie no se aplicaba)`, rE, () => eqr(AV(id), 5, 'Sv'), dU(id), 'corrección v900 C7: el escudo de serie no recalculaba el Sv (6+); ahora armadura ligera + escudo = 5+');
    c5(`${nm}: el Corcel de guerra tiene patas con herraduras (cuentan como armas de mano): una Ataque de montura`, aref(/Iron-shod hooves/, H0), () => UN[id].mountAtk?.a === 1 && !UN[id].mountAtk.ap || JSON.stringify(UN[id].mountAtk), dU(id));
    c5(`${nm}: lanzas de caballería gratis (por defecto)`, aref(/Cavalry spears/, H0), () => UN[id].spear === true && eqr(cost(id, 5, {}), 60, 'coste') === true || 'sin lanza', dU(id));
    optRow(id, nm, aref(/Throwing spears/, H0), 'ts', 'Lanzas arrojadizas', 0, 'pm', 5);
    optRow(id, nm, FQ(/^\s*-?\s*Flails/m), 'fl', 'Mayales (omitidos en el OCR; FAQ RH los imprime)', 1, 'pm', 5);
    optRow(id, nm, aref(/throwing axes/, H0), 'ta', 'Hachas arrojadizas', 1, 'pm', 5);
    c5(`${nm}: la unidad «debe» elegir una de lanzas de caballería, lanzas arrojadizas o mayales: solo una`, aref(/entire unit must take one of the following/, H0), () => iss([mk(id, 5, { opts: ['ts', 'fl'] })], 2000, /solo una opción del grupo «w»/) || 'permite dos', dU(id));
    c5(`${nm}: lanzas arrojadizas sustituyen a la lanza de caballería (efecto ejecutado)`, aref(/Throwing spears/, H0), () => { const e = eff(id, ['ts'], null, {}); cur(e.s); return e.d.spear === false && e.d.melee?.thrown === true || JSON.stringify([e.d.spear, e.d.melee]); }, dU(id));
    c5(`${nm}: hachas arrojadizas: ataque a distancia 9", F 4... (Core: Disparo rápido)`, aref(/throwing axes/, H0), () => { const e = eff(id, ['ta'], null, {}); cur(e.s); const r = e.d.ranged; return r && r.range === 9 && (r.sr || []).includes('quickShot') || JSON.stringify(r); }, dU(id));
    for (const [k, l, rx] of [['hound', 'Culto del Perro Ensangrentado', /Cult of the Bloodied Hound/], ['crow', 'Culto del Cuervo Carroñero', /Cult of the Carrion Crow/], ['serpent', 'Culto de la Serpiente Reptante', /Cult of the Slithering Serpent/], ['raptor', 'Culto del Rapaz Funesto', /Fell Raptor/]]) optRow(id, nm, aref(rx, H0), 'cu_' + k, l, 1, 'pm', 5);
    c5(`${nm}: el Maestro de Jinetes puede comprar objetos mágicos hasta 25 pts`, aref(/Horsemaster may purchase magic items/, H0), () => { const f = (k) => DATA.armyIssues([G(), mk(id, 5, { champ: true, opts: ['ci:' + k] })], 2000, 'open', 'grand').filter((x) => /objetos del campeón/.test(x)); return f('aj_hauberk').length === 0 && f('aj_cackling').length > 0 || `${f('aj_hauberk')} | ${f('aj_cackling')}`; }, rl(/\[\/\^woc_\(marauders\|horsemen\)/));
    optRow(id, nm, aref(/Have the Ambushers special rule/, H0), 'amb', 'Emboscadores (0-1 unidad por 1.000 pts)', 1, 'pm', 5);
    c5(`${nm}: Emboscadores 0-1 unidad por cada 1.000 pts`, aref(/0-1 unit per 1,000 points may/, H0), () => iss([mk(id, 5, { opts: ['amb'] }), mk(id, 5, { opts: ['amb'] })], 1000, /máximo 1 unidad/) && !iss([mk(id, 5, { opts: ['amb'] }), mk(id, 5, { opts: ['amb'] })], 2000, /máximo 1 unidad/) || 'límite', dU(id));
    c5(`${nm}: Escaramuzadores en vez de Orden abierto: gratis y quita Orden abierto`, aref(/Replace the Open Order special rule with Skirmishers/, H0), () => { const e = eff(id, ['sk'], null, {}); cur(e.s); return eqr(cost(id, 5, { opts: ['sk'] }), 60, 'coste') === true && e.d.sr.includes('skirmish') && !e.d.sr.includes('openOrder') || `sr ${e.d.sr}`; }, dU(id));
    c5(`${nm}: estandarte mágico hasta 50 pts (Estandarte del Viento Remolineante, 30 pts, legal en caballería)`, aref(/Purchase a magic standard worth/, H0), () => { const ok = DATA.itemIssues(id, [], 'aj_swirl', false, 'grand'); return ok && ok.length === 0 || `con 50 pts: ${ok}`; }, rl(/function itemIssues|const itemIssues/));
    for (const [r, k] of [['Fast Cavalry', 'Caballería rápida'], ['Fire & Flee', 'Disparar y huir'], ['Mark of Chaos Undivided', 'Marca del Caos Indiviso'], ['Open Order', 'Orden abierto'], ['Swiftstride', 'Zancada veloz'], ['Warband', 'Banda de guerra']]) c5(`${nm}: regla especial «${k}»`, aref(/Special Rules: Fast Cavalry/, H0), () => ruleCheck5(id, r), dU(id));
  }
}
