// Oráculo 115 (independiente) — RANURAS DE ATAQUE de las unidades compuestas (monstruos con jinetes, carros con tripulación y monturas: Core p.204 «each model with a different profile uses its own»).
// Cada ranura de los datos fija cuántos Ataques usan qué Fuerza; el resto («rest») usa la F de la unidad. Con todos los dados a 5 (así los 6 naturales —veneno, Golpe letal— no intervienen) y un blanco de R3 el motor expone cuántos impactos hieren a cada cifra (`by` del evento `hit`);
// se compara con la suma por ranura según la tabla de herir del libro (core.txt). MUT=S: ignora la F propia de las ranuras · MUT=N: una ranura con un Ataque de más · MUT=T: un Ataque total de más. 
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage, fight, diceAll } from '../auto/behavior/lib3.mjs';
const L = fs.readFileSync(new URL('../../core.txt', import.meta.url), 'utf8').split('\n');
function tabla(ancla, desde = 0) { const i = L.findIndex((l, k) => k >= desde && l.includes(ancla)); const rows = {}; for (let k = i; k < i + 40 && Object.keys(rows).length < 10; k++) { const m = /^\s*(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]) || /\s(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]); if (m && !rows[+m[1]]) rows[+m[1]] = m[2].trim().split(/\s+/).map((c) => (c === '-' ? 99 : +c[0])); } return rows; }
const TW = tabla('To Wound Chart', 4300); if (Object.keys(TW).length < 10) throw new Error('Tabla de herir incompleta: ' + Object.keys(TW));
const DEF = DATA.UNITS.orc_boyz, keep = { ...DEF }; Object.assign(DEF, { T: 3, WS: 1, W: 50, arm: 'none', Sv: 7, A: 0, I: 1, sr: ['closeOrder'] });
const MUT = process.env.MUT || '';
const out = { ok: 0, bad: {}, skip: 0, omit: 0 };
const RARO = ['xRand', 'xD3m', 'xFix', 'fcN', 'fcR', 'per', 'opt', 'msb', 'nm'];
for (const [t, A] of Object.entries(DATA.UNITS)) { if (!A.slots || t === 'orc_boyz' || A.mixRear || A.keeperPer) { continue; } if (A.slots.some((q) => RARO.some((k) => q[k] !== undefined) || (q.n !== 'rest' && typeof q.n !== 'number'))) { out.omit++; continue; }
  const A0 = { ...A }; Object.assign(A, { sr: ['closeOrder'], items: undefined, wizard: undefined, melee: {}, opts: [], meleeChoice: undefined, hidOpts: [], spear: undefined, randA: undefined, xA: undefined });
  try { globalThis.__DF = undefined; globalThis.__DQ = []; const f0 = A.faction === 'merc' ? 'empire' : A.faction; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(5);
    const ev = fight(s); const got = {}; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) for (const [k, v] of Object.entries(e.by)) got[k] = (got[k] || 0) + v;
    const Dv = R.D(a); const want = {}; let rest = Dv.A, nVen = 0; const add = (S, n) => { if (n <= 0) return; const row = TW[Math.max(1, Math.min(10, S))]; if (!row) throw new Error('SKIPTW'); const q = row[2]; want[q] = (want[q] || 0) + n; };
    for (const q of Dv.slots) { if (q.n === 'rest') continue; const n = Math.min(rest, (q.n || 0) + (MUT === 'N' ? 1 : 0)); const S = (MUT === 'S' ? Dv.S : q.S ?? Dv.S) + (q.sb || 0); add(S, n); rest -= n; }
    { const qr = Dv.slots.find((q) => q.n === 'rest'); add((MUT === 'S' ? Dv.S : (qr && qr.S) ?? Dv.S) + ((qr && qr.sb) || 0), rest); }
    const gl = ev.map((e) => e.msg || '').filter((m) => m.startsWith(a.name + ' golpea a ')); const tot = gl.reduce((q, m) => q + (+/\((\d+) ataques?/.exec(m)?.[1] || 0), 0), her = gl.reduce((q, m) => q + (+/: (\d+) heridas?/.exec(m)?.[1] || 0), 0);
    if (tot !== Dv.A + (MUT === 'T' ? 1 : 0)) { out.bad[t] = { A: Dv.A, atacan: tot, nota: 'nº total de Ataques de las ranuras' }; continue; }
    const same = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()); if (same) out.ok++; else (out.bad[t] = { A: Dv.A, S: Dv.S, slots: Dv.slots.map((q) => [q.n, q.S, q.sb]), got, want }); } catch (e) { if (/SKIPTW|no hay unidad/.test(e.message)) out.skip++; else out.bad[t] = 'ERR ' + e.message.slice(0, 80); } finally { Object.assign(A, A0); }
}
const fallos = Object.keys(out.bad).length; for (const [t, v] of Object.entries(out.bad).slice(0, +process.env.MAXF || 20)) console.log('FALLO', t, JSON.stringify(v));
console.log('Cubierto: reparto exacto de Ataques por ranura (nº de Ataques y cifra de herir según la F de cada ranura) de ' + out.ok + ' unidades compuestas de un solo modelo; las ranuras envenenadas se comprueban igual (con 5 el veneno no se activa).');
console.log('LÍMITE ABIERTO: ' + out.omit + ' unidades con ranuras de Ataques aleatorios o fijos extra, por modelo, opcionales o con bonus de F propio (xRand, xD3m, xFix, fcN, fcR, per, opt, msb), ' + out.skip + ' sin fila en la tabla de herir; unidades con pisotón, impacto, retaguardia o cuidadores (cubiertas por 113/114, 111 y otros).');
console.log(`Oráculo 115 (ranuras de ataque): ${out.ok + fallos} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
