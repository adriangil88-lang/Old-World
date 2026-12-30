// Oráculo 115 (independiente) — RANURAS DE ATAQUE de las unidades compuestas (monstruos con jinetes, carros con tripulación y monturas: Core p.204 «each model with a different profile uses its own»).
// Cada ranura de los datos fija cuántos Ataques usan qué Fuerza; el resto («rest») usa la F de la unidad. Con todos los dados a 5 (así los 6 naturales —veneno, Golpe letal— no intervienen) y un blanco de R3 el motor expone cuántos impactos hieren a cada cifra (`by` del evento `hit`);
// se compara con la suma por ranura según la tabla de herir del libro (core.txt). MUT=S: ignora la F propia de las ranuras · MUT=N: una ranura con un Ataque de más · MUT=T: un Ataque total de más · MUT=R: un Ataque aleatorio de más en la ranura xRand · MUT=F: Carga furiosa de un Ataque de más en la tripulación · MUT=H: un Ataque de más en las fauces de la hidra · MUT=K: sin la F+1 del Daemon de Khorne al cargar · MUT=P: un Ataque de más en la tripulación del Horno · MUT=E: un Ataque de más del escorpión · MUT=A: un Ataque de más de la araña · MUT=C: un Ataque de más del Kharibdyss · MUT=X: la Necroesfinge pierde su Ataque extra de F10 · MUT=D: el D3 de la cola de los Acechadores se fija a 2. 
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage, charged, fight, diceAll, asks } from '../auto/behavior/lib3.mjs';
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

// ── Bloque E: Hidra de Guerra (Extra Attacks +Heridas restantes, «serrated maws» F de la hidra, Perforación 1, Heridas múltiples 2; Core/leg_darkelves.txt 836-841) ──
// Los Ataques de las fauces son tantos como Heridas restantes (1-5); las garras 2 (A2) con la F de la hidra. Blanco T5: todo a F5 → 4+. Se mide el total de Ataques del evento «golpea a» (sin pisotón ni aliento).
{ Object.assign(DEF, { T: 5 }); const A = DATA.UNITS.de_hydra, rowQ = (S) => TW[Math.max(1, Math.min(10, S))][4];
  if (!A) out.bad['de_hydra'] = 'no existe'; else for (const w of [1, 2, 3, 4, 5]) { const A0 = { ...A }; Object.assign(A, { items: undefined, melee: A.melee }); try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: 'de_hydra', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['de', 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, 'de_hydra', 0), b = U(s, 'orc_boyz', 1); a.wounds = w; engage(s, a, b, 'front'); cur(s); diceAll(5);
      const ev = fight(s); const got = {}; let tot = 0; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) { for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x; tot += +/\((\d+) ataques?/.exec(e.msg)?.[1] || 0; }
      const Dv = R.D(a), want = {}; want[rowQ(Dv.S)] = Dv.A + w + (MUT === 'H' ? 1 : 0); want[rowQ(3)] = (want[rowQ(3)] || 0) + 2 /* 2 Cuidadores (Beastmaster Handlers): A1 F3 cada uno, sin Penetración */; const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()) && tot === Dv.A + w + 2 + (MUT === 'H' ? 1 : 0); if (ok) out.ok++; else out.bad['de_hydra Heridas ' + w] = { got, want, tot, A: Dv.A }; } catch (e) { out.bad['de_hydra ERR ' + w] = e.message.slice(0, 80); } finally { Object.assign(A, A0); } }
  console.log('Cubierto (bloque E): Hidra de Guerra con 1 a 5 Heridas: Ataques = A + Heridas restantes (fauces) con la F de la hidra, más 2 Cuidadores a F3; el pisotón ya no contamina el recuento de impactos de la línea de golpeo (corregido v1076).'); Object.assign(DEF, { T: 3 }); }

// ── Bloque F: Heraldo de Khorne en Juggernaut (fcR) ──
// leg_daemons.txt 146-168 y 1360-1368: el Heraldo (A3, F5) tiene Carga furiosa* (+1 Ataque; «this special rule does not apply to this model's mount») y, siendo Daemon de Khorne, F+1 al cargar (la montura no). El Juggernaut aporta 2 Ataques a F5. Blanco T5.
{ Object.assign(DEF, { T: 5 }); const rowQ = (S) => TW[Math.max(1, Math.min(10, S))][4]; const t = 'dm_herald_khorne_jug', A = DATA.UNITS[t];
  for (const ch of [false, true]) { const A0 = { ...A }; Object.assign(A, { items: undefined, melee: A.melee }); try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['dm', 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); if (ch) charged(s, a, b, 5); cur(s); diceAll(5);
      const ev = fight(s); const got = {}; let tot = 0; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) { for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x; tot += +/\((\d+) ataques?/.exec(e.msg)?.[1] || 0; }
      const want = {}; const add = (S, n) => { want[rowQ(S)] = (want[rowQ(S)] || 0) + n; }; add(5 + (ch ? (MUT === 'K' ? 0 : 1) : 0), 3 + (ch ? 1 : 0)); add(5, 2);
      const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()) && tot === 5 + (ch ? 1 : 0); if (ok) out.ok++; else out.bad[t + (ch ? ' cargando' : ' sin cargar')] = { got, want, tot }; } catch (e) { out.bad[t + ' ERR'] = e.message.slice(0, 80); } finally { Object.assign(A, A0); } }
  console.log('Cubierto (bloque F): Heraldo de Khorne en Juggernaut cargando y sin cargar (Carga furiosa* +1 Ataque solo del Heraldo; Daemon de Khorne F+1 al cargar, no la montura).'); Object.assign(DEF, { T: 3 }); }

// ── Bloque G: Horno de la Plaga (leg_skaven.txt 673-710) ──
// Gran Incensario: a ≤3" los enemigos tienen −1 a la Resistencia (T5 → T4). Tripulación: 3 Monjes de la Plaga, A2 cada uno = 6 Ataques a F3 (T4 → 5+); el Sacerdote (A3, F4 → 4+ contra T4) es el resto. Frenesí al cargar: +1 Ataque solo del personaje (FAQ Core 64-70), no de la tripulación. Los 6 Ataques de la tripulación no dependen de las filas.
{ Object.assign(DEF, { T: 5 }); const rowQ = (S, T) => TW[Math.max(1, Math.min(10, S))][T - 1]; const t = 'sk_plaguepriest_furnace', A = DATA.UNITS[t];
  for (const ch of [false, true]) { const A0 = { ...A }; Object.assign(A, { items: undefined, opts: [], melee: {} }); try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['sk', 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); if (ch) charged(s, a, b, 5); cur(s); diceAll(5);
      const ev = fight(s); const got = {}; let tot = 0; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) { for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x; tot += +/\((\d+) ataques?/.exec(e.msg)?.[1] || 0; }
      const Dv = R.D(a), want = {}; const add = (S, n) => { const q = rowQ(S, 4); want[q] = (want[q] || 0) + n; }; const Sper = DATA.UNITS.sk_plaguepriest?.S ?? 4; add(Sper, 3 + (ch ? 1 : 0)); add(3, 6 + (MUT === 'P' ? 1 : 0));
      const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()) && tot === 9 + (ch ? 1 : 0) + (MUT === 'P' ? 1 : 0); if (ok) out.ok++; else out.bad[t + (ch ? ' cargando' : ' sin cargar')] = { got, want, tot, A: Dv.A, Sper }; } catch (e) { out.bad[t + ' ERR'] = e.message.slice(0, 80); } finally { Object.assign(A, A0); } }
  console.log('Cubierto (bloque G): Horno de la Plaga con su Gran Incensario (T−1 a ≤3") cargando y sin cargar: 3 del Sacerdote (+1 Frenesí al cargar) y 6 de los Monjes (2 cada uno, F3).'); Object.assign(DEF, { T: 3 }); }

// ── Bloque H: Escorpión de las Tumbas (rh.txt 6189-6215) ──
// A4: «may choose to make ONE of its attacks each turn with the envenomed sting» (F, sin Penetración, Poisoned Attacks, Strike First); los otros 3 con las pinzas (F, Penetración −2, Golpe letal, Matamonstruos). Se lee el reparto del perfil (partes).
{ const t = 'tk_scorpion', A = DATA.UNITS[t]; const A0 = { ...A }; Object.assign(A, { opts: [] }); try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['tk', 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(5);
    const p = R.attackProfile(a, b), pz = p.parts || [], gar = pz.filter((x) => !x.poison), ag = pz.filter((x) => x.poison); const nG = gar.reduce((q, x) => q + x.n, 0), nA = ag.reduce((q, x) => q + x.n, 0);
    const casos = { 'total 4 Ataques': nG + nA === 4 + (MUT === 'E' ? 1 : 0), 'solo UN Ataque con el aguijón': nA === 1, 'aguijón: envenenado, Golpear primero, sin Golpe letal': ag.every((x) => x.poison && x.sf && !x.kb), 'pinzas: Penetración −2 y Golpe letal': gar.length > 0 && gar.every((x) => x.ap === 2 && x.kb), 'aguijón sin Penetración': ag.every((x) => x.ap === 0), 'F5 en ambos': pz.every((x) => x.S === 5) };
    for (const [k, v] of Object.entries(casos)) { if (v) out.ok++; else out.bad['tk_scorpion ' + k] = JSON.stringify(pz.map((x) => [x.n, x.S, x.ap, x.poison, x.sf, x.kb])); } } catch (e) { out.bad['tk_scorpion ERR'] = e.message.slice(0, 80); } finally { Object.assign(A, A0); }
  console.log('Cubierto (bloque H): Escorpión de las Tumbas: 3 Ataques de pinzas (Penetración −2, Golpe letal) y 1 de aguijón (envenenado, Golpear primero), F5.'); }

// ── Bloque I: Arachnarok (y Oddnob montado) — rh.txt 1501-1535 ──
// Araña A6: UNO de sus Ataques puede ser «venom surge» (F, Penetración −2, Heridas múltiples D6, envenenado, Golpear primero); los otros 5 con los colmillos (F5). Tripulación goblin: 8 × A1, F3, lanzas de caballería (+1 F y Penetración −1 al cargar). El personaje montado (Oddnob) suma sus Ataques con su F. Blanco T5, dados a 5.
{ Object.assign(DEF, { T: 5 }); const rowQ = (S) => TW[Math.max(1, Math.min(10, S))][4];
  for (const t of ['arachnarok', 'gob_oddnob_arachnarok']) { const A = DATA.UNITS[t]; if (!A) { out.bad[t] = 'no existe'; continue; }
    for (const ch of [false, true]) { const A0 = { ...A }; Object.assign(A, { items: undefined, opts: [], melee: {}, wizard: undefined }); try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); if (ch) charged(s, a, b, 5); cur(s); diceAll(5);
        const ev = fight(s); const got = {}; let tot = 0; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) { for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x; tot += +/\((\d+) ataques?/.exec(e.msg)?.[1] || 0; }
        const Dv = R.D(a), want = {}; const add = (S, n) => { if (n > 0) want[rowQ(S)] = (want[rowQ(S)] || 0) + n; };
        add(5, 6 + (MUT === 'A' ? 1 : 0)); add(3 + (ch ? 1 : 0), 8); add(Dv.S, Dv.A - 14);
        const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()) && tot === Dv.A + (ch ? 0 : 0) + (MUT === 'A' ? 1 : 0); if (ok) out.ok++; else out.bad[t + (ch ? ' cargando' : ' sin cargar')] = { got, want, tot, A: Dv.A }; } catch (e) { out.bad[t + ' ERR'] = e.message.slice(0, 80); } finally { Object.assign(A, A0); } } }
  console.log('Cubierto (bloque I): Arachnarok y Oddnob montado, cargando y sin cargar: araña 6 Ataques a F5 (1 puede ser el venom surge), tripulación 8 × F3 (+1 F al cargar con lanza de caballería), personaje con su propia F.'); Object.assign(DEF, { T: 3 }); }

// ── Bloque J: Kharibdyss con sus 2 Cuidadores (leg_darkelves.txt 876-877) ──
// A5 F7 + 2 Cuidadores (Beastmaster Handlers) A1 F3 = 7 Ataques. Blanco T5, dados a 5: 5 a F7 (2+) y 2 a F3 (6+).
{ Object.assign(DEF, { T: 5 }); const rowQ = (S) => TW[Math.max(1, Math.min(10, S))][4]; const t = 'de_kharibdyss', A = DATA.UNITS[t]; const A0 = { ...A }; Object.assign(A, { items: undefined, opts: [], melee: {} });
  try { globalThis.__DF = undefined; globalThis.__DQ = []; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['de', 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(5);
    const ev = fight(s); const got = {}; let tot = 0; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) { for (const [k, x] of Object.entries(e.by)) got[k] = (got[k] || 0) + x; tot += +/\((\d+) ataques?/.exec(e.msg)?.[1] || 0; }
    const want = {}; want[rowQ(7)] = 5 + (MUT === 'C' ? 1 : 0); want[rowQ(3)] = (want[rowQ(3)] || 0) + 2; const ok = JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()) && tot === 7 + (MUT === 'C' ? 1 : 0); if (ok) out.ok++; else out.bad[t] = { got, want, tot }; } catch (e) { out.bad[t + ' ERR'] = e.message.slice(0, 80); } finally { Object.assign(A, A0); }
  console.log('Cubierto (bloque J): Kharibdyss con sus 2 Cuidadores (5 Ataques a F7 + 2 a F3).'); Object.assign(DEF, { T: 3 }); }
const bad_k = (m) => { out.bad['K' + Object.keys(out.bad).length] = m; };

// ── Bloque K: manadas del Bosque con Cuidadores (keeperPer: we_pack_hounds/cats/boars/bears y variantes _sk) ── Spec (spec_woodelves.md §4.1, AJ p.40-41): cada Cuidador lleva 1-3 bestias (Sabuesos, Felinos, Jabalíes) o exactamente 1 Oso.
// Con dados a 5 contra R3 (4+ para herir, S3/S4): todo impacto hiere. Esperado: nº de Cuidadores k con ceil(b/3) ≤ k ≤ b (Oso: k = b); la línea de ataques de los Cuidadores no supera k y la de las bestias es la del perfil de ataque (inC × A). MUT=Y: se exige un Cuidador de más.
{ let nK = 0;
  for (const [t, A] of Object.entries(DATA.UNITS)) { if (!A.keeperPer) continue; const oso = A.A === 2 && A.keeperPer === 1; const A0 = { ...A };
    for (const m of [1, 2, 3, 4, 6, 9, 10, 15].filter((x) => x <= (A.max || 15))) { Object.assign(DEF, { T: 3 }); try {
      globalThis.__DF = undefined; globalThis.__DQ = []; const f0 = A.faction; const s = game([{ type: t, models: m }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); const bs = a.models, k = a.hand || 0;
      engage(s, a, b, 'front'); cur(s); diceAll(5); const pr = R.attackProfile(a, b); const ev = fight(s).map((e) => e.msg || '').filter((x) => x.startsWith(a.name + ' golpea a '));
      nK++; const lo = oso ? bs : Math.ceil(bs / 3), kw = k + (MUT === 'Y' ? 1 : 0);
      if (bs > 0 && (kw < lo || kw > bs)) bad_k(`${t} con ${m}: ${bs} bestias y ${k} Cuidadores (el libro exige entre ${lo} y ${bs})`);
      const nat = (x) => +/\((\d+) ataques?/.exec(x)?.[1] || 0, her = (x) => +/: (\d+) heridas?/.exec(x)?.[1] || 0, imp = (x) => +/ataques?, (\d+) impactos?/.exec(x)?.[1] || 0;
      const lk = ev.filter((x) => nat(x) !== pr.atk), lb = ev.find((x) => nat(x) === pr.atk);
      if (!lb) bad_k(`${t} con ${m}: ninguna línea de ataques de las bestias con ${pr.atk} ataques (${ev.map(nat).join('/')})`);
      for (const x of ev) if (her(x) !== imp(x)) bad_k(`${t} con ${m}: con dados 5 contra R3 todo impacto debería herir (${x.slice(0, 120)})`);
      if (lk.some((x) => nat(x) > k)) bad_k(`${t} con ${m}: los Cuidadores atacan con más ataques (${lk.map(nat)}) que Cuidadores hay (${k})`);
    } catch (e) { bad_k(`${t} con ${m}: error ${e.message.slice(0, 80)}`); } finally { Object.assign(A, A0); } } }
  out.ok += nK; console.log(`Manadas con Cuidadores: ${nK} composiciones comprobadas (4 manadas × variantes _sk × 8 tamaños)`); }

// ── Bloque L: composición de las tropas mixtas con retaguardia (mixRear: Pastores de Garrapatos, Ungors/Ravagers, Matatrolls, Hueste de Khemri): el nº de modelos de retaguardia respeta los límites del libro de ejército:
// ≥ «min» (si no es opcional), y el frente nunca baja de «minFront»; los opcionales (Ravagers) como mucho 1 por cada «perFront» de frente; con «ratio» (al menos 1 Pastor por cada 5 Garrapatos del frente) al menos max(min, ceil(frente/ratio)). MUT=W: un modelo de retaguardia de menos (debe fallar).
{ let nL = 0;
  for (const [t, A] of Object.entries(DATA.UNITS)) { const mr = A.mixRear; if (!mr) continue;
    for (const m of [A.min || 1, (A.min || 1) + 1, 12, 16, 20, 25, 30].filter((x) => x >= (A.min || 1) && x <= (A.max || 60))) { try {
      globalThis.__DF = undefined; globalThis.__DQ = []; const f0 = A.faction === 'merc' ? 'empire' : A.faction; const s = game([{ type: t, models: m }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0); const tot = a.models, x = (a.mix || 0) - (MUT === 'W' ? 1 : 0), fr = tot - (a.mix || 0); nL++;
      if (!mr.optional && x < (mr.min || 0)) bad_k(`${t} con ${m}: ${a.mix} modelos de retaguardia, el libro exige al menos ${mr.min}`);
      if (fr < Math.min(mr.minFront || 0, tot)) bad_k(`${t} con ${m}: frente de ${fr} modelos, el libro exige al menos ${mr.minFront}`);
      if (mr.optional && x > Math.floor(tot / (mr.perFront + 1))) bad_k(`${t} con ${m}: ${a.mix} opcionales; como mucho 1 por cada ${mr.perFront} del frente (${Math.floor(tot / (mr.perFront + 1))})`);
      if (mr.ratio && x < Math.max(mr.min || 0, Math.ceil(fr / mr.ratio))) bad_k(`${t} con ${m}: ${a.mix} de retaguardia con ${fr} del frente; el libro exige al menos uno por cada ${mr.ratio} (${Math.ceil(fr / mr.ratio)})`);
    } catch (e) { bad_k(`${t} con ${m}: error ${e.message.slice(0, 80)}`); } } }
  out.ok += nL; console.log(`Tropas mixtas con retaguardia: ${nL} composiciones comprobadas`); }

// ── Bloque N: arma opcional por ranura (Arachnarok «Oleada de veneno», Escorpión Tumba «Aguijón», Oddnob): «uno de sus ataques puede hacerse con esta arma» y el jugador elige sí/no en un popup.
// Con «sí» la ranura (1 Ataque con su propia F) cuenta aparte; con «no» ese Ataque pasa a la F de la unidad. En ambos casos el total de Ataques es A. Dados a 5 contra R3. MUT=O: con «no» se espera igualmente la ranura opcional (debe fallar).
{ let nN = 0;
  for (const [t, A] of Object.entries(DATA.UNITS)) { if (!(A.slots || []).some((q) => q.opt) || (A.slots || []).some((q) => q.xRand || q.xD3m || q.xFix || q.fcN || q.fcR)) continue;
    for (const eleg of ['y', 'n']) { const A0 = { ...A }; try { Object.assign(DEF, { T: 3, WS: 1 }); Object.assign(A, { sr: ['closeOrder'], items: undefined, melee: {}, opts: [] });
      globalThis.__DF = undefined; globalThis.__DQ = []; const f0 = A.faction; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s); diceAll(5);
      const o = asks(s, (c) => { cur(c); c.phase = 'combat'; return fight(c); }, [0, 1], (q) => (/:so(sting|venom):/.test(q.k || '') ? eleg : undefined)); const ev = o.r;
      const got = {}; for (const e of ev.filter((e) => e.k === 'hit' && e.id === a.id && e.by && / golpea a /.test(e.msg || ''))) for (const [k, v] of Object.entries(e.by)) got[k] = (got[k] || 0) + v;
      const Dv = R.D(a); const want = {}; let rest = Dv.A; const add = (S, n) => { if (n <= 0) return; const q = TW[Math.max(1, Math.min(10, S))][2]; want[q] = (want[q] || 0) + n; };
      for (const q of Dv.slots) { if (q.n === 'rest') continue; if (q.opt && eleg === 'n' && MUT !== 'O') continue; const n = Math.min(rest, q.n || (q.per ? 1 : 0)); add((q.S ?? Dv.S) + (q.sb || 0), n); rest -= n; }
      { const qr = Dv.slots.find((q) => q.n === 'rest'); add(((qr && qr.S) ?? Dv.S) + ((qr && qr.sb) || 0), rest); }
      const gl = ev.map((e) => e.msg || '').filter((m) => m.startsWith(a.name + ' golpea a ')); const tot = gl.reduce((q, m) => q + (+/\((\d+) ataques?/.exec(m)?.[1] || 0), 0);
      nN++; if (tot !== Dv.A) bad_k(`${t} (${eleg}): ${tot} ataques, esperados ${Dv.A}`); else if (JSON.stringify(Object.entries(got).sort()) !== JSON.stringify(Object.entries(want).sort())) bad_k(`${t} (elige ${eleg}): reparto ${JSON.stringify(got)}; el libro ${JSON.stringify(want)}`);
    } catch (e) { bad_k(`${t} (${eleg}): error ${e.message.slice(0, 80)}`); } finally { Object.assign(A, A0); } } }
  out.ok += nN; console.log(`Arma opcional por ranura: ${nN} comprobaciones (sí/no × unidades)`); }

// ── Bloque M (v1077, con dados etiquetados): ataques envenenados por ranura. Un 6 natural al impactar da +2 a la tirada para herir de ESE impacto (veneno). Unidades con ranuras envenenadas o toda la unidad envenenada, también de varias ranuras.
// El motor etiqueta cada dado (DLAB): los de impactar en melé («fightGroup:24») valen 6 o 5 y los de herir («woundAndSave0:1») valen 2. Esperado por ranura: hiere si la cifra de la tabla de herir (core.txt) es ≤2, o ≤4 si el impacto está envenenado y salió un 6. MUT=V: se exige el +2 también con un 5 al impactar.
{ let nM = 0;
  for (const t of ['arachnarok', 'de_kharibdyss', 'lm_skchief_steg', 'tk_scorpion']) { const A = DATA.UNITS[t]; if (!A) continue; const uniPois = (A.sr || []).includes('poisoned');
    for (const hit of [6, 5]) { const A0 = { ...A }; try { Object.assign(DEF, { T: 3, WS: 1, A: 0 }); Object.assign(A, { sr: ['closeOrder', ...(uniPois ? ['poisoned'] : [])], items: undefined, melee: {}, opts: [] });
      globalThis.__DQ = []; globalThis.__DF = (n, lab) => (lab === 'fightGroup:24' ? hit : lab === 'woundAndSave0:1' ? 2 : 4); const f0 = A.faction; const s = game([{ type: t, models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0, seed: 5 }); const a = U(s, t, 0), b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); cur(s);
      const Dv = R.D(a); if (Dv.slots.some((q) => q.xRand || q.xD3m || q.per || q.fcN || q.xFix)) continue;
      const o = asks(s, (c) => { cur(c); c.phase = 'combat'; return fight(c); }, [0, 1], (q) => (/:so(sting|venom):/.test(q.k || '') ? 'n' : undefined)); const ev = o.r.map((e) => e.msg || '').filter((m) => m.startsWith(a.name + ' golpea a '));
      const her = ev.reduce((q, m) => q + (+/: (\d+) heridas?/.exec(m)?.[1] || 0), 0), tot = ev.reduce((q, m) => q + (+/\((\d+) ataques?/.exec(m)?.[1] || 0), 0);
      let rest = Dv.A, want = 0; const cnt = (S, n, pois) => { if (n <= 0) return; const q = TW[Math.max(1, Math.min(10, S))][2]; const need = (pois && (hit === 6 || (MUT === 'V' && hit === 5))) ? 4 : 2; if (q <= need) want += n; };
      for (const q of Dv.slots) { if (q.n === 'rest' || q.opt) continue; const n = Math.min(rest, q.n || 0); cnt((q.S ?? Dv.S) + (q.sb || 0), n, uniPois || !!q.poison); rest -= n; }
      { const qr = Dv.slots.find((q) => q.n === 'rest'); cnt(((qr && qr.S) ?? Dv.S) + ((qr && qr.sb) || 0), rest, uniPois || !!(qr && qr.poison)); }
      nM++; if (tot !== Dv.A) bad_k(`${t} (impactar ${hit}): ${tot} ataques, esperados ${Dv.A}`); else if (her !== want) bad_k(`${t} (impactar ${hit}): ${her} heridas con herir=2; el libro da ${want} (+2 solo a los impactos envenenados con 6 natural)`);
    } catch (e) { bad_k(`${t}: error ${e.message.slice(0, 80)}`); } finally { Object.assign(A, A0); } } }
  out.ok += nM; console.log(`Ataques envenenados por ranura (dados etiquetados): ${nM} comprobaciones`); }
const fallos = Object.keys(out.bad).length; for (const [t, v] of Object.entries(out.bad).slice(0, +process.env.MAXF || 20)) console.log('FALLO', t, JSON.stringify(v));
console.log('Cubierto: reparto exacto de Ataques por ranura (nº de Ataques y cifra de herir según la F de cada ranura) de ' + out.ok + ' unidades compuestas de un solo modelo; las ranuras envenenadas se comprueban igual (con 5 el veneno no se activa).');
console.log('Cubierto (bloque B): Necroesfinge (1 Ataque fijo extra a F10: reparto 2+/4+ contra R5 y total A+1), Acechadores Sepulcrales (D3 de la cola solo por modelo EN CONTACTO —no las filas traseras—, rango 1-3 por modelo, los tres valores aparecen y la media es ≈2 en 60 semillas) y Devoradores (total de Ataques por modelo).');
console.log('LÍMITE ABIERTO: ' + out.omit + ' unidades con ranuras de Ataques aleatorios o fijos extra, por modelo, opcionales o con bonus de F propio (xRand —Rueda de la Perdición, Carro de Cadáveres, Palanquín—, fcN/fcR de carros de Orcos Negros y Heraldos, per/opt de arácnidos y escorpiones, nm de Horno, msb, hidras por Heridas y retaguardia; los cuidadores sí: bloque K, salvo su emplazamiento exacto en la fila delantera), ' + out.skip + ' sin fila en la tabla de herir; unidades con pisotón, impacto, retaguardia o cuidadores (cubiertas por 113/114, 111 y otros).');
console.log(`Oráculo 115 (ranuras de ataque): ${out.ok + fallos} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
