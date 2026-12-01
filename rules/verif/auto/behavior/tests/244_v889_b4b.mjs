// v889 — Fase B4b (cierre de B4): pruebas que EJECUTAN el caso (rules/RECUENTO_CIEGO.md «Fase B4b (v889)»)
import { T, R, DATA, GEOM, game, ok, eq, U, cur, by, all, put, engage, charged, diceAll, asks, fight, pair, withLd, withoutSr, shotOf, msgs, Us } from '../lib3.mjs';
import { dice } from '../lib.mjs';


T('v889-c2070-paso-al-frente-en-disparo', 'Core p.146 «Stepping Forward»: «a model cannot make any form of attack (shooting or combat) during a phase in which it stepped forward»', 'Los modelos que dan un paso al frente por bajas sufridas en la fase de Disparo antes de disparar no disparan (menos tiros)', () => {
  const n = (lost) => { const s = game([{ type: 'crossbowmen', models: 20 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot' }); const a = put(U(s, 'crossbowmen', 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 20, Math.PI / 2); cur(s); a.phaseStart = 20; a.models = 20 - lost; diceAll(1); return shotOf(s, a, t).n; };
  const base = n(0), perd = n(3);
  ok(base > 0, 'sin bajas dispara la fila delantera');
  eq(base - perd, 3, 'con 3 bajas previas en la fase, 3 tiradores menos');
});

T('v889-c3154-tragar-entero-ghorgon', 'rh.txt:4731-4744 Tragar entero + Core p.143 «Instant Kills» (sin salvaciones, las Heridas del modelo son irrelevantes)', 'El Ghorgon trabado con infantería regular nomina Tragar entero en Mando: si la unidad falla el test de Iniciativa pierde un modelo entero y el Ghorgon recupera 1 Herida; si lo supera no pasa nada; solo una vez por turno', () => {
  const mk = () => { const s = game([{ type: 'bm_ghorgon', models: 1 }], [{ type: 'state_troops', models: 20 }], { f: ['bm', 'empire'], phase: 'strategy' }); const g = U(s, 'bm_ghorgon', 0), t = U(s, 'state_troops', 1); engage(s, g, t, 'front'); g.wounds = 3; cur(s); return { s, g, t }; };
  { const { s, g, t } = mk(); const m0 = t.models; diceAll(6); const r = R.apply(s, { t: 'swallow', id: g.id, target: t.id }); ok(r.ok, 'acción válida: ' + (r.err || ''));
    eq(by(s, t).models, m0 - 1, 'un modelo menos (6 siempre falla el test)'); eq(by(s, g).wounds, 4, 'recupera 1 Herida'); ok(!R.apply(s, { t: 'swallow', id: g.id, target: t.id }).ok, 'solo una vez por turno'); }
  { const { s, g, t } = mk(); const m0 = t.models; diceAll(1); R.apply(s, { t: 'swallow', id: g.id, target: t.id }); eq(by(s, t).models, m0, 'supera el test: sin bajas'); eq(by(s, g).wounds, 3, 'sin curación'); }
  { const { s, g, t } = mk(); t.type; const d = DATA.UNITS.state_troops, old = d.W; d.W = 3; try { t.wounds = 3 * t.models; const m0 = t.models; diceAll(6); R.apply(s, { t: 'swallow', id: g.id, target: t.id }); eq(by(s, t).models, m0 - 1, 'un modelo entero con W3 (sus Heridas son irrelevantes)'); } finally { d.W = old; } }
});

// ---- C4-027: Ceder terreno (Core p.155) ----
const cede = (extra, extra0) => { // l (goblins, Ld alto) pierde el combate contra w y cede terreno; extra(s, w, l) añade más enemigos
  let out = null;
  withLd('goblins', 12, () => {
    const { s, w, l } = pair('orc_boyz', { models: 15 }, 'goblins', { models: 8 }, { extra0, setup: (s2, w2, l2) => extra && extra(s2, w2, l2) });
    diceAll(2); const x0 = l.x, y0 = l.y; const o = asks(s, (c) => { c.askMode.ack = { 0: true, 1: true }; return fight(c); }, [0, 1], (n) => n.opts?.[0]?.[0], 80); const lu = by(o.s, l);
    out = { o, d: Math.hypot(lu.x - x0, lu.y - y0), lu, x0, y0, txt: msgs(o.r) };
  });
  return out;
};
T('v889-c4027-ceder-terreno-normal', 'Core p.155 Give Ground: «moves 2" directly away from the enemy unit or units that caused it to Give Ground»', 'Control: sin rodear, la unidad perdedora cede 2"', () => {
  const r = cede(); ok(/cede terreno/.test(r.txt), 'cede terreno: ' + r.txt.slice(-200)); ok(r.d > 1.5 && r.d < 2.5, 'se mueve ~2": ' + r.d);
});
T('v889-c4027-rodeada-no-cede', 'Core p.155 «Surrounded»: «a losing unit is unable to break contact with one or more of the enemy units engaging it. In such cases, the unit\'s movement stops immediately and the units instead remain locked in place … exactly as if the combat had been a draw»', 'Con enemigos a los dos lados no puede romper contacto: no se mueve, aviso «Unidad rodeada» antes y el combate sigue trabado', () => {
  const r = cede((s, w, l) => { const extra = s.units.find((x) => x.owner === 0 && x.id !== w.id), rr = GEOM.dims(l).d / 2 + GEOM.dims(extra).d / 2; put(extra, l.x - Math.cos(l.face) * rr, l.y - Math.sin(l.face) * rr, l.face); }, [{ type: 'orc_boyz', models: 10 }]);
  ok(r.d < 0.01, 'no se mueve: ' + r.d); ok(r.o.needs.some((n) => n.title === 'Unidad rodeada'), 'aviso previo «Unidad rodeada»: ' + r.o.needs.map((n) => n.title) + ' | ' + r.txt.slice(-300)); ok(/rodeada/.test(r.txt), 'se registra');
});
T('v889-c4027-ceder-terreno-en-diagonal', 'Core p.155 Fig 155.1: «it must move as directly as possible away from all of the enemy units engaging it … moving diagonally away from both enemy units»', 'Trabada por el frente y por un flanco cede terreno en diagonal (se aleja de las dos), no solo del frente', () => {
  const r = cede((s, w, l) => { const extra = s.units.find((x) => x.owner === 0 && x.id !== w.id), g = l.face + Math.PI / 2, rr = GEOM.dims(l).w / 2 + GEOM.dims(extra).d / 2; put(extra, l.x + Math.cos(g) * rr, l.y + Math.sin(g) * rr, g + Math.PI); }, [{ type: 'orc_boyz', models: 10 }]);
  ok(/cede terreno/.test(r.txt), 'cede terreno: ' + r.txt.slice(-160));
  ok(Math.abs(r.lu.x - r.x0) > 0.7 && Math.abs(r.lu.y - r.y0) > 0.7, `movimiento diagonal (dx ${(r.lu.x - r.x0).toFixed(2)}, dy ${(r.lu.y - r.y0).toFixed(2)})`);
});

// ---- C4-045: persecución contra un combate aún sin resolver (Core p.157) ----
const persigue = (orden) => { // W vence a L; L huye atravesando a H (amigo), que está trabado con X (combate aún pendiente); W persigue y choca con H
  let out = null;
  withLd('goblins', 3, () => withoutSr('orc_boyz', 'furiousCharge', () => {
    const s = game([{ type: 'orc_boyz', models: 15 }, { type: 'goblins', models: 10 }], [{ type: 'goblins', models: 6 }, { type: 'orc_boyz', models: 10 }], { f: ['orcs', 'empire'], phase: 'combat' });
    const W = U(s, 'orc_boyz', 0), X = U(s, 'goblins', 0), L = U(s, 'goblins', 1), H = U(s, 'orc_boyz', 1);
    engage(s, W, L, 'front'); charged(s, W, L, 5); engage(s, X, H, 'rear', { x: 36, y: 31 }); charged(s, X, H, 5); cur(s); diceAll(5);
    const wl = [W.id, L.id].sort()[0], xh = [X.id, H.id].sort()[0];
    const o = asks(s, (c) => fight(c), [0, 1], (n) => (n.title === 'Orden de los combates' ? (orden === 'W' ? wl : xh) : n.opts?.[0]?.[0]), 80);
    out = { o, txt: msgs(o.r), W: by(o.s, W), H: by(o.s, H), ids: { W: W.id, H: H.id } };
  }));
  return out;
};
T('v889-c4045-persecucion-contra-combate-pendiente', 'Core p.157 «Pursuit into a New Combat»: «If the enemy unit was engaged in combat at the start of this phase, and if that combat has not yet been fought, the pursuing unit will fight again when that combat is fought (and counts as having charged). However, it cannot pursue again this turn. Instead, it will automatically restrain and reform with no Restraint test required»', 'Si el combate de W se resuelve primero y persigue hasta H (cuyo combate está pendiente), W entra en el combate de H y lucha otra vez en esa fase; no persigue de nuevo', () => {
  const a = persigue('W');
  ok(/persigue hasta un combate aún no resuelto/.test(a.txt), 'se anuncia que luchará otra vez: ' + a.txt.slice(-500));
  const cb = a.o.r.filter((e) => e.k === 'combat');
  ok(cb.length >= 2 && cb[1].ids.includes(a.ids.W) && cb[1].ids.includes(a.ids.H), 'el 2º combate incluye a W y a H (W lucha otra vez)');
  ok(!cb[0].ids.includes(a.ids.H), 'el 1º combate no incluía a H');
  eq(a.txt.split('\n').filter((l) => /^Orcos persigue a /.test(l)).length, 0, 'no persigue de nuevo');
});

// ---- Auditoría de calidad B4 (parte 3): defectos hallados en la muestra ----
import { bearer } from './_it2.mjs';
const dispLig = (key, q, total, bound) => { const b = bearer(key, { like: key, phase: 'shoot' }); put(b.t, 36, 20, Math.PI / 2); put(b.a, 36, 30); cur(b.s); dice(...q); diceAll(1); const ev = [];
  const o = asks(b.s, (c) => { const ev2 = []; const r = R.tryDispel(c, by(c, b.a), total, false, ev2, null, bound); return { r, m: msgs(ev2) }; }, [0, 1], (n) => (n.title.includes('Pergamino') ? 'y' : undefined)); return { ...o.r, popups: o.needs.map((n) => n.title) }; };
T('v889-c2126-pergamino-contra-hechizo-ligado', 'Core p.109 Bound Spells: «Magic items that dispel or destroy spells work as normal against Bound spells. When dispelling a Bound spell, there is no risk of being outclassed in the art»; Pergamino de Dispersión: «roll an extra D6 when making the Dispel roll and discard the lowest result»', 'El Pergamino de Dispersión se ofrece y funciona contra un hechizo ligado (D6 extra) y los dos 1 no dejan al Mago superado en el Arte', () => {
  const con = dispLig('dispel_scroll', [1, 1, 6], 7, 1);
  ok(con.popups.some((x) => x.includes('Pergamino')), 'se ofrece el Pergamino contra un hechizo ligado: ' + con.popups);
  ok(con.r === true, 'con 6 y 1 dispersa el ligado: ' + con.m);
  const dbl = dispLig('dispel_scroll', [1, 1, 1], 7, 1); ok(!/superado en el Arte/.test(dbl.m), 'contra un ligado no hay riesgo de quedar superado en el Arte: ' + dbl.m);
  const nb = dispLig('dispel_scroll', [1, 1, 1], 7, 0); ok(/superado en el Arte/.test(nb.m), 'control: contra un hechizo normal sí queda superado');
});

import { blows, withSr, join } from '../lib3.mjs';
T('v889-c2020-un-dado-solo-se-repite-una-vez', 'Core p.94 Re-rolls (core_rulebook.txt:2727-2729): «No single dice can be re-rolled more than once, regardless of the source of the re-roll»', 'Con Odio (repite el impacto fallado) y Estandarte de Piel de Dragón (repite los 1) un dado ya repetido por Odio no se repite otra vez por el estandarte: 4 impactos en vez de 5', () => {
  const hitsWith = (banner, hatred, q) => { let h = null; const go = () => { const s = game([{ type: 'orc_boyz', models: 5 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'combat' }); const w = U(s, 'orc_boyz', 0), l = U(s, 'state_troops', 1); if (banner) { w.banner = 'okl_dragonhide'; w.std = true; } engage(s, w, l, 'front'); cur(s); dice(...q); diceAll(1); const ev = fight(s); h = blows(ev, 'Orcos')[0]; }; if (hatred) withSr('orc_boyz', 'hatred', go); else go(); return h; };
  const Q = [1, 1, 6, 6, 6, 6, 6, 6];
  const a = hitsWith(false, true, Q); eq(a.n, 5, 'cinco ataques en la fila'); eq(a.h, 4, 'control: solo Odio: el 1 repetido (1) no se repite otra vez y los otros cuatro (6) impactan');
  eq(hitsWith(true, false, [1, 6, 6, 6, 6, 6]).h, 5, 'control: solo el estandarte: repite el 1 y los cinco impactan');
  eq(hitsWith(true, true, Q).h, 4, 'Odio + estandarte: el dado repetido por Odio no se repite otra vez por el estandarte (antes 5)');
});

T('v889-c2020-disparo-un-dado-una-repeticion', 'Core p.94 Re-rolls (core_rulebook.txt:2727-2729): «No single dice can be re-rolled more than once, regardless of the source of the re-roll»', 'Disparando con Sol Malvado (repite los 1) y Ojo Guía (repite los fallos): un 1 repetido que vuelve a salir 1 no se repite otra vez por el Ojo (4 impactos en vez de 5)', () => {
  const s = game([{ type: 'handgunners', models: 5, items: ['del_eye'] }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot' });
  const a = put(U(s, 'handgunners', 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 30, Math.PI / 2); (a.fx ||= []).push({ k: 'evilsun', by: 0 }); cur(s);
  dice(1, 1, 6, 6, 6, 6, 6); diceAll(1);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'handgunners', 0).id, target: U(c, 'orc_boyz', 1).id }), [0, 1], (n) => (n.title === 'Ojo Guía' ? 'y' : undefined));
  ok(o.needs.some((n) => n.title === 'Ojo Guía'), 'se ofrece el Ojo Guía');
  const m = /(\d+) tiros, 4\+, (\d+) impactos/.exec(msgs(o.r.events || [])); eq([+m[1], +m[2]], [5, 4], 'cinco tiros, cuatro impactos (el dado repetido por Sol Malvado no se repite por el Ojo)');
});

T('v889-c2020-herir-un-dado-una-repeticion', 'Core p.94 Re-rolls (core_rulebook.txt:2727-2729): «No single dice can be re-rolled more than once, regardless of the source of the re-roll»', 'En la tirada para herir, un 1 repetido por «repetir 1» que vuelve a salir 1 no se repite otra vez por «repetir fallos» (antes la segunda repetición daba una herida)', () => {
  const run = (o, q) => { const s = game([{ type: 'state_troops', models: 5 }], [{ type: 'state_troops', models: 5 }], { f: ['empire', 'empire'], phase: 'combat' }); const d = U(s, 'state_troops', 1); cur(s); dice(...q); diceAll(1); return R.woundAndSave(s, d, 1, 3, 0, { noArmour: true, noWard: true, noRegen: true, ...o }).through; };
  eq(run({ rerollOnes: true }, [1, 6]), 1, 'control: solo repetir 1: 1 → 6 hiere (necesita 4+)');
  eq(run({ rrw: true }, [1, 6]), 1, 'control: solo repetir fallos: 1 → 6 hiere');
  eq(run({ rerollOnes: true, rrw: true }, [1, 1, 6]), 0, 'ambas: 1 → (1) → no se repite otra vez: no hiere');
});

T('v889-c2020-salvacion-un-dado-una-repeticion', 'Core p.94 Re-rolls (core_rulebook.txt:2727-2729): «No single dice can be re-rolled more than once, regardless of the source of the re-roll»', 'En la tirada de salvación un dado ya repetido (Segadora) no se repite otra vez por una segunda fuente (Runa de Juramento y Acero)', () => {
  const run = (o, q) => { const s = game([{ type: 'state_troops', models: 5 }], [{ type: 'state_troops', models: 5 }], { f: ['empire', 'empire'], phase: 'combat' }); const d = U(s, 'state_troops', 1); (d.fx ||= []).push({ k: 'oathS', by: 1 }); cur(s); dice(...q); diceAll(1); return R.woundAndSave(s, d, 1, 10, 0, { noWard: true, noRegen: true, ...o }).through; };
  eq(run({}, [6, 1, 6]), 0, 'control: solo Juramento: salvación 1 → se repite → 6 salva');
  eq(run({ rrSv: true }, [6, 6, 1, 6]), 1, 'Segadora repite la salvación superada (1) y Juramento ya no puede repetir ese dado');
});

T('v889-c5034-ruedas-herradas-solo-un-1-cuesta-d3', 'Core p.194 Light Chariots, Iron Shod Wheels (core_rulebook.txt:6410-6412): «if this model rolls a 1 when making a Dangerous Terrain test, it loses D3 Wounds»', 'Un carro en terreno con contratiempo 1-2 pierde D3 Heridas solo con un 1 natural; con un 2 pierde 1 Herida', () => {
  const run = (d, ds) => { const s = game([{ type: 'black_chariot', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['orcs', 'orcs'], phase: 'move' }); const u = U(s, 'black_chariot', 0); s.terrain.push({ id: 'tzm', kind: 'swamp', x: 0, y: 0, w: 1, h: 1, mishap: 2 }); cur(s); u.wounds = 20; u.models = Math.max(u.models, 1); const w0 = u.wounds; dice(...d); diceAll(6); R.dangerTest(s, by(s, u), ['tzm'], []); return w0 - by(s, u).wounds; };
  eq(run([2]), 1, 'con un 2 pierde una Herida (antes D3)');
  eq(run([1, 3]), 3, 'con un 1 natural pierde D3 Heridas (dado 3)');
});

T('v889-c4085-miedo-en-combate-aviso-con-fearLd', 'Core p.168 Miedo (core_rulebook.txt:5357-5375) + Majestad Oscura (data.js: −1 Ld a los chequeos de Miedo dentro de su alcance de mando)', 'El aviso del chequeo de Miedo en combate muestra el Liderazgo realmente usado (con la Majestad Oscura enemiga: −1) y no el Liderazgo base', () => {
  const ldAviso = (items) => { let v = null; withSr('woc_warriors', 'fear', () => {
    const { s, w, l } = pair('woc_warriors', { models: 20 }, 'goblins', { models: 6 }, { charge: false, extra0: items ? [{ type: 'woc_lord', models: 1, items }] : [] });
    if (items) join(s, s.units.find((x) => x.type === 'woc_lord'), w); cur(s); diceAll(3);
    const o = asks(s, (c) => { c.askMode.ack = { 0: true, 1: true }; return fight(c); }, [0, 1], (n) => n.opts?.[0]?.[0], 60);
    const n = o.needs.find((q) => q.title === 'Chequeo de Miedo en combate'); v = n ? +/sacar (\d+) o menos/.exec(n.msg)[1] : null; }); return v; };
  const base = ldAviso(null), conMaj = ldAviso(['dark_majesty']);
  ok(base != null && conMaj != null, 'sale el aviso de Miedo en combate'); eq(conMaj, base - 1, 'con Majestad Oscura el aviso muestra Ld −1 (antes mostraba el Ld sin el modificador)');
});
