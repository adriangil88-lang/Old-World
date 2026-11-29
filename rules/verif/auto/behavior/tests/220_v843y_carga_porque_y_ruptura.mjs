// v843y casos 8 y 9: causa exacta de «Cargar» no disponible (Core p.118) y texto del chequeo de ruptura (Core p.154)
import fs from 'node:fs';
import { T, R, GEOM, DATA, game, put, U, ok, eq, cur } from '../lib2.mjs';
const rd = (f) => fs.readFileSync(new URL('../../../../../app/' + f, import.meta.url), 'utf8');
const MAIN = rd('js/main.js'), CSS = rd('css/app.css'), RUL = rd('js/rules.js');
T('v843y-carga-gris-explicada', 'caso 8 · Core p.118', 'Tras mover otras unidades, Cargar queda bloqueado, cita p.118 y ⓘ da la causa exacta', () => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const a = U(s, 'state_troops', 0), e = U(s, 'orc_boyz', 1); put(a, 30, 30, 0); put(e, 36, 30, Math.PI);
  ok(R.chargeTargets(s, a).length > 0, 'control: antes de mover puede cargar'); ok(R.chargeWhy(s, a).can, 'chargeWhy coincide');
  s.movesBegun = s.turn + ':' + s.active;
  eq(R.chargeTargets(s, a).length, 0, 'tras mover otras unidades no puede declarar');
  const w = R.chargeWhy(s, a); ok(!w.can && /Core p\.118/.test(w.why[0]) && /subfase/.test(w.why[0]), 'cita p.118: ' + w.why[0]);
  ok(!/p\.116/.test(MAIN) && !/Core p\.116/.test(RUL), 'ya no se cita p.116'); ok(/data-chwhy/.test(MAIN) && /Core p\.118/.test(MAIN), 'texto con botón ⓘ');
});
T('v843y-ruptura-texto', 'caso 9 · Core p.154', 'El chequeo de ruptura explica su resultado y el resumen no se corta', () => {
  ok(/function a_b_why/.test(RUL) && /natural \$\{nat\} > Ld/.test(RUL), 'motivo exacto'); ok(/más del doble/.test(RUL), 'doble de FU');
  ok(/\.pvov\.cs \.card \{ max-height: calc\(100dvh - 24px\); overflow-y: auto; touch-action: pan-y/.test(CSS), 'resumen desplazable'); ok(/position: sticky/.test(CSS), 'Continuar visible');
});
