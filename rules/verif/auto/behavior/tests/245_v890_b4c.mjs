// v890 — Fase B4c: pruebas que EJECUTAN cada caso corregido (rules/RECUENTO_CIEGO.md «Fase B4c (v890)»)
import { T, R, DATA, game, ok, eq, U, cur, by, all, put, engage, diceAll, prof, msgs, asks, fight, shotOf } from '../lib3.mjs';
const mk = (type, n, models, fl, foe = 'orc_boyz') => { const s = game([{ type, models: n }], [{ type: foe, models: 20 }], { f: [DATA.UNITS[type].faction, 'orcs'], phase: 'combat' }); const a = U(s, type, 0), e = U(s, foe, 1); engage(s, a, e, 'front'); cur(s); a.models = models; a.frontLost = fl; return { s, a, e }; };
const atk = (type, n, models, fl) => { const { s, a, e } = mk(type, n, models, fl); return prof(s, a, e).atk; };

T('v890-c3177-exceso-presion-del-combate', 'Core p.149 «Excess Casualties»: «any excess casualties will reduce the number of supporting attacks»; FAQ Core p.147: «casualties inflicted reduce, firstly, the number of models in the fighting rank(s) … (starting with the first fighting rank) and, secondly, the number of models in the supporting rank»', 'Infantería regular (dos filas de combate) con bajas en exceso sobre la 1.ª fila: el exceso se descuenta de la 2.ª fila (no la anula)', () => {
  eq(atk('state_troops', 20, 20, 0), 10, 'control: sin bajas, 5 de la 1.ª fila + 5 de la 2.ª');
  eq(atk('state_troops', 12, 12, 8), 2, '8 bajas antes de atacar: 5 de la 1.ª fila y 3 de la 2.ª; quedan 2 modelos de la 2.ª fila');
  eq(atk('state_troops', 15, 15, 5), 5, '5 bajas exactas: la 2.ª fila lucha entera (FAQ: lucha si el modelo de delante cae)');
  eq(atk('state_troops', 18, 18, 2), 6, 'bajas dentro de la 1.ª fila: 3 supervivientes + 3 detrás de ellos');
});
T('v890-c3177-exceso-ataques-de-apoyo', 'Core p.149 «Excess Casualties»: «any excess casualties will reduce the number of supporting attacks»', 'Lanceros (ataques de apoyo): el exceso de bajas sobre la fila de combate reduce los ataques de apoyo solo en el exceso', () => {
  eq(atk('he_spearmen', 20, 20, 0), 10, 'control: 5 + 5 de apoyo');
  eq(atk('he_spearmen', 12, 12, 8), 2, '8 bajas: 5 de la fila + 3 de exceso: quedan 2 ataques de apoyo');
  eq(atk('he_spearmen', 15, 15, 5), 5, '5 bajas exactas: no hay exceso, 5 ataques de apoyo');
});
T('v890-c3177-fila-original-con-pocos-modelos', 'Core p.147 «Stepping Forward & Closing In»: solo los modelos que dieron un paso al frente no atacan; quien sigue en la fila de combate original sí', 'Con pocas tropas restantes, un modelo que sigue en la fila de combate original ataca (antes se contaba como si todos hubieran avanzado)', () => {
  eq(atk('state_troops', 8, 4, 4), 1, '8 modelos (5 en la fila), 4 bajas: sobrevive 1 de la fila original');
});

const fxOn = (u, ch, v) => { (u.fx ||= []).push({ k: 'chMod', ch, v }); };
T('v890-c2032-caracteristica-a-cero-disparo', 'Core p.97 «Characteristics of Zero»: «If at any time a model’s Strength, Toughness or Wounds characteristic is reduced to 0, it is slain and removed from play»', 'Fuerza o Heridas reducidas a 0 (efecto sin «mínimo de 1») matan a la unidad al disparar; reducidas a 1 no', () => {
  for (const [ch, v0, vOk] of [['S', -3, -2], ['W', -1, 0]]) {
    const s = game([{ type: 'crossbowmen', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot' }); const a = put(U(s, 'crossbowmen', 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 20, Math.PI / 2); cur(s); diceAll(1);
    const d = DATA.UNITS.orc_boyz; ok(d[ch] + v0 <= 0 && d[ch] + vOk > 0, 'datos de prueba: ' + ch + ' ' + d[ch]);
    fxOn(t, ch, vOk); const ev1 = []; R.resolveShot(s, a, t, ev1); const m1 = by(s, t).models; ok(!/se reduce a 0 y muere/.test(msgs(ev1)) && m1 === 10, 'control con ' + ch + ' a 1: no muere (' + m1 + ')');
    const s2 = structuredClone(s); const t2 = by(s2, t); t2.models = 10; t2.wounds = 10 * (d.W || 1); t2.fx = []; fxOn(t2, ch, v0); const ev = []; R.resolveShot(s2, by(s2, a), t2, ev);
    eq(by(s2, t).models, 0, ch + ' a 0: la unidad muere'); ok(/se reduce a 0 y muere/.test(msgs(ev)), 'se registra: ' + msgs(ev).slice(0, 200));
  }
});
T('v890-c2032-aviso-antes-en-combate', 'Core p.97 + norma del proyecto: aviso con OK antes de una acción automática', 'En combate, una característica a cero avisa ANTES con «Característica a cero» y luego la unidad muere', () => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' }); const a = U(s, 'state_troops', 0), e = U(s, 'orc_boyz', 1); engage(s, a, e, 'front'); cur(s); fxOn(e, 'S', -9); diceAll(4);
  const o = asks(s, (c) => { c.askMode.ack = { 0: true, 1: true }; return fight(c); }, [0, 1], (n) => n.opts?.[0]?.[0], 80);
  ok(o.needs.some((n) => n.title === 'Característica a cero'), 'aviso previo: ' + o.needs.map((n) => n.title));
  eq(by(o.s, e).models, 0, 'la unidad con Fuerza 0 muere'); ok(by(o.s, a).models > 0, 'la otra sigue viva');
});

// ---- Fila C4-133 (FAQ Core p.176 Swiftstride): «A unit which consists entirely of models with this special rule …» ----
import { join } from '../lib3.mjs';
T('v890-c4133-zancada-veloz-unidad-entera', 'FAQ Core p.176 «Swiftstride»: «A unit which consists entirely of models with this special rule increases its maximum possible charge range by 3"»', 'Un personaje a pie sin Zancada veloz unido a una unidad que la tiene anula el +3" de alcance de carga de toda la unidad', () => {
  const reach = (withChar) => { const s = game([{ type: 'pistoliers', models: 5 }, { type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'] }); const u = U(s, 'pistoliers', 0), c = U(s, 'empire_captain', 0); cur(s); if (withChar) { join(s, c, u); cur(s); } return { r: R.chargeReach(s, u), M: R.mvC ? R.mvC(u) : null }; };
  const a = reach(false), b = reach(true);
  eq(a.r, 17, 'sola: M7+6+3 de Zancada veloz'); eq(b.r, 10, 'con un capitán a pie (M4) unido: 4+6, sin el +3"');
});
// ---- Filas C5-005/C5-009/C5-010/C5-001: tabla de tipos de tropa y FU (Core p.190-195, p.204) ----
T('v890-c5010-fu-de-monstruos-y-carros', 'Core p.190 tabla de tipos de tropa: criatura monstruosa/behemot = Heridas iniciales; carro ligero 3, carro pesado 5; p.204 personaje sobre carro/caballería = subcategoría de la montura', 'FU de Gorger (criatura monstruosa W4), Preyton, Settra (carro pesado), Ironblaster, Santuario Sangriento y personajes montados', () => {
  const us = (t) => DATA.UNITS[t].us;
  eq(us('ok_gorgers'), 4, 'Gorger: criatura monstruosa, Heridas iniciales 4'); eq(DATA.UNITS.ok_gorgers.maxRank, 0, 'sin bonificación de filas (criatura monstruosa)');
  eq(us('bm_preyton'), 5, 'Preyton: criatura monstruosa H5 (FAQ 1.5.3)'); eq(us('tk_settra'), 5, 'Settra: carro pesado'); eq(us('ok_ironblaster'), 5, 'Ironblaster: carro pesado'); eq(us('de_shrine'), 5, 'Santuario Sangriento: carro pesado');
  eq(us('empire_general_h'), 2, 'general a caballo: caballería (FU 2)'); eq(us('lm_skchief_terra'), 3, 'Terradón: caballería monstruosa (FU 3)'); eq(us('de_sorceress_pegasus'), 3, 'Pegaso Oscuro: caballería monstruosa'); eq(us('ct_magistrate_lantern'), 5, 'Linterna Celeste: carro pesado');
  const s = game([{ type: 'empire_knights', models: 5 }, { type: 'empire_general_h', models: 1 }], [{ type: 'orc_boyz', models: 5 }], { f: ['empire', 'orcs'] }); const k = U(s, 'empire_knights', 0), g = U(s, 'empire_general_h', 0); cur(s); join(s, g, k); eq(R.usOf(k), 12, '5 caballeros ×2 + general a caballo ×2');
});
T('v890-c5001-escaramuzadores-fu-1-entera', 'Core p.186 «Enemy Fire»: «a unit of Skirmishers that consists entirely of models with a Unit Strength of 1 suffer a -1 To Hit»', 'Un personaje montado (FU 2) unido a escaramuzadores de FU 1 anula el −1 para impactar con proyectiles', () => {
  const need = (mounted) => { const s = game([{ type: 'crossbowmen', models: 10 }], [{ type: 'we_scouts', models: 8 }, { type: 'we_lord_h', models: 1 }], { f: ['empire', 'wood'], phase: 'shoot' }); const a = put(U(s, 'crossbowmen', 0), 36, 40), t = put(U(s, 'we_scouts', 1), 36, 28, Math.PI / 2); const c = U(s, 'we_lord_h', 1); cur(s); if (mounted) { join(s, c, t); cur(s); } return { n: shotOf(s, a, t).need, m: shotOf(s, a, t).m, sk: R.has(t, 'skirmish') }; };
  const a = need(false), b = need(true);
  ok(a.sk, 'la unidad es de escaramuzadores: ' + a.m.slice(0, 120)); ok(b.n === a.n - 1, `con el personaje montado (FU 2) se pierde el +1 a la dificultad: ${a.n}+ → ${b.n}+`);
});

T('v890-c4137-inestable-reparto-con-personajes', 'Core p.178 «Unstable»: «If an Unstable unit contains any Unstable characters, allocate wounds to the unit until each model has been allocated one wound. Any remaining wounds are divided as equally as possible between the character(s) and the unit»', 'Heridas por Inestable: una por modelo y el resto a partes iguales entre cada personaje Inestable y la unidad (antes todas a la tropa)', () => {
  const mkU = () => { const s = game([{ type: 'vc_zombies', models: 20 }, { type: 'vc_wightking', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['vc', 'orcs'], phase: 'combat' }); const z = U(s, 'vc_zombies', 0), c = U(s, 'vc_wightking', 0); put(z, 36, 30); put(c, 36, 30); join(s, c, z); cur(s); return { s, z, c }; };
  { const { s, z, c } = mkU(); const w0 = c.wounds; ok(R.unstableWounds, 'existe el reparto'); R.unstableWounds(s, z, 5, []); eq(z.models, 15, '5 Heridas: bajas de la tropa'); eq(c.wounds, w0, 'el personaje no pierde Heridas mientras queden modelos sin Herida asignada'); }
  { const { s, z, c } = mkU(); const w0 = c.wounds; R.unstableWounds(s, z, 21, []); eq(z.models, 0, '21 Heridas: una por modelo (20 de la tropa)'); eq(c.wounds, w0 - 1, 'y una al personaje'); }
  { const { s, z, c } = mkU(); const w0 = c.wounds; R.unstableWounds(s, z, 23, []); eq(c.wounds, w0 - 2, '23 Heridas: tras una por modelo (21), las 2 restantes a partes iguales: 1 a la unidad y 1 al personaje'); }
});

T('v890-core8-ataques-magicos-solo-armas', 'Core p.337 (armas mágicas: «Magical Attacks») y Etéreo (Core p.172): solo los ataques mágicos hieren a un Etéreo; un talismán no da Ataques mágicos', 'Un personaje con solo un talismán no hiere a un Etéreo; con una arma mágica sí (antes cualquier objeto daba Ataques mágicos)', () => {
  const dmg = (items) => { const s = game([{ type: 'empire_captain', models: 1, items }], [{ type: 'vc_spirithosts', models: 3 }], { f: ['empire', 'vc'], phase: 'combat' }); const a = U(s, 'empire_captain', 0), e = U(s, 'vc_spirithosts', 1); put(a, 36, 30); put(e, 36, 27.5, Math.PI / 2); engage(s, a, e, 'front'); cur(s); const w0 = e.wounds; diceAll(6); fight(s, []); return w0 - e.wounds; };
  eq(dmg([]), 0, 'sin objetos: no hiere al Etéreo');
  eq(dmg(['protection']), 0, 'con un talismán: no hiere al Etéreo');
  ok(dmg(['sword_battle']) > 0, 'con la Espada de Batalla (arma mágica): hiere al Etéreo');
});

T('v890-fq3-53-miedo-solo-fu-de-los-que-lo-causan', 'FAQ Core p.12: «Count only the Unit Strength of the models that cause Fear»; Core p.168: una unidad sin Miedo no es inmune aunque se una un personaje que lo causa (y la unidad con un personaje que lo causa sí causa Miedo)', 'Una unidad sin Miedo con un personaje unido que sí lo causa causa Miedo y su Fuerza de Unidad a comparar es solo la del personaje', () => {
  const s = game([{ type: 'empire_knights', models: 10 }, { type: 'empire_captain_demi', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'move' });
  const k = U(s, 'empire_knights', 0), c = U(s, 'empire_captain_demi', 0), o = U(s, 'orc_boyz', 1); put(k, 36, 30); put(c, 36, 30); join(s, c, k); cur(s);
  ok(!R.has(k, 'fear') && R.has(c, 'fear'), 'datos: la tropa no causa Miedo y el personaje sí');
  ok(R.fearsFrom(o, k), 'la unidad con el personaje unido causa Miedo');
  eq(R.fearUS(k), DATA.UNITS.empire_captain_demi.us, 'solo cuenta la Fuerza de Unidad del personaje (' + DATA.UNITS.empire_captain_demi.us + '), no la de toda la unidad (' + R.usOf(k) + ')');
});
