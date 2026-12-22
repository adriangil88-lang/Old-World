// v1011 — Oráculo 13: Pergamino de los Muertos Desterrados (tow.whfb.app/magic-items/incantations-scrolls): «A unit that takes an unsaved wound must take a Panic test as if it had taken heavy casualties»
import { T, R, DATA, GEOM, ok, eq, cur, put, game, U } from '../lib3.mjs';
import { dice, diceAll, msgs, withSr } from '../lib.mjs';
const PI = Math.PI;
T('v1011-outcast-panico-por-herida', 'tow.whfb.app/magic-items/incantations-scrolls (Scroll of the Outcast Dead: Panic test tras una herida no salvada)', 'Vórtice de los Muertos Desterrados: la unidad que atraviesa la plantilla y sufre una herida no salvada hace chequeo de Pánico aunque no llegue al 25 % de bajas', () => {
  const run = (spell) => {
    const s = game([{ type: 'we_glade_guard', models: 10 }], [{ type: 'orc_boyz', models: 30 }], { f: ['wood', 'orcs'], phase: 'move', active: 1, turn: 2 });
    const w = put(U(s, 'we_glade_guard', 0), 10, 60, 0), e = put(U(s, 'orc_boyz', 1), 36, 31, -PI / 2); cur(s);
    s.vortex = [{ x: 36, y: 28, owner: 0, src: w.id, age: 0, spell }];
    diceAll(4); const r = R.apply(s, { t: 'move', id: e.id, x: 36, y: 27, face: -PI / 2 });
    return { r, log: msgs(r.events || []) };
  };
  const a = run('tk_scr_outcast'); ok(a.r.ok, 'el movimiento es válido: ' + a.r.error); ok(/Muertos Desterrados alcanza a/.test(a.log), 'el vórtice impacta: ' + a.log.slice(0, 160)); ok(/pánico/i.test(a.log), 'tras la herida no salvada hay chequeo de Pánico: ' + a.log.slice(0, 400));
});
