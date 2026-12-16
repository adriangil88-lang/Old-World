// Oráculo 2 — despliegue automático exacto: si existe CUALQUIER emplazamiento legal dentro de la zona (también fuera de la rejilla de 1" de la IA), el motor debe hallarlo; y todo emplazamiento que devuelva debe ser legal
// (dentro de la zona, sin solapar peanas, a ≥1" de enemigos). Referencia: fuerza bruta cada 0,02" con el predicado de legalidad (checkPlacement). MUT=G: el motor solo usa la rejilla de 1" → debe discrepar.
import * as R from '../../../app/js/rules.js';
import * as GG from '../../../app/js/geom.js';
import { game, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fuera = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
let sd = 99; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
for (let rep = 0; rep < 60; rep++) {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 });
  const [u, b1, b2, e] = s.units; const face = Math.PI / 2, Z = { x0: 8 + rnd() * 3, x1: 0, y0: 6, y1: 8.6 }; const dm = GG.dims(u); const need = dm.w;
  Z.x1 = Z.x0 + need * 3 + 0.002 + rnd() * 0.07; // dos bloqueadores pegados a los extremos + hueco estrecho (justo mayor que la peana)
  put(b1, Z.x0 + need / 2, 7.3, face); put(b2, Z.x1 - need / 2, 7.3, face); put(e, 60, 40, 0); put(u, 5, 40, face);
  const inZ = (p) => { const c = GG.corners({ ...u, ...p }); return c.every((q) => q.x >= Z.x0 - 1e-9 && q.x <= Z.x1 + 1e-9 && q.y >= Z.y0 - 1e-9 && q.y <= Z.y1 + 1e-9); };
  const legal = (p) => inZ(p) && !R.checkPlacement(s, u, p, { enemyGap: 1 });
  let grid = null; for (let y = Z.y0 + dm.d / 2; y <= Z.y1 - dm.d / 2 + 1e-6 && !grid; y += 1) for (let x = Z.x0 + dm.w / 2; x <= Z.x1 - dm.w / 2 + 1e-6 && !grid; x += 1) if (legal({ x, y, face })) grid = { x, y, face };
  let br = null; for (let y = Z.y0; y <= Z.y1 && !br; y += 0.02) for (let x = Z.x0; x <= Z.x1 && !br; x += 0.02) if (legal({ x, y, face })) br = { x, y, face };
  const got = MUT === 'G' ? grid : (grid || R.exactSpotIn(s, u, face, Z, (p) => inZ(p))); n++;
  if (!grid && br) fuera++;
  if (got && !legal(got)) bad(`rep ${rep}: emplazamiento ilegal ${JSON.stringify(got)}`);
  if (br && !got) bad(`rep ${rep}: existe un emplazamiento legal (${br.x.toFixed(2)},${br.y.toFixed(2)}) y el motor no lo encuentra`);
}
console.log(`despliegue: ${n} escenarios (${fuera} solo hallables fuera de la rejilla de 1") · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
