// Oráculo 81 (v1046) — DUELISTA EXPERTO (Harald Gemunsen). Texto: aj_empire.txt:1053-1057 «Should Harald Gemunsen slay an enemy in a challenge during a turn in which he charged, he may immediately
// issue a second challenge. If this challenge is accepted, it is fought immediately, meaning Harald (but not his mount) may fight two challenges during a single round of combat.»
// FAQ (new/faq_fof.txt:283): «Can his opponent in that challenge fight again? A: Yes. If Harald's second challenge is accepted it is fought immediately, meaning both Harald and his opponent can fight.»
// Esperado calculado del TEXTO y de los perfiles (A del jinete = A total − A de la montura), no del código del motor. Con todos los dados a 5 y sin salvaciones, cada Ataque es una Herida.
// Casos: (a) cargó + acepta → el 2.º retado pierde A del jinete (NO la montura) y Harald pierde A del retado; (b) no cargó → no hay 2.º desafío; (c) rechaza → ninguno lucha;
// (d) sin otro personaje → no hay 2.º desafío; (e) sin la regla → no; (f) solo una vez por ronda: si mata también al 2.º, no hay 3.º; (g) con dos candidatos el jugador elige (popup).
import { R, DATA, game, U, cur, diceAll, engage, charged, fight, asks, join, msgs, all } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 14) console.log('FALLO', m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const H = DATA.UNITS.emp_harald, BB = DATA.UNITS.orc_bigboss, WB = DATA.UNITS.orc_warboss, ST = DATA.UNITS.state_troops, BY = DATA.UNITS.orc_boyz;
const keep = [H, BB, WB, ST, BY].map((d) => [d.Sv, d.arm, d.ward, d.W, d.sr, d.regen]);
const rest = () => [H, BB, WB, ST, BY].forEach((d, i) => { [d.Sv, d.arm, d.ward, d.W, d.sr, d.regen] = keep[i]; });
for (const d of [H, BB, WB, ST, BY]) { d.Sv = 7; d.arm = 'none'; d.ward = 0; d.regen = 0; d.sr = [...d.sr.filter((x) => !['killingBlow', 'stubborn'].includes(x)), 'unbreakable']; }
const Arider = H.A - H.mountAtk.a, Awb = WB.A, Abb = BB.A;
const M = (r) => msgs(r.ev), si = (r) => /lanza un segundo desafío/.test(M(r)), acc = (r) => /lanza un segundo desafío contra [^,]+, que acepta/.test(M(r)), rech = (r) => /que lo rechaza/.test(M(r));
// escenario: foes = lista de [tipo, W]; charge: cargó; ans: respuesta del que recibe el 2.º desafío ('y'/'n'); pick: índice si hay popup
function run({ foes, charge = true, ans = 'y', pick = '0', strip = false, wH = 40 }) {
  const dH = H.sr; if (strip) H.sr = H.sr.filter((x) => x !== 'skilledDuel'); if (MUT === 'E') H.sr = [...H.sr.filter((x) => x !== 'skilledDuel')];
  const olds = foes.map(([t, w]) => [DATA.UNITS[t], DATA.UNITS[t].W]); H.W = wH;
  const s = game([{ type: 'emp_harald', models: 1 }, { type: 'state_troops', models: 20 }], [...foes.map(([t]) => ({ type: t, models: 1 })), { type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'] });
  const hh = U(s, 'emp_harald'), o = U(s, 'state_troops'), h = U(s, 'orc_boyz'); o.files = h.files = 5; join(s, hh, o);
  const pool = all(s).filter((x) => x.owner === 1 && x !== h && foes.some(([t]) => t === x.type)); const ch = foes.map(([t]) => pool.splice(pool.findIndex((x) => x.type === t), 1)[0]); ch.forEach((c) => join(s, c, h));
  engage(s, o, h); if (charge) charged(s, o, h, 5); cur(s); diceAll(5);
  // vida de cada retado: se fija en la miniatura (Heridas) tras el montaje
  ch.forEach((c, i) => { c.wounds = foes[i][1]; });
  const q = asks(s, (x) => { const ev = fight(x); const a = all(x); return { ev, h: a.find((u) => u.type === 'emp_harald')?.wounds ?? 0, c: ch.map((c) => a.find((u) => u.id === c.id)?.wounds ?? 0) }; }, [0, 1], (p) => {
    if (p.title === 'Desafío') return /Duelista experto/.test(p.text || p.msg || p.body || JSON.stringify(p)) ? (ans === 'y' ? p.opts.find((z) => z[0] === 'y')?.[0] : p.opts.find((z) => z[0] === 'n')?.[0]) : p.opts.find((z) => z[0] !== 'no' && z[0] !== 'n')?.[0];
    if (p.title === 'Duelista experto') return pick;
  });
  if (process.env.DBG) console.log(M(q.r)); H.sr = dH; return { ...q, ch };
}
// (a) cargó, acepta: bigboss (W1) muere en el 1.º desafío; warboss (W40) recibe el 2.º
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', 40]] }); let eW = Arider, eH = Awb; if (MUT === 'A') eW = H.A; if (MUT === 'B') eH = 0;
  chk('(a) se lanza el 2.º desafío al matar al 1.º habiendo cargado', si(q.r)); chk('(a) acepta', acc(q.r));
  chk(`(a) el 2.º retado pierde ${eW} Heridas (A del jinete ${Arider}; la montura no lucha) — motor: ${40 - q.r.c[1]}`, 40 - q.r.c[1] === eW);
  chk(`(a) Harald pierde ${eH} Heridas (A del retado, FAQ: «both Harald and his opponent can fight») — motor: ${40 - q.r.h}`, 40 - q.r.h === eH); }
// (b) no cargó: no hay 2.º desafío
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', 40]], charge: false }); chk('(b) sin carga no hay 2.º desafío', MUT === 'B2' ? false : !si(q.r)); chk('(b) el 2.º personaje no recibe heridas', q.r.c[1] === 40); }
// (c) rechaza: no se lucha
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', 40]], ans: 'n' }); chk('(c) se lanza y se rechaza', si(q.r) && rech(q.r)); chk('(c) rechazado: nadie pierde Heridas en el 2.º desafío', q.r.c[1] === 40 && q.r.h === 40); }
// (d) sin otro personaje
{ const q = run({ foes: [['orc_bigboss', 1]] }); chk('(d) sin más retables no hay 2.º desafío', !si(q.r)); }
// (e) sin la regla (control)
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', 40]], strip: true }); chk('(e) sin Duelista experto no hay 2.º desafío', !si(q.r)); chk('(e) el 2.º personaje no pierde Heridas', q.r.c[1] === 40); }
// (f) una sola vez: también muere el 2.º (W 1) y existe un 3.º (W 40)
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', 1], ['orc_warboss', 40]] }); const hay2 = (M(q.r).match(/lanza un segundo desafío/g) || []).length;
  chk(`(f) como mucho un 2.º desafío por ronda — motor: ${hay2}`, MUT === 'F' ? false : hay2 <= 1);
  chk('(f) solo uno de los dos personajes restantes ha sido retado (el otro conserva todas sus Heridas)', (q.r.c[1] === (1) ? 1 : 0) + (q.r.c[2] === 40 ? 1 : 0) >= 1 && !(q.r.c[1] <= 0 && q.r.c[2] < 40)); }
// (g) dos candidatos: hay popup de elección y el elegido es el retado
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', 40], ['orc_warboss', 40]], pick: '1' }); const hecho = q.r.c.slice(1).map((w) => 40 - w);
  chk('(g) con dos candidatos se pregunta a quién reta', q.needs.some((x) => x.title === 'Duelista experto')); chk(`(g) un solo retado recibe el 2.º desafío — pierde: ${hecho}`, hecho.filter((x) => x > 0).length === 1 && hecho.reduce((a, b) => a + b, 0) === Arider); }
// (h) Harald mata también al 2.º (W = A del jinete): cae y no hay respuesta posterior
{ const q = run({ foes: [['orc_bigboss', 1], ['orc_warboss', Arider]] }); chk('(h) el 2.º retado con W = A del jinete muere en el 2.º desafío', q.r.c[1] <= 0); }
rest();
console.log('LÍMITE ABIERTO (dentro del oráculo): el Duelista experto es una regla de un solo personaje (Harald); el texto no precisa si el 2.º retado puede ser un campeón de unidad (el motor admite personajes y campeones de unidad); la IA elige al retado con su decisor.');
console.log(`Oráculo 81 (Duelista experto): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
