// Oráculo 115 (independiente) — RANURAS DE ATAQUE de las unidades compuestas (monstruos con jinetes, carros con tripulación y monturas: Core p.204 «each model with a different profile uses its own»).
// Cada ranura de los datos fija cuántos Ataques usan qué Fuerza; el resto («rest») usa la F de la unidad. Con todos los dados a 5 (así los 6 naturales —veneno, Golpe letal— no intervienen) y un blanco de R3 el motor expone cuántos impactos hieren a cada cifra (`by` del evento `hit`);
// se compara con la suma por ranura según la tabla de herir del libro (core.txt). MUT=S: ignora la F propia de las ranuras · MUT=N: una ranura con un Ataque de más · MUT=T: un Ataque total de más · MUT=R: un Ataque aleatorio de más en la ranura xRand · MUT=F: Carga furiosa de un Ataque de más en la tripulación · MUT=X: la Necroesfinge pierde su Ataque extra de F10 · MUT=D: el D3 de la cola de los Acechadores se fija a 2. 
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage, charged, fight, diceAll } from '../auto/behavior/lib3.mjs';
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

// ── Bloque B: ranuras extra FIJAS y ALEATORIAS POR MODELO (Necroesfinge xFix, Acechadores Sepulcrales xD3m, Devoradores per:1) ──
// Blanco T5 para distinguir F10 (2+) de F5 (4+). Libro: Necrosphinx «Smiting Blows»/ataque extra F10 (aj_tk2); Acechadores: «additional D3 attacks … roll separately for each model» (rh.txt 5993-6010).
{ Object.assign(DEF, { T: 5 });
  const run = (t, m, seed) => { const A = DATA.UNITS[t], A0 = { ...A }; Object.assign(A, { sr: ['closeOrder'], items: undefined, melee: {}, opts: [] });
    try { globalThis.__DF = undefined; globalThis.__DQ = []; const f0 = A.faction; const s = game([{ type: t, models: m }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(5); const inC = R.attackProfile(a, b).fs.inC; /* antes del combate: tras él cambia el contacto */
      const ev = fight(s); const by = {}; let tot = 0; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) for (const [k, v] of Object.entries(e.by)) by[k] = (by[k] || 0) + v;
      for (const x of ev.map((e) => e.msg || '').filter((q) => q.startsWith(a.name + ' golpea a '))) tot += +/\((\d+) ataques?/.exec(x)?.[1] || 0; return { by, tot, mod: a.models, inC, Dv: R.D(a) }; } finally { Object.assign(A, A0); } };
  const chk = (id, ok, info) => { if (ok) out.ok++; else out.bad[id] = info; };
  // Necroesfinge: A5 a F5 (4+ vs T5) + 1 Ataque fijo a F10 (2+); nunca más ni menos.
  { const r = run('tk_necrosphinx', 1, 5); const S0 = R.D ? r.Dv.S : 5, ex = MUT === 'X' ? S0 : 10; const row = (S) => TW[Math.max(1, Math.min(10, S))][4]; const want = {}; const add = (S, n) => { const q = row(S); want[q] = (want[q] || 0) + n; }; add(r.Dv.S, r.Dv.A); add(ex, 1);
    chk('tk_necrosphinx xFix', JSON.stringify(Object.entries(r.by).sort()) === JSON.stringify(Object.entries(want).sort()) && r.tot === r.Dv.A + 1, { got: r.by, want, tot: r.tot, A: r.Dv.A }); }
  // Acechadores: solo los modelos que combaten con su Característica de Ataques (en contacto de peana, Core p.147) suman el D3 de la cola (Extra Attacks modifica el Ataque del modelo); los de las filas traseras no. D3 adicional (F de combate, 1 a 3 por modelo en contacto); en 60 semillas aparecen 1, 2 y 3 y la media por modelo es ≈2.
  for (const m of [2, 4]) { const vistos = new Set(); let suma = 0, n = 0, malo = null; for (let sd = 1; sd <= 60; sd++) { const r = run('tk_stalkers', m, sd), ex = r.tot - r.Dv.A * r.inC, c = r.inC; if (ex < c || ex > 3 * c || (MUT === 'D' && ex !== 2 * c)) malo = malo || { sd, ex, inC: c }; suma += ex; n += c; for (const k of [1, 2, 3]) if (ex === k * c) vistos.add(k); }
    chk('tk_stalkers xD3m ' + m + ' modelos: rango D3 por modelo', !malo, malo); chk('tk_stalkers xD3m ' + m + ' modelos: media ≈2 por modelo y valores 1-3', n > 0 && Math.abs(suma / n - 2) < 0.4 && vistos.size >= 2, { media: suma / n, vistos: [...vistos] }); }
  // Devoradores (Gorger): per:1 → 1 Ataque por modelo es el arma «Fauces» (F, sin Penetración) con Golpe letal; total de Ataques = A por modelo.
  { const r = run('ok_gorgers', 1, 5); chk('ok_gorgers per:1 total de Ataques', r.tot === r.Dv.A * r.mod + (MUT === 'T' ? 1 : 0), { tot: r.tot, A: r.Dv.A, mod: r.mod }); }
  Object.assign(DEF, { T: 3 }); }

// ── Bloque C: Ataques aleatorios por elemento del carro (xRand: Rueda de la Perdición, Carro de Cadáveres, Aquelarres, Palanquín de Nurgle…) ──
// Libro: «Random Attacks» (k+ND6). Con todos los dados a v, la tirada total es k+N·v; la ranura xRand recibe esa cifra menos los Ataques fijos (riderA) con la F de su propio elemento; el resto de ranuras, sus Ataques fijos. Blanco T5.
{ Object.assign(DEF, { T: 5 }); const rowQ = (S) => TW[Math.max(1, Math.min(10, S))][4]; let nu = 0;
  for (const [t, A] of Object.entries(DATA.UNITS)) { if (!A.slots || !A.randA || !A.slots.some((q) => q.xRand)) continue; const m = /^(\d+)\+(\d*)D6$/.exec(A.randA); if (!m) { out.bad[t + ' randA'] = 'expresión no prevista ' + A.randA; continue; } nu++;
    for (const v of [5, 6]) { const A0 = { ...A }; Object.assign(A, { sr: ['closeOrder'], items: undefined, melee: {}, opts: [], wizard: undefined, meleeChoice: undefined, hidOpts: [] });
      try { globalThis.__DF = undefined; globalThis.__DQ = []; const f0 = A.faction === 'merc' ? 'empire' : A.faction; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(v);
        const ev = fight(s); const got = {}; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x;
        const Dv = R.D(a), total = +m[1] + (m[2] === '' ? 1 : +m[2]) * v, extra = total - Dv.riderA + (MUT === 'R' ? 1 : 0), want = {}; const add = (S, n) => { if (n > 0) want[rowQ(S)] = (want[rowQ(S)] || 0) + n; };
        let fijos = 0; for (const q of Dv.slots) if (typeof q.n === 'number') { add(q.S ?? Dv.S, q.n); fijos += q.n; } add(Dv.S, Dv.riderA - fijos); const qx = Dv.slots.find((q) => q.xRand); add(qx.S ?? Dv.S, extra);
        const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()); if (ok) out.ok++; else out.bad[t + ' dados ' + v] = { got, want, total, riderA: Dv.riderA }; } catch (e) { out.bad[t + ' dados ' + v] = 'ERR ' + e.message.slice(0, 80); } finally { Object.assign(A, A0); } } }
  console.log('Cubierto (bloque C): Ataques aleatorios por elemento del carro de ' + nu + ' unidades (dados 5 y 6, los que impactan a HA1: total k+N·v y reparto por ranura con la F de cada elemento).'); Object.assign(DEF, { T: 3 }); }

// ── Bloque D: carros de Orcos Negros (fcN) cargando y sin cargar ──
// Carga furiosa* del carro: cada tripulante (fcN) y el personaje del carro (ranura «rest») suman +1 Ataque al cargar; las monturas no. La ranura con chS/chAp (jabalíes) suma esa F al cargar. Blanco T5, dados a 5.
{ Object.assign(DEF, { T: 5 }); const rowQ = (S) => TW[Math.max(1, Math.min(10, S))][4];
  for (const t of ['black_chariot', 'black_warboss_chariot', 'black_bigboss_chariot']) { const A = DATA.UNITS[t]; if (!A) { out.bad[t] = 'no existe'; continue; }
    for (const ch of [false, true]) { const A0 = { ...A }; Object.assign(A, { items: undefined, melee: {}, opts: [] });
      try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); if (ch) charged(s, a, b, 5); cur(s); diceAll(5);
        const ev = fight(s); const got = {}; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x;
        const Dv = R.D(a), want = {}; const add = (S, n) => { if (n > 0) want[rowQ(S)] = (want[rowQ(S)] || 0) + n; }; let fijos = 0;
        for (const q of Dv.slots) if (typeof q.n === 'number') { fijos += q.n; add((q.S ?? Dv.S) + (ch ? q.chS || 0 : 0), q.n + (ch ? (q.fcN || 0) + (MUT === 'F' ? 1 : 0) : 0)); }
        const resto = Dv.A - fijos; add(Dv.S, resto + (ch && resto > 0 && Dv.sr.includes('furiousCharge') ? 1 : 0));
        const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()); if (ok) out.ok++; else out.bad[t + (ch ? ' cargando' : ' sin cargar')] = { got, want, A: Dv.A }; } catch (e) { out.bad[t + ' ERR'] = e.message.slice(0, 80); } finally { Object.assign(A, A0); } } }
  console.log('Cubierto (bloque D): carros de Orcos Negros (fcN, jabalíes con F+1 al cargar, Carga furiosa* solo del tripulante y del personaje) cargando y sin cargar.'); Object.assign(DEF, { T: 3 }); }
const fallos = Object.keys(out.bad).length; for (const [t, v] of Object.entries(out.bad).slice(0, +process.env.MAXF || 20)) console.log('FALLO', t, JSON.stringify(v));
console.log('Cubierto: reparto exacto de Ataques por ranura (nº de Ataques y cifra de herir según la F de cada ranura) de ' + out.ok + ' unidades compuestas de un solo modelo; las ranuras envenenadas se comprueban igual (con 5 el veneno no se activa).');
console.log('Cubierto (bloque B): Necroesfinge (1 Ataque fijo extra a F10: reparto 2+/4+ contra R5 y total A+1), Acechadores Sepulcrales (D3 de la cola solo por modelo EN CONTACTO —no las filas traseras—, rango 1-3 por modelo, los tres valores aparecen y la media es ≈2 en 60 semillas) y Devoradores (total de Ataques por modelo).');
console.log('LÍMITE ABIERTO: ' + out.omit + ' unidades con ranuras de Ataques aleatorios o fijos extra, por modelo, opcionales o con bonus de F propio (xRand —Rueda de la Perdición, Carro de Cadáveres, Palanquín—, fcN/fcR de carros de Orcos Negros y Heraldos, per/opt de arácnidos y escorpiones, nm de Horno, msb, hidras por Heridas, cuidadores y retaguardia), ' + out.skip + ' sin fila en la tabla de herir; unidades con pisotón, impacto, retaguardia o cuidadores (cubiertas por 113/114, 111 y otros).');
console.log(`Oráculo 115 (ranuras de ataque): ${out.ok + fallos} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
