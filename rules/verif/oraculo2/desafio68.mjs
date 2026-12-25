// Oráculo 68 (v1040) — SECUENCIA DE DESAFÍOS (Core p.210 «Challenges»: Issuing / Accepting / Refusing / Nowhere To Run). Árbol COMPLETO de decisiones del motor para setupDuels (Paso 1.1 de Elegir combate y luchar):
//  · el jugador activo puede lanzar primero; si no lo hace, puede el inactivo; solo UN desafío por combate (aunque se rechace);
//  · retador y aceptante deben ser un personaje o un campeón (dentro o junto a la fila de combate); sin modelo elegible en el rival el desafío queda sin respuesta (ni se pregunta);
//  · rechazar: el retador nomina a uno de los personajes/campeones que podían aceptar, que se retira (personaje: retiredFrom; campeón: champRetired); no se pregunta si solo hay uno;
//  · Nowhere To Run: no puede rechazar quien no es parte de una unidad (personaje solo) ni la unidad trabada en sus cuatro arcos → sin opción «Rechazar».
// Variantes: A (activo) y B ∈ {nada, campeón, personaje, ambos}; B normal / personaje solo / rodeado en 4 arcos. Se recorren TODAS las respuestas posibles a las preguntas del motor y se compara
// la secuencia de preguntas (título + tipos de opción) y el resultado con el modelo independiente. MUT A–E rompen la expectativa.
import { R, game, U, cur, engage, charged, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 14) console.log('FALLO', m); };
const kinds = (os) => os.map((o) => String(o).split(':')[0]).join('|');
// modelo independiente: devuelve { asks: [{t, k}], out } para una lista de respuestas (índice de opción)
function modelo(Aeg, Beg, Bv, ans) {
  const A = { eg: Aeg, canRef: true }, B = { eg: Beg, canRef: MUT === 'A' || !(Bv === 'solo' || Bv === 'rodeado') };
  const seq = []; let ai = 0; const ask = (t, ks) => { seq.push({ t, k: ks.join('|') }); return ans[ai++] ?? 0; };
  const sides = [['A', A, 'B', B], ['B', B, 'A', A]]; let out = { t: 'ninguno' };
  for (const [ni, I, nr, Rr] of sides) {
    if (!I.eg.length || (!Rr.eg.length && MUT !== 'E')) continue;
    const ik = I.eg.map((r) => r.k); const pick = ask('Desafío', ['no', ...ik]); if (pick === 0) continue;
    if (!Rr.eg.length) continue;
    const iss = ik[pick - 1]; const acc = Rr.eg.filter((r) => r.k !== 's' || !Rr.canRef).map((r) => r.k);
    const forced = !Rr.canRef; const opts = [...acc, ...(forced ? [] : ['n'])];
    const v = opts.length > 1 || MUT === 'C' ? ask('Desafío', opts) : 0;
    if (opts[v] !== 'n') { out = { t: 'duelo', por: ni, iss, acc: opts[v] }; break; }
    const nom = Rr.eg.map((r) => r.k).filter((k) => k === 'j' || k === 'c'); const w = nom.length > 1 || MUT === 'D' ? ask('Desafío rechazado', nom) : 0;
    out = { t: 'rechazo', por: ni, ret: nom[w] }; if (MUT !== 'B') break;
  }
  return { seq, out };
}
function escenario(Ac, Ach, Bc, Bch, Bv) {
  const A = [{ type: 'orc_boyz', models: 20, champ: Ach }, ...(Ac ? [{ type: 'orc_bigboss', models: 1 }] : [])];
  const B = Bv === 'solo' ? [{ type: 'empire_captain', models: 1 }] : [{ type: 'state_troops', models: 10, champ: Bch }, ...(Bc ? [{ type: 'empire_captain', models: 1 }] : [])];
  if (Bv === 'rodeado') for (let i = 0; i < 3; i++) A.push({ type: 'orc_boyz', models: 10 });
  const s = game(A, B, { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const os = s.units.filter((x) => x.type === 'orc_boyz'), a = os[0], b = Bv === 'solo' ? U(s, 'empire_captain') : U(s, 'state_troops');
  a.files = 5; if (Bv !== 'solo') b.files = 5;
  if (Ac) join(s, U(s, 'orc_bigboss'), a); if (Bc && Bv !== 'solo') join(s, U(s, 'empire_captain'), b);
  engage(s, a, b, 'front'); charged(s, a, b);
  if (Bv === 'rodeado') { engage(s, os[1], b, 'rear'); engage(s, os[2], b, 'flank'); const g = b.face - Math.PI / 2; // flanco opuesto: simétrico al anterior respecto al centro de la unidad
    os[3].x = 2 * b.x - os[2].x; os[3].y = 2 * b.y - os[2].y; os[3].face = g + Math.PI; R.syncJoined(s); }
  cur(s); return s;
}
const egA = (c, ch) => [...(c ? [{ k: 'j' }] : []), ...(ch ? [{ k: 'c' }] : [])];
const egB = (c, ch, v) => (v === 'solo' ? [{ k: 's' }] : egA(c, ch));
for (const Bv of ['normal', 'solo', 'rodeado']) for (let ma = 0; ma < 4; ma++) for (let mb = 0; mb < 4; mb++) {
  if (Bv === 'solo' && mb !== 0) continue;
  const Ac = !!(ma & 1), Ach = !!(ma & 2), Bc = !!(mb & 1), Bch = !!(mb & 2);
  const cola = [[]], vistos = new Set();
  while (cola.length) {
    const pre = cola.shift(), key = pre.join(); if (vistos.has(key)) continue; vistos.add(key);
    const s = escenario(Ac, Ach, Bc, Bch, Bv); const vio = []; const usadas = [];
    const r = asks(s, (c) => { const ev = []; const a = c.units.find((x) => x.type === 'orc_boyz'), b = c.units.find((x) => (Bv === 'solo' ? x.type === 'empire_captain' : x.type === 'state_troops')); R.setupDuels(c, c.units.filter((x) => x.owner === 0 && x.type === 'orc_boyz' || x === b), ev);
      const j = c.units.flatMap((x) => [x, ...(x.joined || [])]); return { dA: a.duel, dB: b.duel, ret: j.filter((m) => m.retiredFrom).map((m) => m.type), cr: [a, b].filter((x) => x.champRetired).map((x) => x.type) }; }, [0, 1], (q) => { if (!/^Desafío/.test(q.title)) return q.opts[0][0]; const i = vio.length; vio.push({ t: q.title, k: kinds(q.opts.map((o) => o[0])), o: q.opts.map((o) => o[0]) }); const v = pre[i] ?? 0; usadas.push(v); return q.opts[Math.min(v, q.opts.length - 1)][0]; });
    n++;
    const m = modelo(egA(Ac, Ach), egB(Bc, Bch, Bv), Bv, usadas); const etq = `A=${Ac ? 'pj ' : ''}${Ach ? 'camp' : ''}${!Ac && !Ach ? '-' : ''} B=${Bv === 'solo' ? 'pj solo' : (Bc ? 'pj ' : '') + (Bch ? 'camp' : '') + (!Bc && !Bch ? '-' : '')}${Bv === 'rodeado' ? ' (4 arcos)' : ''} resp=${usadas}`;
    const seqM = m.seq.map((x) => `${x.t}:${x.k}`).join(';'), seqE = vio.map((x) => `${x.t}:${x.k.replace(/^j\|c$/, 'j|c')}`).join(';');
    if (seqM !== seqE) bad(`${etq}: preguntas del motor [${seqE}]; libro [${seqM}]`);
    // resultado
    const R_ = r.r; let obt = { t: 'ninguno' };
    if (R_.dA || R_.dB) obt = { t: 'duelo' }; else if (R_.ret.length || R_.cr.length) obt = { t: 'rechazo' };
    if (obt.t !== m.out.t) bad(`${etq}: motor ${obt.t}; libro ${m.out.t}`);
    else if (m.out.t === 'duelo') { const dI = m.out.por === 'A' ? R_.dA : R_.dB; if (!dI || dI.me.k !== m.out.iss || dI.foe.k !== m.out.acc) bad(`${etq}: participantes ${JSON.stringify(dI?.me)}/${JSON.stringify(dI?.foe)}; libro ${m.out.iss}/${m.out.acc}`); }
    else if (m.out.t === 'rechazo') { const quien = m.out.ret === 'j' ? R_.ret.length === 1 : R_.cr.length === 1; if (!quien || (m.out.ret === 'j' ? R_.cr.length : R_.ret.length)) bad(`${etq}: se retira ${JSON.stringify(R_)}; libro ${m.out.ret}`); }
    for (let i = pre.length; i < vio.length; i++) for (let o = 1; o < vio[i].o.length; o++) cola.push([...usadas.slice(0, i), o]);
  }
}
console.log('LÍMITE ABIERTO: la secuencia se audita en setupDuels con los tipos de duelista de este escenario; no se ejercitan aquí los duelistas especiales (Monje del Grial, Duelista experto, Orgullo marcial, Desdén de los Dragones), ni el desafío que continúa al turno siguiente.');
console.log(`Oráculo 68 (Secuencia de desafíos): ${n} caminos de decisión · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
