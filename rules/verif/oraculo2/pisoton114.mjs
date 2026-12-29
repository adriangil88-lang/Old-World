// Oráculo 114 (independiente) — PISOTONES de TODAS las unidades con «Stomp Attacks» (Core p.173 / FAQ Core): tras los ataques normales causan impactos automáticos.
// Con los dados a 6 el nº de impactos es el máximo de la expresión del libro («Stomp Attacks (D3)», «(D6+1)», …); sin expresión: D3 si la unidad es «Large» y, si no, un impacto por modelo de la fila.
// Se comparan el aviso al jugador («causa automáticamente … impacto(s) de Pisotón») y el nº real del registro («X pisotea a Y (N impactos)»). MUT=N: un impacto de más · MUT=L: trata «Large» sin expresión como D6.
import { dims } from '../../../app/js/geom.js';
import { R, DATA, game, U, cur, engage, charged, diceAll } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 25)) console.log('FALLO', m); };
const max = (e) => { const m = /^(?:(\d*)D([36]))?(?:\+?(\d+))?$/.exec(String(e).replace(/\s/g, '')); if (!m) return NaN; return (m[2] ? (+m[1] || 1) * +m[2] : 0) + (+m[3] || 0); };
function asksAck(s0, f) { const needs = []; const ans = {}; for (let k = 0; k < 60; k++) { const c = structuredClone(s0); c.ans = { ...ans }; c.askMode = { 0: true, 1: true, ack: { 0: true, 1: true } }; const dq = [...(globalThis.__DQ || [])]; try { const r = f(c); return { r, needs }; } catch (e) { globalThis.__DQ = dq; if (!e.need) throw e; needs.push(e.need); ans[e.need.k] = e.need.dflt ?? e.need.opts?.[0]?.[0]; } } throw new Error('demasiados popups'); }
let n = 0, omit = 0, nAv = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (!(d.sr || []).includes('stomp')) continue;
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
console.log(`unidades con Pisotón comprobadas: ${n} (sin pisotón resuelto: ${omit}); con aviso al jugador comprobado: ${nAv}`);
console.log('Cubierto: nº de impactos de Pisotón de cada unidad con «Stomp Attacks» (expresión del libro con dados a 6; Large sin expresión D3; si no, un impacto por modelo de la fila) y su aviso previo al jugador.');
console.log('LÍMITE ABIERTO: Fuerza y Penetración del Pisotón (Atronador −2 salvo contra monstruos, Ruedas, Mole aplastante) y el reparto contra personajes unidos (oráculo 54) no se comprueban aquí.');
console.log(`Oráculo 114 (pisotón): ${checks} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
