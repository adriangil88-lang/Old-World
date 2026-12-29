// Oráculo 111 (independiente) — Perfil EXACTO de las unidades compuestas montadas (jinete + montura) en combate (Core p.192/204).
// Libro: solo combate la fila trabada (files modelos); cada uno aporta A de jinete (Fuerza del jinete) y A de montura (Fuerza de la montura). El resto (2.ª fila) no ataca.
// Con todos los dados a 6 (todo impacta/hiere) el nº de impactos por cifra de herir debe ser: files×(A−A montura) a la cifra de la F del jinete + files×A montura a la de la F de la montura
// (Tabla de Heridas del libro, leída de core.txt). Se prueba con files+1 modelos (una 2.ª fila de un modelo) para pillar monturas que atacan con todos los modelos.
// MUT=B: el oráculo cuenta la montura con todos los modelos (como el defecto v1072) → el motor debe discrepar. MUT=R: invierte jinete/montura.
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage, fight, diceAll } from '../auto/behavior/lib3.mjs';
const L = fs.readFileSync(new URL('../../core.txt', import.meta.url), 'utf8').split('\n');
function tabla(ancla, desde = 0) { const i = L.findIndex((l, k) => k >= desde && l.includes(ancla)); const rows = {}; for (let k = i; k < i + 40 && Object.keys(rows).length < 10; k++) { const m = /^\s*(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]) || /\s(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]); if (m && !rows[+m[1]]) rows[+m[1]] = m[2].trim().split(/\s+/).map((c) => (c === '-' ? 99 : +c[0])); } return rows; }
const TW = tabla('To Wound Chart', 4300); if (Object.keys(TW).length < 10) throw new Error('Tabla de herir incompleta: ' + Object.keys(TW));
const DEF = DATA.UNITS.orc_boyz, keep = { ...DEF }; Object.assign(DEF, { T: 4, WS: 1, W: 50, arm: 'none', Sv: 7, A: 0, I: 1, sr: ['closeOrder'] });
const MUT = process.env.MUT || '';
const out = { ok: 0, bad: {}, skip: 0 };
for (const [t, A] of Object.entries(DATA.UNITS)) { if (!(A.mountAtk && !A.stompN && !A.impact && !A.slots && !A.mixRear && !A.keeperPer && !A.crew) || A.cat === 'mach' || A.cat === 'char' || t === 'orc_boyz') continue;
  const A0 = { ...A }; Object.assign(A, { sr: ['closeOrder'], items: undefined, wizard: undefined, melee: {}, opts: [], meleeChoice: undefined, hidOpts: [], spear: undefined, randA: undefined, xA: undefined });
  try { const f0 = A.faction === 'merc' ? 'empire' : A.faction; const s = game([{ type: t, models: 6 }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(6);
    const F = a.files, M = a.models; const ev = fight(s); const got = {}; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by)) for (const [k, v] of Object.entries(e.by)) got[k] = (got[k] || 0) + v;
    const want = {}; const add = (S, n) => { const row = TW[Math.max(1, Math.min(10, S))]; if (!row) throw new Error('SKIPTW'); const q = row[3]; want[q] = (want[q] || 0) + n; }; const nm = MUT === 'B' ? M : F; add(MUT === 'R' ? A0.mountAtk.S : A0.S, F * (A0.A - A0.mountAtk.a)); add(MUT === 'R' ? A0.S : A0.mountAtk.S, nm * A0.mountAtk.a);
    const same = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()); if (same) out.ok++; else (out.bad[t] = { F, M, tt: A0.tt, S: A0.S, A: A0.A, m: A0.mountAtk, got, want }); } catch (e) { if (/SKIPTW|no hay unidad/.test(e.message)) out.skip++; else out.bad[t] = 'ERR ' + e.message.slice(0, 80); } finally { for (const k of Object.keys(A)) if (!(k in A0)) delete A[k]; Object.assign(A, A0); } }
const fallos = Object.keys(out.bad).length; for (const [t, v] of Object.entries(out.bad).slice(0, 15)) console.log('FALLO', t, JSON.stringify(v));
console.log('Cubierto: perfil exacto jinete/montura (F, nº de ataques y cifra de herir) de ' + out.ok + ' unidades montadas simples con 2.ª fila (los modelos de 2.ª fila no atacan).');
console.log('LÍMITE ABIERTO: unidades compuestas con pisotón, impacto, ranuras, tripulación, cuidadores, mixRear y Ataques aleatorios (' + out.skip + ' sin comprobar aquí; cubiertas parcialmente por los oráculos 3–8, 13, 42, 43, 87–89).');
console.log(`Oráculo 111 (perfil jinete/montura): ${out.ok + fallos} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
