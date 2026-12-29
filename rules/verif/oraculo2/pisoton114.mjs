// Oráculo 114 (independiente) — PISOTONES de TODAS las unidades con «Stomp Attacks» (Core p.173 / FAQ Core): tras los ataques normales causan impactos automáticos.
// Con los dados a 6 el nº de impactos es el máximo de la expresión del libro («Stomp Attacks (D3)», «(D6+1)», …); sin expresión: D3 si la unidad es «Large» y, si no, un impacto por modelo de la fila.
// Se comparan el aviso al jugador («causa automáticamente … impacto(s) de Pisotón») y el nº real del registro («X pisotea a Y (N impactos)»). MUT=N: un impacto de más · MUT=S: Fuerza +1 · MUT=P: Penetración +1.
import fs from 'node:fs';
import { dims } from '../../../app/js/geom.js';
import { R, DATA, game, U, cur, engage, charged, diceAll } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 25)) console.log('FALLO', m); };
const max = (e) => { const m = /^(?:(\d*)D([36]))?(?:\+?(\d+))?$/.exec(String(e).replace(/\s/g, '')); if (!m) return NaN; return (m[2] ? (+m[1] || 1) * +m[2] : 0) + (+m[3] || 0); };
function asksAck(s0, f) { const needs = []; const ans = {}; for (let k = 0; k < 60; k++) { const c = structuredClone(s0); c.ans = { ...ans }; c.askMode = { 0: true, 1: true, ack: { 0: true, 1: true } }; const dq = [...(globalThis.__DQ || [])]; try { const r = f(c); return { r, needs }; } catch (e) { globalThis.__DQ = dq; if (!e.need) throw e; needs.push(e.need); ans[e.need.k] = e.need.dflt ?? e.need.opts?.[0]?.[0]; } } throw new Error('demasiados popups'); }
const L = fs.readFileSync(new URL('../../core.txt', import.meta.url), 'utf8').split('\n');
function tabla(ancla, desde = 0) { const i = L.findIndex((l, k) => k >= desde && l.includes(ancla)); const rows = {}; for (let k = i; k < i + 40 && Object.keys(rows).length < 10; k++) { const m = /^\s*(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]) || /\s(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]); if (m && !rows[+m[1]]) rows[+m[1]] = m[2].trim().split(/\s+/).map((c) => (c === '-' ? 99 : +c[0])); } return rows; }
const TW = tabla('To Wound Chart', 4300); const DEF = DATA.UNITS.orc_boyz, keepDef = { ...DEF };
// Prueba de Fuerza y Penetración: todos los dados a 4. Defensor de R=T, sin armadura (arm none) y salvación Sv; el pisotón hiere si la cifra para herir (tabla) es ≤4; la salvación 4 se supera si Sv+Penetración ≤4.
function heridas(t, T, Sv, tt) { globalThis.__DF = undefined; globalThis.__DQ = [];  const d = DATA.UNITS[t], f0 = d.faction === 'merc' ? 'empire' : d.faction; Object.assign(DEF, keepDef, { ...(tt ? { tt } : {}), T, WS: 1, W: 1, arm: 'none', Sv, sr: ['closeOrder'], A: 0, I: 1 }); try { const s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); cur(s); diceAll(4); const ev = []; R.resolveCombats(s, ev); const lin = ev.map((e) => e.msg || '').find((m) => m.startsWith(a.name + ' pisotea a ')); const x = lin && /\((\d+) impactos?\): (\d+) heridas?/.exec(lin); return x ? { n: +x[1], w: +x[2] } : null; } finally { Object.assign(DEF, keepDef); } }
const HIJO = process.env.CHUNK !== undefined, NCH = 8, CH = +process.env.CHUNK || 0; let n = 0, omit = 0, nAv = 0, nSP = 0, nMon = 0, nRue = 0, omitR = 0, ixB = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (HIJO || !(d.sr || []).includes('stomp')) continue;
  const f0 = d.faction === 'merc' ? 'empire' : d.faction; let s, a, b;
  try { s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); a = U(s, t, 0); b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); } catch (e) { omit++; continue; }
  const files = Math.max(1, Math.min(a.models, dims(a).files || a.files || 1)); cur(s); diceAll(6);
  let r; try { r = asksAck(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }); } catch (e) { bad(`${t}: error ${e.message}`); continue; }
  const lin = r.r.map((e) => e.msg || '').find((m) => m.startsWith(a.name + ' pisotea a '));
  const want = d.stompN ? max(d.stompN) : (d.sr.includes('large') ? (MUT === 'L' ? 6 : 3) : files); const wantN = want + (MUT === 'N' ? 1 : 0);
  n++; checks++; if (!lin) { omit++; n--; checks--; continue; } // el pisotón no llega a resolverse (p. ej. la unidad es destruida o no hay contacto)
  const x = /\((\d+) impactos?\)/.exec(lin); if (!x || +x[1] !== wantN) bad(`${t}: ${x ? x[1] : '?'} impactos de pisotón con ${a.models} modelos (fila ${files}), el libro ${wantN} (${d.stompN || (d.sr.includes('large') ? 'D3 por ser Large' : 'uno por modelo de la fila')})`);
  const av = r.needs.find((q) => q.ack && /:ack:stomp:/.test(q.k)); if (av) { nAv++; checks++; const txt = d.stompN || (d.sr.includes('large') ? 'D3' : 'un impacto por modelo de la fila'); if (!av.msg.includes(`causa automáticamente ${txt} impacto`)) bad(`${t}: el aviso al jugador no dice «${txt}»: ${av.msg.slice(0, 120)}`); }
}
const PTA = (d, eMon = false) => { const eMonstruo = eMon; return ((d.sr || []).includes('brazenWheels') ? 3 : (d.tt === 'behemoth' && !eMonstruo) || (d.sr || []).includes('grindWheels') ? 2 : 0) + ((d.sr || []).includes('crushBulk') ? 1 : 0) + ((d.sr || []).includes('crushWeight') ? 1 : 0) + ((d.sr || []).includes('greatCenser') ? 2 : 0); };
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (!(d.sr || []).includes('stomp') || (process.env.ONLY ? t !== process.env.ONLY : HIJO ? (ixB++ % NCH) !== CH : false) || !HIJO) continue; const S = d.stompS || d.mountAtk?.S || d.S, ap = PTA(d) + (MUT === 'P' ? 1 : 0); if (!Number.isFinite(S) || S > 10) continue; const modR = (d.sr || []).some((r) => ['warpSent', 'greatCenser', 'enfeeblingCold'].includes(r)); // −1 R a los enemigos en contacto: la tabla de herir cambia (regla propia)
  if (modR) { omitR++; }
  if (process.env.DBG) console.error('U', t);
  try { // Fuerza: la cifra para herir T donde la tabla da 4+ hiere y T+1 (5+) no
    const Tw = TW[Math.max(1, Math.min(10, S + (MUT === 'S' ? 1 : 0)))]; const T4 = Tw.findIndex((v) => v === 4) + 1, T5 = Tw.findIndex((v) => v === 5) + 1;
    if (T4 > 0 && !modR) { const r4 = heridas(t, T4, 7); checks++; if (r4 && r4.w !== r4.n) bad(`${t}: F${S} contra R${T4} (4+ según la tabla) debería herir con todos los impactos y hirió ${r4 ? r4.w + ' de ' + r4.n : 'ninguno'}`); }
    if (T5 > 0 && !modR) { const r5 = heridas(t, T5, 7); checks++; if (r5 && r5.w !== 0) bad(`${t}: F${S} contra R${T5} (5+ según la tabla) no debería herir con un 4 y hirió ${r5 ? r5.w : '?'}`); }
    // Penetración: salvación Sv con tirada 4 se supera si Sv+P ≤ 4 (Sv 2..6)
    const svP = 4 - ap; if (svP >= 2 && svP <= 6) { const rp = heridas(t, 1, svP); checks++; if (rp && rp.w !== 0) bad(`${t}: Penetración −${ap}: salvación ${svP}+ con 4 debería superarse y hirió ${rp ? rp.w : '?'}`); }
    const svF = 5 - ap; if (svF >= 2 && svF <= 6) { const rf = heridas(t, 1, svF); checks++; if (rf && rf.w !== rf.n) bad(`${t}: Penetración −${ap}: salvación ${svF}+ con 4 no debería superarse y salvó ${rf ? rf.n - rf.w : '?'}`); }
    // Penetración contra otro monstruo (criatura monstruosa o behemot): el Pisotón atronador no tiene el −2 (Core, Behemot). Las ruedas (brazenWheels/grindWheels) tienen su propia regla y no se tocan.
    if (!(d.sr || []).some((r) => ['brazenWheels', 'grindWheels'].includes(r))) for (const tm of ['monCreature', 'behemoth']) { const apM = PTA(d, true) + (MUT === 'M' ? 2 : 0); const svM = 4 - apM; if (svM >= 3 && svM <= 6 && !modR) { const rp = heridas(t, 1, svM, tm); checks++; nMon++; if (rp && rp.w !== 0) bad(`${t}: contra ${tm} Penetración −${apM}: salvación ${svM}+ con 4 debería superarse y hirió ${rp.w}`); } const svN = 5 - apM; if (svN >= 3 && svN <= 6 && !modR) { const rf = heridas(t, 1, svN, tm); checks++; if (rf && rf.w !== rf.n) bad(`${t}: contra ${tm} Penetración −${apM}: salvación ${svN}+ con 4 no debería superarse y salvó ${rf.n - rf.w}`); } }
    // Contra monstruos la salvación de armadura no puede ser mejor que 3+ (FAQ 1.5.2 p.226), por eso solo se prueban salvaciones ≥3+.
    // Ruedas (brazenWheels −3 / grindWheels −2): «salvo contra behemots»; contra una criatura monstruosa sí se aplican.
    { const w = (d.sr || []).includes('brazenWheels') ? 3 : (d.sr || []).includes('grindWheels') ? 2 : 0; if (w && !modR) for (const [tm, esp] of [['behemoth', 0], ['monCreature', w]]) { const apW = esp + ((d.sr || []).includes('crushBulk') ? 1 : 0) + ((d.sr || []).includes('crushWeight') ? 1 : 0) + ((d.sr || []).includes('greatCenser') ? 2 : 0) + (MUT === 'W' ? 1 : 0); const sv1 = 4 - apW; if (sv1 >= 3 && sv1 <= 6) { const rp = heridas(t, 1, sv1, tm); checks++; nRue++; if (rp && rp.w !== 0) bad(`${t}: ruedas contra ${tm}: Penetración −${apW}, salvación ${sv1}+ con 4 debería superarse y hirió ${rp.w}`); } const sv2 = 5 - apW; if (sv2 >= 3 && sv2 <= 6) { const rf = heridas(t, 1, sv2, tm); checks++; if (rf && rf.w !== rf.n) bad(`${t}: ruedas contra ${tm}: Penetración −${apW}, salvación ${sv2}+ con 4 no debería superarse`); } } }
    nSP++;
  } catch (e) { bad(`${t}: error ${e.message}`); }
}
if (HIJO) { console.log(`HIJO ${checks} ${fallos} ${nSP} ${omitR} ${nMon} ${nRue}`); process.exit(fallos ? 1 : 0); }
// El padre reparte la parte B en 8 procesos hijos (cada partida de combate deja estado grande: evita agotar la memoria).
{ const { spawnSync } = await import('node:child_process'); for (let k = 0; k < NCH; k++) { const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, CHUNK: String(k) }, encoding: 'utf8', maxBuffer: 1 << 26 }); const o = (r.stdout || '').split('\n'); for (const l of o) if (l.startsWith('FALLO') && fallos++ < (+process.env.MAXF || 25)) console.log(l); const h = o.find((l) => l.startsWith('HIJO ')); if (!h) { bad(`trozo ${k}: el proceso hijo terminó sin resultado (${(r.stderr || '').slice(-200)})`); continue; } const [, c, , sp, om, nm, nr] = h.split(' ').map(Number); checks += c; nSP += sp; omitR += om; nMon += nm || 0; nRue += nr || 0; } }
console.log(`Fuerza y Penetración del pisotón comprobadas en ${nSP} unidades (${omitR} con −1 R a los enemigos en contacto: solo Penetración)`);
console.log(`Ruedas contra behemot/criatura monstruosa: ${nRue} comprobaciones de salvación superada`);
console.log(`Penetración contra monstruos: ${nMon} unidades-tipo comprobadas`);
console.log(`unidades con Pisotón comprobadas: ${n} (sin pisotón resuelto: ${omit}); con aviso al jugador comprobado: ${nAv}`);
console.log('Cubierto: nº de impactos de Pisotón de cada unidad con «Stomp Attacks» (expresión del libro con dados a 6; Large sin expresión D3; si no, un impacto por modelo de la fila) y su aviso previo al jugador.');
console.log('Cubierto (v1074): Fuerza (tabla de herir del libro) y Penetración del Pisotón contra un defensor que no es monstruo (Atronador −2, Ruedas −2/−3, Mole aplastante, Peso aplastante, Gran incensario). Penetración contra otro monstruo (criatura monstruosa y behemot: sin el −2 atronador; MUT=M). Ruedas (−3/−2) contra behemots (sin Penetración de ruedas) y criaturas monstruosas (con ella; MUT=W). LÍMITE ABIERTO: el reparto contra personajes unidos (oráculo 54) no se comprueban aquí.');
console.log(`Oráculo 114 (pisotón): ${checks} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
