// Oráculo 76 (v1045) — MONTURAS EN DESAFÍO (Core p.210-211 «Challenges & Mounts»: «If either participant in a challenge is mounted, their mount must direct its attacks against the other participant») para TODAS las monturas con perfil propio:
// Wyvern (orc_warboss_wyvern), Araña gigante (gob_*_spider), Lobo gigante (gob_*_wolf) y Jabalí (orc_warboss_boar). Cierra el LÍMITE del oráculo 69 (solo Jabalí). El personaje montado es una sola miniatura (solo o unido a su unidad de caballería ligera: Lobos, Arañas o Jabalíes) y desafía a una unidad con un Capitán unido.
// Esperado, calculado del PERFIL DEL JINETE + el de la MONTURA (no del A total del motor): Heridas que pierde el Capitán = A del jinete + A de la montura (+ Ataques de Pisotón si la montura los tiene: D3 con dado 6 = 3, impactan solos y hieren con dado 6); el montado pierde solo los A del Capitán; los soldados de la unidad ni pierden ni causan Heridas. MUT A–D.
import { R, DATA, game, U, cur, diceAll, engage, fight, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const MONT = [['orc_warboss_wyvern', 'orc_warboss'], ['gob_warboss_spider', 'gob_warboss'], ['gob_bigboss_spider', 'gob_bigboss'], ['gob_warboss_wolf', 'gob_warboss'], ['gob_bigboss_wolf', 'gob_bigboss'], ['gob_oddnob_wolf', 'gob_oddnob'], ['gob_oddgit_wolf', 'gob_oddgit'], ['orc_warboss_boar', 'orc_warboss']];
const ctl = ['empire_captain', 'state_troops']; const sv = {};
for (const t of [...MONT.map((x) => x[0]), ...ctl]) { const d = DATA.UNITS[t]; sv[t] = [d.Sv, d.arm, d.ward, d.W, d.sr]; d.Sv = 7; d.arm = 'none'; d.ward = 0; d.W = t === 'state_troops' ? 1 : 40; d.sr = [...d.sr, 'unbreakable']; }
const CAB = { wolf: 'wolf_riders', spider: 'spider_riders', boar: 'boar_riders' };
for (const [m, base] of MONT) for (const unido of [false, true]) {
  const cab = CAB[m.split('_').pop()]; if (unido && !cab) continue; // el Wyvern es una criatura monstruosa: no se une a ninguna unidad
  const dm = DATA.UNITS[m], db = DATA.UNITS[base]; const Ajin = db.A, Amon = dm.mountAtk.a; const stomp = dm.stompN === 'D3' ? 3 : 0, asalto = db.wizard ? 1 : 0; // el Chamán lanza el hechizo de Asalto Puño de Gork (1 impacto) y, por la FAQ Core p.11, solo puede alcanzar al rival del desafío
  const s = game([{ type: m, models: 1 }, ...(unido ? [{ type: cab, models: 5 }] : [])], [{ type: 'empire_captain', models: 1 }, { type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'] });
  const b = U(s, m), c = U(s, 'empire_captain'), h = U(s, 'state_troops'); h.files = 5; join(s, c, h); if (unido) { const cv = U(s, cab); cv.files = 5; join(s, b, cv); engage(s, cv, h); } else engage(s, b, h); cur(s); diceAll(6); n++;
  const q = asks(s, (x) => { fight(x); const cc = x.units.flatMap((u) => [u, ...(u.joined || [])]); return { b: cc.find((u) => u.type === m).wounds, c: cc.find((u) => u.type === 'empire_captain')?.wounds ?? 0, th: x.units.find((u) => u.type === 'state_troops')?.models ?? 0 }; }, [0, 1], (p) => (p.title === 'Desafío' ? p.opts.find((z) => z[0] !== 'no' && z[0] !== 'n')?.[0] : undefined));
  const r = q.r; let eC = Ajin + Amon + stomp + asalto, eB = DATA.UNITS.empire_captain.A, eT = 10; if (MUT === 'A') eC -= Amon; if (MUT === 'B') eC += 2; if (MUT === 'C') eB += 1; if (MUT === 'D') eT = 9;
  const pC = 40 - r.c, pB = 40 - r.b, pT = 10 - r.th;
  if (pC !== eC || pB !== eB || (!unido && pT !== 10 - eT)) bad(`${m} en desafío: el Capitán pierde ${pC} (libro ${eC} = jinete ${Ajin} + montura ${Amon}${stomp ? ' + Pisotón ' + stomp : ''}${asalto ? ' + Asalto 1' : ''}), el montado pierde ${pB} (libro ${eB}), soldados caídos ${pT} (libro ${10 - eT})${unido ? ' [unido a ' + cab + ']' : ' [solo]'}`);
}
for (const t in sv) { const d = DATA.UNITS[t]; [d.Sv, d.arm, d.ward, d.W, d.sr] = sv[t]; }
console.log('Cubierto (ya no es límite): Wyvern, Araña, Lobo y Jabalí en desafío, solos y unidos a su caballería; el Wyvern (criatura monstruosa) no se une a ninguna unidad, por lo que solo se prueba solo.');
console.log(`Oráculo 76 (Monturas en desafío): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
