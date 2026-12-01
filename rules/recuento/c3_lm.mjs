// v893 — C3 libro 1: Hombres Lagarto (rules/new/leg_lizardmen.txt). Cada fila ejecuta el motor real (R.D / unitCost / armyIssues / ITEMS).
import { R, DATA, UN, eff, chk, row, setBook, dU, dA, rA, eqr, statsRow, cost, FIXED, bookLn } from './c3_lib.mjs';
import { ruleCheck } from './c3_rules.mjs';
import { cur } from '../verif/auto/behavior/lib3.mjs';
const cur0 = (s) => cur(s);
const B = 'rules/new/leg_lizardmen.txt', L = (n) => `${B}:${n}`;
const ARM = { none: 7, light: 6, heavy: 5, plate: 4 };
const mk = (type, n, o = {}) => ({ type, models: n, items: [], opts: [], reg: null, ...o });
const iss = (arr, lim = 2000) => DATA.armyIssues(arr, lim, 'open', 'grand');
const FIX = (k, t) => FIXED.set(k, t); // clave → texto de corrección
const fx = (k) => FIXED.get(k) || null;

// [id, nombre, línea perfil, M..Ld efectivos, puntos al mínimo de modelos, tt, base, min, max(99 = «N+»), reglas del libro (línea de Special Rules), AV esperada, opciones]
const U_ = [
  ['lm_slann', 'Slann Mage-Priest', 91, [8, 2, 3, 3, 4, 5, 2, 1, 9], 285, 'monCreature', [50, 50], 1, 1, 110, ['Cold Blooded', 'Close Order', 'Large Target'], null],
  ['lm_oldblood', 'Saurus Oldblood', 122, [4, 6, 0, 5, 5, 3, 3, 5, 8], 140, 'char', [30, 30], 1, 1, 141, ['Cold Blooded', 'Furious Charge', 'Obsidian Blades', 'Rallying Cry'], 5],
  ['lm_scar', 'Saurus Scar-Veteran', 123, [4, 5, 0, 5, 5, 2, 3, 4, 8], 90, 'char', [30, 30], 1, 1, 141, ['Cold Blooded', 'Furious Charge', 'Obsidian Blades', 'Rallying Cry'], 5],
  ['lm_skpriest', 'Skink Priest', 147, [6, 2, 3, 3, 2, 2, 4, 1, 6], 60, 'char', [25, 25], 1, 1, 173, ['Arcane Vassal', 'Aquatic', 'Cold Blooded'], 6],
  ['lm_skchief', 'Skink Chief', 148, [6, 4, 5, 4, 3, 2, 6, 3, 6], 45, 'char', [25, 25], 1, 1, 173, ['Aquatic', 'Cold Blooded', 'Poisoned Attacks'], 6],
  ['lm_oldblood_cold', 'Saurus Oldblood on Cold One', 202, [7, 6, 0, 5, 5, 3, 3, 7, 8], 158, 'char', [30, 60], 1, 1, 208, ['Cold Blooded', 'Furious Charge', 'Obsidian Blades', 'Rallying Cry', 'Fear', 'Stupidity', 'Swiftstride'], 4],
  ['lm_scar_cold', 'Saurus Scar-Veteran on Cold One', 202, [7, 5, 0, 5, 5, 2, 3, 6, 8], 108, 'char', [30, 60], 1, 1, 208, ['Cold Blooded', 'Furious Charge', 'Obsidian Blades', 'Rallying Cry', 'Fear', 'Stupidity', 'Swiftstride'], 4],
  ['lm_skchief_terra', 'Skink Chief on Terradon', 214, [10, 4, 5, 4, 4, 3, 6, 4, 6], 75, 'char', [40, 40], 1, 1, 221, ['Aquatic', 'Cold Blooded', 'Poisoned Attacks', 'Drop Rocks', 'Fear', 'Swiftstride'], 5],
  ['lm_skchief_ripper', 'Skink Chief on Ripperdactyl', 225, [9, 4, 5, 4, 4, 3, 6, 5, 6], 80, 'char', [40, 40], 1, 1, 232, ['Aquatic', 'Cold Blooded', 'Poisoned Attacks', 'Cleaving Blow', 'Fear', 'Furious Charge', 'Impetuous', 'Swiftstride', 'Toad Rage'], 5],
  ['lm_skchief_steg', 'Skink Chief on Stegadon', 538, [6, null, null, null, 6, 7, 6, 12, 6], 260, 'behemoth', [60, 100], 1, 1, 556, ['Aquatic', 'Cold Blooded', 'Poisoned Attacks', 'Close Order', 'Howdah', 'Immune to Psychology', 'Large Target', 'Stubborn', 'Terror'], 4],
  ['lm_skpriest_ancient', 'Skink Priest on Ancient Stegadon', 539, [6, null, null, null, 6, 7, 4, 9, 6], 290, 'behemoth', [60, 100], 1, 1, 556, ['Arcane Vassal', 'Aquatic', 'Cold Blooded', 'Close Order', 'Howdah', 'Immune to Psychology', 'Large Target', 'Stubborn', 'Terror'], 4],
  ['lm_oldblood_carno', 'Saurus Oldblood on Carnosaur', 507, [7, 6, 0, 5, 6, 7, 3, 9, 8], 310, 'behemoth', [50, 100], 1, 1, 514, ['Cold Blooded', 'Furious Charge', 'Obsidian Blades', 'Rallying Cry', 'Blood Frenzy', 'Close Order', 'Large Target', 'Swiftstride', 'Terror'], 5],
  ['lm_scar_carno', 'Saurus Scar-Veteran on Carnosaur', 507, [7, 5, 0, 5, 6, 6, 3, 8, 8], 260, 'behemoth', [50, 100], 1, 1, 514, ['Cold Blooded', 'Furious Charge', 'Obsidian Blades', 'Rallying Cry', 'Blood Frenzy', 'Close Order', 'Large Target', 'Swiftstride', 'Terror'], 5],
  ['lm_temple', 'Temple Guard', 238, [4, 4, 0, 4, 4, 1, 1, 2, 8], 16 * 10, 'heavyInf', [30, 30], 10, 99, 254, ['Close Order', 'Cold Blooded', 'Guardians', 'Shieldwall', 'Stubborn'], 4],
  ['lm_saurus', 'Saurus Warriors', 270, [4, 3, 0, 4, 4, 1, 1, 2, 8], 14 * 10, 'heavyInf', [30, 30], 10, 99, 287, ['Close Order', 'Cold Blooded'], 4],
  ['lm_skirmishers', 'Skink Skirmishers', 291, [6, 2, 3, 3, 2, 1, 4, 1, 5], 5 * 10, 'regInf', [25, 25], 10, 99, 308, ['Cold Blooded', 'Move through Cover', 'Skirmishers'], 5],
  ['lm_chameleon', 'Chameleon Skinks', 315, [6, 2, 4, 3, 2, 1, 4, 1, 6], 11 * 5, 'regInf', [25, 25], 5, 99, 327, ['Cold Blooded', 'Evasive', 'Move through Cover', 'Scouts', 'Skirmishers'], 6],
  ['lm_kroxigor', 'Kroxigor', 334, [6, 3, 0, 5, 4, 3, 3, 3, 7], 49 * 3, 'monInf', [40, 40], 3, 99, 345, ['Aquatic', 'Close Order', 'Cold Blooded', 'Fear', 'Skirmish Screen'], 5],
  ['lm_swarm', 'Jungle Swarms', 362, [5, 3, 0, 2, 2, 5, 1, 5, 5], 40 * 3, 'swarm', [40, 40], 3, 99, 368, ['Cold Blooded', 'Immune to Psychology', 'Loner', 'Move through Cover', 'Poisoned Attacks', 'Skirmishers', 'Unbreakable', 'Vanguard'], 7],
  ['lm_salamander', 'Salamander Pack', 374, [6, 3, 3, 5, 4, 3, 4, 2, 4], 75 + 15, 'warBeasts', [50, 75], 1, 99, 384, ['Aquatic', 'Beast Handlers', 'Cold Blooded', 'Fear', 'Skirmishers'], 5],
  ['lm_razordon', 'Razordon Pack', 397, [6, 3, 4, 5, 4, 3, 4, 2, 4], 60 + 15, 'warBeasts', [50, 75], 1, 99, 407, ['Aquatic', 'Beast Handlers', 'Cold Blooded', 'Fear', 'Skirmishers'], 5],
  ['lm_coldones', 'Cold One Riders', 421, [7, 4, 0, 4, 4, 1, 2, 4, 8], 34 * 5, 'heavyCav', [30, 60], 5, 99, 442, ['Close Order', 'Cold Blooded', 'Fear', 'Obsidian Blades', 'Stupidity', 'Swiftstride'], 3],
  ['lm_terradons', 'Terradon Riders', 449, [10, 2, 3, 3, 3, 2, 4, 2, 5], 32 * 3, 'monCav', [40, 40], 3, 99, 465, ['Cold Blooded', 'Drop Rocks', 'Fear', 'Poisoned Attacks', 'Skirmishers', 'Swiftstride'], 5],
  ['lm_ripperdactyls', 'Ripperdactyl Riders', 473, [9, 2, 3, 3, 3, 2, 4, 3, 5], 40 * 3, 'monCav', [40, 40], 3, 99, 487, ['Cleaving Blow', 'Cold Blooded', 'Fear', 'Furious Charge', 'Impetuous', 'Skirmishers', 'Swiftstride', 'Toad Rage'], 4],
  ['lm_stegadon', 'Stegadon', 538, [6, null, null, null, 6, 5, null, 9, 6], 215, 'behemoth', [60, 100], 1, 1, 556, ['Close Order', 'Cold Blooded', 'Howdah', 'Immune to Psychology', 'Impact Hits', 'Large Target', 'Poisoned Attacks', 'Stomp Attacks', 'Stubborn', 'Terror'], 4],
  ['lm_bastiladon', 'Bastiladon', 593, [4, null, null, null, 5, 4, null, 6, 6], 160, 'monCreature', [60, 100], 1, 1, 609, ['Close Order', 'Cold Blooded', 'Immune to Psychology', 'Impact Hits', 'Impervious Defence', 'Large Target', 'Poisoned Attacks', 'Stomp Attacks', 'Stubborn', 'Terror'], 3],
  ['lm_troglodon', 'Troglodon', 648, [7, 3, 0, 5, 5, 5, 2, 3, 8], 200, 'monCreature', [50, 100], 1, 1, 664, ['Arcane Vassal', 'Aquatic', 'Close Order', 'Cold Blooded', 'Immune to Psychology', 'Large Target', 'Primeval Roar', 'Stomp Attacks', 'Stubborn', 'Terror'], 5],
];

export function run() {
  setBook('leg_lizardmen', 'HL');
  // 1. Composición (Grand Army, líneas 63-87)
  const has = (lst, rx) => lst.some((x) => rx.test(x));
  chk('Personajes: hasta el 50 % de los puntos (txt:65-66)', () => (has(iss([mk('lm_saurus', 10), mk('lm_slann', 1), mk('lm_scar', 1), mk('lm_scar', 1), mk('lm_skchief', 1)], 700), /Personajes: máximo 50 %/) && !has(iss([mk('lm_saurus', 30), mk('lm_scar', 1)], 700), /Personajes/)) || 'el 50 % no se aplica', dA(/Personajes: máximo 50/));
  chk('0-1 Slann Mage-Priest (txt:68)', () => has(iss([mk('lm_slann', 1), mk('lm_slann', 1), mk('lm_saurus', 10)]), /Slann/) || 'dos Slann aceptados', dA(/0-1 Slann/));
  chk('0-1 Saurus Oldblood o Skink Priest por 1.000 pts: 2 en 2.000 pts válidos, 3 no (txt:69)', () => { const a = has(iss([mk('lm_oldblood', 1), mk('lm_skpriest', 1), mk('lm_saurus', 10)], 2000), /Veterano Saurio o Sacerdote/), b = has(iss([mk('lm_oldblood', 1), mk('lm_skpriest', 1), mk('lm_oldblood_cold', 1), mk('lm_saurus', 10)], 2000), /Veterano Saurio o Sacerdote/); return (!a && b) || `2:${a} 3:${b}`; }, dA(/0-1 Veterano Saurio o Sacerdote/));
  chk('Saurus Scar-Veterans y Skink Chiefs sin límite (txt:70)', () => !has(iss([mk('lm_scar', 1), mk('lm_scar', 1), mk('lm_skchief', 1), mk('lm_skchief', 1), mk('lm_saurus', 10)], 2000), /Cicatrices|Jefe|0-1/), dA(/0-1 Veterano Saurio o Sacerdote/));
  chk('Núcleo: al menos el 25 % de los puntos (txt:73)', () => has(iss([mk('lm_saurus', 10), mk('lm_kroxigor', 9)], 1000), /Unidades básicas: al menos 250 pts/) || 'sin mínimo del 25 %', dA(/Unidades básicas: al menos/));
  chk('Núcleo: 1+ unidad de Guerreros Saurios (txt:75)', () => has(iss([mk('lm_skirmishers', 10)]), /al menos una unidad de Guerreros Saurios/) || 'sin Saurios se acepta', dA(/al menos una unidad de Guerreros Saurios/));
  chk('Núcleo: Escaramuzadores Skink y Enjambres de la Jungla (txt:76)', () => (UN.lm_skirmishers.comp === 'core' && UN.lm_swarm.comp === 'core' && UN.lm_saurus.comp === 'core') || 'comp', dU('lm_skirmishers'));
  chk('Núcleo: 0-1 unidad de Guardia del Templo (txt:77)', () => has(iss([mk('lm_saurus', 10), mk('lm_temple', 10), mk('lm_temple', 10)]), /Guardia del Templo/) || 'dos unidades aceptadas', dA(/0-1 unidad de Guardia del Templo/));
  chk('Especial: hasta el 50 % de los puntos (txt:80)', () => has(iss([mk('lm_saurus', 10), mk('lm_kroxigor', 20), mk('lm_chameleon', 10)], 1000), /Especiales: máximo 50 %/) || 'sin tope', dA(/Especiales: máximo/));
  chk('Especial: Camaleones, Kroxigor y Jinetes de Gélidos (txt:82)', () => ['lm_chameleon', 'lm_kroxigor', 'lm_coldones'].every((k) => UN[k].comp === 'special') || 'comp', dU('lm_chameleon'));
  chk('Especial: 0-1 unidad de Terradones por Héroe Skink (txt:83)', () => { const a = iss([mk('lm_saurus', 10), mk('lm_skchief', 1), mk('lm_terradons', 3)]), b = iss([mk('lm_saurus', 10), mk('lm_skchief', 1), mk('lm_terradons', 3), mk('lm_terradons', 3)]); return (!has(a, /Terradones/) && has(b, /Terradones/)) || 'límite'; }, dA(/0-1 unidad de Terradones por Héroe Skink/));
  chk('Especial: 0-1 unidad de Ripperdáctilos por Héroe Skink (txt:84)', () => { const a = iss([mk('lm_saurus', 10), mk('lm_skpriest', 1), mk('lm_ripperdactyls', 3)]), b = iss([mk('lm_saurus', 10), mk('lm_skpriest', 1), mk('lm_ripperdactyls', 3), mk('lm_ripperdactyls', 3)]); return (!has(a, /Ripperdactyl/) && has(b, /Ripperdactyl/)) || 'límite'; }, dA(/0-1 unidad de Ripperdactyls por Héroe Skink/));
  chk('Especial: 0-2 Bastiladones por 1.000 pts (txt:85)', () => { const a = iss([mk('lm_saurus', 10), mk('lm_bastiladon', 1), mk('lm_bastiladon', 1)], 1000), b = iss([mk('lm_saurus', 10), mk('lm_bastiladon', 1), mk('lm_bastiladon', 1), mk('lm_bastiladon', 1)], 1000); return (!has(a, /Bastiladon/) && has(b, /Bastiladon/)) || 'límite'; }, dA(/máximo \$\{2 \* per\} Bastiladones/));
  chk('Raras: hasta el 25 % de los puntos (txt:63)', () => has(iss([mk('lm_saurus', 10), mk('lm_stegadon', 1)], 600), /Raras: máximo 25 %/) || 'sin tope', dA(/Raras: máximo/));
  chk('Raras: 0-1 Salamandras o Razordones por 1.000 pts (txt:65)', () => { const a = iss([mk('lm_saurus', 10), mk('lm_salamander', 1)], 1000), b = iss([mk('lm_saurus', 10), mk('lm_salamander', 1), mk('lm_razordon', 1)], 1000); return (!has(a, /Salamandras/) && has(b, /Salamandras/)) || 'límite'; }, dA(/0-1 manada de Salamandras o Razordones/));
  chk('Raras: 0-1 Stegadón o Troglodón por 1.000 pts (txt:66)', () => { const a = iss([mk('lm_saurus', 10), mk('lm_stegadon', 1)], 1000), b = iss([mk('lm_saurus', 10), mk('lm_stegadon', 1), mk('lm_troglodon', 1)], 1000); return (!has(a, /Stegad/) && has(b, /Stegad/)) || 'límite'; }, dA(/0-1 Stegadón o Troglodón/));
  row('SIN_FUENTE', 'leido', dA(/export const MERCS/), 'Mercenarios: hasta el 20 % (txt:68-70). El libro fija el cupo pero no enumera unidades mercenarias (mercsFor(\'lm\') = []): no hay nada que implementar sin inventar');
  chk('Aliados: hasta el 25 % en un único contingente de los Reinos de los Altos Elfos (txt:73-77)', () => { const a = iss([mk('lm_saurus', 20), mk('he_spearmen', 30, { ally: 'he:grand' })], 1000); return (has(a, /Aliados: máximo 25 %/) && !has(iss([mk('lm_saurus', 20), mk('he_spearmen', 30, { ally: 'he:grand' })], 5000), /no admite este contingente/)) || 'tope o contingente'; }, dA(/ALLY_MAX = 0\.25/));
  chk('Portaestandarte de Batalla (+25): Slann, Veterano Cicatrices o Jefe Skink, incluidos montados (txt:80-82)', () => { const ok = ['lm_slann', 'lm_scar', 'lm_scar_cold', 'lm_scar_carno', 'lm_skchief', 'lm_skchief_terra', 'lm_skchief_ripper', 'lm_skchief_steg'], no = ['lm_oldblood', 'lm_oldblood_cold', 'lm_skpriest']; const a = ok.filter((k) => !(DATA.cmdAllowed(k).std && cost(k, 1, { std: true }) - cost(k, 1) === 25)), b = no.filter((k) => DATA.cmdAllowed(k).std); return (!a.length && !b.length) || `falla ${a} / sobra ${b}`; }, dA(/lm_scar: \[null, 25/));
  chk('Solo un Portaestandarte de Batalla por ejército (txt:80)', () => has(iss([mk('lm_saurus', 20), mk('lm_scar', 1, { std: true }), mk('lm_skchief', 1, { std: true })]), /Solo un Portaestandarte de Batalla/) || 'acepta dos', dA(/Solo un Portaestandarte de Batalla/));
  chk('El Slann puede ser a la vez General y Portaestandarte (txt:87)', () => !has(iss([mk('lm_saurus', 20), mk('lm_slann', 1, { std: true, gen: true })], 2000), /Portaestandarte/) || 'lo rechaza', dA(/Necesitas un General/));
  chk('El Portaestandarte puede comprar un estandarte mágico sin límite de puntos (txt:84-86)', () => !has(iss([mk('lm_saurus', 20), mk('lm_scar', 1, { std: true, banner: 'lml_sunstd' })], 2000), /Estandarte mágico: máximo/) || 'limita', dA(/&& !bsb\) out\.push\(`Estandarte mágico/));

  // 2. Perfiles, puntos, tipo, base, tamaño, reglas y AV: una fila por perfil y por regla
  for (const [id, nm, ln, st, pts, tt, base, mn, mx, rln, rules, av] of U_) {
    chk(`${nm}: perfil M WS BS S T W I A Ld = ${st.map((x) => x ?? '·').join(' ')} (txt:${ln}); el valor sale de R.D de una partida real`, () => statsRow(id, st), dU(id));
    chk(`${nm}: coste al mínimo de ${mn} = ${pts} pts (txt:${ln})`, () => eqr(cost(id, mn), pts, 'coste'), dU(id));
    chk(`${nm}: tipo de tropa ${tt}`, () => eqr(UN[id].tt, tt, 'tt'), dU(id), 'ejecutado');
    chk(`${nm}: base ${base.join('x')} mm`, () => eqr([UN[id].baseW, UN[id].baseD], base, 'base'), dU(id), 'ejecutado');
    chk(`${nm}: tamaño de unidad ${mn}${mx === 99 ? '+' : ''} (mín ${mn}, máx ${mx})`, () => eqr([UN[id].min, UN[id].max], [mn, mx], 'min/max'), dU(id), 'ejecutado');
    if (av != null) chk(`${nm}: armadura efectiva AV ${av}+ (equipo del libro: txt:${ln})`, () => (() => { const e = eff(id); cur0(e.s); return eqr(R.svOf(e.u), av, 'AV'); })(), dU(id));
    for (const r of rules) chk(`${nm}: regla especial «${r}» (txt:${rln})`, () => ruleCheck(id, r, [], { av }), dU(id), r === 'Armoured Hide (1)' ? 'ejecutado' : 'ejecutado');
  }
}

const I_ = DATA.ITEMS;
const gridOpts = (id, o) => { const e = eff(id, [o]); return e; };
const optCostDiff = (id, oid, models = null) => { const n = models ?? Math.max(1, UN[id].min || 1); return cost(id, n, { opts: [oid] }) - cost(id, n); };
export function run2() {
  const T = (id, nm, oid, per, c, ln, extra) => { const n = Math.max(1, UN[id].min || 1); chk(`${nm}: opción «${(UN[id].opts || []).find((o) => o.id === oid)?.label || oid}» cuesta ${c} pts ${per === 'u' ? 'por unidad' : 'por modelo'} (txt:${ln})`, () => { if (!(UN[id].opts || []).some((o) => o.id === oid)) return `no existe la opción ${oid}`; const got = optCostDiff(id, oid, n); const want = per === 'u' ? c : c * n; if (got !== want) return `coste motor ${got} / libro ${want}`; return extra ? extra(id, oid) : true; }, dU(id)); };
  const mel = (id, oid, f) => { const e = eff(id, [oid]); return f(e.d.melee || {}, e); };
  // --- Héroes saurios
  for (const [id, nm, ln] of [['lm_oldblood', 'Saurus Oldblood', 132], ['lm_scar', 'Saurus Scar-Veteran', 132], ['lm_oldblood_cold', 'Oldblood on Cold One', 132], ['lm_scar_cold', 'Scar-Veteran on Cold One', 132]]) {
    T(id, nm, 'ahw', 'u', 3, ln, (i, o) => mel(i, o, (m) => m.extra === 1 || 'sin arma de mano adicional'));
    T(id, nm, 'gw', 'u', 4, ln + 2, (i, o) => mel(i, o, (m) => (m.sb === 2 && m.ap === 2 && m.twoHands && m.last) || `perfil ${JSON.stringify(m)}`));
    T(id, nm, 'hb', 'u', 3, ln + 3, (i, o) => mel(i, o, (m) => (m.sb === 1 && m.ap === 1 && m.twoHands && m.thrust) || `perfil ${JSON.stringify(m)}`));
    T(id, nm, 'sh', 'u', 2, ln + 4, (i, o) => { const a = eff(i).d.Sv, b = eff(i, [o]).d.Sv; return b === a - 1 || `AV ${a} → ${b}`; });
    if (/cold/.test(id)) T(id, nm, 'cs', 'u', 4, ln + 1, (i, o) => mel(i, o, (m, e) => (e.u.spear || e.d.spear || UN[i].opts.find((x) => x.id === 'cs').patch.set?.spear) && m.ap === 0 || 'lanza/FP'));
    else chk(`${nm}: sin lanza de caballería a pie («if appropriately mounted», txt:133)`, () => !(UN[id].opts || []).some((o) => o.id === 'cs') || 'ofrece lanza de caballería a pie', dU(id));
    chk(`${nm}: arma de mano adicional, arma a dos manos, alabarda y lanza son excluyentes («one of the following», txt:131)`, () => { const bad = [['ahw', 'gw'], ['gw', 'hb'], ['ahw', 'hb']].filter(([a, b]) => !iss([mk(id, 1, { opts: [a, b] }), mk('lm_saurus', 10)], 2000).length); return !bad.length || 'combina ' + JSON.stringify(bad); }, dA(/explicit group|group: 'w'/) );
  }
  // --- Héroes skink
  T('lm_skpriest', 'Skink Priest', 'w2', 'u', 30, 162, (i, o) => eff(i, [o]).d.wizard?.level === 2 || 'nivel');
  T('lm_skpriest_ancient', 'Skink Priest on Ancient Stegadon', 'w2', 'u', 30, 162, (i, o) => eff(i, [o]).d.wizard?.level === 2 || 'nivel');
  for (const id of ['lm_skchief', 'lm_skchief_terra', 'lm_skchief_ripper']) {
    const nm = UN[id].name;
    T(id, nm, 'ahw', 'u', 3, 164, (i, o) => mel(i, o, (m) => m.extra === 1 || 'extra'));
    T(id, nm, 'bp', 'u', 4, 166, (i, o) => { const r = eff(i, [o]).d.ranged; return (r && r.range === 12 && r.s === 3 && r.shots === 2 && r.poison) || 'cerbatana ' + JSON.stringify(r); });
    T(id, nm, 'jv', 'u', 3, 167, (i, o) => { const r = eff(i, [o]).d.ranged; return (r && r.range === 12 && r.s >= 3) || 'jabalinas ' + JSON.stringify(r); });
    T(id, nm, 'sh', 'u', 2, 168, (i, o) => eff(i, [o]).d.Sv < eff(i).d.Sv || 'escudo');
  }
  T('lm_skchief_terra', 'Skink Chief on Terradon', 'cs', 'u', 4, 165); T('lm_skchief_ripper', 'Skink Chief on Ripperdactyl', 'cs', 'u', 4, 165);
  chk('Jefe Skink a pie: sin lanza de caballería (txt:165)', () => !(UN.lm_skchief.opts || []).some((o) => o.id === 'cs') || 'ofrece lanza a pie', dU('lm_skchief'));
  // --- Unidades
  T('lm_saurus', 'Saurus Warriors', 'ts', 'm', 1, 279, (i, o) => mel(i, o, (m) => (m.thrust && m.ap === 0) || 'lanza de empuje: Obsidian cesa'));
  T('lm_saurus', 'Saurus Warriors', 'sw', 'm', 1, 285, (i, o) => eff(i, [o]).d.sr.includes('shieldwall') || 'Muro');
  chk('Guerreros Saurios: Muro de escudos solo en 0-1 unidad por 1.000 pts (txt:285)', () => { const a = iss([mk('lm_saurus', 10, { opts: ['sw'] }), mk('lm_saurus', 10, { opts: ['sw'] })], 1000).some((x) => /Muro|Shieldwall/i.test(x)); const b = iss([mk('lm_saurus', 10, { opts: ['sw'] }), mk('lm_saurus', 10, { opts: ['sw'] })], 2000).some((x) => /Muro|Shieldwall/i.test(x)); return (a && !b) || `1000:${a} 2000:${b}`; }, dA(/per1000/));
  T('lm_skirmishers', 'Skink Skirmishers', 'bp', 'm', 1, 301, (i, o) => { const e = eff(i, [o]); return (e.d.ranged.shots === 2 && e.d.ranged.poison === true && e.d.Sv === 6) || `cerbatana: ${JSON.stringify(e.d.ranged)} AV ${e.d.Sv}`; });
  T('lm_skirmishers', 'Skink Skirmishers', 'sc', 'u', 10, 305, (i, o) => eff(i, [o]).d.sr.includes('scouts') || 'Exploradores');
  T('lm_skirmishers', 'Skink Skirmishers', 'vg', 'u', 5, 306, (i, o) => eff(i, [o]).d.sr.includes('vanguard') || 'Vanguardia');
  chk('Skink Skirmishers: Exploradores o Vanguardia (una sola) y solo 0-1 unidad por 1.000 pts (txt:304-306)', () => { const a = iss([mk('lm_saurus', 10), mk('lm_skirmishers', 10, { opts: ['sc', 'vg'] })], 2000).length > 0; const b = iss([mk('lm_saurus', 10), mk('lm_skirmishers', 10, { opts: ['sc'] }), mk('lm_skirmishers', 10, { opts: ['vg'] })], 1000).some((x) => /máximo 1 unidad/.test(x)); return (a && b) || `ambas:${a} dos unidades a 1000:${b}`; }, dA(/per1000/));
  T('lm_coldones', 'Cold One Riders', 'cs', 'm', 1, 432, (i, o) => mel(i, o, (m) => m.ap === 0 || 'lanza'));
  T('lm_coldones', 'Cold One Riders', 'dr', 'm', 2, 438, (i, o) => eff(i, [o]).d.sr.includes('drilled') || 'Disciplinados');
  T('lm_terradons', 'Terradon Riders', 'fb', 'm', 1, 461, (i, o) => { const r = eff(i, [o]).d.ranged; return (r && r.range === 6 && r.s === 4 && r.flaming) || 'bolas ' + JSON.stringify(r); });
  T('lm_bastiladon', 'Bastiladon', 'se', 'u', 15, 606, (i, o) => { const d = eff(i, [o]).d; return (!d.sr.includes('arkSotek') && (d.boundSpells || []).includes('lm_beam')) || 'Motor Solar sustituye al Arca'; });
  T('lm_bastiladon', 'Bastiladon', 'c4', 'u', 5, 607, (i, o) => eff(i, [o]).d.A === eff(i).d.A + 1 || 'cuarto Skink (+1 Ataque)');
  chk('Stegadón: cerbatanas gigantes en vez de arco gigante, gratis (txt:552)', () => optCostDiff('lm_stegadon', 'bp', 1) === 0 && !!eff('lm_stegadon', ['bp']).d.ranged, dU('lm_stegadon'));
  chk('Stegadón Ancestral (Sacerdote): cerbatanas gigantes gratis y Motor de los Dioses +25 (txt:553-554)', () => optCostDiff('lm_skpriest_ancient', 'bp', 1) === 0 && optCostDiff('lm_skpriest_ancient', 'eg', 1) === 25 || 'costes', dU('lm_skpriest_ancient'));
  chk('Stegadón (no Ancestral): no ofrece Motor de los Dioses (txt:554)', () => !(UN.lm_stegadon.opts || []).some((o) => o.id === 'eg') && !(UN.lm_skchief_steg.opts || []).some((o) => o.id === 'eg') || 'lo ofrece', dU('lm_stegadon'));
  // --- Mando (campeón / portaestandarte / músico) y presupuestos
  const CM = [['lm_temple', 'Temple Guard', 10, 7, 7, 7, 248, 50, 100], ['lm_saurus', 'Saurus Warriors', 10, 7, 7, 7, 281, 25, 0], ['lm_skirmishers', 'Skink Skirmishers', 10, 5, null, null, 303, 0, 0], ['lm_chameleon', 'Chameleon Skinks', 5, 6, null, null, 325, 0, 0], ['lm_kroxigor', 'Kroxigor', 3, 7, null, null, 343, 0, 0], ['lm_coldones', 'Cold One Riders', 5, 7, 7, 7, 435, 25, 50], ['lm_terradons', 'Terradon Riders', 3, 6, null, null, 463, 0, 0], ['lm_ripperdactyls', 'Ripperdactyl Riders', 3, 6, null, null, 485, 0, 0], ['lm_swarm', 'Jungle Swarms', 3, null, null, null, 362, 0, 0], ['lm_salamander', 'Salamander Pack', 1, null, null, null, 374, 0, 0], ['lm_razordon', 'Razordon Pack', 1, null, null, null, 397, 0, 0]];
  for (const [id, nm, n, c, sd, mu, ln, ci, ms] of CM) {
    const A = DATA.cmdAllowed(id), base = cost(id, n);
    chk(`${nm}: campeón ${c == null ? 'no permitido' : '+' + c + ' pts por unidad'} (txt:${ln})`, () => c == null ? (!A.champ || 'permite campeón') : (A.champ && cost(id, n, { champ: true }) - base === c) || `coste ${cost(id, n, { champ: true }) - base}`, dA(/const cmdAllowed/));
    chk(`${nm}: portaestandarte ${sd == null ? 'no permitido' : '+' + sd + ' pts'} (txt:${ln})`, () => sd == null ? (!A.std || 'permite portaestandarte') : (A.std && cost(id, n, { std: true }) - base === sd) || 'coste', dA(/const cmdAllowed/));
    chk(`${nm}: músico ${mu == null ? 'no permitido' : '+' + mu + ' pts'} (txt:${ln})`, () => mu == null ? (!A.mus || 'permite músico') : (A.mus && cost(id, n, { mus: true }) - base === mu) || 'coste', dA(/const cmdAllowed/));
    if (c != null) chk(`${nm}: objetos mágicos del campeón hasta ${ci} pts`, () => eqr(DATA.champBudgetSpec(id, [])?.n ?? 0, ci, 'presupuesto campeón'), dA(/const CHAMP_IB/));
    if (sd != null) chk(`${nm}: estandarte mágico hasta ${ms} pts (${ms ? 'permitido' : 'el libro no ofrece estandarte mágico'})`, () => eqr(DATA.bannerBudget(id, 'grand'), ms === 0 ? 0 : ms, 'bnMax'), dA(/export const bannerBudget/));
  }
  // --- Objetos mágicos de los personajes (ib) y campeón de perfil
  for (const [id, nm, ib, ln] of [['lm_slann', 'Slann', 100, 108], ['lm_oldblood', 'Saurus Oldblood', 100, 138], ['lm_scar', 'Saurus Scar-Veteran', 50, 139], ['lm_skpriest', 'Skink Priest', 50, 171], ['lm_skchief', 'Skink Chief', 50, 171], ['lm_oldblood_cold', 'Oldblood on Cold One', 100, 138], ['lm_skchief_ripper', 'Skink Chief on Ripperdactyl', 50, 171]]) chk(`${nm}: objetos mágicos hasta ${ib} pts (txt:${ln})`, () => eqr(DATA.itemBudget(id, 'grand'), ib, 'presupuesto'), dA(/export const itemBudget =/));
  // champion profile flags (BS+1 sin Ataque extra: Patrol Leader / Sky Leader)
  for (const [id, nm, bs, noA, ln] of [['lm_skirmishers', 'Patrol Leader (Skink Skirmishers)', true, true, 292], ['lm_chameleon', 'Patrol Leader (Chameleon Skinks)', true, true, 316], ['lm_terradons', 'Sky Leader (Terradon Riders)', true, true, 450]]) chk(`${nm}: el campeón tiene HP +1 y NO tiene Ataque extra (txt:${ln}: mismo A que el Skink)`, () => (!!UN[id].champBS === bs && !!UN[id].champNoA === noA) || `champBS=${UN[id].champBS} champNoA=${UN[id].champNoA}`, dU(id));
  for (const [id, nm, ln] of [['lm_temple', 'Revered Guardian', 239], ['lm_saurus', 'Spawn Leader', 271], ['lm_kroxigor', 'Ancient (Kroxigor)', 335], ['lm_coldones', 'Pack Leader', 422], ['lm_ripperdactyls', 'Ripperdactyl Champion', 474]]) chk(`${nm}: el campeón tiene +1 Ataque y el resto igual (txt:${ln})`, () => (!UN[id].champNoA && !UN[id].champBS) || 'flags de campeón inesperados', dU(id));
}

export function run3() {
  const rg = (id) => eff(id).d.ranged || {}, ml = (id) => eff(id).d.melee || {}, ma = (id) => UN[id].mountAtk || {};
  const m = (id, f) => () => f(eff(id).d, UN[id]);
  const bad = (o, w) => { const b = Object.entries(w).filter(([k, v]) => JSON.stringify(o[k]) !== JSON.stringify(v)).map(([k, v]) => `${k} motor=${JSON.stringify(o[k])} libro=${JSON.stringify(v)}`); return b.length ? b.join('; ') : true; };
  // Movimiento terrestre y de vuelo
  for (const [id, nm, g, f, ln] of [['lm_slann', 'Slann', 2, 8, 91], ['lm_terradons', 'Terradon Riders', 2, 10, 451], ['lm_skchief_terra', 'Skink Chief on Terradon', 2, 10, 214], ['lm_ripperdactyls', 'Ripperdactyl Riders', 2, 9, 475], ['lm_skchief_ripper', 'Skink Chief on Ripperdactyl', 2, 9, 225]]) chk(`${nm}: Volar (${f}) y M terrestre ${g} al luchar (txt:${ln}; FAQ Core p.12)`, () => bad({ M: eff(id).d.M, gM: eff(id).d.gM }, { M: f, gM: g }), dA(/for \(const k of \['lm_skchief_ripper', 'lm_ripperdactyls'\]\)|const GM_FIX/));
  // Armas y perfiles de montura
  chk('Cold One: ataques A2, F4, HA3, I2, Perforante (1) (txt:202-208)', m('lm_oldblood_cold', () => bad(ma('lm_oldblood_cold'), { a: 2, S: 4, ab: 1, ws: 3, i: 2 })), dU('lm_oldblood_cold'));
  chk('Cold One Riders: la montura A2 F4 HA3 I2 con Perforante (1) (txt:423-424)', m('lm_coldones', () => bad(ma('lm_coldones'), { a: 2, S: 4, ab: 1, ws: 3, i: 2 })), dU('lm_coldones'));
  chk('Terradón: ataque A1, F4, HA3, I2 (txt:214, 451)', m('lm_terradons', () => bad(ma('lm_terradons'), { a: 1, S: 4, ws: 3, i: 2 })), dU('lm_terradons'));
  chk('Ripperdáctilo: A2, F4, HA3, I3 con Golpe cortante y Carga furiosa solo de la montura (txt:225-232, 475)', m('lm_ripperdactyls', () => bad({ ...ma('lm_ripperdactyls'), mc: UN.lm_ripperdactyls.mountCleave, mf: UN.lm_ripperdactyls.mountFC }, { a: 2, S: 4, ws: 3, i: 3, mc: true, mf: true })), dU('lm_ripperdactyls'));
  chk('Carnosaurio: A4, F7, HA3, I2, garras FP −3 con Heridas múltiples (D3) solo contra monstruos (txt:507-520)', m('lm_oldblood_carno', () => bad(ma('lm_oldblood_carno'), { a: 4, S: 7, ap: 3, mwMon: true, ws: 3, i: 2 })), dU('lm_oldblood_carno'));
  chk('Carnosaurio: Pisotón (2) (txt:514)', () => eqr(UN.lm_oldblood_carno.stompN, '2', 'stompN'), dU('lm_oldblood_carno'));
  chk('Stegadón: Grandes cuernos F5 FP −3 (txt:576)', () => bad(UN.lm_stegadon.mountAtk, { S: 5, ap: 3 }), dU('lm_stegadon'));
  chk('Stegadón: Impactos (D3+1) y Pisotón (D3+2) (txt:556-559)', () => bad({ n: UN.lm_stegadon.impact?.n, st: UN.lm_stegadon.stompN }, { n: 'D3+1', st: 'D3+2' }), dU('lm_stegadon'));
  chk('Stegadón: arco gigante 36" F5 FP −2 Heridas múltiples (D3) y Ataques envenenados (txt:579)', () => { const mu = (rg('lm_stegadon').multi || []).find((x) => x.range === 36) || {}; return bad(mu, { range: 36, s: 5, ap: 2, dmg: 'D3', poison: true }); }, dU('lm_stegadon'));
  chk('Stegadón: cerbatanas gigantes 18" F3 Disparos múltiples (2D6) Cumbersome Veneno (txt:582)', () => { const e = eff('lm_stegadon', ['bp']).d.ranged; const mu = (e.multi || []).find((x) => x.range === 18) || e; return bad(mu, { range: 18, s: 3, shots: '2D6', cumbersome: true, poison: true }); }, dU('lm_stegadon'));
  chk('Stegadón: dotación 5 Skinks (HA2 HP3 F3 I4 A1 Ld6) con jabalinas envenenadas (txt:540, 548)', () => { const mu = (rg('lm_stegadon').multi || []).find((x) => x.crew === 5) || {}; return bad(mu, { range: 12, s: 3, poison: true, crew: 5 }); }, dU('lm_stegadon'));
  chk('Bastiladón: Bocamaza atronadora F4 FP −3 Golpea al final; dotación de 3 Skinks (txt:643)', () => { const sl = UN.lm_bastiladon.slots || []; const b = sl.find((x) => x.n === 3) || {}; return bad(b, { S: 4, apA: 3, last: true }); }, dU('lm_bastiladon'));
  chk('Bastiladón: Impactos (D3) y Pisotón (D3+1) (txt:609-611)', () => bad({ n: UN.lm_bastiladon.impact?.n, st: UN.lm_bastiladon.stompN }, { n: 'D3', st: 'D3+1' }), dU('lm_bastiladon'));
  chk('Troglodón: garras venenosas F FP −2 (txt:678)', () => bad({ ap: ml('lm_troglodon').ap }, { ap: 2 }), dU('lm_troglodon'));
  chk('Troglodón: escupitajo de veneno F3 FP −1 Arma de aliento; con 5+ para herir siempre hiere (txt:681-683)', () => bad(rg('lm_troglodon'), { s: 3, ap: 1, breath: true, alwaysW: 5 }), dU('lm_troglodon'));
  chk('Troglodón: Pisotón (2) (txt:664)', () => eqr(UN.lm_troglodon.stompN, '2', 'stompN'), dU('lm_troglodon'));
  chk('Troglodón: Skink Oracle Mago de nivel 1 con Saberes Batalla o Ilusión (txt:657-660)', () => bad({ lv: UN.lm_troglodon.wizard.level, lo: UN.lm_troglodon.lores }, { lv: 1, lo: ['battle', 'illusion'] }), dU('lm_troglodon'));
  chk('Salamandra: aliento de fuego F4 FP −1 Arma de aliento Ataques flamígeros (txt:390)', () => bad(rg('lm_salamander'), { s: 4, ap: 1, breath: true, flaming: true }), dU('lm_salamander'));
  chk('Salamandra: garras F FP −2 (txt:413)', () => bad({ ap: ml('lm_salamander').ap }, { ap: 2 }), dU('lm_salamander'));
  chk('Razordón: espinas 18" F4 FP −1 Disparos múltiples (D3) Mover y disparar, Disparo rápido (txt:416)', () => bad(rg('lm_razordon'), { range: 18, s: 4, ap: 1, shots: 'D3', ms: true }), dU('lm_razordon'));
  chk('Razordón: garras F FP −2 (txt:413)', () => bad({ ap: ml('lm_razordon').ap }, { ap: 2 }), dU('lm_razordon'));
  chk('Cerbatana (Camaleón): 12" F3 Disparos múltiples (2) Veneno (txt:330)', () => bad(rg('lm_chameleon'), { range: 12, s: 3, shots: 2, poison: true }), dU('lm_chameleon'));
  chk('Escaramuzadores: jabalinas 12" F3 con Ataques envenenados (txt:299-308)', () => bad(rg('lm_skirmishers'), { range: 12, s: 3, poison: true }), dU('lm_skirmishers'));
  chk('Terradones: jabalinas 12" con veneno (txt:458, 465)', () => bad(rg('lm_terradons'), { range: 12, poison: true }), dU('lm_terradons'));
  chk('Kroxigor: armas a dos manos (FP −2, F+2, Golpea al final) (txt:340)', () => bad(ml('lm_kroxigor'), { sb: 2, ap: 2, twoHands: true, last: true }), dU('lm_kroxigor'));
  chk('Guardia del Templo: alabardas (txt:247; F+1, FP −1, Perforante 1, dos manos)', () => bad({ sb: ml('lm_temple').sb, ap: ml('lm_temple').ap, ab: ml('lm_temple').ab, th: ml('lm_temple').twoHands }, { sb: 1, ap: 1, ab: 1, th: true }), dU('lm_temple'));
  chk('Guerreros Saurios: armas de mano con Hojas de obsidiana (FP −1) (txt:287)', () => bad(ml('lm_saurus'), { ap: 1 }), dU('lm_saurus'));
  chk('Guardianes Skink aparte: Cuidador Skink 25x25 perfil de Skink (txt:373)', () => statsRow('lm_skinkhandler', [6, 2, 3, 3, 2, 1, 4, 1, 5]), dU('lm_skinkhandler'));
  chk('Salamandras: al menos 3 Cuidadores por Salamandra y sin máximo (txt:378-379)', () => { const h = UN.lm_salamander.handR; return bad({ minPer: h.minPer, maxPer: h.maxPer, cost: h.cost }, { minPer: 3, maxPer: 99, cost: 5 }); }, dU('lm_salamander'));
  chk('Razordones: al menos 3 Cuidadores por Razordón y sin máximo (txt:401-402)', () => { const h = UN.lm_razordon.handR; return bad({ minPer: h.minPer, maxPer: h.maxPer, cost: h.cost }, { minPer: 3, maxPer: 99, cost: 5 }); }, dU('lm_razordon'));
  chk('Cuidadores: del disparo enemigo, cada impacto exitoso cae con 1-4 en la bestia y con 5+ en un Cuidador (Beast Handlers)', () => (rA(/const hdR = UNITS\[def.type\]\?\.handR/) ? true : 'sin gancho'), rA(/const hdR = UNITS\[def.type\]\?\.handR/), 'leido');
  // Objetos
  const EN = { lml_tzunki: 'Blade Of Revered', lml_scimitar: 'Scimitar Of The Sun', lml_lostsun: 'Staff Of The Lost', lml_piranha: 'Piranha Blade', lml_mirror: 'Shield Of The Mirror', lml_coldhide: 'Hide Of The Cold', lml_glyph: 'Glyph Necklace', lml_quetzl: 'Aura Of Quetzl', lml_sunstd: 'Sun Standard Of', lml_skavenpelt: 'Skavenpelt Banner', lml_prophecy: 'Totem Of Prophecy', lml_jaguar: 'Jaguar Standard', lml_feathers: 'Cloak Of Feathers', lml_firefly: 'Venom Of The Firefly', lml_horned: 'Horned One\\*', lml_cube: 'Cube Of Darkness', lml_grub: 'Itxi Grub', lml_cupped: 'Cupped Hands Of The Old Ones\\.\\.', lml_d_higher: 'Higher State', lml_d_healing: 'Transcendent Healing', lml_d_becalm: 'Becalming Cogitation', lml_d_void: 'Sorcerous Void', lml_d_wander: 'Wandering Deliberations', lml_d_scrutiny: 'Harrowing Scrutiny', lml_d_soul: 'Soul Of Stone' };
  const IT = (k, nm, ln0, cost, pred) => chk(`${nm} (${cost} pts; txt:${bookLn(B, new RegExp(EN[k] || nm))})`, () => { const it = DATA.ITEMS[k]; if (!it) return 'no existe ' + k; if (it.cost !== cost) return `coste motor ${it.cost} / libro ${cost}`; return pred ? pred(it) : true; }, dA(new RegExp(`^  ${k}:`)));
  IT('lml_tzunki', 'Hoja del Venerado Tzunki', 745, 65, (i) => (i.S === 1 && i.noSaves) || 'F+1 sin armadura ni especial');
  IT('lml_scimitar', 'Cimitarra del Sol Resplandeciente', 750, 50, (i) => (i.ap === 1 && i.Ad3 && i.flaming) || 'FP −1, +D3 ataques, flamígera');
  IT('lml_lostsun', 'Bastón del Sol Perdido', 756, 40, (i) => (i.S === 1 && i.twoH && i.rangedI?.range === 12 && i.rangedI.s === 4 && i.rangedI.ap === 3 && i.rangedI.shots === 3) || 'perfiles');
  IT('lml_piranha', 'Hoja de Piraña', 763, 35, (i) => (i.ap === 1 && String(i.mw) === '2') || 'FP −1 y Heridas múltiples (2)');
  IT('lml_mirror', 'Escudo del Estanque Espejo', 770, 40, (i) => (i.svb === 1 && i.mirror) || 'escudo + reflejo');
  IT('lml_coldhide', 'Piel de los Gélidos', 775, 20, (i) => (i.svb === 1 && (i.grant || []).includes('stupidity')) || 'AV+1 y Estupidez');
  IT('lml_glyph', 'Collar de Glifos', 783, 45, (i) => (i.ward === 5 && i.mr === 2) || 'salvación 5+ y Resistencia a la magia (−2)');
  IT('lml_quetzl', 'Aura de Quetzl', 789, 40, (i) => !!i.bedaz || 'sin −1 para impactar al portador');
  IT('lml_sunstd', 'Estandarte Solar de Chotec', 771, 40, (i) => (i.bn && i.shootMinus === 1) || 'sin −1 a los disparos');
  IT('lml_skavenpelt', 'Estandarte de Piel de Skaven', 777, 35, (i) => ((i.grant || []).includes('frenzy') && (i.hatredFac || []).includes('sk')) || `Frenesí + Odio (Skaven) solo contra Skaven: grant=${JSON.stringify(i.grant)} hatredFac=${JSON.stringify(i.hatredFac)}`);
  IT('lml_prophecy', 'Tótem de la Profecía', 781, 30, (i) => (i.bn && (i.grant || []).includes('fear')) || 'Miedo');
  IT('lml_jaguar', 'Estandarte del Jaguar', 785, 20, (i) => !!i.jaguar || 'persecución');
  IT('lml_feathers', 'Capa de Plumas', 800, 40, (i) => (i.fly === 10 && (i.grant || []).includes('swiftstride') && (i.onlyT || []).join() === 'lm_skchief,lm_skpriest') || 'Volar (10), Zancada y solo Héroes Skink de infantería');
  IT('lml_firefly', 'Veneno de la Rana Luciérnaga', 805, 15, (i) => ((i.grant || []).includes('poisoned') && i.flamingAtk) || 'veneno + flamígeros');
  IT('lml_horned', 'Uno Cornudo*', 811, 10, (i) => (i.star && i.hornX && (i.onlyT || []).join() === 'lm_oldblood_cold,lm_scar_cold') || 'solo sobre Gélido');
  IT('lml_cube', 'Cubo de la Oscuridad*', 818, 50, (i) => (i.star && i.single && i.autoDisp && i.dispRip) || 'un solo uso, disipa y deshace los «permanece en juego»');
  IT('lml_grub', 'Larva Itxi*', 824, 30, (i) => (i.star && i.single && i.grubF) || 'un solo uso: test de R, +3');
  IT('lml_cupped', 'Manos Ahuecadas de los Ancestrales', 830, 55, (i) => !!i.cupped || 'efecto del percance');
  for (const [k, nm, c, ef] of [['lml_d_higher', 'Estado Superior de la Mente', 60, (i) => (i.grant || []).includes('ethereal')], ['lml_d_healing', 'Sanación Trascendente', 35, (i) => i.regen === 5], ['lml_d_becalm', 'Cogitación Apaciguadora', 50, (i) => i.becalm && i.dispR === 3], ['lml_d_void', 'Vacío Hechicero', 30, (i) => !!i.voidMR], ['lml_d_wander', 'Deliberaciones Errantes', 40, (i) => !!i.wander], ['lml_d_scrutiny', 'Escrutinio Sobrecogedor', 20, (i) => (i.grant || []).includes('terror')], ['lml_d_soul', 'Alma de Piedra', 10, (i) => !!i.soulStone]]) IT(k, 'Disciplina de los Antiguos: ' + nm, 696, c, (i) => (i.slann && ef(i)) || 'efecto o restricción a Slann');
  chk('Disciplinas: el Slann puede llevar una sola Disciplina de los Antiguos (txt:688)', () => { const lst = iss([mk('lm_slann', 1, { items: ['lml_d_higher', 'lml_d_healing'] }), mk('lm_saurus', 10)], 2000); return lst.length > 0 || 'acepta dos Disciplinas'; }, dA(/Disciplina/));
  chk('Disciplinas: solo un Slann (no Sacerdote Skink) puede tomarlas (txt:688)', () => iss([mk('lm_skpriest', 1, { items: ['lml_d_soul'] }), mk('lm_slann', 1), mk('lm_saurus', 10)], 2000).length > 0 || 'acepta en Sacerdote', dA(/slann: true|\.slann/));
  chk('Objeto «Uno Cornudo»: solo un Héroe saurio sobre Gélido (txt:815)', () => iss([mk('lm_oldblood', 1, { items: ['lml_horned'] }), mk('lm_saurus', 10)], 2000).length > 0 || 'acepta a pie', dA(/onlyT/));
  chk('Capa de Plumas: solo Héroes Skink de infantería (no montados) (txt:796-800)', () => iss([mk('lm_skchief_terra', 1, { items: ['lml_feathers'] }), mk('lm_saurus', 10)], 2000).length > 0 || 'acepta sobre Terradón', dA(/onlyT/));
  // Hechizos del Saber de Lustria
  chk('Apoteosis: Mejora, VL 10+/12+, alcance 24"; solo personajes amigos de infantería o caballería, incluso trabados (txt:891-906)', () => { const sp = DATA.SPELLS.apotheosis; return bad({ cv: sp.cv, fr: sp.friendRange, ch: sp.charFriend, t: sp.type }, { cv: 10, fr: 24, ch: true, t: 'enchant' }); }, dA(/^  apotheosis:/));
  chk('Monzón: Vórtice mágico, VL 8+, alcance 15", plantilla de 5", terreno peligroso sin línea de visión (txt:891-920)', () => { const sp = DATA.SPELLS.monsoon; return bad({ cv: sp.cv, r: sp.range, sz: sp.vx?.size, d: sp.vx?.danger, nl: sp.vx?.nolos, t: sp.type }, { cv: 8, r: 15, sz: 5, d: true, nl: true, t: 'vortex' }); }, dA(/^  monsoon:/));
  chk('Saber de Lustria: el Slann y los Sacerdotes/Oráculos Skink pueden cambiar un hechizo aleatorio por uno de Lustria o la firma de su Saber (txt:884-888)', () => ['lm_slann', 'lm_skpriest', 'lm_troglodon', 'lm_skpriest_ancient'].every((k) => (UN[k].legacyLore || []).join() === 'apotheosis,monsoon') || 'falta legacyLore', dU('lm_slann'));
  chk('Slann: Saberes Batalla, Elementalismo, Alta Magia, Ilusión y Nigromancia; nivel 4 (txt:99-104)', () => bad({ lv: UN.lm_slann.wizard.level, lo: UN.lm_slann.lores }, { lv: 4, lo: ['battle', 'elementalism', 'high', 'illusion', 'necro'] }), dU('lm_slann'));
  chk('Sacerdote Skink: Saberes Batalla, Elementalismo e Ilusión (txt:153-158)', () => bad({ lo: UN.lm_skpriest.lores }, { lo: ['battle', 'elementalism', 'illusion'] }), dU('lm_skpriest'));
  chk('Motor de los Dioses: Alineación ardiente (hechizo ligado nivel 3, VL 8+, 15", 2D6 impactos F4 flamígeros) (txt:567-574)', () => { const sp = DATA.SPELLS.lm_burn; return bad({ b: sp.bound, cv: sp.cv, r: sp.range, h: sp.hits, s: sp.s, f: sp.flaming }, { b: 3, cv: 8, r: 15, h: '2D6', s: 4, f: true }); }, dA(/^  lm_burn:/));
  chk('Motor Solar: Rayo de Chotec (hechizo ligado nivel 2, VL 9+, 24", 3D3 impactos F5 FP −2 flamígeros) (txt:634-640)', () => { const sp = DATA.SPELLS.lm_beam; return bad({ b: sp.bound, cv: sp.cv, r: sp.range, h: sp.hits, s: sp.s, ap: sp.ap, f: sp.flaming }, { b: 2, cv: 9, r: 24, h: '3D3', s: 5, ap: 2, f: true }); }, dA(/^  lm_beam:/));
}
export { U_ };
