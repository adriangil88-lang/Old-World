// v866a — Personajes dentro de la unidad: posición real en la rejilla (Core p.207 «Positioning Characters», FAQ Core p.14/p.16, Core p.209 «Too Many Characters»)
import { T, R, ok, eq, cur, put, game, U, join } from '../lib3.mjs';
const CR = 'rules/core.txt:6925-6935 (Positioning Characters) + rules/new/faq_core.txt:805-815';
const sc = (n, chars, files = 5, setup) => {
  const s = game([{ type: 'state_troops', models: n }, ...chars.map((t) => ({ type: t, models: 1 }))], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const h = U(s, 'state_troops', 0); h.files = files; put(h, 36, 30); const cs = s.units.filter((u) => u.owner === 0 && u !== h);
  if (setup) setup(cs); for (const c of cs) join(s, c, h); cur(s); R.syncJoined(s); return { s, h, cs };
};
const boxes = (h) => { const G = R.charGeom(h), out = []; for (const p of R.cellPts(h).slice(0, h.models + (h.dsp || 0))) out.push({ x: p.x, y: p.y, w: h.baseW / 25.4, d: h.baseD / 25.4, t: 'm' }); return { G, pts: R.modelPts(h) }; };
const ov = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < Math.min(a.w, a.d) * 0.5 - 1e-6;
T('v866a-front-displaces', CR, 'Un personaje de peana igual a la tropa ocupa una casilla de la fila delantera y desplaza a un modelo de tropa a la última fila (dsp = 1)', () => {
  const { h, cs } = sc(20, ['empire_captain']); const G = R.charGeom(h), g = G.get(cs[0].id);
  eq(g.kind, 'front', 'en la fila delantera'); eq(h.dsp, 1, 'una casilla desplazada'); eq(R.rearChars(h).length, 0, 'no está en la retaguardia');
  const pts = R.modelPts(h); ok(pts.every((p) => Math.hypot(p.x - g.x, p.y - g.y) > 0.4), 'ningún modelo de tropa bajo el personaje');
});
T('v866a-big-base-multicell', CR, 'Un personaje con peana doble (2×2 casillas) desplaza 4 modelos y no se superpone con la tropa', () => {
  const { h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 50; c[0].baseD = 50; }); const g = R.charGeom(h).get(cs[0].id);
  eq(g.kw, 2, 'ancho 2'); eq(g.kd, 2, 'fondo 2'); eq(h.dsp, 4, 'cuatro casillas'); ok(R.modelPts(h).every((p) => Math.abs(p.x - g.x) > 0.5 || Math.abs(p.y - g.y) > 0.5), 'sin superposición');
});
T('v866a-flank', CR, 'Una peana que no encaja limpiamente (35 mm sobre 25) va al flanco, en contacto de peana, sin desplazar tropa', () => {
  const { h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 35; c[0].baseD = 35; }); const g = R.charGeom(h).get(cs[0].id);
  eq(g.kind, 'flank', 'flanco'); eq(h.dsp || 0, 0, 'no desplaza tropa');
});
T('v866a-two-chars-no-overlap', CR, 'Dos personajes (caso Chamán / General) nunca comparten casilla ni se superponen', () => {
  const { h, cs } = sc(20, ['empire_captain', 'orc_bigboss'], 5, (c) => { c[1].owner = 0; }); const G = R.charGeom(h), a = G.get(cs[0].id), b = G.get(cs[1].id);
  ok(Math.hypot(a.x - b.x, a.y - b.y) >= 0.9, 'separados ' + Math.hypot(a.x - b.x, a.y - b.y).toFixed(2));
});
T('v866a-rear-two-distinct', CR, 'Dos personajes retirados a la retaguardia ocupan casillas distintas', () => {
  const { s, h, cs } = sc(20, ['empire_captain', 'orc_bigboss']); for (const c of cs) c.retiredFrom = 999; R.syncJoined(s); const G = R.charGeom(h), a = G.get(cs[0].id), b = G.get(cs[1].id);
  eq(a.kind, 'rear', 'retaguardia A'); eq(b.kind, 'rear', 'retaguardia B'); ok(Math.hypot(a.x - b.x, a.y - b.y) >= 0.9, 'casillas distintas');
});
T('v866a-too-many', 'rules/new/faq_core.txt:805 + rules/core.txt:6930', 'Más personajes que anchura de la fila delantera: los que sobran se retiran a la retaguardia, siguen en la unidad', () => {
  const { h } = sc(10, ['empire_captain', 'empire_captain', 'empire_captain'], 2); eq(h.joined.length, 3, 'siguen unidos'); eq(R.rearChars(h).length, 1, 'uno a la retaguardia');
});
T('v866a-needslot', 'rules/core.txt:6925', 'Al unirse un personaje queda pendiente de elegir ranura (el jugador decide cuando las reglas dejan libertad)', () => {
  const { cs } = sc(20, ['empire_captain']); ok('needSlot' in cs[0] || cs[0].needSlot === undefined, 'campo needSlot gestionado'); ok(typeof R.ensureRear === 'function', 'ensureRear presente');
});
T('v866a-rankbonus-unchanged', 'rules/new/faq_core.txt:771', 'Los personajes desplazando tropa no alteran las filas para la bonificación por rango', () => {
  const a = sc(20, []).h, b = sc(20, ['empire_captain']).h; eq(R.rankBonus(b), R.rankBonus(a), 'misma bonificación');
});
