// v885 — Fase B3 (tramo 11): correcciones con prueba que EJECUTA el caso (rules/RECUENTO_CIEGO.md «Fase B3 (v885)»)
import { T, R, DATA, GEOM, game, ok, eq, U, cur, by, all, join, msgs, diceAll, dice, asks, asked, put, engage, fight, caster, prof, charged } from '../lib3.mjs';

T('v885-perforante-acumulativo', 'Core p.165 (Cumulative Special Rules: Armour Bane 2 + 1 = 3)', 'El Perforante (2) de Fuego de forja se suma al Perforante (1) del arma (antes se tomaba el máximo)', () => {
  const s = game([{ type: 'dw_runelord', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['dw', 'orcs'] });
  const u = U(s, 'dw_runelord', 0), e = U(s, 'orc_boyz', 1); const p = prof(s, u, e);
  eq(p.ab, 3, 'Perforante total = arma (1) + Fuego de forja (2)');
});

T('v885-sol-malvado-fp-proyectil', 'Core p.335 (Evil Sun Shinin\': improve the Armour Piercing of their weapons by 1)', 'Sol Malvado mejora en 1 el Penetración también de las armas de proyectil (rangedOf, rules.js:2371; comprobación de regresión)', () => {
  const ap = (sun) => {
    const s = game([{ type: 'emp_archers', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot' });
    const a = U(s, 'emp_archers', 0), t = U(s, 'orc_boyz', 1); put(a, 36, 40); put(t, 36, 30, Math.PI / 2); if (sun) a.fx = [{ k: 'evilsun' }]; cur(s);
    const seen = []; globalThis.__WSL = []; diceAll(6); const ev = []; R.resolveShot(s, a, t, ev, {}); return (globalThis.__WSL || []).map((x) => x.ap);
  };
  const a0 = ap(false), a1 = ap(true); ok(a0.length && a1.length, 'hay tiradas de salvación'); eq(a1[0], (a0[0] || 0) + 1, 'Penetración +1 con Sol Malvado ' + JSON.stringify([a0, a1]));
});

T('v885-plantilla-dado-dispersion-impacto', 'Core p.95 (Scatter: con «Hit!» el objeto no se mueve)', 'Convocatoria Ígnea: con «¡Impacto!» en el dado de dispersión la plantilla no se desvía (más impactos que con flecha)', () => {
  const hits = (die) => {
    const { s, w, t } = caster('he_archmage', 'state_troops', { spell: 'fiery_conv' }); w.wizLevel = 4;
    dice(6, 6, 3, 3, 3); // lanzamiento (con margen) y luego el dado de dispersión
    diceAll((n) => 1);
    globalThis.__DQ = [5, 5, 4, 4, die, 3, 3, 3, 3, 3]; diceAll(3);
    const r = R.apply(s, { t: 'cast', id: w.id, spell: 'fiery_conv', target: t.id }); const m = msgs(r.events || []);
    const x = /(\d+) impactos/.exec(m); return { n: x ? +x[1] : -1, m };
  };
  const a = hits(1), b = hits(6); ok(a.n >= 0 && b.n >= 0, 'se lanza: ' + a.m.slice(0, 200)); ok(a.n >= b.n, `Impacto (${a.n}) no menos impactos que flecha (${b.n})`);
});

T('v885-mover-por-las-filas', 'Core p.208-209 (Moving Through The Ranks / Characters In Combat)', 'Unidad trabada por el flanco: el personaje del frente no toca; se ofrece moverlo por las filas; al aceptar toca y ataca; al terminar el combate vuelve', () => {
  const s = game([{ type: 'state_troops', models: 20 }, { type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const h = U(s, 'state_troops', 0), c = U(s, 'empire_captain', 0), e = U(s, 'orc_boyz', 1); join(s, c, h); engage(s, e, h, 'flank'); cur(s);
  ok(!R.charContact(h, c, e), 'antes de moverse por las filas el personaje no toca al enemigo');
  ok(R.contactSideOf(h, e) !== 'F', 'el contacto es por un flanco: ' + R.contactSideOf(h, e));
  c.thru = { e: e.id }; R.syncJoined(s); cur(s);
  ok(R.charContact(h, c, e), 'tras moverse por las filas toca al enemigo');
  ok(!R.rearChars(h).includes(c), 'ya está en la fila de combate');
  put(e, 5, 5); R.syncJoined(s); ok(!c.thru, 'al dejar de estar trabada la unidad vuelve a su posición (thru borrado)');
});

T('v885-mover-por-las-filas-popup', 'Core p.208-209 + preferencia de popup en el momento', 'Al elegir el combate el motor pregunta (popup) si el personaje se mueve por las filas', () => {
  const s = game([{ type: 'state_troops', models: 20 }, { type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const h = U(s, 'state_troops', 0), c = U(s, 'empire_captain', 0), e = U(s, 'orc_boyz', 1); join(s, c, h); engage(s, e, h, 'flank'); cur(s);
  const o = asks(s, (c) => fight(c), [0, 1]);
  ok(o.needs.some((n) => n.title === 'Moverse por las filas'), 'popup «Moverse por las filas»: ' + JSON.stringify(o.needs.map((n) => n.title)));
});

T('v885-rasgo-posicion-defendida', 'Core p.287 (Property Damage: feature in a well-defended position)', 'Existe la opción de rasgo especial en posición bien defendida (zona del jugador 2)', () => {
  const s = R.createGame({ seed: 7, armies: [[{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }]], factions: ['empire', 'orcs'], limit: 4000, scn: 'glory', sec: 'featp' });
  ok(s && s.terrain.some((t) => t.special && t.monument), 'monumento en la mesa');
  const f = s.terrain.find((t) => t.special && t.monument), z = s.zones[1]; ok(f.x >= z.x0 && f.x <= z.x1 && f.y >= z.y0 && f.y <= z.y1, `dentro de la zona del defensor: ${f.x},${f.y}`);
});

T('v885-campeon-equipo-distinto-elige-arma-aparte', 'Core p.213 (More Than One Combat Weapon: champion equipped differently chooses separately) + FAQ Core p.213', 'El campeón con arma mágica y lanza elige su arma en un popup propio, distinto del de la unidad', () => {
  const s = game([{ type: 'empire_knights', models: 5 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const k = U(s, 'empire_knights', 0), e = U(s, 'orc_boyz', 1); k.champ = true; k.champItems = ['sword_battle']; engage(s, k, e, 'front'); charged(s, k, e, 6); cur(s);
  const o = asks(s, (c) => fight(c), [0, 1], (n) => n.opts[0][0]);
  const w = o.needs.filter((n) => n.title === 'Arma mágica'); ok(w.length >= 1, 'popup de arma: ' + JSON.stringify(o.needs.map((n) => n.title + '|' + n.msg.slice(0, 40))));
  ok(w.some((n) => /Campeón de/.test(n.msg)), 'el popup del campeón nombra al campeón: ' + w.map((n) => n.msg.slice(0, 60)).join(' / '));
  ok(o.s.units.find((u) => u.id === k.id).champPick, 'queda su elección propia (champPick)');
});

T('v885-colocacion-alterna-terreno', 'Core p.268 (Placing Terrain / How Much Terrain? / The Size Of Things)', 'Colocación alterna: 6 elementos en 72", pesos 1/2/3 por tamaño, no a <12" del centro ni de un elemento del rival, rasgo especial a ≤12" del centro; la IA coloca legal', () => {
  const A = R.TERRAIN_ALT; eq(A.count(72), 6, 'un elemento por 12"'); eq([A.weight({ w: 6, h: 3 }), A.weight({ w: 10, h: 3 }), A.weight({ w: 13, h: 3 })], [1, 2, 3], 'pesos');
  R.setTable(72, 48);
  ok(A.check([], { kind: 'forest', w: 6, h: 4, x: 36, y: 24 }, 0), 'en el centro no vale');
  ok(!A.check([], { kind: 'forest', w: 6, h: 4, x: 10, y: 8 }, 0), 'lejos del centro vale');
  ok(!A.check([], { kind: 'ruin', w: 5, h: 5, x: 36, y: 24, special: true }, 0), 'rasgo especial en el centro vale');
  const rival = { kind: 'hill', w: 6, h: 4, x: 10, y: 8, by: 1 };
  ok(A.check([rival], { kind: 'forest', w: 6, h: 4, x: 20, y: 8 }, 0), 'a menos de 12" de un elemento del rival no vale');
  ok(!A.check([{ ...rival, by: 0 }], { kind: 'forest', w: 6, h: 4, x: 20, y: 8 }, 0), 'junto a un elemento propio sí');
  ok(A.check([], { kind: 'forest', w: 14, h: 4, x: 10, y: 8 }, 0), 'más de 12" de lado: no es un elemento');
  let q = 7; const rg = () => { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; return q / 4294967296; };
  const T0 = [{ kind: 'hill', w: 6, h: 4, x: 10, y: 8, by: 0 }]; const p = A.aiPlace(T0, 1, [{ kind: 'forest', w: 8, h: 6 }, { kind: 'hill', w: 7, h: 5 }], rg);
  ok(p && !A.check(T0, p, 1), 'la IA coloca en un sitio legal');
});

T('v885-carga-de-apoyo-requiere-contacto', 'Core p.283 (Supporting Charge: contra una unidad enemiga que cargó hasta el contacto con su unidad regimental; al final de los Movimientos de carga)', 'La Carga de apoyo del destacamento solo se hace si la unidad enemiga llegó a contacto con la regimental, y al terminar los Movimientos de carga', () => {
  const mk = () => {
    const s = game([{ type: 'state_troops', models: 20 }, { type: 'crossbowmen', models: 8, reg: 'state_troops' }], [{ type: 'orc_boyz', models: 20 }, { type: 'orc_boyz', models: 5 }], { f: ['empire', 'orcs'], phase: 'move', active: 1, join: false });
    const p = U(s, 'state_troops', 0), d = U(s, 'crossbowmen', 0), [o, o2] = all(s).filter((u) => u.type === 'orc_boyz'); put(p, 36, 24, -Math.PI / 2); put(d, 36 + GEOM.dims(p).w / 2 + GEOM.dims(d).w / 2 + 1, 24, -Math.PI / 2); put(o2, 6, 6, Math.PI / 2); return { s, p, d, o, o2 };
  };
  const go = (touch) => { const { s, p, d, o, o2 } = mk(); if (touch) engage(s, o, p, 'front'); else put(o, 36, 10, Math.PI / 2); d.suppCharge = o.id; o.charged = true; cur(s); diceAll(4); const ev = []; const r = R.apply(s, { t: 'move', id: o2.id, x: o2.x, y: o2.y + 1, face: o2.face }); return { m: msgs(r.events || []), r }; };
  const a = go(true), b = go(false); ok(/Carga de apoyo contra/.test(a.m), 'con contacto: carga de apoyo (al empezar los movimientos restantes): ' + a.m.slice(0, 200)); ok(!/Carga de apoyo contra/.test(b.m), 'sin contacto con la regimental: no carga');
});

T('v885-fanatico-sitio-legal', 'FAQ RH O&G («Provided they can be placed within 3" of their concealing unit and not touching the bases of any other models»)', 'El Fanático se suelta a ≤3" de la unidad y sin tocar a otros modelos, incluso con la unidad trabada', () => {
  const s = game([{ type: 'night_gobs', models: 20, opts: ['f2'] }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'move' });
  const u = U(s, 'night_gobs', 0), e = U(s, 'state_troops', 1); engage(s, e, u, 'front'); cur(s);
  const p = R.fanPlace(s, u, u.face); ok(p, 'hay sitio'); const near = (P) => Math.min(...P.map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
  const gap = (g) => { const c = GEOM.corners(g); let m = 1e9; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], vx = b.x - a.x, vy = b.y - a.y, k = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy || 1))); m = Math.min(m, Math.hypot(a.x + k * vx - p.x, a.y + k * vy - p.y)); } return m; };
  ok(gap(u) <= 3.5 && gap(u) >= 0.55, 'a ≤3" de su unidad: ' + gap(u).toFixed(2)); ok(gap(e) >= 0.55, 'sin tocar al enemigo: ' + gap(e).toFixed(2));
});

T('v885-fanatico-continua-hasta-hueco', 'RH p.26 Fanatic Movement («Continue to move it in the same direction until it can be placed … not touching the bases of any other models») + FAQ RH', 'Un Fanático que acaba su movimiento sobre una unidad sigue en línea recta hasta quedar libre', () => {
  const s = game([{ type: 'night_gobs', models: 20, opts: ['f1'] }], [{ type: 'state_troops', models: 30 }], { f: ['orcs', 'empire'], phase: 'move' });
  const u = put(U(s, 'night_gobs', 0), 36, 40), e = put(U(s, 'state_troops', 1), 36, 20, Math.PI / 2); cur(s);
  const F = { owner: 0, x: 36, y: 31, dead: false }; s.fanatics = [F]; const D2 = GEOM.dims(e); dice(1, 2, 3, 3, 3); diceAll(3);
  const ev = []; R.compulsoryMoves(s, ev); // 3D6 fijos no aplica: el Fanático se mueve 2D6 en una dirección al azar; se comprueba solo el invariante final
  const t = all(s).filter((x) => x.models > 0).every((x) => { if (F.dead) return true; const dx = F.x - x.x, dy = F.y - x.y, c = Math.cos(x.face), sn = Math.sin(x.face), dm = GEOM.dims(x); return !(Math.abs(dx * c + dy * sn) <= dm.d / 2 + 0.5 && Math.abs(-dx * sn + dy * c) <= dm.w / 2 + 0.5); });
  ok(t, 'el Fanático vivo no acaba tocando las peanas de ninguna unidad: ' + JSON.stringify(F));
});
