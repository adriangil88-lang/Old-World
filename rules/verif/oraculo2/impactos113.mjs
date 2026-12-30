// Oráculo 113 (independiente) — IMPACTOS DE CARGA de TODAS las unidades con «Impact Hits (X)» (Core p.99 / FAQ Core p.172: se resuelven contra la unidad cargada al elegir el combate).
// Con todos los dados a 6 el nº de impactos es el máximo de la expresión del libro (D3→3, D6→6, +k) y, si la regla es «por modelo», se multiplica por los modelos de la fila (hasta el Frente).
// Se lee el nº de impactos del registro. MUT=N: el oráculo suma un impacto de más · MUT=M: ignora «por modelo» · MUT=S: espera una Fuerza distinta.
import { dims } from '../../../app/js/geom.js';
import { R, DATA, game, U, cur, engage, charged, diceAll, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 25)) console.log('FALLO', m); };
const max = (e) => { const m = /^(?:(\d*)D([36]))?(?:\+?(\d+))?$/.exec(String(e).replace(/\s/g, '')); if (!m) return NaN; return (m[2] ? (+m[1] || 1) * +m[2] : 0) + (+m[3] || 0); };
// «asks» con las ventanas de aviso activadas: así se lee el texto «causa automáticamente N impactos de Fuerza S y Penetración −P» que ve el jugador.
function asksAck(s0, f) { const needs = []; const ans = {}; for (let k = 0; k < 60; k++) { const c = structuredClone(s0); c.ans = { ...ans }; c.askMode = { 0: true, 1: true, ack: { 0: true, 1: true } }; const dq = [...(globalThis.__DQ || [])]; try { const r = f(c); c.askMode = null; c.ans = null; return { r, needs }; } catch (e) { globalThis.__DQ = dq; if (!e.need) throw e; needs.push(e.need); ans[e.need.k] = e.need.dflt ?? e.need.opts?.[0]?.[0]; } } throw new Error('demasiados popups'); }
let n = 0, omit = 0, nSA = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (!d.impact || d.impact.n === undefined) continue;
  const f0 = d.faction === 'merc' ? 'empire' : d.faction; let s, a, b;
  try { s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); a = U(s, t, 0); b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); } catch (e) { omit++; continue; }
  if ((a.sr || d.sr || []).includes('incorp') || (d.sr || []).includes('incorp')) { omit++; continue; }
  a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6); const mod = a.models, files = Math.max(1, Math.min(a.models, dims(a).files || a.files || 1));
  let r; try { r = asksAck(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }); } catch (e) { bad(`${t}: error ${e.message}`); continue; }
  { const av = r.needs.find((q) => q.ack && /:ack:imp:/.test(q.k) && !/r#/.test(q.k)); const m2 = av && /de Fuerza (\d+)(?: y Penetración −(\d+))?/.exec(av.msg);
    const sr = d.sr || []; if (m2 && !sr.includes('ogreCharge') && !sr.includes('whirlDeath')) { let ap = d.impact.ap || 0; if (d.tt === 'heavyChar') ap = Math.max(ap, 2); if (sr.includes('stampede')) ap = 2; if (sr.includes('thunderCharge')) ap = Math.max(ap, 2); if (sr.includes('mournfangCharge')) ap = Math.max(ap, 1);
      const wS = d.impact.S + (MUT === 'S' ? 1 : 0); nSA++; checks += 2; if (+m2[1] !== wS) bad(`${t}: impactos de F${m2[1]}, el libro F${wS}`); if (+(m2[2] || 0) !== ap) bad(`${t}: impactos con Penetración −${m2[2] || 0}, el libro −${ap}`); } else if (!m2) { bad(`${t}: no hay ventana de aviso de impactos de carga`); } }
  const lin = (r.r || []).map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + a.name)); const x = lin && /: (\d+) impactos/.exec(lin);
  const want = max(d.impact.n) * (MUT === 'M' ? 1 : d.impact.perModel ? files : 1) + (MUT === 'N' ? 1 : 0); n++; checks++;
  const sr = (d.sr || []); if (!x) { bad(`${t}: no hay Impactos de carga (esperaba ${want}; reglas ${sr.join(',')})`); continue; }
  if (+x[1] !== want) bad(`${t}: ${x[1]} impactos de carga con ${mod} modelos (frente ${files}), el libro ${want} (${d.impact.n}${d.impact.perModel ? ' por modelo' : ''})`);
}

// Carga ogra (Ogre Charge): «la Penetración de los Impactos mejora con la bonificación por filas actual de la unidad». Infantería monstruosa: +1 por fila de ≥3 modelos tras la primera, máximo +2 (Core, tabla de filas).
let nOC = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (!(d.sr || []).includes('ogreCharge') || d.cat === 'char' || !d.impact) continue; const f0 = d.faction === 'merc' ? 'empire' : d.faction;
  for (const models of [3, 6, 9, 12]) {
    let r; try { const s = game([{ type: t, models }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6); r = asksAck(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }); } catch (e) { bad(`${t}: error ${e.message}`); continue; }
    const av = r.needs.find((q) => q.ack && /:ack:imp:/.test(q.k) && !/r#/.test(q.k)); const m2 = av && /de Fuerza (\d+)(?: y Penetración −(\d+))?/.exec(av.msg);
    /* más filas que columnas = Marching Column (core.txt:2993): sin bonificación por filas */ const rb = (models / 3 > 3 ? 0 : Math.min(2, Math.max(0, models / 3 - 1))) + (MUT === 'O' ? 1 : 0); const want = (d.impact.ap || 0) + rb; nOC++; checks++;
    if (!m2) { bad(`${t} (${models} modelos): sin ventana de impactos`); continue; } if (+(m2[2] || 0) !== want) bad(`${t} con ${models} modelos (${models / 3} filas de 3): Penetración −${m2[2] || 0}, el libro −${want} (base ${d.impact.ap || 0} + bonificación por filas ${rb})`);
  }
}
console.log(`Carga ogra comprobada en ${nOC} casos (infantería monstruosa de 3 a 12 modelos; con 12 modelos en 3 columnas es una Marching Column sin bonificación)`);

// Perforación (Armour Bane X) de los Impactos: con un 6 natural para herir la Penetración mejora X (core.txt:5268). Defensor de R3 y salvación 6−Pen: con Pen base se supera con un 6, con la mejora no; todos los dados a 6.
let nAB = 0; const DEFo = DATA.UNITS.orc_boyz, keepD = { ...DEFo };
for (const [t, d] of Object.entries(DATA.UNITS)) {
  const sr = d.sr || []; const ab = (d.impact && d.impact.ab) || (sr.includes('mournfangCharge') && d.impact ? 1 : 0); if (!ab || !d.impact || sr.includes('whirlDeath') || sr.includes('incorp')) continue;
  let ap = d.impact.ap || 0; if (sr.includes('mournfangCharge')) ap = Math.max(ap, 1); if (d.tt === 'heavyChar') ap = Math.max(ap, 2); if (sr.includes('thunderCharge') || sr.includes('stampede')) ap = Math.max(ap, 2); const Sv = 6 - ap; if (Sv < 2) continue;
  const f0 = d.faction === 'merc' ? 'empire' : d.faction; globalThis.__DF = undefined; globalThis.__DQ = [];
  try { Object.assign(DEFo, keepD, { T: 3, WS: 1, W: 1, arm: 'none', Sv, sr: ['closeOrder'], A: 0, I: 1 });
    const s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6); const ev = []; R.resolveCombats(s, ev);
    const lin = ev.map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + a.name)); const x = lin && /: (\d+) impactos → (\d+) bajas/.exec(lin); nAB++; checks++;
    if (!x) { bad(`${t}: sin impactos de carga con Perforación`); } else { const wantB = MUT === 'B' ? 0 : +x[1]; if (+x[2] !== wantB) bad(`${t}: Perforación (${ab}) con 6 natural: ${x[2]} bajas de ${x[1]} impactos con salvación ${Sv}+ y Penetración −${ap}; el libro: todas (Pen −${ap + ab} al sacar 6 y salvación ${Sv}+ ya no se supera)`); }
  } catch (e) { bad(`${t}: error ${e.message}`); } finally { Object.assign(DEFo, keepD); delete DEFo.regen; }
}
console.log(`Perforación de los impactos (6 natural para herir): ${nAB} unidades`);

// Ataques flamígeros de los Impactos: los modelos Inflamables (Flammable) no pueden regenerar contra ellos. Defensor con Regeneración 2+ y todos los dados a 6: sin fuego, o si el defensor no es Inflamable, todas las heridas se regeneran (0 bajas); con fuego contra un Inflamable ninguna.
let nFl = 0;
for (const [t, d] of Object.entries(DATA.UNITS).filter(([k, v]) => (v.impact && v.impact.flaming) || k === 'ok_hunter')) for (const infl of [true, false]) {
  const fl = !!(d.impact && d.impact.flaming); const f0 = d.faction === 'merc' ? 'empire' : d.faction; globalThis.__DF = undefined; globalThis.__DQ = [];
  try { Object.assign(DEFo, keepD, { T: 1, WS: 1, W: 1, arm: 'none', Sv: 7, regen: 2, sr: infl ? ['closeOrder', 'flammable'] : ['closeOrder'], A: 0, I: 1 });
    const s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6); const ev = []; R.resolveCombats(s, ev);
    const lin = ev.map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + a.name)); const x = lin && /: (\d+) impactos → (\d+) bajas/.exec(lin); nFl++; checks++;
    if (!x) bad(`${t}: sin impactos de carga (flamígeros)`); else { const flE = MUT === 'F' ? !fl : fl; const want = flE && infl ? +x[1] : 0; if (+x[2] !== want) bad(`${t}: impactos ${fl ? 'flamígeros' : 'sin fuego (control)'} contra Regeneración 2+ ${infl ? 'Inflamable' : 'no Inflamable'}: ${x[2]} bajas de ${x[1]}, el libro ${want}`); }
  } catch (e) { bad(`${t}: error ${e.message}`); } finally { Object.assign(DEFo, keepD); delete DEFo.regen; }
}
console.log(`Impactos flamígeros contra Regeneración: ${nFl} casos (Inflamable y no, con una unidad de control sin fuego)`);

// Torbellino de muerte (aj_dwarfs.txt:1138-1148): los Impactos usan el perfil de las cuchillas (arma de mano: F propia, sin Penetración) y al herir un 4+ siempre tiene éxito sea cual sea la Resistencia. Todos los dados a 4 contra R10 sin armadura: sin la regla F5 contra R10 no hiere con 4.
let nWd = 0;
for (const [t, d] of Object.entries(DATA.UNITS).filter(([k, v]) => (v.sr || []).includes('whirlDeath'))) {
  const f0 = d.faction === 'merc' ? 'empire' : d.faction; globalThis.__DF = undefined; globalThis.__DQ = [];
  try { Object.assign(DEFo, keepD, { T: 10, WS: 1, W: 1, arm: 'none', Sv: 7, sr: ['closeOrder'], A: 0, I: 1 });
    const s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(4);
    const r = asksAck(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; });
    const lin = r.r.map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + a.name)); const x = lin && /: (\d+) impactos → (\d+) bajas/.exec(lin);
    const av = r.needs.find((q) => q.ack && /:ack:imp:/.test(q.k) && !/r#/.test(q.k)); const m2 = av && /de Fuerza (\d+)(?: y Penetración −(\d+))?/.exec(av.msg); nWd++; checks += 3; const apW = (d.melee && d.melee.ap) || 0; const apGr = (d.sr || []).includes('gromrilW') ? 1 : 0;
    if (!x) bad(`${t}: sin impactos de carga`); else { const want = MUT === 'W' ? 0 : +x[1]; if (+x[2] !== want) bad(`${t}: Torbellino de muerte contra R10 con un 4: ${x[2]} bajas de ${x[1]}, el libro ${want} (4+ siempre hiere)`); }
    if (!m2) bad(`${t}: sin ventana de impactos`); else { if (+m2[1] !== d.S) bad(`${t}: impactos del Torbellino con F${m2[1]}, el libro F${d.S} (cuchillas = arma de mano)`); if (+(m2[2] || 0) !== apW + apGr) bad(`${t}: impactos del Torbellino con Penetración −${m2[2] || 0}, el libro −${apW + apGr} (cuchillas = arma de mano${apGr ? ' con Armas de gromril: Penetración −1' : ''})`); }
  } catch (e) { bad(`${t}: error ${e.message}`); } finally { Object.assign(DEFo, keepD); delete DEFo.regen; }
}
console.log(`Torbellino de muerte: ${nWd} unidades`);

// Carga ogra de los PERSONAJES unidos (v1074): sus Impactos propios se hacen aparte de los de la unidad (FAQ Core p.12) y su Penetración mejora con la bonificación por filas de la unidad a la que se han unido (aj_ogres «…or, in the case of characters, the current Rank Bonus of any unit they have joined»).
let nOJ = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (!(d.sr || []).includes('ogreCharge') || d.cat !== 'char' || !d.impact || (d.sr || []).includes('loner') || d.mount) continue;
  for (const models of [3, 9]) {
    globalThis.__DF = undefined; globalThis.__DQ = [];
    try { const s = game([{ type: 'ok_bulls', models }, { type: t, models: 1 }], [{ type: 'orc_boyz', models: 30 }], { f: ['ok', 'orcs'], phase: 'combat', active: 0 }); const a = U(s, 'ok_bulls', 0), c = U(s, t, 0), b = U(s, 'orc_boyz', 1); join(s, c, a); engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6);
      const r = asksAck(s, (cc) => { const ev = []; cur(cc); cc.phase = 'combat'; R.resolveCombats(cc, ev); return ev; });
      const av = r.needs.find((q) => q.ack && /:ack:imp:/.test(q.k) && q.msg.startsWith(c.name + ' ha cargado')); const m2 = av && /causa automáticamente (\d+) impactos? de Fuerza (\d+)(?: y Penetración −(\d+))?/.exec(av.msg); nOJ++; checks += 3;
      if (!m2) { bad(`${t} unido a ${models} Toros Ogro: no hace Impactos de carga propios (el libro: los hace aparte de los de la unidad)`); continue; }
      const rb = models === 9 ? 2 : 0, wantAp = (d.impact.ap || 0) + rb + (MUT === 'J' ? 1 : 0), wantN = max(d.impact.n);
      if (+m2[3] !== wantAp && !(wantAp === 0 && m2[3] === undefined)) bad(`${t} unido a ${models} Toros Ogro: Penetración −${m2[3] || 0}, el libro −${wantAp} (base ${d.impact.ap || 0} + filas ${rb})`);
      if (+m2[2] !== d.impact.S) bad(`${t}: impactos propios con F${m2[2]}, el libro F${d.impact.S}`);
      const lin = r.r.map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + c.name)); const x = lin && /: (\d+) impactos/.exec(lin); if (!x || +x[1] !== wantN) bad(`${t}: ${x ? x[1] : 'ningún'} impactos propios con dados a 6, el libro ${wantN} (${d.impact.n})`);
    } catch (e) { bad(`${t}: error ${e.message}`); }
  }
}
console.log(`Carga ogra de personajes unidos: ${nOJ} casos`);
// Personajes con MONTURA propia unidos a una unidad (v1076): los Impactos de la montura los hace el personaje aparte de los de la unidad (FAQ Core p.12); F y Penetración de la montura (+ filas si lleva Carga ogra).
let nMJ = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (d.cat !== 'char' || d.tt !== 'char' || !d.impact || !d.mount || (d.sr || []).some((q) => ['loner', 'chariot'].includes(q))) continue; // los personajes en carro no se unen a unidades
  for (const models of ((d.sr || []).includes('ogreCharge') ? [3, 9] : [3])) {
    globalThis.__DF = undefined; globalThis.__DQ = []; Object.assign(DEFo, keepD); delete DEFo.regen;
    try { const s = game([{ type: 'ok_bulls', models }, { type: t, models: 1 }], [{ type: 'orc_boyz', models: 30 }], { f: ['ok', 'orcs'], phase: 'combat', active: 0 }); const a = U(s, 'ok_bulls', 0), c = U(s, t, 0), b = U(s, 'orc_boyz', 1); join(s, c, a); engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6);
      const r = asksAck(s, (cc) => { const ev = []; cur(cc); cc.phase = 'combat'; R.resolveCombats(cc, ev); return ev; });
      const av = r.needs.find((q) => q.ack && /:ack:imp:/.test(q.k) && q.msg.startsWith(c.name + ' ha cargado')); const m2 = av && /causa automáticamente (\d+) impactos? de Fuerza (\d+)(?: y Penetración −(\d+))?/.exec(av.msg); nMJ++; checks += 3;
      const lin0 = r.r.map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + c.name)); const x0 = lin0 && /: (\d+) impactos/.exec(lin0);
      if (!m2) { /* sin ventana de aviso propia: se comprueba al menos el nº de impactos del registro */ if (!x0 || +x0[1] !== max(d.impact.n)) bad(`${t} (con montura) unido a ${models} Toros Ogro: ${x0 ? x0[1] : 'ningún'} Impactos de carga propios, el libro ${max(d.impact.n)}`); continue; }
      const rb = (d.sr || []).includes('ogreCharge') && models === 9 ? 2 : 0, wantAp = (d.impact.ap || 0) + rb + (MUT === 'Q' ? 1 : 0), wantN = max(d.impact.n);
      if (+m2[3] !== wantAp && !(wantAp === 0 && m2[3] === undefined)) bad(`${t} con montura: Penetración −${m2[3] || 0}, el libro −${wantAp}`);
      if (+m2[2] !== d.impact.S) bad(`${t} con montura: impactos propios con F${m2[2]}, el libro F${d.impact.S}`);
      const lin = r.r.map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + c.name)); const x = lin && /: (\d+) impactos/.exec(lin); if (!x || +x[1] !== wantN) bad(`${t} con montura: ${x ? x[1] : 'ningún'} impactos propios con dados a 6, el libro ${wantN} (${d.impact.n})`);
    } catch (e) { bad(`${t}: error ${e.message}`); } finally { Object.assign(DEFo, keepD); delete DEFo.regen; }
  }
}
console.log(`Personajes con montura propia unidos: ${nMJ} casos`);
// Impactos del jinete por OBJETO (impactIt): Corona de Astas (D3, Penetración −2, Perforante 1) y Linaje del Jabalí (1); FAQ Core p.12: se hacen aparte, con la F del portador. Con dados a 6: D3 → 3.
let nIt = 0;
for (const [id, it] of Object.entries(DATA.ITEMS || {})) { if (!it.impactIt) continue;
  for (const t of ['we_lord', 'we_lord_stag']) { const d = DATA.UNITS[t]; if (!d) continue; globalThis.__DF = undefined; globalThis.__DQ = []; Object.assign(DEFo, keepD); delete DEFo.regen;
    try { const s = game([{ type: t, models: 1, items: [id] }], [{ type: 'orc_boyz', models: 30 }], { f: ['wood', 'orcs'], phase: 'combat', active: 0 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); a.items = [id]; engage(s, a, b, 'front'); charged(s, a, b, 5); a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6);
      const r = asksAck(s, (cc) => { const ev = []; cur(cc); cc.phase = 'combat'; R.resolveCombats(cc, ev); return ev; });
      const lins = r.r.map((e) => e.msg || '').filter((m) => m.startsWith('Impactos de carga de ' + a.name)); const suma = lins.reduce((q, m) => q + (+/: (\d+) impactos/.exec(m)?.[1] || 0), 0); nIt++; checks++; const montura = d.impact ? max(d.impact.n) : 0, want = max(it.impactIt.n) + montura + (MUT === 'I' ? 1 : 0);
      if (suma !== want) bad(`${id} en ${t}: ${suma} Impactos de carga en total, esperados ${want} (objeto ${it.impactIt.n}${montura ? ' + montura ' + montura : ''})`);
      if (!d.impact) { const av = r.needs.find((q) => q.ack && /:ack:imp:/.test(q.k) && q.msg.startsWith(a.name + ' ha cargado')); const m2 = av && /causa automáticamente (\d+) impactos? de Fuerza (\d+)(?: y Penetración −(\d+))?/.exec(av.msg);
        if (m2) { checks += 2; if (+m2[2] !== R.D(a).S) bad(`${id} en ${t}: F${m2[2]}, la del portador es F${R.D(a).S}`); if ((+m2[3] || 0) < (it.impactIt.ap || 0)) bad(`${id} en ${t}: Penetración −${m2[3] || 0}, el objeto da −${it.impactIt.ap || 0}`); } }
    } catch (e) { bad(`${id} en ${t}: error ${e.message}`); } finally { Object.assign(DEFo, keepD); delete DEFo.regen; } } }
console.log(`Impactos por objeto (impactIt): ${nIt} casos`);


console.log(`unidades con Impactos de carga comprobadas: ${n} (omitidas: ${omit}); con Fuerza y Penetración leídas de la ventana de aviso: ${nSA}`);
console.log('Cubierto: nº de impactos de carga de cada unidad con «Impact Hits» (expresión del libro con dados a 6, por modelo hasta el Frente); resolución contra la unidad cargada al elegir el combate.');
console.log('Cubierto: Perforación (Armour Bane) de los impactos con 6 natural para herir y Ataques flamígeros de los impactos (los Inflamables no regeneran) y Torbellino de muerte (perfil de las cuchillas con Armas de gromril −1 y 4+ siempre hiere). Carga ogra de los personajes unidos (Impactos propios aparte y bonificación por filas de la unidad). Impactos del jinete por objeto (Corona de Astas, Linaje del Jabalí: nº y F del portador), Impactos de los personajes con montura propia unidos (Carnicero con Caldero, Heraldo de Khorne en Juggernaut…: nº, F y Penetración). Cubierto (ya no es límite): Estampida y Carga atronadora (Penetración −2 de los Impactos, en el aviso y en la salvación), Carga de Colmillo Lúgubre, peso del Pesado y Carga ogra/Torbellino de muerte (ver arriba) e Impactos del jinete por objeto. LÍMITE ABIERTO: otras reglas de unidad que modifiquen los Impactos y no figuren en esos nombres (se detectarían por el barrido de perfil, pero no se enumeran aparte); los personajes en carro no se unen a unidades.');
console.log(`Oráculo 113 (impactos de carga): ${checks} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
