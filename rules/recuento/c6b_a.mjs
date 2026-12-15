// v899 — Fase C6b, tarea (a): zonas de despliegue de 12" del escenario Châlons (aj_highelves p.18), con sonda ejecutada por despliegue real (deployMove) en los límites exactos.
import { c5, setBook5, srcRef, R, DATA, GEOM, rl } from './c6b_lib.mjs';
const F = 'rules/new/aj_highelves.txt';
export const chZones = () => R.createGame({ seed: 7, armies: [[{ type: 'he_spearmen', models: 20 }], [{ type: 'he_spearmen', models: 20 }, { type: 'he_mage', models: 1 }]], factions: ['he', 'he'], limit: 4000, scn: 'chalons', lists: ['grand', 'grand'] });
// intenta colocar la unidad del jugador `o` con el borde de su peana a `dy` pulgadas del límite de la zona (dy > 0 = dentro de la zona, dy < 0 = fuera)
const tryAt = (o, dy) => {
  const s = chZones(); const u = s.units.find((x) => x.owner === o && x.type === 'he_spearmen'); const d = GEOM.dims(u).d, Z = o === 0 ? { y0: 36 } : { y1: 24 }; // límites del mapa del libro (AJ Altos Elfos p.18: atacante 12" desde el borde inferior; defensor 12" de fondo con su límite a 24" del borde superior), no los de la partida
  // la fila delantera mira al centro: el borde alejado del borde de mesa es el que tiene que quedar dentro del límite de 12"
  const y = o === 0 ? Z.y0 + d / 2 + dy : Z.y1 - d / 2 - dy; const face = o === 0 ? -Math.PI / 2 : Math.PI / 2;
  const r = R.apply(s, { t: 'deployMove', id: u.id, x: 36, y, face }); return { ok: !r.error && r.ok !== false, err: r.error || r.reason || '' };
};
export function zones() {
  setBook5('aj_highelves', 'CB', F);
  const ref = srcRef(/Attacker9s\s*$/);
  c5('Châlons: la zona del atacante mide 72" × 12" (y 36-48) y la del defensor 72" × 12" (y 12-24, a 12" del borde superior; AJ Altos Elfos p.18): sobre la mesa de 72" × 48" (ejecutado: zonas de la partida creada)', ref, () => { const s = chZones(), a = s.zones[0], d = s.zones[1]; return (a.x1 - a.x0 === 72 && a.y1 - a.y0 === 12 && d.x1 - d.x0 === 72 && d.y1 - d.y0 === 12 && a.y1 === 48 && d.y0 === 12 && d.y1 === 24) || JSON.stringify(s.zones); }, rl(/chalons: \{ name/));
  for (const [o, nm] of [[0, 'atacante'], [1, 'defensor']]) {
    c5(`Châlons: el ${nm} puede desplegar con la peana a ras del límite de 12" de su zona (ejecutado: deployMove acepta a +0,01")`, ref, () => { const r = tryAt(o, 0.01); return r.ok || `rechazado: ${r.err}`; }, rl(/Fuera de tu zona de despliegue/));
    c5(`Châlons: el ${nm} NO puede desplegar con la peana 0,2" fuera de su zona de 12" (ejecutado: deployMove rechaza «Fuera de tu zona de despliegue»)`, ref, () => { const r = tryAt(o, -0.2); return (!r.ok && /Fuera de tu zona/.test(r.err)) || `aceptado/otro: ${JSON.stringify(r)}`; }, rl(/Fuera de tu zona de despliegue/));
  }
  c5('Châlons: el atacante no puede desplegar en la zona del defensor ni al revés (ejecutado: un despliegue en la zona contraria se rechaza)', ref, () => { const s = chZones(); const a = s.units.find((x) => x.owner === 0), d = s.units.find((x) => x.owner === 1 && x.type === 'he_spearmen'); const ra = R.apply(s, { t: 'deployMove', id: a.id, x: 36, y: 6, face: -Math.PI / 2 }), rd = R.apply(s, { t: 'deployMove', id: d.id, x: 36, y: 42, face: Math.PI / 2 }); return (ra.error && rd.error) ? true : `atq ${JSON.stringify(ra).slice(0, 80)} def ${JSON.stringify(rd).slice(0, 80)}`; }, rl(/Fuera de tu zona de despliegue/));
}
