// Oráculo 82 (v1046) — DESDÉN DE LOS DRAGONES (Miao Ying, The Armies of Grand Cathay p.26, leído de la imagen del PDF porque el OCR de cathay_aj.txt:1248-1262 es ilegible):
// «Enemy models that wish to issue a challenge whilst within Miao Ying's Command range must first make a Leadership test (using their own Leadership). If the enemy model wishes to issue a challenge whilst engaged in a combat
// Miao Ying is also engaged in, it must apply a +1 modifier to the dice roll if she is in her Human form, and a +2 modifier if she is in her Dragon form: • If this test is passed, the challenge is issued as normal.
// • If this test is failed, the challenge dies on the enemy's lips and goes unissued. Finally, challenges issued by Miao Ying cannot be refused.»
// Leadership test (Core): 2D6 ≤ Ld; dobles 1 siempre pasa, dobles 6 siempre falla. Ld del lanzador = el de su unidad (el más alto de sus modelos, Core p.57) = 9 en la prueba (Orcos Ld 6 + Banda de guerra +3 por 4 filas; ver abajo).
// Casos: (1) tabla completa 36 tiradas × {en el alcance sin trabar (+0), trabada con Miao Humana (+1), trabada con Miao Dragón (+2)}; (2) fuera del alcance: no hay chequeo; (3) SOLO «quienes desean lanzarlo»: si el jugador decide no lanzar, no se tira;
// (4) alcance de mando exacto: General 12" (forma Humana), 18" con Gran Objetivo (forma Dragón); (5) los desafíos de Miao Ying no se pueden rechazar; (6) sin la regla no hay chequeo (control); (7) el 2.º desafío de Harald también la sufre.
import { R, DATA, GEOM, game, U, cur, dice, diceAll, engage, charged, fight, asks, join, msgs, put, withoutSr } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 14) console.log('FALLO', m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
// Ld de la unidad de prueba derivado del libro (core.txt:5847-5858 Warband: + Bonificador de filas, máx. Ld 10): Orcos (Ld 6) con 4 filas (20 en 5 columnas) → bonus de filas 3 → Ld 9; el Jefe Orco unido (Ld 7) no lo supera. Sin campeón.
const LD = Math.max(Math.min(10, DATA.UNITS.orc_boyz.Ld + 3), DATA.UNITS.orc_bigboss.Ld);
const pasa = (a, b, mod, ld) => (a === 1 && b === 1) || (a + b + mod <= ld && !(a === 6 && b === 6));
const chal = (quiero) => (p) => (p.title === 'Desafío' ? (quiero ? p.opts.find((x) => x[0] !== 'no' && x[0] !== 'n')?.[0] : 'no') : undefined);
// modo: 'trabada' (Miao en el mismo combate), 'cerca' (en el alcance sin trabar), 'lejos'; gap: hueco en pulgadas entre la unidad y Miao (modo cerca/lejos)
function run({ form, modo, a, b, quiero = true, gap = 4, strip = false, ans }) {
  const t = form === 'h' ? 'ct_miaoying_h' : 'ct_miaoying';
  const f = () => {
    const s = game([{ type: 'orc_bigboss', models: 1 }, { type: 'orc_boyz', models: 20 }], [{ type: 'empire_captain', models: 1 }, { type: 'state_troops', models: 20 }, { type: t, models: 1 }], { f: ['orcs', 'empire'] });
    const bb = U(s, 'orc_bigboss'), o = U(s, 'orc_boyz'), c = U(s, 'empire_captain'), h = U(s, 'state_troops'), m = U(s, t); o.files = h.files = 5; join(s, bb, o); join(s, c, h); engage(s, o, h); charged(s, o, h);
    if (modo === 'trabada') { if (form === 'h') { join(s, m, h); } else engage(s, o, m, 'flank'); }
    else { const dm = GEOM.dims(m), dh = GEOM.dims(o); put(m, o.x + dh.w / 2 + gap + dm.w / 2, o.y + 3, Math.PI / 2); }
    cur(s); dice(a, b); diceAll(3);
    const q = asks(s, (x) => fight(x), [0, 1], ans || chal(quiero)); if (process.env.DBG) console.log('---', form, modo, a, b, '\n' + msgs(q.r).split('\n').slice(0, 6).join('\n'), '\n', q.needs.map((p) => p.title + ':' + (p.text || p.msg || '').slice(0, 90)).join('|')); return { ms: msgs(q.r), q };
  };
  return strip ? withoutSr(t, 'disdain', f) : f();
}
const muere = (r) => /muere en sus labios/.test(r.ms), lanza = (r) => /¡Desafío! (Gran Jefe Orco|el campeón de Orcos)/.test(r.ms);
// (1) tabla completa
for (const [form, modo, mod] of [['d', 'cerca', 0], ['h', 'cerca', 0], ['h', 'trabada', MUT === 'A' ? 0 : 1], ['d', 'trabada', MUT === 'B' ? 1 : 2]]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const r = run({ form, modo, a, b }); const ok = pasa(a, b, mod, MUT === 'C' ? LD + 1 : LD);
  chk(`Miao ${form === 'h' ? 'Humana' : 'Dragón'} ${modo}: ${a}+${b} (mod ${mod}, Ld ${LD}) ${ok ? 'pasa' : 'falla'}; motor ${muere(r) ? 'falla' : 'pasa'}${lanza(r) ? ' y se lanza' : ''}`, muere(r) === !ok && lanza(r) === ok);
}
// (2) fuera del alcance de mando (General: 12", Humana; 18" Dragón con Gran Objetivo)
for (const [form, dentro, fuera] of [['h', 11, 13], ['d', 17, 19]]) {
  const rin = run({ form, modo: 'cerca', a: 6, b: 6, gap: dentro }), rout = run({ form, modo: 'cerca', a: 6, b: 6, gap: fuera });
  chk(`alcance de mando ${form === 'h' ? '12" (General)' : '18" (General con Gran Objetivo)'}: a ${dentro}" hay chequeo`, MUT === 'D' ? false : muere(rin)); chk(`a ${fuera}" no hay chequeo y el desafío se lanza`, !muere(rout) && lanza(rout));
}
// (3) solo quienes desean lanzar: si decide no desafiar no se tira el dado ni se anuncia el fallo
{ const r = run({ form: 'h', modo: 'cerca', a: 6, b: 6, quiero: false }); chk('si el jugador no quiere lanzar, no hay chequeo («wish to issue»)', MUT === 'E' ? false : !muere(r) && !lanza(r)); }
// (6) control sin la regla
{ const r = run({ form: 'h', modo: 'cerca', a: 6, b: 6, strip: true }); chk('control: sin Desdén de los Dragones el desafío se lanza', !muere(r) && lanza(r)); }
// (5) los desafíos de Miao Ying no se pueden rechazar: la unidad empire (20 modelos) los rechazaría normalmente; con Miao no puede
for (const form of ['h']) {
  const mk = () => { const s = game([{ type: 'orc_bigboss', models: 1 }, { type: 'orc_boyz', models: 20 }], [{ type: 'ct_miaoying_h', models: 1 }, { type: 'state_troops', models: 20 }], { f: ['orcs', 'empire'] }); const bb = U(s, 'orc_bigboss'), o = U(s, 'orc_boyz'), m = U(s, 'ct_miaoying_h'), h = U(s, 'state_troops'); o.files = h.files = 5; join(s, bb, o); join(s, m, h); engage(s, o, h); charged(s, h, o); cur(s); diceAll(3); return s; };
  const s = mk(); const q = asks(s, (x) => msgs(fight(x)), [0, 1], (p) => (p.title === 'Desafío' ? p.opts.find((x) => x[0] === 'n' || x[0] === 'no') ? (p.opts.find((x) => x[0] === 'n') || p.opts.find((x) => x[0] === 'no'))[0] : p.opts[0][0] : undefined));
  const rechazable = q.needs.some((p) => p.title === 'Desafío' && p.opts.some((x) => x[0] === 'n') && /Rechazar/.test(JSON.stringify(p)));
  chk('el desafío lanzado por Miao Ying no ofrece «Rechazar» (Core: «cannot be refused»)', MUT === 'F' ? false : !q.needs.some((p) => p.title === 'Desafío' && /Aceptas/.test(JSON.stringify(p))) || !rechazable);
}
// (7) el 2.º desafío de Harald (Duelista experto) también exige el chequeo: Miao Ying (Humana) cerca de los orcos (alcance de mando, sin trabar: sin modificador). Ld de la unidad de Harald = 9; con dados a 5 (5+5 = 10) el chequeo falla; con Ld 10 se supera.
{ const H = DATA.UNITS.emp_harald, BB = DATA.UNITS.orc_bigboss, ST = DATA.UNITS.state_troops, BY = DATA.UNITS.orc_boyz; const sv = [H, BB, ST, BY].map((d) => [d.Sv, d.arm, d.ward, d.W, d.sr, d.Ld]); for (const d of [H, BB, ST, BY]) { d.Sv = 7; d.arm = 'none'; d.ward = 0; d.W = d === H ? 40 : d === BB ? 1 : d.W; d.sr = [...d.sr, 'unbreakable']; }
  const una = (primero, ldH) => { H.Ld = ldH; const s = game([{ type: 'emp_harald', models: 1 }, { type: 'state_troops', models: 20 }], [{ type: 'orc_bigboss', models: 1 }, { type: 'orc_warboss', models: 1 }, { type: 'ct_miaoying_h', models: 1 }, { type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'] }); const hh = U(s, 'emp_harald'), o = U(s, 'state_troops'), bb = U(s, 'orc_bigboss'), wb = U(s, 'orc_warboss'), m = U(s, 'ct_miaoying_h'), h = U(s, 'orc_boyz'); o.files = h.files = 5; join(s, hh, o); join(s, bb, h); join(s, wb, h); m.spells = []; m.wizLevel = 0; engage(s, o, h); charged(s, o, h, 5); const dm = GEOM.dims(m), dh = GEOM.dims(h); put(m, h.x + dh.w / 2 + 4 + dm.w / 2, h.y + 3, Math.PI / 2); cur(s); if (primero) dice(...primero); diceAll(5);
    const q = asks(s, (x) => fight(x), [0, 1], (p) => (p.title === 'Desafío' ? (/Duelista experto/.test(JSON.stringify(p)) ? p.opts.find((z) => z[0] === 'y')?.[0] : p.opts.find((z) => z[0] !== 'no' && z[0] !== 'n')?.[0]) : p.title === 'Duelista experto' ? '0' : undefined)); return msgs(q.r); };
  const ms = una([1, 1], 9); chk('Harald (Ld 9): 1.er chequeo superado (1+1), 2.º fallado (5+5): el 2.º desafío muere en sus labios', /¡Desafío! Harald/.test(ms) && /muere en sus labios/.test(ms) && !/segundo desafío contra [^,]+, que acepta/.test(ms));
  const m2 = una(null, 10); if (process.env.DBG) console.log(m2.split('\n').slice(0, 14).join('\n')); chk('Harald (Ld 10): ambos chequeos superados con 5+5: se lanza el 2.º desafío', /¡Desafío! Harald/.test(m2) && /segundo desafío contra [^,]+, que acepta/.test(m2) && !/muere en sus labios/.test(m2));
  [H, BB, ST, BY].forEach((d, i) => { [d.Sv, d.arm, d.ward, d.W, d.sr, d.Ld] = sv[i]; }); }
console.log(`LÍMITE ABIERTO (decisión documentada, dentro del oráculo): «using their own Leadership» se lee como el Liderazgo con que su unidad hace los chequeos (el más alto de los modelos de la unidad, Core p.57) sin Presencia inspiradora del General; el libro no distingue entre el Liderazgo del modelo y el de su unidad. Ld esperado aquí: ${LD}.`);
console.log(`Oráculo 82 (Desdén de los Dragones): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
