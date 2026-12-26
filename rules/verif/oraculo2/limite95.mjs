// Oráculo 95 (límite de puntos): una entrada con 0 modelos (unidad quitada del ejército pero con opciones guardadas en el editor) no cuesta puntos;
// «El ejército supera el límite (X/L)» debe usar la misma suma que muestra el editor (solo unidades con modelos).
import { UNITS, armyIssues, unitCost, optList } from '../../../app/js/data.js';
const MUT = process.env.MUT === 'A';
let n = 0, bad = 0;
for (const t of Object.keys(UNITS)) {
  const o = optList(t).find((x) => x.cost >= 10 && !x.group); if (!o) continue;
  const ghost = { type: t, models: 0, opts: [o.id] }, real = { type: 'br_men_at_arms', models: 10, opts: [] };
  const shown = unitCost(real.type, real.models, false, false, false, [], null, null, null, null, []);
  const lim = shown + 5; n++;
  const army = MUT ? [{ ...ghost, models: 1 }, real] : [ghost, real];
  const iss = armyIssues(army, lim, 'open', 'exiled').filter((x) => /supera el límite/.test(x));
  if (iss.length) { bad++; if (bad < 5) console.log('FALLO', t, o.id, iss[0]); }
}
console.log(`Oráculo 95: ${n} tipos con opción de coste · ${bad} con límite superado por una entrada vacía`);
console.log('Cubierto: el total del límite coincide con el del editor (entradas con 0 modelos no suman).');
process.exit(bad ? 1 : 0);
