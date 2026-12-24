// Oráculo 37 (v1031) — CONDUCTA EN PARTIDA de los últimos límites abiertos de los objetos de Cathay: Estandarte del Bastión (Muro de escudos: una vez por partida, solo si fue cargada, cede terreno en vez de retroceder en buen orden),
// Fragmento del Maw (doble natural de un Mago enemigo a 18" = Disfunción), Armadura del Ave de Guerra (Volar 9, Contracarga, Zancada, no se une a unidades) y Pergaminos de Wei-Jin (+1 hechizo, tope por Nivel).
// MUT=A..G rompen una regla de cada grupo; el oráculo debe discrepar.
import fs from 'node:fs';
import { R, DATA, game, U, cur, diceAll, put, asks, pair, resolve } from '../auto/behavior/lib3.mjs';
const rd = (f) => fs.readFileSync(new URL('../../new/' + f, import.meta.url), 'utf8').replace(/\r/g, '').replace(/\s+/g, ' ');
const AJ = rd('cathay_aj.txt'), NOTES = rd('cathay_notes.md');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const anc = (src, re, what) => { n++; if (!re.test(src)) { bad(`libro: ancla ausente «${what}»`); return false; } return true; };
const IT = DATA.ITEMS, UN = DATA.UNITS;
if (MUT === 'A') IT.ct_bastion.grant = []; if (MUT === 'B') IT.ct_maw.maw = false; if (MUT === 'C') IT.ct_warbird.sv = 6;
if (MUT === 'D') UN.ct_jade_spear.avOpt = {}; if (MUT === 'E') IT.ct_scrolls.extraSpell = false; if (MUT === 'F') IT.ct_warbird.regHv = false;
// ---------- Bastión ----------
if (anc(AJ, /A unit carrying the Banner of the Bastion gains the Shieldwall/, 'Estandarte del Bastión')) {
  const run = (banner, ans, charged = true) => { const d = UN.ct_jade_spear, o = d.Ld; d.Ld = 8; try { const { s, l } = pair('orc_boyz', { models: 15 }, 'ct_jade_spear', { std: !!banner, banner, models: 10 }); l.wasCharged = charged ? s.turn : -9; cur(s); diceAll(4); const q = resolve(s, { 'Muro de escudos': ans }); const ev = Array.isArray(q.r) ? q.r : (q.r?.events || []); return { ask: q.needs.some((x) => x.title === 'Muro de escudos'), m: ev.map((e) => e.msg).join(' | ') }; } finally { d.Ld = o; } };
  const y = run('ct_bastion', 'y'), no = run('ct_bastion', 'n'), sin = run(undefined, 'y'), nc = run('ct_bastion', 'y', false);
  chk('Bastión: la unidad cargada que debe retroceder en buen orden puede usar el Muro de escudos', y.ask);
  chk('Bastión: si lo usa, cede terreno', /cede terreno/.test(y.m) && !/retrocede en buen orden/.test(y.m));
  chk('Bastión: si renuncia, retrocede en buen orden', no.ask && /retrocede en buen orden/.test(no.m));
  chk('control sin estandarte: no hay Muro de escudos', !sin.ask && /retrocede en buen orden/.test(sin.m));
  chk('Bastión: solo si fue cargada en este turno', !nc.ask);
}
// ---------- Fragmento del Maw ----------
if (anc(AJ, /Casting roll whilst within 18.{0,3} of the bearer of the Maw Shard/, 'Maw: a 18"') && anc(AJ, /the spell is miscast, regardless of the casting result/, 'Maw: se malogra sea cual sea el resultado') && anc(AJ, /Wizard rolls any natural double/, 'Maw: cualquier doble natural')) {
  const maw = (items, dist, v) => { const s = game([{ type: 'ct_gatemaster', models: 1, items }], [{ type: 'orc_weirdboy', models: 1 }], { f: ['ct', 'orcs'], phase: 'shoot', active: 1 }); const h = U(s, 'ct_gatemaster', 0), w = U(s, 'orc_weirdboy', 1); put(h, 36, 40, -Math.PI / 2); put(w, 36, 40 - dist, Math.PI / 2); w.spells = ['gaze_gork']; w.casted = []; cur(s); diceAll(v); const o = asks(s, (x) => R.apply(x, { t: 'cast', id: w.id, spell: 'gaze_gork', target: h.id }), [0, 1], () => undefined); return (o.r.events || []).map((e) => e.msg).join(' | '); };
  const P = /Fragmento del Maw: el doble natural/;
  for (const v of [2, 3, 4, 5]) chk(`Fragmento del Maw: doble natural ${v}+${v} a 10" es percance`, P.test(maw(['ct_maw'], 10, v)));
  chk('Fragmento del Maw: doble natural a más de 18" no es percance', !P.test(maw(['ct_maw'], 30, 3)));
  chk('control sin Fragmento: doble natural a 10" no es percance', !P.test(maw([], 10, 3)));
}
// ---------- Armadura del Ave de Guerra ----------
if (anc(NOTES, /Armour of the Warbird 45 \(heavy armour, Counter Charge, Fly 9, Swiftstride; solo reg\/heavy inf; no puede unirse a unidad\)/, 'Armadura del Ave de Guerra')) {
  const s = game([{ type: 'ct_gatemaster', models: 1, items: ['ct_warbird'] }, { type: 'ct_jade', models: 10 }], [{ type: 'orc_boyz', models: 5 }], { f: ['ct', 'orcs'], phase: 'move' }); const g = U(s, 'ct_gatemaster', 0), j = U(s, 'ct_jade', 0), d = R.D(g); put(j, 36, 40, -Math.PI / 2); put(g, 36, 43, -Math.PI / 2);
  chk(`Ave de Guerra: Movimiento 9 y Volar/Zancada/Contracarga (M ${d.M})`, d.M === 9 && ['flyer', 'swiftstride', 'counterCharge'].every((r) => d.sr.includes(r)));
  chk('Ave de Guerra: el portador no puede unirse a una unidad', /no puede unirse/.test(R.joinCheck(s, g, j) || ''));
  const s2 = game([{ type: 'ct_gatemaster', models: 1, items: [] }, { type: 'ct_jade', models: 10 }], [{ type: 'orc_boyz', models: 5 }], { f: ['ct', 'orcs'], phase: 'move' }); put(U(s2, 'ct_jade', 0), 36, 40, -Math.PI / 2); put(U(s2, 'ct_gatemaster', 0), 36, 43, -Math.PI / 2); chk('control sin armadura: puede unirse', !R.joinCheck(s2, U(s2, 'ct_gatemaster', 0), U(s2, 'ct_jade', 0)) && R.D(U(s2, 'ct_gatemaster', 0)).M !== 9);
  chk('Ave de Guerra: armadura pesada (5+) y solo infantería regular/pesada', IT.ct_warbird.sv === 5 && IT.ct_warbird.regHv === true && IT.ct_warbird.infOnly === true);
}
// ---------- Pergaminos ----------
if (anc(AJ, /Scrolls? (of|Of) Wei-Jin|Wei-Jin/, 'Pergaminos de Wei-Jin')) {
  const mk = (items) => { const s = game([{ type: 'ct_supreme', models: 1, items, yy: 'yang' }], [{ type: 'orc_boyz', models: 10 }], { f: ['ct', 'orcs'], phase: 'move', active: 0, seed: 3 }); return { s, w: U(s, 'ct_supreme', 0) }; };
  const a = mk([]), b = mk(['ct_scrolls']); chk(`Pergaminos: un hechizo más (${b.w.spells.length} vs ${a.w.spells.length})`, b.w.spells.length === a.w.spells.length + 1);
  const lv = R.D(b.w).wizard.level; b.w.casted = Array.from({ length: lv }, (_, i) => 'x' + i); const en = b.s.units.find((x) => x.owner === 1); b.s.phase = 'strategy'; b.s.active = 0; cur(b.s); let err = ''; const errs = []; for (const k of b.w.spells.filter((x) => DATA.SPELLS[x] && !['missile', 'vortex', 'conveyance', 'assail'].includes(DATA.SPELLS[x].type))) { const r = R.apply(b.s, { t: 'cast', id: b.w.id, spell: k, target: en.id }); errs.push(r.error); if (/tantos|Nivel/.test(r.error || '')) { err = r.error; break; } }
  chk(`Pergaminos: con ${lv} intentos ya hechos no puede lanzar más (tope por Nivel)`, /Nivel/.test(err));
}
console.log('LÍMITE ABIERTO: el Muro de escudos solo se prueba con un combate cuerpo a cuerpo concreto (orcos contra Guerreros de Jade con escudos, Ld 8); la Contracarga del Ave de Guerra se comprueba como regla concedida, no en una carga enemiga completa.');
console.log(`Oráculo 37 (Bastión, Maw, Ave de Guerra, Pergaminos): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
