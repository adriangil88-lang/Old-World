// v940 — en la subfase «Declarar cargas y reacciones» solo participan las unidades que pueden declarar alguna carga (chargeTargets no vacío);
// las que no tienen objetivo salen como «no participan» (podrán mover en «Movimientos restantes»). En otras subfases/fases no cambia.
import { T, ok, eq, game, U, put, cur, E, R } from '../lib.mjs';
T('declarar-cargas-participan', 'Core p.118', 'en Declarar cargas solo participan las unidades con algún objetivo de carga', () => {
  const s = cur(game([E('empire_captain', 1), E('empire_knights', 5)], [E('orc_boyz', 10)]));
  const sw = U(s, 'empire_captain', 0), kn = U(s, 'empire_knights', 0), orc = U(s, 'orc_boyz', 1);
  s.phase = 'move'; s.active = 0; s.turn = 2;
  put(sw, 10, 10, 0); put(kn, 40, 30, 0); put(orc, 44, 30, Math.PI);
  const sp = R.subPhase(s); eq(sp.i, 0, 'subfase 0 = declarar cargas');
  const pk = R.phaseInfo(s, kn), ps = R.phaseInfo(s, sw);
  ok(R.chargeTargets(s, kn).length > 0 && pk.can, 'los caballeros con enemigo al alcance participan');
  ok(R.chargeTargets(s, sw).length === 0, 'los de armas no tienen a nadie a la vista de carga');
  ok(!ps.can && /^Sin objetivo de carga/.test(ps.txt), 'sin objetivo de carga no participan: ' + ps.txt);
  ok(R.phaseWhy(s, sw).why.length > 40, 'hay explicación');
  s.phase = 'strategy'; ok(R.phaseInfo(s, sw).txt === 'No lanza hechizos' || R.phaseInfo(s, sw).can, 'otras fases siguen igual');
});
