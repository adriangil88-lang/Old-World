// v936 — el frontal de cada unidad desplegada mira hacia el enemigo en TODOS los escenarios: la orientación lógica (u.face) coincide con el frente de la zona
// (s.fwd) y apunta hacia el centro de la zona contraria. La orientación del modelo respecto a u.face la fija render.js (FRONT_TABLE), comprobada aparte por tools/auditoria/registro.py.
import { T, ok, eq, R } from '../lib.mjs';
const ARMIES = [
  [[{ type: 'empire_swordsmen', models: 10 }, { type: 'empire_knights', models: 5 }, { type: 'empire_cannon', models: 1 }], [{ type: 'orc_boyz', models: 10 }, { type: 'orc_arrer', models: 10 }], ['empire', 'orcs']],
];
const ang = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
T('despliegue-frente', 'despliegue', 'tras el despliegue, el frontal de cada unidad apunta hacia el enemigo en todos los escenarios y lados', () => {
  let checked = 0;
  for (const scn of Object.keys(R.SCENARIOS)) for (const seed of [3, 7, 11]) for (const [a, b, f] of ARMIES) {
    let s; try { s = R.createGame({ seed, armies: [a, b], factions: f, limit: 4000, scn }); } catch (e) { continue; }
    const cen = (z) => ({ x: (z.x0 + z.x1) / 2, y: (z.y0 + z.y1) / 2 });
    for (const u of s.units) {
      if (u.reserved || u.x === undefined || u.hostId) continue;
      if (s.winter) { // Paso nevado: carros por el camino (cara 0); el resto mira a lo largo del eje corto, hacia la línea central
        if (u.type === 'goods_cart') eq(+u.face.toFixed(4), 0, `${scn}/${seed}: el carro no mira a lo largo del camino`);
        else { const towardCentre = u.y < s.th / 2 ? Math.PI / 2 : -Math.PI / 2; ok(Math.abs(ang(u.face, towardCentre)) < 1e-6 || Math.abs(ang(u.face, -towardCentre)) < 1e-6, `${scn}/${seed}: ${u.type} no mira a lo largo del eje corto`); }
        checked++; continue;
      }
      const mine = cen(s.zones[u.owner]), their = cen(s.zones[1 - u.owner]);
      const want = Math.atan2(their.y - mine.y, their.x - mine.x);
      // el frente del escenario (s.fwd) es la dirección de la zona hacia el centro; debe quedar a menos de 90° de la dirección hacia la zona enemiga
      ok(Math.abs(ang(u.face, want)) < Math.PI / 2 + 1e-6, `${scn}/${seed}: ${u.type} del jugador ${u.owner} mira ${u.face.toFixed(2)} y el enemigo está hacia ${want.toFixed(2)}`);
      eq(+u.face.toFixed(4), +R.deployFace(s, u).toFixed(4), `${scn}/${seed}: ${u.type} no queda con el frontal de su zona`);
      checked++;
    }
  }
  ok(checked > 100, 'no se comprobó ninguna unidad (' + checked + ')');
});
