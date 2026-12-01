// v886 — Fase B3 (tramo 12, FINAL): pruebas que EJECUTAN el caso (rules/RECUENTO_CIEGO.md «Fase B3 (v886)»)
import { T, R, DATA, GEOM, game, ok, eq, U, cur, by, all, join, msgs, diceAll, dice, asks, asked, put, engage, fight, caster, prof, charged } from '../lib3.mjs';

// Core p.169/p.220: lanza de empuje, lanza de caballería y arma de dos manos «Fight in Extra Rank»: ataque de apoyo SOLO si no se cargó; lanza arrojadiza SOLO si se cargó
T('v886-fila-extra-lanza-solo-si-no-cargo', 'Core p.220-221 (Thrusting spear / Cavalry spear / Throwing spear: supporting attack)', 'Lanzas de empuje: la segunda fila ataca si la unidad NO cargó y no ataca el turno en que cargó', () => {
  const atk = (ch) => {
    const s = game([{ type: 'state_troops', models: 20, opts: ['sp'] }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat' });
    const u = U(s, 'state_troops', 0), e = U(s, 'orc_boyz', 1); engage(s, u, e, 'front'); if (ch) charged(s, u, e); cur(s);
    return prof(s, u, e).atk;
  };
  const sin = atk(false), con = atk(true);
  ok(sin > con, `sin cargar (${sin}) tiene más Ataques que cargando (${con})`);
});

T('v886-fila-extra-lanza-arrojadiza-solo-si-cargo', 'Core p.221 (Throwing spear: can only be used during a turn in which the wielder charged; Fight in Extra Rank)', 'Lanza arrojadiza (Orcos Chicos): la segunda fila ataca con la lanza arrojadiza solo el turno en que cargó; sin cargar no hay Ataques de apoyo por la lanza', () => {
  const atk = (ch, opts) => {
    const s = game([{ type: 'orc_boyz', models: 20, opts }], [{ type: 'state_troops', models: 20 }], { f: ['orcs', 'empire'], phase: 'combat' });
    const u = U(s, 'orc_boyz', 0), e = U(s, 'state_troops', 1); engage(s, u, e, 'front'); if (ch) charged(s, u, e); cur(s);
    return prof(s, u, e).atk;
  };
  const conLanza = atk(true, ['th']), sinLanza = atk(true, []);
  ok(conLanza > sinLanza, `cargando con lanzas arrojadizas (${conLanza}) ataca con más modelos que sin ellas (${sinLanza})`);
});

T('v886-fila-extra-lanza-caballeria-solo-si-no-cargo', 'Core p.220 (Cavalry spear: cannot make a supporting attack during a turn in which it charged)', 'Lanza de caballería (Jinetes de Jabalí): la segunda fila apoya solo si no cargó (misma unidad con y sin lanza)', () => {
  const d = DATA.UNITS.boar_riders, old = d.spear;
  const atk = (ch, sp) => {
    d.spear = sp;
    const s = game([{ type: 'boar_riders', models: 12 }], [{ type: 'state_troops', models: 20 }], { f: ['orcs', 'empire'], phase: 'combat' });
    const u = U(s, 'boar_riders', 0), e = U(s, 'state_troops', 1); engage(s, u, e, 'front'); if (ch) charged(s, u, e); cur(s);
    return prof(s, u, e).atk;
  };
  try {
    ok(atk(false, true) > atk(false, false), 'sin cargar la lanza añade Ataques de apoyo: ' + atk(false, true) + ' vs ' + atk(false, false));
    eq(atk(true, true), atk(true, false), 'cargando la lanza de caballería no añade Ataques de apoyo');
  } finally { d.spear = old; }
});

const crearConAvisos = (cfg) => {
  let ans = {}, g = null; const ks = [];
  for (let k = 0; k < 60 && !g; k++) { try { g = R.createGame({ ...cfg, ackMap: { 0: true, 1: true }, ackAns: ans }); } catch (e) { if (!e.need) throw e; ks.push(e.need.k.split(':ack:')[1] || e.need.k); ans = { ...ans, [e.need.k]: 'ok' }; } }
  return { g, ks };
};
T('v886-reservas-d6-aviso-previo', 'Core p.294 (The Drakwald Forest Incident: cada unidad tira 1D6 antes de desplegar, con 1 queda en reserva)', 'Encuentro: la tirada D6 de reservas al crear la partida pide UNA ventana previa (sitio createGame:12, sin repetir por unidad) y da el mismo estado que sin avisos', () => {
  const P = DATA.PRESETS; const cfg = { seed: 5, armies: [P.empire[1000], P.orcs[1000]], factions: ['empire', 'orcs'], limit: 1000, scn: 'meet' };
  const plain = R.createGame(cfg); const { g, ks } = crearConAvisos(cfg);
  ok(g, 'createGame no termina'); ok(ks.includes('g:createGame:12'), 'falta la ventana de reservas: ' + JSON.stringify(ks));
  eq(ks.filter((k) => /createGame:1[23]$/.test(k)).length, 1, 'una sola ventana para todas las unidades');
  eq(g.rng, plain.rng, 'mismo rng'); eq(g.reserves.map((u) => u.id), plain.reserves.map((u) => u.id), 'mismas reservas con y sin avisos');
});
T('v886-lineas-de-batalla-d6-aviso-previo', 'Core p.296 (Drawn Battlelines: cada jugador tira 1D6; si alguno saca 1 ambos dejan una unidad en reserva)', 'Líneas de batalla: el par de D6 pide UNA ventana previa (createGame:14) y no cambia el resultado', () => {
  const P = DATA.PRESETS; const cfg = { seed: 4, armies: [P.empire[1000], P.orcs[1000]], factions: ['empire', 'orcs'], limit: 1000, scn: 'drawn' };
  const plain = R.createGame(cfg); const { g, ks } = crearConAvisos(cfg);
  ok(g, 'createGame no termina'); ok(ks.includes('g:createGame:14'), 'falta la ventana: ' + JSON.stringify(ks)); eq(ks.filter((k) => /createGame:1[45]$/.test(k)).length, 1);
  eq(g.drawnRoll, plain.drawnRoll, 'misma tirada'); eq(g.rng, plain.rng);
});

T('v886-por-las-filas-contacto-frontal', 'Core p.208-209 (Moving Through The Ranks: solo si el personaje NO está en la fila de combate; «characters adjacent to a fighting rank are considered to be within it»)', 'Trabada por el frente, el personaje de la fila delantera ya está en la fila de combate (toca) y NO se ofrece Moverse por las filas; por el flanco sí', () => {
  const mk = () => game([{ type: 'state_troops', models: 20 }, { type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const s = mk(), h = U(s, 'state_troops', 0), c = U(s, 'empire_captain', 0), e = U(s, 'orc_boyz', 1); join(s, c, h); engage(s, e, h, 'front'); cur(s);
  ok(R.contactSideOf(h, e) === 'F', 'contacto frontal: ' + R.contactSideOf(h, e)); ok(R.charContact(h, c, e), 'el personaje de la fila delantera toca al enemigo sin moverse');
  const o = asks(s, (x) => fight(x), [0, 1]);
  ok(!o.needs.some((n) => n.title === 'Moverse por las filas'), 'frontal: sin popup de moverse por las filas: ' + JSON.stringify(o.needs.map((n) => n.title)));
  const s2 = mk(), h2 = U(s2, 'state_troops', 0), c2 = U(s2, 'empire_captain', 0), e2 = U(s2, 'orc_boyz', 1); join(s2, c2, h2); engage(s2, e2, h2, 'flank'); cur(s2);
  ok(asks(s2, (x) => fight(x), [0, 1]).needs.some((n) => n.title === 'Moverse por las filas'), 'flanco: sí se ofrece');
});

T('v886-esquivar-persecucion-se-ofrece-siempre', 'Core p.206 (Evade: un personaje solitario puede esquivar al perseguidor)', 'Persecución que llega a un personaje solitario: se ofrece Esquivar aunque el último paso de 0,25" deje al perseguidor a menos de 0,12" (antes ~48 % de las veces no se ofrecía)', () => {
  const ofrece = (cy) => {
    const s = game([{ type: 'crossbowmen', models: 20 }, { type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 30 }], { f: ['empire', 'orcs'], phase: 'combat', active: 1 });
    const B = U(s, 'crossbowmen', 0), C = U(s, 'empire_captain', 0), A = U(s, 'orc_boyz', 1);
    put(B, 36, 14, -Math.PI / 2); put(A, 36, 10.65, Math.PI / 2); put(C, 36, cy, -Math.PI / 2); R.syncJoined(s); cur(s); diceAll(6);
    const o = asks(s, (c) => fight(c), [0, 1], (n) => (n.title === 'Esquivar' ? 'n' : n.opts?.[0]?.[0]));
    return o.needs.some((n) => n.title === 'Esquivar');
  };
  ok(ofrece(17.6), 'el perseguidor queda a 0,04" del solitario tras el último paso: se ofrece Esquivar');
  ok(ofrece(17.9), 'otra distancia de parada: se ofrece Esquivar');
});

T('v886-atrincherada-no-pierde-por-las-filas', 'FoF FAQ AJ Dwarfen Mountain Holds (Q: «Dug In» unit engaged; model that moves through the ranks → A: No lo pierde)', 'Unidad Atrincherada trabada por el flanco: al ofrecerse y aceptar Moverse por las filas, la unidad sigue Atrincherada', () => {
  const s = game([{ type: 'state_troops', models: 20 }, { type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const h = U(s, 'state_troops', 0), c = U(s, 'empire_captain', 0), e = U(s, 'orc_boyz', 1); join(s, c, h); engage(s, e, h, 'flank'); h.entrenched = true; cur(s);
  const o = asks(s, (x) => fight(x), [0, 1]);
  ok(o.needs.some((n) => n.title === 'Moverse por las filas'), 'se ofrece mover por las filas');
  ok(h.entrenched === true, 'la unidad sigue Atrincherada tras el combate con el personaje movido por las filas');
});

T('v886-corcel-del-caos-todos-los-personajes', 'RH p.58-59 Character Mounts (Chaos Steed +16: Señor, Exaltado, Aspirante, Señor Hechicero, Hechicero Exaltado) + FAQ RH (Contracarga)', 'Corcel del Caos: Exaltado, Aspirante, Señor Hechicero y Hechicero Exaltado pueden ir en corcel (+16, M7, Contracarga, Primera carga) y entran en una partida', () => {
  for (const [b, v] of [['woc_exalted', 'woc_exalted_steed'], ['woc_aspiring', 'woc_aspiring_steed'], ['woc_sorc_lord', 'woc_sorc_steed'], ['woc_ex_sorc', 'woc_exsorc_steed']]) {
    const a = DATA.UNITS[b], c = DATA.UNITS[v];
    ok(c && c.mount === true && c.ppm === a.ppm + 16 && c.M === 7, v + ' +16 pts, M7: ' + (c && c.ppm + '/' + a.ppm));
    ok(c.sr.includes('counterCharge') && c.sr.includes('firstCharge') && c.sr.includes('swiftstride'), v + ' reglas de corcel');
    ok(!!c.mountAtk && c.mountAtk.a === 1, v + ' ataque de la montura');
  }
  const s = game([{ type: 'woc_exalted_steed', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['woc', 'orcs'], phase: 'move' });
  ok(!!U(s, 'woc_exalted_steed', 0), 'se crea en partida');
});
