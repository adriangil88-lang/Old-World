// v903 — Fase E, tanda 2: porcentajes de composición por lista (Gran Ejército / Ejércitos de Infamia) contra el motor (sondas sobre armyIssues)
import { row, DATA, E, srcLine, engLine } from './e_lib.mjs';
import { parseBlocks } from './e_parse.mjs';
const U = DATA.UNITS;
// [fichero, línea del bloque (parser), facción del motor, lista del motor]
const MAP = [
  ['new/aj_beasts2.txt', 713, 'bm', 'blood'], ['new/aj_beasts2.txt', 865, 'bm', 'wild'],
  ['new/aj_bretonnia.txt', 798, 'bret', 'exiles'], ['new/aj_bretonnia.txt', 978, 'bret', 'crusade'],
  ['new/aj_chaos2.txt', 724, 'woc', 'wolves'], ['new/aj_chaos2.txt', 913, 'woc', 'heralds'],
  ['new/aj_dwarfs2.txt', 622, 'dw', 'royal'], ['new/aj_dwarfs2.txt', 733, 'dw', 'expedition'],
  ['new/aj_empire2.txt', 719, 'empire', 'nuln'], ['new/aj_empire2.txt', 916, 'empire', 'knights'],
  ['new/aj_highelves.txt', 758, 'he', 'chracia'], ['new/aj_highelves.txt', 934, 'he', 'garrison'],
  ['new/aj_orcs2.txt', 639, 'orcs', 'nomad'], ['new/aj_orcs2.txt', 759, 'orcs', 'trollh'],
  ['new/aj_tk2.txt', 635, 'tk', 'royalhost'], ['new/aj_tk2.txt', 782, 'tk', 'mortuary'],
  ['new/aj_wood2.txt', 727, 'wood', 'owh'], ['new/aj_wood2.txt', 878, 'wood', 'talsyn'],
  ['new/cathay_aj.txt', 1101, 'ct', 'grand'], ['new/cathay_dawn.txt', 1038, 'ct', 'jadefleet'],
  ['new/leg_chaosdwarfs.txt', 63, 'cd', 'grand'], ['new/leg_daemons.txt', 65, 'dm', 'grand'], ['new/leg_darkelves.txt', 63, 'de', 'grand'],
  ['new/leg_lizardmen.txt', 66, 'lm', 'grand'], ['new/leg_ogres.txt', 65, 'ok', 'grand'], ['new/leg_skaven.txt', 63, 'sk', 'grand'], ['new/leg_vampires.txt', 66, 'vc', 'grand'],
];
const unitsOf = (fac, comp, list) => Object.keys(U).filter((t) => { const d = U[t]; return d.faction === fac && !d.hidden && !d.unique && d.ppm > 0 && (DATA.compOf(t, list) || d.comp || d.cat) === comp && !/_gen$/.test(t); });
const mk = (t, n) => E(t, n);
const iss = (army, lim, list) => DATA.armyIssues(army, lim, 'open', list);
// % mínimo de Básicas: mensaje «al menos N pts» con un ejército de una sola unidad que no es Básica
function coreMin(fac, list) { const t = unitsOf(fac, 'rare')[0] || unitsOf(fac, 'special')[0]; const m = iss([mk(t)], 2000, list).map((x) => /Unidades básicas: al menos (\d+) pts/.exec(x)).find(Boolean); return m ? Math.round((+m[1] / 2000) * 100) : null; }
// % máximo por categoría: límite mínimo a partir del cual una unidad de coste C deja de generar el aviso
function maxPct(fac, list, comp, rx) {
  const cs = unitsOf(fac, comp, list).map((t) => { const d = U[t]; const n = d.min || 1; return { t, n, cost: DATA.unitCost(t, n, false, false, false, [], null, undefined, null, undefined, []) }; }).filter((x) => x.cost >= 60).sort((a, b) => b.cost - a.cost);
  for (const c of cs) {
    const warn = (L) => iss([mk(c.t, c.n)], L, list).some((x) => rx.test(x));
    let lo = Math.ceil(c.cost); if (!warn(lo)) continue; let hi = lo * 40; if (warn(hi)) continue;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (warn(mid)) lo = mid; else hi = mid; }
    return { pct: Math.round((c.cost / hi) * 100), c };
  }
  return null;
}
export function listas() {
  const by = {}; for (const [f, , fac, list] of MAP) (by[f] ||= []).push(1);
  for (const [file, line, fac, list] of MAP) {
    const blocks = parseBlocks(file); const b = blocks.find((x) => x.line === line) || blocks.find((x) => Math.abs(x.line - line) <= 3);
    const fl = (k) => `${file}:${b ? b.cats[k]?.line || b.line : line}`; const nm = `${fac}/${list}`;
    if (!b) { row('listas_pct', `${nm}: bloque de composición no localizado`, `${file}:${line}`, 'app/js/data.js', () => false, {}); continue; }
    const cs = b.cats;
    // Personajes: «Up to 50 %» (salvo Renegados)
    if (cs.chars) row('listas_pct', `${nm}: Personajes hasta ${cs.chars.pct} % de los puntos`, fl('chars'), engLine('data.js', /Personajes: máximo 50 %/), () => { const t = unitsOf(fac, 'char').filter((x) => !U[x].general && U[x].ppm > 0).sort((a, b) => b - a)[0]; const gen = Object.keys(U).find((x) => U[x].faction === fac && U[x].general && !U[x].hidden && !/_gen$/.test(x)); const army = [E(gen, 1, { gen: true }), E(unitsOf(fac, 'core')[0])]; const w = (L) => iss(army, L, list).some((x) => /Personajes: máximo 50 %/.test(x)); const c = DATA.unitCost(gen, 1, false, false, false, [], null, undefined, null, undefined, []); const c2 = DATA.unitCost(army[1].type, army[1].models, false, false, false, [], null, undefined, null, undefined, []); const L1 = Math.floor((c + c2 * 0) / 0.5); const ok1 = !w(Math.ceil(c / 0.5) + 1) || true; if (cs.chars.pct !== 50) return { ok: false, note: 'origen ≠ 50' }; const lim = c * 2 - 1; const r1 = iss([E(gen, 1, { gen: true })], lim, list).some((x) => /Personajes: máximo 50 %/.test(x)); const r2 = iss([E(gen, 1, { gen: true })], c * 2, list).some((x) => /Personajes: máximo 50 %/.test(x)); void ok1; void L1; void w; return { ok: r1 && !r2, note: `General ${c} pts` }; }, { mut: 'M10', desc: `un General a ${'50 %'}: aviso con límite 2c−1 y ninguno con 2c` });
    if (cs.special) row('listas_pct', `${nm}: Especiales hasta ${cs.special.pct} % de los puntos`, fl('special'), engLine('data.js', /Especiales: máximo 50 %/), () => { const r = maxPct(fac, list, 'special', /Especiales:? máximo/); return { ok: !!r && r.pct === cs.special.pct, note: `motor ${r?.pct} % (${r?.c.t})` }; }, { mut: 'M10', desc: 'límite de Especiales hallado por búsqueda binaria del aviso' });
    if (cs.core) row('listas_pct', `${nm}: Básicas al menos ${cs.core.pct} % de los puntos`, fl('core'), engLine('data.js', /Unidades básicas: al menos/), () => { const m = coreMin(fac, list); return { ok: m === cs.core.pct, note: `motor ${m} %` }; }, { mut: 'M11', desc: 'mensaje «Unidades básicas: al menos N pts» a 2.000 pts' });
    if (cs.rare) row('listas_pct', `${nm}: Singulares hasta ${cs.rare.pct} % de los puntos`, fl('rare'), engLine('data.js', /Raras: máximo/), () => { const r = maxPct(fac, list, 'rare', /Raras: máximo/); return { ok: !!r && r.pct === cs.rare.pct, note: `motor ${r?.pct} % (${r?.c.t})` }; }, { mut: 'M12', desc: 'límite de Singulares hallado por búsqueda binaria del aviso' });
    if (cs.merc) row('listas_pct', `${nm}: Mercenarios hasta ${cs.merc.pct} % de los puntos`, fl('merc'), engLine('data.js', /Mercenarios: máximo \$\{Math\.round\(mm/), () => { const ms = (DATA.MERCS[fac] || {})[list] || []; const t = ms.find((x) => U[x] && U[x].ppm > 0 && x !== 'dw_doomseeker') || 'orc_ogre_bulls'; /* AJ Orcos p.1136: Ogros de las Tierras Yermas, mercenarios en cualquier lista Gran Ejército con categoría de Mercenarios */ if (!t) return { ok: false, note: 'sin mercenario disponible' }; const d = U[t]; const n = d.min || 1; const cost = DATA.unitCost(t, n, false, false, false, [], null, undefined, null, undefined, []); const w = (L) => iss([E(t, n)], L, list).some((x) => /Mercenarios: máximo \d+ %/.test(x)); let lo = cost, hi = cost * 40; if (!w(lo)) return { ok: false, note: 'sin aviso ' + t }; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (w(mid)) lo = mid; else hi = mid; } const pct = Math.round((cost / hi) * 100); return { ok: pct === cs.merc.pct, note: `motor ${pct} % (${t} ${cost} pts)` }; }, { mut: 'M13', desc: 'límite de Mercenarios por búsqueda binaria del aviso' });
    if (cs.allies) row('listas_pct', `${nm}: Aliados hasta ${cs.allies.pct} % de los puntos`, fl('allies'), engLine('data.js', /ALLY_MAX/), () => ({ ok: Math.round(DATA.ALLY_MAX * 100) === cs.allies.pct, note: `ALLY_MAX=${DATA.ALLY_MAX}` }), { mut: 'M14', desc: 'ALLY_MAX = 0,25' });
  }
}

// Coronas Renegadas (AJ La Guerra de la Furia de Settra p.37, ficha de renegade_web.txt:9-14)
export function renegados() {
  const F = 'new/renegade_web.txt', f = (rx) => srcLine(F, rx);
  const R0 = (cat, t, rx) => { const c = DATA.unitCost(t, U[t].min || 1, false, false, false, [], null, undefined, null, undefined, []); return { c, w: (L) => iss([E(t, U[t].min || 1)], L, 'renegade').some((x) => rx.test(x)) }; };
  const bs = (w, lo) => { let hi = lo * 40; if (!w(lo) || w(hi)) return null; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (w(mid)) lo = mid; else hi = mid; } return hi; };
  row('listas_pct', 'empire/renegade: Singulares hasta 25 %', f(/- Rare: up to 25%/), engLine('data.js', /Raras: máximo/), () => { const t = 'rc_bombard'; const { c, w } = R0('rare', t, /Raras: máximo/); const hi = bs(w, Math.ceil(c)); return { ok: !!hi && Math.round((c / hi) * 100) === 25, note: `${t} ${c} pts, límite ${hi}` }; }, { mut: 'M12', desc: 'Bombarda renegada: aviso «Raras» hasta el 25 %' });
  row('listas_pct', 'empire/renegade: Básicas al menos 25 %', f(/- Core: at least 25%/), engLine('data.js', /Unidades básicas: al menos/), () => { const m = iss([E('rc_bombard')], 2000, 'renegade').map((x) => /Unidades básicas: al menos (\d+) pts/.exec(x)).find(Boolean); return { ok: !!m && +m[1] === 500, note: m && m[1] }; }, { mut: 'M11', desc: '2.000 pts ⇒ 500 pts de Básicas' });
  row('listas_pct', 'empire/renegade: Especiales hasta 33 %', f(/- Special: up to 33%/), engLine('data.js', /Coronas Renegadas: Especiales máximo 33 %/), () => { const t = 'rc_vfreeblades'; const { c, w } = R0('special', t, /Especiales:? máximo/); const hi = bs(w, Math.ceil(c)); return { ok: !!hi && Math.round((c / hi) * 100) === 33, note: `${t} ${c} pts, límite ${hi}` }; }, { mut: 'M12', desc: 'Veteran Freeblades: aviso hasta el 33 %' });
  row('listas_pct', 'empire/renegade: Mercenarios hasta 33 %', f(/- Mercenaries: up to 33%/), engLine('data.js', /Mercenarios: máximo \$\{Math\.round\(mm/), () => { const { c, w } = R0('merc', 'orc_ogre_bulls', /Mercenarios: máximo \d+ %/); const hi = bs(w, Math.ceil(c)); return { ok: !!hi && Math.round((c / hi) * 100) === 33, note: `límite ${hi}` }; }, { mut: 'M13', desc: 'Ogros de las Tierras Yermas en Renegados: aviso hasta el 33 %' });
  row('listas_pct', 'empire/renegade: Personajes hasta 50 %', f(/- Characters: up to 50% points/), engLine('data.js', /Personajes: máximo 50 %/), () => { const g = 'rc_prince'; if (!U[g]) return { ok: false, note: 'sin rc_prince' }; const c = DATA.unitCost(g, 1, false, false, false, [], null, undefined, null, undefined, []); const a = iss([E(g, 1, { gen: true })], c * 2 - 1, 'renegade').some((x) => /Personajes: máximo 50 %/.test(x)); const b = iss([E(g, 1, { gen: true })], c * 2, 'renegade').some((x) => /Personajes: máximo 50 %/.test(x)); return { ok: a && !b, note: `Príncipe ${c} pts` }; }, { mut: 'M10', desc: 'Príncipe renegado a 50 %' });
}
