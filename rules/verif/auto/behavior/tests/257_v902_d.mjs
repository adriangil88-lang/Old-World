// v902 — Fase D (auditoría INVERSA motor → fuente): objetos, hechizos y saberes, escenarios y reglas de partida que el motor expone al jugador.
// Cada fila es una sonda de rules/recuento/d_*.mjs que lee el data.js/rules.js REAL y el texto de la fuente (o su PDF); si se revierte una corrección o un dato la sonda falla y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok, game, U, cur, R, DATA } from '../lib3.mjs';
process.env.D_OUT = path.join(os.tmpdir(), 'd_257.tsv');
process.env.D_RESET = '1';
const L = await import('../../../../recuento/d_lib.mjs');
await import('../../../../recuento/run_d.mjs');
const SP = await import('../../../../recuento/d_spells.mjs');
const rows = L.rows;
const cat = (c) => rows.filter((r) => r.categoria === c);
T('v902-d-sin-defectos-abiertos', 'rules/recuento/d_veredictos.tsv', 'Ninguna fila de la Fase D queda como DEFECTO_ABIERTO; todo OK/DEFECTO es «ejecutado» (sonda que lee el dato real y falla al revertir); SIN_FUENTE explicada; toda fila trae archivo:línea del motor.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => r.veredicto === 'SIN_FUENTE').every((r) => r.nota && r.nota.length > 20), 'SIN_FUENTE explicada con la búsqueda');
  const q = rows.filter((r) => /:\?/.test(r.motor)).map((r) => r.id + ' ' + r.motor); ok(q.length === 0, 'motor sin archivo:línea: ' + q.join(' | '));
  ok(rows.every((r) => !/REVERT NO DETECTADO/.test(r.metodo)), 'toda sonda de dato falla al revertir');
  const pr = rows.filter((r) => r.veredicto === 'PARCIAL'); ok(pr.every((r) => r.categoria === 'escenario' && r.nota.length > 10), 'PARCIAL solo en cotas de mapa no contrastadas: ' + pr.map((r) => r.id).join(','));
});
T('v902-d-filas-por-categoria', 'rules/recuento/d_veredictos.tsv', 'Mínimo de filas por categoría: objetos 695, hechizos 152, saberes 37, escenarios 45, reglas de partida 10.', () => {
  for (const [c, n] of [['objeto', 695], ['hechizo', 152], ['saber', 37], ['escenario', 45], ['regla', 10]]) ok(cat(c).length >= n, `${c}: ${cat(c).length} filas (mínimo ${n})`);
  ok(cat('objeto').length === Object.values(DATA.ITEMS).filter((i) => !i.scr).length, 'una fila por cada objeto de ITEMS');
  ok(cat('hechizo').length === Object.values(SP.ALL).filter((x) => !x.incant).length, 'una fila por cada hechizo de SPELLS*');
  ok(cat('escenario').length === Object.keys(R.SCENARIOS).length, 'una fila por cada escenario de SCENARIOS');
});
T('v902-d-defectos-corregidos', 'rules/recuento/d_veredictos.tsv', 'Cada defecto corregido (DEFECTO) lleva CORREGIDO v902 en la nota y una sonda ejecutada.', () => {
  const d = rows.filter((r) => r.veredicto === 'DEFECTO'); ok(d.length >= 2, `${d.length} defectos corregidos`);
  ok(d.every((r) => /CORREGIDO v902/.test(r.nota) && /^ejecutado/.test(r.metodo)), 'todo DEFECTO lleva CORREGIDO y método ejecutado');
});
// Defecto 1 y 2: el orden de la tabla D6 de los saberes (la fuente numera «N. Nombre»)
T('v902-d-tabla-elementalismo', 'app/js/data.js LORES.elementalism', 'Core p.327: «5. Wind Blast, 6. Travel Mystical Pathway» (antes la tabla D6 los tenía invertidos).', () => {
  const P = DATA.LORES.elementalism.pool; ok(P[4] === 'wind_blast' && P[5] === 'mystic_path', P.join(','));
  const bad = SP.loreProbe('elementalism', { ...DATA.LORES.elementalism, pool: [...P.slice(0, 4), P[5], P[4]] }); ok(bad.iss.some((x) => /orden/.test(x)), 'la sonda detecta el orden invertido (revert)');
  ok(SP.loreProbe('elementalism').iss.length === 0, 'el orden real coincide con la fuente');
});
T('v902-d-tabla-waaagh', 'app/js/data.js LORES.waaagh', 'Core p.335: «1. Vindictive Glare, 2. Hand of Mork (or Gork)» (antes invertidos).', () => {
  const P = DATA.LORES.waaagh.pool; ok(P[0] === 'glare' && P[1] === 'hand_gork', P.join(','));
  const bad = SP.loreProbe('waaagh', { ...DATA.LORES.waaagh, pool: [P[1], P[0], ...P.slice(2)] }); ok(bad.iss.some((x) => /orden/.test(x)), 'la sonda detecta el orden invertido (revert)');
  ok(SP.loreProbe('waaagh').iss.length === 0, 'el orden real coincide con la fuente');
});
T('v902-d-tablas-d6-todas', 'app/js/data.js LORES', 'Todas las tablas D6 de 6 hechizos coinciden con la numeración de la fuente y marcan su firma como «Signature Spell».', () => {
  for (const id of Object.keys(DATA.LORES)) { const L0 = DATA.LORES[id]; if (L0.pool.length < 6) continue; const r = SP.loreProbe(id); ok(r.iss.length === 0, id + ': ' + r.iss.join('; ')); }
});
T('v902-d-foetid-faq', 'app/js/data.js foetid_whirl', 'FAQ RH p.45: el Remolino Fétido hace D3+3 impactos de F4 con Penetración −3 (el libro AJ decía −2): FAQ > libro.', () => { const sp = DATA.SPELLS.foetid_whirl; ok(sp.vx.ap === 3 && sp.vx.S === 4 && sp.vx.hits === 'D3+3', JSON.stringify(sp.vx)); });
T('v902-d-vl-faq', 'app/js/data.js SPELLS', 'Los 35 Valores de Lanzamiento de las erratas de FAQ (Core, FoF, RH) están en el motor.', () => { let n = 0; for (const id of Object.keys(SP.FAQ_CV)) { ok(!!SP.faqRef(id), id + ' sin línea de FAQ'); ok(DATA.SPELLS[id].cv === SP.FAQ_CV[id][2], `${id}: VL ${DATA.SPELLS[id].cv} ≠ FAQ ${SP.FAQ_CV[id][2]}`); n++; } ok(n >= 30, 'erratas de VL comprobadas: ' + n); });
// Hueco C8 (b): los objetos mágicos con svb. Los yelmos «pueden llevarse con otra armadura» (Core p.340, Yelmo Deslumbrante: «May be worn with other armour»); los escudos mágicos sustituyen al escudo mundano.
T('v902-d-svb-yelmo-escudo', 'Core p.340 «Magic Armour» + Bedazzling Helm', 'Un yelmo mágico se suma al escudo de la opción normal (Sv 4 → 3), un escudo mágico lo sustituye (sigue en 4+).', () => {
  const mk = (items) => { const s = game([{ type: 'ct_gatemaster', models: 1, opts: [], items }], [{ type: 'orc_boyz', models: 10 }], { f: ['ct', 'orcs'], phase: 'combat' }); cur(s); return R.svOf(U(s, 'ct_gatemaster', 0)); };
  const base = mk([]); ok(mk(['bedazzling']) === base - 1, `yelmo: ${mk(['bedazzling'])} vs base ${base}`); ok(mk(['ct_nangau']) === base, `escudo mágico sustituye: ${mk(['ct_nangau'])} vs base ${base}`);
  ok(mk(['bm_helm']) === base - 1, 'Yelmo del Valor se suma: ' + mk(['bm_helm']));
});
// Hueco C8 (c): la mesa de las Piedras crece también en anchura (sc_waystones.txt:32-34 «If possible, the width … should also be increased … each side’s deployment zone extended accordingly»)
T('v902-d-mesa-piedras', 'sc_waystones.txt:26-34', 'Piedras con 4.000 puntos: mesa de 108"x72" (3:2) y zonas proporcionales al mapa (atacante 18" a todo lo ancho; defensor 27" de fondo con 9" de margen lateral); con 2.000 puntos sigue 72"x48" (atacante 12" a todo lo ancho; defensor 18" de fondo y 6" de margen: mapa del PDF).', () => {
  const A = (t, n) => ({ type: t, models: n, items: [], opts: [] });
  const g = (limit) => R.createGame({ seed: 3, armies: [[A('he_spearmen', 10)], [A('woc_warriors', 10)]], factions: ['he', 'woc'], limit, scn: 'waystones' });
  const a = g(4000), b = g(2000);
  ok(a.tw === 108 && a.th === 72 && (Math.abs(a.zones[0].y1 - a.zones[0].y0 - 18) < 0.01 && a.zones[0].x0 === 0 && a.zones[0].x1 === 108 && Math.abs(a.zones[1].y1 - a.zones[1].y0 - 27) < 0.01 && a.zones[1].x0 === 9 && a.zones[1].x1 === 99), JSON.stringify([a.tw, a.th, a.zones]));
  ok(b.tw === 72 && b.th === 48 && (Math.abs(b.zones[0].y1 - b.zones[0].y0 - 12) < 0.01 && b.zones[0].x0 === 0 && b.zones[0].x1 === 72 && Math.abs(b.zones[1].y1 - b.zones[1].y0 - 18) < 0.01 && b.zones[1].x0 === 6 && b.zones[1].x1 === 66), JSON.stringify([b.tw, b.th, b.zones]));
  ok(a.ways.every((w) => w.y === a.th / 2), 'las piedras siguen en la línea central');
});
for (const r of rows.filter((x) => ['OK', 'DEFECTO', 'PARCIAL', 'DEFECTO_ABIERTO'].includes(x.veredicto))) T(`v902-d-${r.id}`, r.motor, r.entrada.slice(0, 190), () => { ok(r.veredicto === 'OK' || r.veredicto === 'DEFECTO' || r.veredicto === 'PARCIAL', `${r.id}: ${r.veredicto} ${r.nota.slice(-150)}`); });
