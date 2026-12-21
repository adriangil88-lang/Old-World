// v990 — Cuerno de bestias (rh.txt:3845-3856) y Dominio de la turba (rh.txt:472-482): reglas del libro que el oráculo de perfiles detectó sin implementar
import { T, R, ok, eq, has, put, game, U, DATA, dice, diceAll, cur, msgs } from '../lib2.mjs';
const { UNITS, SPELLS } = DATA;
T('v990-brayhorn', 'rules/rh.txt:3845-3856 (Brayhorn)', 'Cuerno de bestias: desde la ronda 2, el General (Señor de las Bestias o Wargor) en el campo hace un chequeo de Liderazgo; si lo supera, se tira de nuevo para cada unidad de Emboscadores en reserva que no llegó', () => {
  const run = (turn, q, id = 'bm_beastlord') => { const s = game([{ type: id, models: 1 }, { type: 'bm_gor_amb', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['bm', 'orcs'], phase: 'strategy', turn, keepRes: true, active: 0 }); cur(s); const w = (s.reserves || []).find((x) => x.type === 'bm_gor_amb'); ok(w && w.ambusher, 'Gors en reserva como Emboscadores'); w.ambushOK = false; const c = U(s, id, 0); dice(q); diceAll(6); const r = R.apply(s, { t: 'brayhorn', id: c.id }); return { r, w, s, c }; };
  has(UNITS.bm_beastlord.sr, 'brayhorn'); has(UNITS.bm_wargor.sr, 'brayhorn');
  const a = run(2, [1, 2, 5]); ok(a.r.ok, 'se puede usar en la ronda 2: ' + JSON.stringify(a.r).slice(0, 120)); ok(a.w.ambushOK, 'Liderazgo superado (3) y la nueva tirada (5) los hace llegar');
  const b = run(2, [1, 2, 2]); ok(b.r.ok && !b.w.ambushOK, 'Liderazgo superado pero la nueva tirada (2) no basta: siguen en reserva');
  const c = run(2, [6, 6, 5]); ok(c.r.ok && !c.w.ambushOK, 'Liderazgo fallado (12 contra ' + UNITS.bm_beastlord.Ld + '): no se tira de nuevo');
  const d = run(1, [1, 2, 5]); ok(!d.r.ok, 'ronda 1: no disponible'); ok(!d.w.ambushOK, 'nada llega');
  const e = run(2, [1, 2, 5], 'bm_wargor'); ok(e.r.ok, 'el Wargor también puede (si es el General): ' + JSON.stringify(e.r).slice(0, 100));
  const f = run(2, [1, 2, 5]); const again = R.apply(f.s, { t: 'brayhorn', id: f.c.id }); ok(!again.ok, 'solo un intento por turno');
});
T('v990-mobrule', 'rules/rh.txt:472-482 (Mob Rule)', 'Chamán Orco unido a una unidad de Orcos con Fuerza de Unidad 10+: +1 a la tirada de lanzamiento (se pierde con menos de 10 ni con Goblins)', () => {
  has(UNITS.orc_weirdboy.sr, 'mobRule'); has(UNITS.orc_weirdnob.sr, 'mobRule');
  const need = SPELLS.fireball.cv, q1 = need - 1 - Math.ceil(UNITS.orc_weirdboy.wizard.level / 2);
  const cast = (host, n) => { const s = game([{ type: host, models: n }, { type: 'orc_weirdboy', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'magic', join: true }); const w = U(s, 'orc_weirdboy', 0), e = U(s, 'state_troops', 1); put(e, 36, 30, Math.PI / 2); const hh = R.hostOf(s, w) || w; put(hh, 36, 40); w.spells = ['fireball']; w.casted = []; cur(s); dice([Math.ceil(q1 / 2), Math.floor(q1 / 2)]); diceAll(1); const ev = []; R.doCast(s, w, 'fireball', e, ev); return msgs(ev); };
  const a = cast('orc_boyz', 10), b = cast('orc_boyz', 8), g = cast('goblin_mob', 10);
  ok(!/no logra/.test(a), 'con 10 Orcos: +1 y lanza: ' + a.slice(0, 90)); ok(/no logra/.test(b), 'con 8 Orcos + Chamán (FU 9) no hay bonificación: ' + b.slice(0, 90)); ok(/no logra/.test(g), 'con Goblins no hay bonificación: ' + g.slice(0, 90));
});
