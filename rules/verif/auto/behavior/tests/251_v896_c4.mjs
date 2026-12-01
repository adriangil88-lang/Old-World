// v896 — Fase C4 (leg_skaven + leg_vampires, recuento ciego a nivel de cláusula) y PARTE 0 (Jefe Skink en Terradón/Ripperdáctilo; Gnoblar vigía en plantillas).
// Cada caso corregido es una sonda de rules/recuento/c4_*.mjs que ejecuta el efecto en el motor: si se revierte la corrección la sonda falla (DEFECTO_ABIERTO) y esta prueba con ella.
import os from 'node:os';
import path from 'node:path';
import { T, ok, eq, R, DATA, game, U, put, cur, pair, fight, diceAll, dice, resetDice, msgs, wsl, withSr, by } from '../lib3.mjs';
process.env.C4_OUT = path.join(os.tmpdir(), 'c4_251.tsv');
const L = await import('../../../../recuento/c4_lib.mjs');
const sk = await import('../../../../recuento/c4_sk.mjs'), sk2 = await import('../../../../recuento/c4_sk2.mjs');
L.begin();
for (const n of ['units', 'composition', 'options', 'command']) sk[n]();
for (const n of ['effects', 'effects2', 'items', 'spells', 'effects3', 'effects4']) sk2[n]();
for (const m of ['c4_vp.mjs', 'c4_vp2.mjs', 'c4_vp3.mjs', 'c4_vp4.mjs', 'c4_vp5.mjs', 'c4_vp6.mjs']) { const x = await import('../../../../recuento/' + m); for (const n of Object.keys(x)) if (typeof x[n] === 'function') x[n](); }
const rows = L.rows;
T('v896-c4-sin-defectos-abiertos', 'rules/recuento/c4_veredictos.tsv', 'Ninguna fila de la Fase C4 queda como DEFECTO_ABIERTO (todas las cláusulas ejecutadas pasan en el motor)', () => {
  const bad = rows.filter((r) => r.cls === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(0, 160)}`); ok(bad.length === 0, bad.join(' || '));
  for (const lib of ['leg_skaven', 'leg_vampires']) ok(rows.filter((r) => r.libro === lib).length >= 250, `${lib}: filas ${rows.filter((r) => r.libro === lib).length}`);
});
for (const r of rows.filter((x) => x.cls === 'DEFECTO' || x.cls === 'DEFECTO_ABIERTO')) T(`v896-c4-${r.libro.replace('leg_', '')}-${r.id}`, r.loc, r.nota.replace(/^CORREGIDO v896 \([^)]*\): /, '').slice(0, 190), () => { ok(r.cls === 'DEFECTO', r.nota); });

// ---------------- PARTE 0 (a): veneno del Jefe Skink en Terradón / Ripperdáctilo (leg_lizardmen.txt + FAQ 1.5.2)
for (const t of ['lm_skchief_terra', 'lm_skchief_ripper']) T(`v896-p0a-${t}`, 'app/js/rules.js (attackProfile / slotsOf riderPoison)', 'El Ataque envenenado del Jefe Skink es solo del jinete: sus Ataques con 6 natural para impactar hieren con +2 (no automático) y los de la montura (otro paso de Iniciativa) no son envenenados', () => {
  const run = () => { const { s, w, l } = pair(t, {}, 'orc_boyz', { models: 10 }, { charge: false }); cur(s); resetDice(); diceAll(6); const m = msgs(fight(s)); return m; };
  const m = run(); const lines = m.split('\n').filter((x) => /golpea a Orcos/.test(x) && /Skink/.test(x));
  // jinete: impactos envenenados (sección «0 ataques, N impactos»); montura: un único grupo de ataques normales con impactos propios
  ok(lines.some((x) => /\(0 ataques, [1-9]\d* impactos\)/.test(x)), 'el jinete tiene impactos envenenados: ' + lines.join(' | '));
  eq(lines.filter((x) => /\(0 ataques, [1-9]\d* impactos\)/.test(x)).length, 1, 'solo el paso del jinete tiene impactos envenenados; el de la montura no: ' + lines.join(' | '));
  const { s, w, l } = pair(t, {}, 'orc_boyz', { models: 10 }, { charge: false }); cur(s); resetDice(); diceAll(6); const log = wsl(() => fight(s)).log.filter((e) => e.def.id === l.id);
  ok(log.some((e) => e.o.wmod === 2 && e.hits > 0), 'los impactos envenenados hieren con +2 (wmod 2), no automáticamente'); eq(log.filter((e) => e.o.wmod === 2).reduce((q, e) => q + e.hits, 0), DATA.UNITS[t].A - DATA.UNITS[t].mountAtk.a, 'los impactos envenenados son exactamente los Ataques del jinete');
  const P = R.attackProfile(w, l); ok(P.poison === true, 'el perfil completo conserva el veneno del jinete');
});
T('v896-p0a-control-no-skink', 'app/js/rules.js (attackProfile poison)', 'Una unidad envenenada normal (sin riderPoison) sigue envenenando todos sus ataques (control)', () => {
  const { s, w, l } = pair('vc_ghoulking', {}, 'orc_boyz', { models: 10 }, { charge: false }); cur(s); ok(R.attackProfile(w, l).poison === true, 'Rey Ghoul envenenado');
});

// ---------------- PARTE 0 (b): Gnoblar vigía — ruta de tplChampSplit (plantillas), leg_ogres.txt:954-957
const lo = (n, vigia, seq) => { const f = () => { const s = game([{ type: 'orc_ogre_bulls', models: n, champ: true, std: true }], [{ type: 'state_troops', models: 5 }], { f: ['orcs', 'empire'], phase: 'shoot', active: 1 }); const t = U(s, 'orc_ogre_bulls', 0); cur(s); t._tc = true; resetDice(); dice(...seq); diceAll(4); return R.tplChampSplit(s, t, 1); }; return vigia ? withSr('orc_ogre_bulls', 'lookOut', f) : f(); };
T('v896-p0b-vigia-2-modelos', 'app/js/rules.js (tplChampSplit)', 'Gnoblar vigía: con 2 a 4 modelos de tropa el campeón bajo la plantilla hace «¡Cuidado, señor!» (con 1 recibe el impacto, con 2+ otro modelo); sin la regla recibe el impacto sin tirar', () => {
  eq(lo(4, true, [2]).champ, 0, 'con 2+: otro modelo recibe el impacto'); eq(lo(4, true, [1]).champ, 1, 'con 1: lo recibe el campeón'); eq(lo(4, false, [2]).champ, 1, 'sin Gnoblar vigía y menos de 5 modelos, el campeón recibe el impacto'); eq(lo(4, true, [1, 2]).champ, 1, 'con menos de 5 modelos de tropa no se repite la tirada');
});
T('v896-p0b-vigia-repite', 'app/js/rules.js (tplChampSplit)', 'Gnoblar vigía: con 5 o más modelos de tropa se puede repetir la tirada de ¡Cuidado, señor!', () => {
  eq(lo(7, true, [1, 2]).champ, 0, 'repite el 1 y obtiene 2'); eq(lo(7, true, [1, 1]).champ, 1, 'repite el 1 y vuelve a sacar 1'); eq(lo(7, false, [1, 2]).champ, 1, 'sin la regla no repite'); eq(lo(7, true, [2]).champ, 0, 'con 2+ no hace falta repetir');
});
T('v896-p0b-vigia-ruta-disparo', 'app/js/rules.js (resolveShot0 → tplChampSplit)', 'La ruta real de un disparo de plantilla (Catapulta de Calaveras contra Ogros con campeón): con el Gnoblar vigía y D6 2 el campeón no recibe el impacto; sin la regla sí', () => {
  const run = (vigia) => { const f = () => { const s = game([{ type: 'tk_catapult', models: 1 }], [{ type: 'orc_ogre_bulls', models: 4, champ: true, std: true }], { f: ['tk', 'orcs'], phase: 'shoot' }); const a = put(U(s, 'tk_catapult', 0), 36, 40), t = put(U(s, 'orc_ogre_bulls', 1), 36, 20, Math.PI / 2); cur(s); resetDice(); diceAll(2); const w = wsl(() => R.apply(s, { t: 'shoot', id: a.id, target: t.id })); return w.log.filter((e) => e.def.id === t.id && e.hits === 1 && e.def.models === 4).length; }; return vigia ? withSr('orc_ogre_bulls', 'lookOut', f) : f(); };
  eq(run(true), 0, 'con Gnoblar vigía el campeón evita el impacto'); eq(run(false), 1, 'sin Gnoblar vigía lo recibe el campeón');
});
