// v888 — Fase B4 (recuento completo de lo heredado Core+FAQ): pruebas que EJECUTAN el caso (rules/RECUENTO_CIEGO.md «Fase B4 (v888)»)
import { T, R, DATA, game, ok, eq, U, cur, by, all, put, engage, charged, diceAll, asks, fight, pair, withLd } from '../lib3.mjs';
import { dice } from '../lib.mjs';
import { prof } from '../lib3.mjs';

T('v888-persecucion-se-declara-antes-de-huir', 'Core p.155 «Follow Up & Pursuit»: «before any units belonging to the losing side Give Ground or make a Flee roll, the winning unit(s) must decide what they will do next: restrain and reform, follow up or pursue»', 'El ganador decide contenerse/perseguir (popup «Persecución») ANTES de que el perdedor haga su tirada de huida', () => {
  let visto = null;
  withLd('orc_boyz', 3, () => {
    const { s, w, l } = pair('crossbowmen', { models: 20 }, 'orc_boyz', { models: 6 });
    diceAll(5);
    let cc = null;
    const o = asks(s, (c) => { cc = c; return fight(c); }, [0, 1], (n) => {
      if (n.title === 'Persecución' && visto === null) { const lu = cc.units.find((x) => x.id === l.id); visto = { fled: !!(lu && (lu.fledPhase || lu.fleeing)) }; }
      return n.opts?.[0]?.[0];
    });
    ok(o.needs.some((n) => n.title === 'Persecución'), 'sale el popup de Persecución');
  });
  ok(visto !== null, 'se observó el popup');
  eq(visto.fled, false, 'cuando se pregunta, el perdedor aún no ha tirado la huida');
});

T('v888-impetuoso-puede-contenerse', 'Core p.178 Banda de guerra + FAQ p.178: «a Warband cannot use this modifier should it ever choose to make a Restraint test»: una unidad Impetuosa (que no es Frenética) PUEDE elegir Contenerse; solo Frenesí lo impide (p.172)', 'La unidad Impetuosa ganadora recibe el popup «Persecución» (antes se saltaba y perseguía siempre)', () => {
  withLd('goblins', 3, () => {
    const { s, w, l } = pair('orc_boyz', { models: 20 }, 'goblins', { models: 6 });
    diceAll(5);
    const o = asks(s, (c) => fight(c), [0, 1], (n) => n.opts?.[0]?.[0]);
    ok(o.needs.some((n) => n.title === 'Persecución' && n.k.includes('rs' + w.id)), 'una unidad Impetuosa ganadora recibe el popup de Persecución (Contenerse / Perseguir)');
  });
});

T('v888-disparar-y-huir-no-si-distancia-menor-que-M', 'Core p.169 Disparar y huir: «if the distance between this unit and the charging unit is less than the Movement characteristic of the charging unit, this unit must either Hold or Flee»', 'Con la unidad cargadora a menos de su Movimiento, la reacción «Disparar y huir» NO se ofrece; con más distancia sí', () => {
  const run = (y) => {
    const s = game([{ type: 'orc_boyz', models: 10 }], [{ type: 'pistoliers', models: 5 }], { f: ['orcs', 'empire'], phase: 'move' });
    const a = put(U(s, 'orc_boyz'), 36, y), t = put(U(s, 'pistoliers', 1), 36, 20, Math.PI / 2); cur(s);
    dice(6, 6); diceAll(3);
    const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, 'orc_boyz').id, target: U(c, 'pistoliers').id }), [0, 1], (n) => (n.title === 'Reacción a la carga' ? 'hold' : undefined));
    return o.needs.find((n) => n.title === 'Reacción a la carga');
  };
  const cerca = run(24.5), lejos = run(29);
  ok(lejos && lejos.opts.some((x) => x[0] === 'fireflee'), 'lejos (>= M): se ofrece Disparar y huir');
  ok(cerca && !cerca.opts.some((x) => x[0] === 'fireflee'), 'cerca (< M): no se ofrece Disparar y huir');
});

T('v888-sin-tope-10-de-fuerza-con-estandarte', 'FAQ Core Principios: «Is there a maximum beyond which characteristics cannot be modified? Unless a rule specifies a maximum, no»', 'Un modelo con F10 y un estandarte de +1 Fuerza al cargar llega a F11 (el tope 10 solo es de los hechizos de Maleficio/Encantamiento)', () => {
  const d = DATA.UNITS.orc_boyz, old = d.S; d.S = 10;
  try {
    const { s, w, l } = pair('orc_boyz', { models: 10 }, 'goblins', { models: 10 });
    w.banner = 'b_butchery'; w.std = true; w.chargeOK = true; w.chargeDist = 4; w.chargeSide = 'front';
    eq(prof(s, w, l).S, 11, 'F10 + 1 del estandarte = 11');
  } finally { d.S = old; }
});
