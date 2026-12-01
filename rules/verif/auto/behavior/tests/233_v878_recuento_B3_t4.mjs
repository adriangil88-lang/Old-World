// v878 — Fase B3 (tramo 4): reverificación ciega de lo heredado de Core + FAQ (rules/RECUENTO_CIEGO.md «Fase B3 (v878)»)
import { T, R, DATA, GEOM, ok, eq, cur, put, game, U } from '../lib3.mjs';
import { dice, diceAll } from '../lib.mjs';
const SRC = 'rules/core.txt p.272 (Proximity), p.273 (Arcane Monolith / Monument of Glory); v878, rules/RECUENTO_CIEGO.md «Fase B3» tramo 4';
const mk = () => { const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); return s; };

T('v878-proximidad-distancia-real-no-centro-a-centro', SRC, 'Proximidad (p.272): «within 6"» se mide de la huella de la unidad al elemento; con el frente hacia el elemento cuenta la profundidad, no el ancho', () => {
  const s = mk(); const u = put(U(s, 'state_troops', 0), 30, 24, 0); put(U(s, 'orc_boyz', 1), 60, 5, 0); cur(s);
  const d = GEOM.dims(u);
  // el elemento de 3"x3" a una distancia real (borde a borde) de 5,5" delante del frente de la unidad
  const gap = (g) => ({ id: 'm', x: 30 + d.d / 2 + g + 1.5, y: 24, w: 3, h: 3 });
  ok(R.herdCtl(s, gap(5.5)) === u, 'a 5,5" reales: la controla');
  ok(R.herdCtl(s, gap(6.3)) === null, 'a 6,3" reales: nadie la controla (el cálculo antiguo, centro a centro menos medio ancho, la daba por controlada)');
  // con el flanco ancho hacia el elemento (unidad girada 90°) la misma posición del centro queda MÁS cerca
  u.face = Math.PI / 2; cur(s);
  const dd = GEOM.dims(u); const e2 = { id: 'm', x: 30 + dd.w / 2 + 5.5 + 1.5, y: 24, w: 3, h: 3 };
  ok(R.herdCtl(s, e2) === u, 'girada: a 5,5" reales del flanco, la controla');
});
T('v878-proximidad-empate-disputada', SRC, 'Proximidad (p.272): dos unidades enemigas a la misma distancia real → disputado; la más cercana manda', () => {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'state_troops', models: 20 }], { f: ['empire', 'orcs'], phase: 'move' });
  const a = put(s.units.find((x) => x.owner === 0 && x.type === 'state_troops'), 20, 20, 0), b = put(s.units.find((x) => x.owner === 1 && x.type === 'state_troops'), 20, 28, 0); cur(s);
  const H = { id: 'm', x: 20, y: 24, w: 2, h: 2 };
  eq(R.herdCtl(s, H), null, 'misma distancia real: disputado');
  b.y = 28.6; cur(s);
  ok(R.herdCtl(s, H) === a, 'la más cercana controla');
  b.y = 24 + 1 + 6.5 + GEOM.dims(b).w / 2; a.y = 24 - 1 - 6.5 - GEOM.dims(a).w / 2; cur(s);
  eq(R.herdCtl(s, H), null, 'a más de 6" reales ninguna controla');
});
T('v878-datos-faq-libros-muestra', 'rules/new/faq_core.txt + FAQ de libros (RECUENTO_CIEGO.md «Fase B3 (v878)»)', 'Valores de datos de las FAQ de libros comprobados contra data.js (cobertura ciega: puntos, Ld, tamaños y reglas)', () => {
  const { UNITS: Un, ITEMS: It, SPELLS: Sp } = DATA;
  const pt = (id) => Un[id].ppm;
  eq([It.ct_weijin.cost, It.ct_icon.cost, It.ct_maw.cost, It.ct_seal.cost], [60, 45, 50, 35], 'C12/C13/C16/C23 puntos de objetos de Cathay');
  eq([It.ct_ringjet.boundSpell, It.ct_ringjet.boundPL, It.ct_mask.boundSpell, It.ct_mask.boundPL], ['unquiet', 1, 'plague_rust', 1], 'C17/C22 hechizos ligados');
  eq(Un.ct_lanterns.T, 4, 'C02 Resistencia 4 de la Linterna Celeste');
  ok(!Un.ct_lanterns.sr.includes('unbreakable') && Un.ct_lanterns.sr.includes('flammable'), 'C04 Inflamable y no Inquebrantable');
  eq([Un.dw_rangers.min, Un.dw_rangers.max], [5, 20], 'F05 Rangers 5-20'); ok(Un.dw_hammerers.sr.includes('gromrilArm'), 'F06 Martilladores con armadura de gromril');
  eq([Un.emp_general_griffon.Ld, Un.emp_lector.Ld, Un.emp_priest.Ld, Un.emp_hulric.Ld, Un.emp_ulric.Ld], [10, 9, 8, 9, 8], 'F11/F13 Ld');
  ok(Un.state_troops.sr.includes('horde') && Un.state_veterans.sr.includes('horde'), 'F15 Horda a Tropas Estatales y Veteranas');
  eq([Un.greatswords.S, Un.flagellants.T], [4, 4], 'F16/F17'); ok(!Un.emp_general_igriffon.sr.includes('twoHeads'), 'F19 sin Dos cabezas');
  eq([pt('br_pilgrims'), Un.br_pilgrims.min, Un.br_pilgrims.max, Un.br_questing.min, pt('br_pegasus')], [6, 5, 30, 3, 59], 'F24/F25/F26'); ok(!Un.br_pegasus.sr.includes('lanceForm'), 'F26 sin Formación en Lanza');
  eq([pt('we_glade_guard'), pt('we_eternal'), Un.we_dryads.M, pt('we_glade_riders'), Un.we_glade_riders.min, pt('we_sisters'), pt('we_wild_riders'), pt('we_araloth')], [10, 12, 6, 17, 4, 22, 26, 150], 'F33-F40, F57');
  ok(Un.he_whitelions.sr.includes('furiousCharge'), 'F43 Carga furiosa de los Leones Blancos'); ok(!Un.we_orion.sr.includes('fear'), 'F55 Orión sin Miedo');
  ok(Un.dw_doomseeker.sr.includes('skirmish'), 'F48 Buscadores de fatalidad: Escaramuzadores'); eq(Un.emp_hans.Ld, 10, 'F50 Hans Ld 10'); ok(!Un.teutogen.sr.includes('guardiansTemple'), 'F51');
  eq([Sp.burning_gaze.cv, Sp.flock_doom.cv, Sp.forest_walker.cv, Sp.hand_khaine.cv, Sp.anvil_oath.cv, Sp.anvil_hearth.cv], [9, 8, 9, 7, 8, 8], 'F02/F04/F30/F42/F45 CV');
});
T('v878-terreno-12-pulgadas-del-rival-y-del-centro', 'rules/core.txt p.268 (Placing Terrain); b2-011', 'Colocación de terreno: ningún elemento a menos de 12" de uno del rival ni del centro de la mesa (300 semillas)', () => {
  const zones = [{ x0: 9, y0: 36, x1: 63, y1: 48 }, { x0: 9, y0: 0, x1: 63, y1: 12 }];
  const gapR = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), Math.max(0, Math.abs(a.y - b.y) - (a.h + b.h) / 2));
  let n6 = 0;
  for (let seed = 1; seed <= 300; seed++) {
    let q = (seed * 2654435761 + 12345) >>> 0; const rg = () => { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; return q / 4294967296; };
    const t = R.genTerrain(rg, zones, null, null, null); if (t.length >= 6) n6++;
    for (const a of t) { ok(gapR(a, { x: 36, y: 24, w: 0, h: 0 }) >= 12 - 1e-6, `semilla ${seed}: a menos de 12" del centro`); for (const b of t) if (a.by === 0 && b.by === 1) ok(gapR(a, b) >= 12 - 1e-6, `semilla ${seed}: elementos de jugadores distintos a menos de 12" (${gapR(a, b).toFixed(1)})`); }
  }
  ok(n6 > 100, 'la regla no vacía la mesa: ' + n6 + ' de 300 semillas con 6 elementos');
});
// Volar (X) (Core p.170): «May end their movement in terrain, but will suffer its effects if they do»
const flyMove = (terr, endY, o = {}) => {
  const s = game([{ type: o.ty || 'we_warhawks', models: 3 }], [{ type: 'orc_boyz', models: 10 }], { f: [o.fa || 'wood', 'orcs'], phase: 'move', terrain: terr });
  const u = put(U(s, o.ty || 'we_warhawks', 0), 36, o.ty ? endY + 5 : 33, -Math.PI / 2); put(U(s, 'orc_boyz', 1), 60, 6, Math.PI / 2); cur(s);
  const W0 = u.wounds, M0 = u.models; dice(1, 1, 1, 1, 1, 1); diceAll(1);
  const r = R.apply(s, { t: 'move', id: u.id, x: 36, y: endY, face: -Math.PI / 2 }); return { s, u, r, lost: (M0 - u.models) + (W0 - u.wounds) };
};
T('v878-volar-acaba-en-terreno-peligroso-sufre-el-chequeo', 'rules/core.txt p.170 (Fly (X)) + p.135 (Dangerous Terrain)', 'Volar: pasar por encima de un terreno peligroso no cuesta nada, pero acabar el movimiento en él sí (chequeo por modelo)', () => {
  const over = flyMove([{ id: 'dz', kind: 'swamp', danger: true, x: 36, y: 26.5, w: 20, h: 1 }], 24, { ty: 'de_harpies', fa: 'de' });
  ok(over.r.ok, 'mueve: ' + over.r.error); eq(over.lost, 0, 'pasa por encima sin chequeo');
  const onto = flyMove([{ id: 'dz', kind: 'swamp', danger: true, x: 36, y: 24, w: 20, h: 8 }], 24, { ty: 'de_harpies', fa: 'de' });
  ok(onto.r.ok, 'mueve: ' + onto.r.error); ok(onto.lost > 0, 'acaba dentro: los modelos que sacan 1 pierden una Herida (' + onto.lost + ')');
});
T('v878-volar-acaba-en-terreno-dificil-alterada', 'rules/core.txt p.170 (Fly (X)) + p.101 (Difficult Terrain)', 'Volar: acabar el movimiento con ≥25 % en terreno difícil deja a la unidad Alterada; pasar por encima no', () => {
  const over = flyMove([{ id: 'f1', kind: 'forest', x: 36, y: 26.5, w: 20, h: 1 }], 24, { ty: 'de_harpies', fa: 'de' });
  ok(over.r.ok, 'mueve: ' + over.r.error); ok(!over.u.disrupted, 'pasar por encima: no Alterada');
  const onto = flyMove([{ id: 'f1', kind: 'forest', x: 36, y: 24, w: 20, h: 8 }], 24, { ty: 'we_dryads', fa: 'wood' });
  ok(onto.r.ok, 'mueve: ' + onto.r.error);
  // arpías: Orden abierto/escaramuza no se Altera; se comprueba con una unidad de Orden cerrado voladora
  const cl = Object.values(DATA.UNITS).find((d) => d.sr.includes('flyer') && d.sr.includes('closeOrder') && !d.sr.includes('skirmish') && d.cat !== 'char' && d.cat !== 'mach' && d.min >= 1 && !d.sr.includes('ethereal') && !d.sr.includes('chariot'));
  if (cl) { const F = cl.faction === 'merc' ? 'empire' : cl.faction; const a = flyMove([{ id: 'f1', kind: 'forest', x: 36, y: 24, w: 20, h: 8 }], 24, { ty: cl.id, fa: F }); ok(a.u.disrupted === true, `${cl.id} acaba en bosque: Alterada`); const b = flyMove([{ id: 'f1', kind: 'forest', x: 36, y: 26.5, w: 20, h: 1 }], 24, { ty: cl.id, fa: F }); ok(!b.u.disrupted, `${cl.id} pasa por encima: no Alterada`); }
  else ok(!!DATA.UNITS.we_warhawks, 'sin unidad voladora de Orden cerrado en los datos');
});
