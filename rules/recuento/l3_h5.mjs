// v910 Fase H5, bloque 3: Seize the Tower (primer turno, zona, estandartes capturados, topes de lista de 500 pts) y Cathay.
import { row, emit, R, DATA, E, srcLine, engLine, ROOT } from './l_lib.mjs';
const TW = 'new/sc_tower.txt', RJ = 'rules.js', U = DATA.UNITS;
const mk = (extra = {}) => R.createGame({ seed: 3, armies: [DATA.PRESETS.empire[500], DATA.PRESETS.orcs[500]], factions: ['empire', 'orcs'], limit: 500, scn: 'seize', comp: 'open', sec: 'none', ...extra });
const iss = (army) => DATA.armyIssues(army, 500, 'st', 'grand').filter((x) => /Seize the Tower/.test(x));
export function run() {
  globalThis.__DF = null; globalThis.__DQ = [];
  row('Seize the Tower', 'Primer turno: el ganador de la tirada elige quién lo toma (en Glory no: juega primero)', srcLine(TW, /winner of a roll-off chooses who takes the/), engLine(RJ, /^const RO = /), () => {
    const play = (scn) => { const s = mk({ scn }); R.__setCUR(s); if (s.tw) R.setTable(s.tw, s.th); R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 }); return s; };
    const a = play('seize'), b = play('glory'); return { ok: a.firstPick != null && b.firstPick == null && /elige jugar/.test((a.log || []).join('|')), note: `seize firstPick=${a.firstPick}; glory=${b.firstPick}` };
  }, { desc: 'partida seize vs glory tras «listo»: solo en seize aparece la elección del ganador', fix: false, mut: 'L10' });
  row('Seize the Tower', 'Despliegue: el ganador de la tirada elige su zona (A o B) y despliega la primera unidad', srcLine(TW, /chooses their deployment zone/), engLine(RJ, /^const ZONE_CHOICE/), () => {
    const s = mk({ alt: true }); R.__setCUR(s); const w = s.alt.win, ph = s.alt.phase; const r = R.apply(s, { t: 'altZone', player: w, swap: true }); return { ok: ph === 'zone' && r.ok && s.alt.phase === 'units' && s.alt.turn === w && s.alt.first === w, note: `fase inicial=${ph}; ganador ${w} despliega primero (turn=${s.alt.turn})` };
  }, { desc: 'createGame seize con despliegue alterno: fase «zone» y tras elegir despliega el ganador', mut: 'L11' });
  row('Seize the Tower', 'Trofeos de guerra: +25 PV por cada estandarte enemigo capturado (partida de 500 pts)', srcLine(TW, /Trophies of War/), engLine(RJ, /\(smallVP\(s\) \? 25 : 50\) \* stdsCaptured/), () => {
    const s = mk(); R.__setCUR(s); const v0 = R.scoreVP(s, 0), e = s.units.find((u) => u.owner === 1 && u.models > 0); e.trophy = 1; const v1 = R.scoreVP(s, 0); e.trophy = 2; const v2 = R.scoreVP(s, 0); return { ok: v1 - v0 === 25 && v2 - v0 === 50, note: `+${v1 - v0} con 1, +${v2 - v0} con 2` };
  }, { desc: 'scoreVP con 0/1/2 estandartes capturados en seize', mut: 'L12' });
  const core = U.state_halberds, ch = U.emp_general_griffon, nC = Math.ceil(176 / core.ppm), nF = Math.floor(175 / core.ppm);
  row('Seize the Tower', 'Listas de 500 pts: una Básica no puede superar 175 pts (35 %)', srcLine(TW, /175 points/), engLine('data.js', /comp === 'bm' \|\| comp === 'st'/), () => {
    const bad = iss([E('state_halberds', nC)]), good = iss([E('state_halberds', nF)]); return { ok: bad.some((x) => /35 %/.test(x)) && !good.some((x) => /35 %/.test(x)), note: bad.join(';') };
  }, { desc: 'armyIssues(…, 500, «st»): 176+ pts de una Básica falla, 175 no', mut: 'L13' });
  row('Seize the Tower', 'Listas de 500 pts: un personaje no puede superar 125 pts (25 %)', srcLine(TW, /125 points \(25%/), engLine('data.js', /cat === 'char' && c > limit \* 0\.25/), () => {
    const bad = iss([E(ch.id, 1), E('state_halberds', 20), E('state_halberds', 20)]); return { ok: bad.some((x) => /25 %/.test(x)), note: bad.join(';') };
  }, { desc: 'General en Grifo (220 pts) en 500 pts: error del 25 %', mut: 'L14' });
  row('Seize the Tower', 'Listas de 500 pts: mínimo dos unidades no personaje', srcLine(TW, /Minimum Two Units/), engLine('data.js', /comp === 'bm' \|\| comp === 'st'/), () => {
    const f = (a) => DATA.armyIssues(a, 500, 'st', 'grand').filter((x) => /Mínimo 2/.test(x)), one = f([E('state_halberds', 20)]), two = f([E('state_halberds', 10), E('state_halberds', 10)]); return { ok: one.length === 1 && two.length === 0, note: one.join(';') };
  }, { desc: 'una sola unidad: error; dos: sin error de mínimo', mut: 'L15' });
}
