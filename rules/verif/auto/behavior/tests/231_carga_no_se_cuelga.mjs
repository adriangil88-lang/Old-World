// v980 — El botón «Cargar» se bloqueaba: la lista de objetivos calculaba la probabilidad de llegar (recorrido mínimo exacto) de todos los objetivos, y con objetivos
// tapados o con contactos rasantes la búsqueda con certificado de chargeDetour necesitaba cientos de miles de nodos (decenas de segundos).
// Causas corregidas: (1) constante de Lipschitz del barrido con total = 1e6; (2) el contacto final solo se comprobaba en commit y tras 17 colocaciones binarias; (3) la tolerancia de solape era 1e-9 y la del motor (checkPlacement) 1e-6;
// (4) la ventana «no tocar al objetivo antes del final» (1e-7") era menor que la tolerancia de contacto (falso negativo en aproximaciones rasantes); (5) chargeOdds recorría todos los desplazamientos en lugar de buscar el coste mínimo por cota inferior.
import { T, ok, eq } from '../lib.mjs';
import { R, DATA, cur, put, game, U, GEOM } from '../lib3.mjs';
const ET = ['orc_boyz', 'goblins', 'black_orcs', 'trolls'].filter((t) => DATA.UNITS[t]);
const CH = [['br_errant', 'br_men_at_arms'], ['br_errant', 'br_bowmen'], ['br_men_at_arms', 'br_errant']];
// escena it del generador determinista: cargador + unidad amiga + 3-7 enemigos colocados SIN solapes (misma secuencia pseudoaleatoria para cada it)
function scenes(want) {
  let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; const out = {};
  for (let it = 0; it <= Math.max(...want); it++) {
    const [ct, ft] = CH[it % 3]; const nE = 3 + Math.floor(rnd() * 5);
    const ens = Array.from({ length: nE }, () => ({ type: ET[Math.floor(rnd() * ET.length)], models: [3, 10, 20, 30][Math.floor(rnd() * 4)] }));
    const s = game([{ type: ct, models: [8, 12, 16][Math.floor(rnd() * 3)] }, { type: ft, models: 15 }], ens); cur(s); s.phase = 'move'; s.active = 0; s.turn = 3; s.movesBegun = null;
    const u = U(s, ct, 0), ux = 14 + rnd() * 44, uy = 14 + rnd() * 20; put(u, ux, uy, Math.PI / 2 + (rnd() - .5) * 1.2);
    const placed = [u], fine = (x) => placed.every((y) => GEOM.polyDist(GEOM.corners(x), GEOM.corners(y)) > 0.02);
    for (const x of s.units) { if (x === u) continue; let done = false; for (let k = 0; k < 80 && !done; k++) { const d = 3 + rnd() * 16, a = rnd() * 6.283; put(x, ux + Math.cos(a) * d, uy + Math.abs(Math.sin(a)) * d + 2, rnd() * 6.283); if (fine(x)) { placed.push(x); done = true; } } if (!done) put(x, -100, -100, 0); }
    if (want.includes(it)) out[it] = { s, u };
  }
  return out;
}
T('v980-carga-sin-bloqueo', 'Interfaz: botón «Cargar» (lista de objetivos con probabilidad de llegar)', 'chargeOdds de todos los objetivos de escenas con objetivos tapados o contactos rasantes termina en pocos segundos (antes 14-45 s por objetivo) y da probabilidades válidas', () => {
  const sc = scenes([7, 13, 79]); let n = 0; const t0 = Date.now();
  for (const k of [7, 13, 79]) { const { s, u } = sc[k]; for (const e of R.chargeTargets(s, u)) { const o = R.chargeOdds(s, u, e); n++; ok(o && o.p >= 0 && o.p <= 1 && o.exact === true, `escena ${k} ${e.type}: probabilidad válida y exacta`); } }
  ok(n >= 6, 'hay objetivos que comprobar'); ok(Date.now() - t0 < 20000, `tardó ${Date.now() - t0} ms (antes más de 80 s)`);
});
T('v980-carga-presupuesto-ui', 'Interfaz: probabilidad con límite de tiempo (budgetMs)', 'con budgetMs la probabilidad se calcula en una fracción de segundo por objetivo aunque el objetivo esté tapado, y sin budgetMs el resultado es el completo (exact:true)', () => {
  const { s, u } = scenes([39])[39]; const e = R.chargeTargets(s, u)[0]; const t0 = Date.now(); const a = R.chargeOdds(s, u, e, { budgetMs: 300 }); const dt = Date.now() - t0;
  ok(a && a.p >= 0 && a.p <= 1, 'devuelve una probabilidad válida'); ok(dt < 3500, `con límite tardó ${dt} ms`);
  const b = R.chargeOdds(s, u, e); eq(b.exact, true, 'sin límite el resultado es exacto');
});
T('v980-carga-rasante-falso-negativo', 'Core p.126 «Charge Moves» (el recorrido más corto hasta el contacto) y tolerancia de contacto del motor', 'una aproximación rasante al objetivo (contacto a < 1e-5" del final del recorrido) NO se descarta como «contacto previo»: el desplazamiento tiene recorrido legal', () => {
  const { s, u } = scenes([7])[7]; const g = s.units.find((x) => x.type === 'goblins'); const p = R.placeCharge(s, u, g, -1.847050869556433);
  const v = R.chargeDetour(s, u, g, p, [g.id], GEOM.unitDist(u, g), 1e6, {}); ok(v && Math.abs(v.cost - 3.7047) < 2e-3, `recorrido legal de coste ${v && v.cost.toFixed(4)} (antes «sin recorrido» tras 12 s)`);
});
