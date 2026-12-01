// v910 Fase H5, bloque 4: Pergaminos de Incantación de La Guerra de la Furia de Settra (web_v910.txt W10-SCROLLS).
import { row, emit, R, DATA, E, srcLine, engLine } from './l_lib.mjs';
import { game, U, put, cur, X, PI } from './l_h.mjs';
const WEB = 'new/web_v910.txt', RJ = 'rules.js', DJ = 'data.js';
const dice = (...v) => { globalThis.__DQ = v; };
function mk(scr, tgtType = 'orc_boyz', phase = 'strategy') {
  const s = game([{ type: 'tk_hpriest', models: 1, items: scr }, { type: 'tk_warriors', models: 10 }], [{ type: tgtType, models: 10 }], { f: ['tk', 'orcs'], phase, active: 0, turn: 2 });
  const w = put(U(s, 'tk_hpriest', 0), 36, 40, -PI / 2), f = put(U(s, 'tk_warriors', 0), 50, 40, -PI / 2), t = put(U(s, tgtType, 1), 36, 24, PI / 2); cur(s); return { s, w, f, t };
}
export function run() {
  globalThis.__DF = null; globalThis.__DQ = [];
  const sp = (k) => 'tk_scr_' + k;
  row('Settra: Pergaminos', 'Pergaminos: seis incantaciones únicas con los costes del AJ (50/45/40/35/30/10 pts) y hechizo atado propio', srcLine(WEB, /W10-SCROLLS/), engLine(DJ, /const SCR = /), () => {
    const c = { withering: 50, summoning: 45, awakening: 40, outcast: 35, urgency: 30, smiting: 10 }; return Object.entries(c).every(([k, v]) => DATA.ITEMS[sp(k)] && DATA.ITEMS[sp(k)].cost === v && DATA.ITEMS[sp(k)].boundSpell === sp(k) && DATA.SPELLS[sp(k)]);
  }, { desc: 'DATA.ITEMS / DATA.SPELLS', fix: true, mut: 'L16' });
  row('Settra: Pergaminos', 'Valores de lanzamiento y alcances: Marchitez 8/21", Convocación 8/21", Despertar 9/27", Desterrados 8/18", Urgencia 7/21", Golpe Justiciero 7/propio', srcLine(WEB, /Scroll of Withering/), engLine(DJ, /tk_scr_withering: \{/), () => {
    const t = { withering: [8, 21], summoning: [8, 21], awakening: [9, 27], outcast: [8, 18], urgency: [7, 21], smiting: [7, 0] }; return Object.entries(t).every(([k, [cv, r]]) => DATA.SPELLS[sp(k)].cv === cv && DATA.SPELLS[sp(k)].range === r);
  }, { desc: 'DATA.SPELLS', fix: true, mut: 'L17' });
  row('Settra: Pergaminos', 'Casting con chequeo de Liderazgo: si falla, el pergamino NO se agota y no hay tirada de lanzamiento', srcLine(WEB, /does not crumble/), engLine(RJ, /Using Incantations/), () => {
    const { s, w, t } = mk([sp('withering')]); dice(6, 5); const r = R.apply(s, { t: 'cast', id: w.id, spell: sp('withering'), target: t.id }); const kept = (w.items || []).includes(sp('withering')), none = !(t.fx || []).some((f) => f.k === 'wither');
    return { ok: r.ok && kept && none, note: `ok=${r.ok} conserva=${kept} sin efecto=${none} ${r.error || ''}` };
  }, { desc: 'Sumo Sacerdote (Ld 8) con 6+5=11 en el chequeo: falla, conserva el pergamino y no hay efecto', fix: true, mut: 'L18' });
  row('Settra: Pergaminos', 'Casting con éxito: el pergamino se agota y Marchitez deja −1 Fuerza/Iniciativa y sin salvación especial ni Regeneración', srcLine(WEB, /Scroll of Withering/), engLine(RJ, /effect === 'wither'/), () => {
    const { s, w, t } = mk([sp('withering')]); dice(3, 3, 1, 1, 1, 1); const r = R.apply(s, { t: 'cast', id: w.id, spell: sp('withering'), target: t.id }); const gone = !(w.items || []).includes(sp('withering')), fx = (t.fx || []).some((f) => f.k === 'wither');
    return { ok: r.ok && gone && fx, note: `ok=${r.ok} agotado=${gone} efecto=${fx} ${r.error || ''}` };
  }, { desc: 'chequeo 3+3 ≤ Ld 8: se lanza, el pergamino desaparece y el objetivo recibe el efecto «wither»', fix: true, mut: 'L19' });
  row('Settra: Pergaminos', 'Despertar: plantilla pequeña, cada modelo bajo ella recibe un impacto de F4 PA −2 (el objetivo pierde modelos)', srcLine(WEB, /Scroll of Awakening/), engLine(DJ, /tk_scr_awakening: \{/), () => {
    const { s, w, t } = mk([sp('awakening')], 'orc_boyz', 'shoot'); const m0 = t.models; dice(3, 3, 1); X.diceAll(6); const r = R.apply(s, { t: 'cast', id: w.id, spell: sp('awakening'), target: t.id }); globalThis.__DF = null; globalThis.__DQ = [];
    return { ok: r.ok && t.models < m0 && !(w.items || []).includes(sp('awakening')), note: `${m0} → ${t.models} modelos; ${(r.events || []).map((e) => e.msg).join(' | ').slice(-200)} ${r.error || ''}` };
  }, { desc: 'Pergamino del Despertar con Ld superado y dados a 6: el objetivo sufre bajas', fix: true, mut: 'L20' });
  row('Settra: Pergaminos', 'Convocación: la unidad amiga recupera D3 Heridas y mejora su Regeneración en 1', srcLine(WEB, /Scroll of Summoning/), engLine(RJ, /effect === 'summon'/), () => {
    const { s, w, f } = mk([sp('summoning')]); f.wounds = f.models * DATA.UNITS.tk_warriors.W - 3; f.models = Math.ceil(f.wounds / DATA.UNITS.tk_warriors.W); const w0 = f.wounds; dice(3, 3, 2); const r = R.apply(s, { t: 'cast', id: w.id, spell: sp('summoning'), target: f.id }); globalThis.__DF = null; globalThis.__DQ = [];
    return { ok: r.ok && f.wounds === w0 + 2 && (f.fx || []).some((x) => x.k === 'ssReg'), note: `heridas ${w0} → ${f.wounds}` };
  }, { desc: 'unidad con 3 Heridas perdidas, D3 = 2: recupera 2 y recibe la mejora de Regeneración', fix: true, mut: 'L21' });
  row('Settra: Pergaminos', 'Urgencia: transporte que deja mover otra vez a una unidad amiga que ya movió', srcLine(WEB, /Scroll of Urgency/), engLine(DJ, /tk_scr_urgency: \{/), () => DATA.SPELLS[sp('urgency')].type === 'conveyance' && DATA.SPELLS[sp('urgency')].effect === 'haste', { desc: 'definición del hechizo', fix: true, mut: 'L22' });
  row('Settra: Pergaminos', 'Golpe Justiciero: permanece en juego; máquinas de guerra amigas a su alcance de mando repiten un dado de Artillería o Dispersión por turno', srcLine(WEB, /Scroll of Righteous Smiting/), engLine(RJ, /effect === 'smiting'/), () => {
    const { s, w } = mk([sp('smiting')]); dice(3, 3, 1); const r = R.apply(s, { t: 'cast', id: w.id, spell: sp('smiting'), target: w.id }); globalThis.__DQ = [];
    return { ok: r.ok && (w.fx || []).some((f) => f.k === 'smiting') && !(w.items || []).includes(sp('smiting')), note: `ok=${r.ok} ${r.error || ''}` };
  }, { desc: 'Golpe Justiciero lanzado a sí mismo: el portador queda con el efecto «smiting» en juego', fix: true, mut: 'L23' });
  row('Settra: Pergaminos', 'Límites: Sumo Sacerdote hasta 3 pergaminos, Sacerdote Mortuorio 2, Necrotecto 1; sin copias repetidas', srcLine(WEB, /High Priests hasta tres/), engLine(DJ, /Pergaminos de Incantación \(Sumo Sacerdote 3/), () => {
    const chk = (type, scr) => DATA.armyIssues([E(type, 1, { items: scr })], 2000, 'open', type === 'tk_mpriest' ? 'mortuary' : 'mortuary').filter((x) => /Pergaminos|copias/.test(x));
    const a = chk('tk_hpriest', ['withering', 'summoning', 'awakening'].map(sp)), b = chk('tk_hpriest', ['withering', 'summoning', 'awakening', 'urgency'].map(sp)), c = chk('tk_hpriest', [sp('urgency'), sp('urgency')]);
    return { ok: a.length === 0 && b.length >= 1 && c.length >= 1, note: `3→${a.length}; 4→${b.length}; repetido→${c.length}` };
  }, { desc: 'armyIssues con 3, 4 y 2 copias iguales', fix: true, mut: 'L24' });
  row('Settra: Pergaminos', 'Dos personajes no pueden llevar la misma combinación de pergaminos (regla de ejército)', srcLine(WEB, /misma combinación|same combination/), engLine(DJ, /mismas combinaciones prohibidas/), () => {
    const f = (a) => DATA.armyIssues(a, 2000, 'open', 'mortuary').filter((x) => /misma combinación/.test(x));
    const same = f([E('tk_hpriest', 1, { items: [sp('urgency'), sp('withering')] }), E('tk_hpriest', 1, { items: [sp('withering'), sp('urgency')] })]), diff = f([E('tk_hpriest', 1, { items: [sp('urgency')] }), E('tk_hpriest', 1, { items: [sp('withering')] })]);
    return { ok: same.length === 1 && diff.length === 0, note: `iguales→${same.length}; distintas→${diff.length}` };
  }, { desc: 'armyIssues con dos Sumos Sacerdotes con la misma combinación y con combinaciones distintas', fix: true, mut: 'L25' });
}
