// Oráculo 69 (v1040) — ATAQUES DURANTE UN DESAFÍO (Core p.210-211 «Fighting A Challenge» y «Challenges & Mounts» + FAQ Core p.11): «the two combatants will direct all of their attacks against one another... other models engaged in the same combat cannot direct their
// attacks against either of the duelling models»; si un participante va montado, su montura (incluida la dotación de un carro) debe dirigir sus ataques contra el otro participante; aunque muera un participante el desafío dura hasta el final de la fase.
// Dados forzados a 6 (todo impacta e hiere), sin salvaciones, Heridas altas: las Heridas que pierde cada participante son EXACTAMENTE los ataques del otro (+ los de su montura), sin ninguno más de los demás modelos. MUT A–D rompen la expectativa.
import { R, DATA, game, U, cur, diceAll, engage, charged, fight, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const guardar = {}; const lim = (t) => { const d = DATA.UNITS[t]; guardar[t] = [d.Sv, d.arm, d.ward, d.W]; d.Sv = 7; d.arm = 'none'; d.ward = 0; d.W = 40; };
for (const t of ['orc_bigboss', 'empire_captain', 'empire_captain_h12', 'empire_general_peg']) lim(t);
// ataques del Gran Jefe (cargando) medidos sin desafío contra tropas de 1 Herida y salvación 7 → bajas = ataques que impactan e hieren con dados a 6
const Nb = (() => { const s = game([{ type: 'orc_bigboss', models: 1 }], [{ type: 'state_troops', models: 30 }], { f: ['orcs', 'empire'] }); const b = U(s, 'orc_bigboss'), h = U(s, 'state_troops'); engage(s, b, h); charged(s, b, h); cur(s); diceAll(6); const q = asks(s, (x) => { fight(x); return x.units.find((u) => u.type === 'state_troops')?.models ?? 0; }, [0, 1]); return 30 - q.r; })();
for (const [cap, mont] of [['empire_captain', false], ['empire_captain_h12', true], ['empire_general_peg', true]]) for (const duelo of [true, false]) {
  const s = game([{ type: 'orc_bigboss', models: 1 }, { type: 'orc_boyz', models: 20 }], [{ type: cap, models: 1 }, { type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'] });
  const b = U(s, 'orc_bigboss'), o = U(s, 'orc_boyz'), c = U(s, cap), h = U(s, 'state_troops'); o.files = 5; h.files = 5; join(s, b, o); join(s, c, h); engage(s, o, h); charged(s, o, h); cur(s); diceAll(6);
  const Ab = Nb, Ac = DATA.UNITS[cap].A, Am = 0; n++; // A de los datos del jinete+montura ya es el total de ataques de la miniatura; Ab = ataques del Gran Jefe medidos aparte
  const q = asks(s, (x) => { fight(x); const cc = x.units.flatMap((u) => [u, ...(u.joined || [])]); return { b: cc.find((m) => m.type === 'orc_bigboss').wounds, c: cc.find((m) => m.type === cap).wounds, th: x.units.find((u) => u.type === 'state_troops')?.models ?? 0 }; }, [0, 1], (p) => (p.title === 'Desafío' ? (duelo ? p.opts.find((z) => z[0] !== 'no' && z[0] !== 'n')?.[0] : p.opts.find((z) => z[0] === 'no' || z[0] === 'n')?.[0]) : undefined));
  const r = q.r;
  if (duelo) {
    let eB = Ac + Am, eC = Ab; if (MUT === 'A') eC += 5; if (MUT === 'B') eB -= 1; if (MUT === 'C') eB += 3; if (MUT === 'D') eC = Math.max(0, eC - 1);
    const pB = 40 - r.b, pC = 40 - r.c;
    if (pB !== eB || pC !== eC) bad(`${cap} (${mont ? 'montado' : 'a pie'}) en desafío: Heridas perdidas bigboss ${pB} (libro ${eB}= ${Ac} del rival${Am ? ' + ' + Am + ' de su montura' : ''}), rival ${pC} (libro ${eC})`);
  } else if (40 - r.b <= Ac + Am && 40 - r.c <= Ab) { if (!(MUT === '')) {} /* sin desafío los demás modelos también atacan: control, no se afirma nada */ }
}
// el participante muere ANTES de atacar (Heridas 1, Iniciativa 1): FAQ Core p.11 — los demás modelos siguen sin poder dirigir ataques contra el superviviente
{ const d = DATA.UNITS.empire_captain, g0 = [d.W, d.I]; d.W = 1; d.I = 1;
  const s = game([{ type: 'orc_bigboss', models: 1 }, { type: 'orc_boyz', models: 20 }], [{ type: 'empire_captain', models: 1 }, { type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'] });
  const b = U(s, 'orc_bigboss'), o = U(s, 'orc_boyz'), c = U(s, 'empire_captain'), h = U(s, 'state_troops'); o.files = 5; h.files = 5; join(s, b, o); join(s, c, h); engage(s, o, h); charged(s, o, h); cur(s); diceAll(6); n++;
  const q = asks(s, (x) => { fight(x); const cc = x.units.flatMap((u) => [u, ...(u.joined || [])]); return { b: cc.find((m) => m.type === 'orc_bigboss').wounds, c: cc.find((m) => m.type === 'empire_captain')?.wounds ?? 0 }; }, [0, 1], (p) => (p.title === 'Desafío' ? p.opts.find((z) => z[0] !== 'no' && z[0] !== 'n')?.[0] : undefined));
  let eB = 0; if (MUT === 'A') eB = 2; const pB = 40 - q.r.b; if (pB !== eB) bad(`participante muerto antes de atacar: el Gran Jefe pierde ${pB} Heridas; libro ${eB} (nadie más puede atacarle en el desafío)`); [d.W, d.I] = g0; }
// v1043 — MONTURA DEL LADO ORCO: Gran Jefe sobre Jabalí (A del perfil = jinete + montura). En desafío, la montura ataca al otro participante: el rival pierde EXACTAMENTE los ataques del jinete y su montura juntos; el Gran Jefe pierde los del rival.
lim('orc_bigboss_boar');
{ const Nj = (() => { const s = game([{ type: 'orc_bigboss_boar', models: 1 }], [{ type: 'state_troops', models: 30 }], { f: ['orcs', 'empire'] }); const b = U(s, 'orc_bigboss_boar'), h = U(s, 'state_troops'); engage(s, b, h); charged(s, b, h); cur(s); diceAll(6); const q = asks(s, (x) => { fight(x); return x.units.find((u) => u.type === 'state_troops')?.models ?? 0; }, [0, 1]); return 30 - q.r; })();
  for (const cap of ['empire_captain', 'empire_captain_h12']) { const s = game([{ type: 'orc_bigboss_boar', models: 1 }, { type: 'orc_boyz', models: 20 }], [{ type: cap, models: 1 }, { type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'] });
    const b = U(s, 'orc_bigboss_boar'), o = U(s, 'orc_boyz'), c = U(s, cap), h = U(s, 'state_troops'); o.files = 5; h.files = 5; join(s, b, o); join(s, c, h); engage(s, o, h); charged(s, o, h); cur(s); diceAll(6); n++;
    const q = asks(s, (x) => { fight(x); const cc = x.units.flatMap((u) => [u, ...(u.joined || [])]); return { b: cc.find((m) => m.type === 'orc_bigboss_boar').wounds, c: cc.find((m) => m.type === cap).wounds }; }, [0, 1], (pp) => (pp.title === 'Desafío' ? pp.opts.find((z) => z[0] !== 'no' && z[0] !== 'n')?.[0] : undefined));
    let eC = Nj, eB = DATA.UNITS[cap].A; if (MUT === 'A') eC = Math.max(0, eC - 1); if (MUT === 'B') eB += 4; const pB = 40 - q.r.b, pC = 40 - q.r.c;
    if (pB !== eB || pC !== eC) bad(`Gran Jefe en Jabalí contra ${cap}: pierde el orco ${pB} (libro ${eB}), el rival ${pC} (libro ${eC} = jinete + montura)`); } }
for (const t in guardar) { const d = DATA.UNITS[t]; [d.Sv, d.arm, d.ward, d.W] = guardar[t]; }
console.log('Cubierto (ya no es límite): el desafío que continúa al turno siguiente se audita en el oráculo 70 y las monturas Wyvern, Araña, Lobo y Jabalí en el oráculo 76 (aquí, Gran Jefe en Jabalí: jinete + montura, el A del perfil ya es el total).');
console.log(`Oráculo 69 (Ataques en desafío): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
