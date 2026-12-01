import * as L from './c3_lib.mjs';
import { run as lm, run2 as lm2, run3 as lm3 } from './c3_lm.mjs';
let og = null; try { og = (await import('./c3_og.mjs')); } catch (e) { if (!/Cannot find/.test(e.message)) throw e; }
lm(); lm2(); lm3(); if (og) { og.run(); og.run2(); }
L.setBook('cierre_c2b', 'C2B');
L.row('DEFECTO', 'ejecutado', 'app/js/rules.js:8325', 'CORREGIDO v893 (cierre del PARCIAL de C2b «Mirada pétrea con tope de 3 modelos»): leg_darkelves.txt:736-741 dice «enemy models in base contact with this model» sin límite; el motor ahora tira un chequeo de Iniciativa por modelo en contacto de peana (contactModels) en vez de min(modelos, 3); prueba v893-c2b-mirada-petrea-sin-tope');
L.row('DEFECTO', 'ejecutado', 'app/js/data.js:6262', 'C2b «Lanzallamas Exaltado H3 como modelo aparte» cerrado en C3b (v894, c3b_mech.mjs; Herida extra del campeón fuera de la reserva): la fuente (leg_daemons.txt:816, 832) da Exaltado H3 frente a H2 de la unidad, pero el motor no tiene Heridas distintas por modelo de campeón en una unidad (champW no existe); requiere una mecánica nueva de reserva de heridas por modelo');
L.row('DEFECTO', 'ejecutado', 'app/js/rules.js:2833', 'C2b «Látigo de Agonía −1 R solo al modelo herido» cerrado en C3b (v894, c3b_mech.mjs; marca por modelo ms[]): la fuente (leg_darkelves.txt:953-961) lo limita al modelo que sufre heridas no salvadas; el motor guarda la Resistencia a nivel de unidad (fx whipT, solo si W>1 o unidad de un modelo) y no tiene estado por modelo');
import { applyFixes } from './c3_fixes.mjs'; applyFixes();
L.write(new URL('./c3_veredictos.tsv', import.meta.url).pathname);
const open_ = L.rows.filter((r) => r.cls === 'DEFECTO_ABIERTO');
console.log(JSON.stringify(L.summary(), null, 1)); console.log('ABIERTOS', open_.length);
for (const r of open_) console.log(r.id, r.nota.slice(0, 260));
