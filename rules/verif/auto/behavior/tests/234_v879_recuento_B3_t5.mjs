// v879 — Fase B3 (tramo 5): FAQ pendientes (rules/RECUENTO_CIEGO.md «Fase B3 (v879)»)
import { T, R, DATA, GEOM, ok, eq, cur, put, game, U } from '../lib3.mjs';
import { dice, diceAll, msgs, withSr } from '../lib.mjs';
const PI = Math.PI;

T('v879-torrente-duendes-atraviesa-3D6-F2-FP1', 'rules/new/faq_fof.txt p.45 (Spiteful Torrent): «Any enemy unit that moves through the template … suffers 3D6 Strength 2 hits, each with an AP of -1»', 'Torrente de Duendes: la unidad enemiga que mueve a través de la plantilla sufre 3D6 impactos F2 Penetración-1 (antes no sufría nada al atravesarla)', () => {
  const run = (own) => {
    const s = game([{ type: 'we_glade_guard', models: 10 }], [{ type: 'orc_boyz', models: 20 }], { f: ['wood', 'orcs'], phase: 'move', active: own ? 0 : 1, turn: 2 });
    const w = put(U(s, 'we_glade_guard', 0), 10, 60, 0), e = put(U(s, 'orc_boyz', 1), 36, 34, -PI / 2); cur(s);
    s.vortex = [{ x: 36, y: 28, owner: 0, src: w.id, age: 0, spell: 'spiteful_torrent' }];
    const moved = put(U(s, own ? 'we_glade_guard' : 'orc_boyz', own ? 0 : 1), own ? 36 : 36, 31, -PI / 2);
    if (own) put(e, 60, 10, 0);
    diceAll(4); const before = moved.models; const r = R.apply(s, { t: 'move', id: moved.id, x: 36, y: 27, face: -PI / 2 });
    return { r, lost: before - moved.models, log: msgs(r.events || []) };
  };
  const en = run(false); ok(en.r.ok, 'el movimiento enemigo es válido: ' + en.r.error); ok(/Torrente de Duendes alcanza a/.test(en.log), 'el Torrente impacta al enemigo que lo atraviesa: ' + en.log.slice(0, 200));
  const ow = run(true); ok(!/Torrente de Duendes alcanza a/.test(ow.log), 'la unidad del propio lanzador no sufre impactos');
});

T('v879-refuerzos-2xM-reordena', 'rules/new/faq_core.txt p.9 (Reinforcements): ningún modelo a más de 2×M del borde de entrada', 'Refuerzos: una unidad cuya profundidad supera 2×M se reordena con más modelos de frente al entrar (con aviso) y queda a ≤2×M del borde; si ya cabe no cambia', () => {
  const run = (files) => {
    const s = game([{ type: 'state_troops', models: 40 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', turn: 2, keepRes: true });
    const u = s.units.find((x) => x.owner === 0 && x.type === 'state_troops') || s.reserves.find((x) => x.type === 'state_troops');
    if (!s.reserves.includes(u)) { s.units = s.units.filter((x) => x !== u); s.reserves = [...(s.reserves || []), u]; }
    u.files = files; cur(s); const mv = DATA.UNITS.state_troops.M;
    const r = R.apply(s, { t: 'enter', id: u.id, x: 36 }); return { r, u, lim: 2 * mv, d: GEOM.dims(u).d };
  };
  const a = run(2); ok(a.r.ok, 'entra: ' + a.r.reason); ok(a.d <= a.lim + 1e-6, `profundidad ${a.d.toFixed(2)}" ≤ 2×M (${a.lim}")`); ok(a.u.files > 2, 'se reordenó a más frente'); ok(/Refuerzos \(FAQ Core p\.9\)/.test(msgs(a.r.events || [])), 'avisa al jugador');
  const b = run(8); ok(b.r.ok && b.u.files === 8, 'con 8 de frente ya cumple y no se toca');
});

T('v879-cuidado-senor-ataque-a-modelo-concreto', 'rules/new/faq_core.txt p.15 (Targeting specific models) + p.209 «Look Out, Sir!»', 'Un ataque que apunta a un modelo concreto (Cazador certero) no ignora ¡Cuidado, señor!: con 5+ modelos de tropa del mismo tipo y un 2+ el impacto lo recibe la unidad, no el personaje; con menos de 5 lo recibe el personaje', () => {
  const run = (n) => withSr('we_glade_guard', 'hawkEye', () => {
    const s = game([{ type: 'we_glade_guard', models: 10 }], [{ type: 'state_troops', models: n }, { type: 'empire_captain', models: 1 }], { f: ['wood', 'empire'], phase: 'shoot' });
    const a = put(U(s, 'we_glade_guard', 0), 36, 50, -PI / 2), t = put(U(s, 'state_troops', 1), 36, 36, PI / 2), c = U(s, 'empire_captain', 1); c.joinedTo = t.id; t.joined = [c]; c.x = t.x; c.y = t.y; cur(s);
    t.models = n; t.wounds = n * DATA.UNITS.state_troops.W; const cw = c.wounds, tm = t.models; diceAll(6); const ev = []; R.resolveShot(s, a, t, ev, { wpn: 0 });
    return { cw, c, tm, t, log: msgs(ev) };
  });
  const big = run(10); ok(/apunta a/.test(big.log) && /¡Cuidado, señor!: 0 impacto\(s\) al personaje/.test(big.log), 'con 10 modelos y 6 en el dado: ninguno al personaje: ' + big.log.slice(0, 220)); eq(big.c.wounds, big.cw, 'el personaje no pierde Heridas'); ok(/, [1-9]\d* a la unidad/.test(big.log), 'los impactos van a la unidad: ' + big.log);
  const small = run(4); ok(!/¡Cuidado, señor!:/.test(small.log), 'con 4 modelos no hay tirada de ¡Cuidado, señor!: ' + small.log); ok(/apunta a Capitán del Imperio/.test(small.log) && !/ a la unidad/.test(small.log), 'todos los impactos van al personaje: ' + small.log.slice(0, 200));
});

T('v879-datos-faq-libros', 'rules/new/faq_fof.txt, faq_rh.txt, faq_cathay.txt (datos)', 'Datos de las FAQ de libros comprobados en masa contra data.js (Ld, puntos, tamaños, bases)', () => {
  const U0 = DATA.UNITS;
  const chk = (id, o) => { const u = U0[id]; ok(!!u, id); for (const [k, v] of Object.entries(o)) eq(u[k], v, `${id}.${k}`); };
  chk('empire_general', { Ld: 10 }); chk('empire_captain', { Ld: 9 }); chk('emp_lector', { Ld: 9 }); chk('flagellants', { T: 4 });
  chk('we_glade_guard', { ppm: 10 }); chk('we_eternal', { ppm: 12 }); chk('we_dryads', { M: 6 }); chk('we_glade_riders', { ppm: 17, min: 4 }); chk('we_sisters', { ppm: 22, ward: 4 });
  chk('we_wild_riders', { ppm: 26 }); chk('we_araloth', { ppm: 150 }); chk('br_pilgrims', { ppm: 6 }); chk('br_questing', { min: 3 }); chk('br_pegasus', { ppm: 59 });
  chk('dw_rangers', { max: 20 }); chk('bm_minotaurs', { ppm: 44 }); chk('bm_centigors', { ppm: 17 }); chk('bm_dragon_ogres', { ppm: 59 }); chk('tk_guardchariot', { ppm: 49 }); chk('tk_chariot', { ppm: 41, Sv: 4 });
  chk('woc_hellcannon', { baseW: 100, baseD: 150 }); chk('woc_chieftain', { baseW: 30, baseD: 30 }); chk('woc_berserkers', { baseW: 30, baseD: 30 }); chk('woc_skinwolves', { baseW: 50, baseD: 50 }); chk('empire_knights', { baseW: 30, baseD: 60 });
  ok(U0.woc_lord_dragon.sr.includes('impetuous') && U0.woc_knights.sr.includes('counterCharge') && U0.we_dryads.sr.includes('skirmish') && U0.dw_doomseeker.sr.includes('skirmish') && U0.he_whitelions.sr.includes('furiousCharge'), 'reglas añadidas por las FAQ');
  ok(!U0.br_pegasus.sr.includes('lanceForm') && !U0.dw_doomseeker.sr.includes('character'), 'reglas borradas por las FAQ');
});
