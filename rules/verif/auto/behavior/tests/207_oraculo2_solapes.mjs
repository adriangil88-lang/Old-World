// v945 — hallazgos del oráculo 2 (partidas IA vs IA con geometría propia): ninguna unidad puede quedar solapada con otra
// (Core p.125/p.128/p.147). Despliegue con personajes unidos, ganar modelos sin moverse y carga que no puede alinearse.
import { T, ok, eq, R, DATA, GEOM, game, U, put, cur, E } from '../lib.mjs';
const pairs = (s) => { const L = s.units.filter((u) => u.models > 0 && !u.reserved && Number.isFinite(u.x)); const o = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (GEOM.footOverlap(L[i], L[j], 0.15)) o.push(L[i].name + ' / ' + L[j].name); return o; };
T('oraculo2-despliegue-sin-solapes', 'Core p.125 / p.207', 'tras el despliegue automático (con personajes unidos a la tropa, que ocupan un rango extra) no hay unidades solapadas', () => {
  for (const [seed, fa, fb, lim] of [[4, 'bm', 'orcs', 1000], [254, 'bret', 'empire', 2000], [9, 'empire', 'orcs', 1000], [12, 'tk', 'he', 1500]]) {
    const s = R.createGame({ seed, armies: [DATA.PRESETS[fa][lim], DATA.PRESETS[fb][lim]], factions: [fa, fb], limit: lim, tmode: 'random', sec: 'none', gend: 'fixed', tsize: 'min' });
    R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 });
    eq(pairs(s), [], `solapes tras el despliegue (semilla ${seed} ${fa}/${fb} ${lim})`);
  }
});
T('oraculo2-ganar-modelos-hacia-atras', 'Core p.125', 'una unidad que gana modelos sin moverse (Levantaos…) crece hacia atrás: el borde delantero no se mueve y no pisa a la unidad de detrás', () => {
  for (const withBehind of [false, true]) {
    const s = cur(game([E('state_troops', 10), E('state_troops', 5)], [E('orc_boyz', 5)], { seed: 3, phase: 'shoot' }));
    const [a, b] = s.units.filter((u) => u.owner === 0); a.files = 5;
    put(a, 36, 30, -Math.PI / 2); put(b, 36, 30 + GEOM.dims(a).d / 2 + GEOM.dims(b).d / 2 + 0.2, -Math.PI / 2); if (!withBehind) put(b, 10, 10);
    R.syncJoined(s); const front0 = a.y - GEOM.dims(a).d / 2; // frente = lado de y menor (mira hacia −y)
    a.models = 20; R.syncJoined(s);
    ok(Math.abs((a.y - GEOM.dims(a).d / 2) - front0) < 0.3 || withBehind, 'el borde delantero no se mueve: ' + front0.toFixed(2) + ' → ' + (a.y - GEOM.dims(a).d / 2).toFixed(2));
    eq(pairs(s), [], `sin solape tras ganar modelos (detrás: ${withBehind})`);
  }
});
