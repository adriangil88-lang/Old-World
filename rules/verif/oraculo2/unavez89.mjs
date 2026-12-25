// Oráculo 89 (v1047) — «UN SOLO USO» de los objetos que NO son de la Fase de Mando (complementa 87 y 88). Se lee el texto de cada objeto (ITEMS[*].text) y se comprueba contra el motor:
// (a) Amuleto de Ópalo / Runa de Disformidad Protectora «salvación especial 2+ contra una herida», un solo uso; (b) Anillo von Carstein / Colgante del Grial «al perder su última Herida, con 2+ no la pierde», un solo uso;
// Collar de Shapesh «con 4+ no la pierde y muere un modelo amigo», un solo uso; (c) pociones (Fuerza, Resistencia, Velocidad, Necedad, Curación, Fervor): «un solo uso» y «una sola poción por modelo y fase de Mando»;
// (d) armas de aliento de objeto (Aliento de Dragón, Wyrm…): «una vez» por partida. El umbral (2+/4+) se LEE del texto del objeto, no del motor.
import { R, DATA, game, U, cur, diceAll, dice, put } from '../auto/behavior/lib3.mjs';
import { carrierOf } from '../auto/behavior/tests/_items.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 14) console.log('FALLO', m); };
const IT = DATA.ITEMS, UN = DATA.UNITS, F2 = (t) => (UN[t].faction === 'merc' ? 'empire' : UN[t].faction);
const um = (k) => { const m = (IT[k].text || '').match(/(\d)\+/); return m ? +m[1] : null; };
// (a) salvación especial de un solo uso
{ const T = UN.empire_captain, sv = [T.Sv, T.arm, T.ward, T.W]; T.W = 9; T.arm = 'none'; T.Sv = 7;
  for (const k of Object.keys(IT).filter((x) => IT[x].wardOnce)) {
    const th = um(k); if (!th) { bad(`${k}: sin umbral en el texto`); continue; }
    const run = (d1, d2) => { const s = game([{ type: 'empire_captain', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['empire', 'empire'] }); const c = U(s, 'empire_captain', 0); c.items = [k]; cur(s); const o = [];
      for (const d of [d1, d2]) { dice(6, d); diceAll(1); o.push(R.woundAndSave(s, c, 1, 3, 0, { auto: true, noRegen: true }).through); } return o; };
    const a = run(th, th), b = run(th - 1, th); n += 2; let ea = [0, 1], eb = [1, 1]; if (MUT === "A") ea = [0, 0]; if (MUT === "B") eb = [1, 0];
    if (a.join() !== ea.join()) bad(`${k}: ${th}+ salva la 1.ª herida y la 2.ª ya no puede (un solo uso): motor ${a} libro ${ea}`);
    if (b.join() !== eb.join()) bad(`${k}: con ${th - 1} la salvación falla pero el objeto se gasta igualmente (una herida = un uso); la 2.ª con ${th} no salva: motor ${b} libro ${eb} (el objeto se gasta al usarse, FAQ)`);
  } T.Sv = sv[0]; T.arm = sv[1]; T.ward = sv[2]; T.W = sv[3]; }
// (b) última Herida
const lone = (k, tipo) => { const ct = tipo || carrierOf(IT[k]); const s = game([{ type: ct, models: 1, items: k ? [k] : [] }], [{ type: 'orc_boyz', models: 10 }], { f: [F2(ct), F2(ct) === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 1 }); const c = put(U(s, ct, 0), 36, 40); put(U(s, 'orc_boyz', 1), 36, 20, Math.PI / 2); cur(s); c.wounds = 1; return { s, c }; };
for (const k of ['vcl_ring', 'brsaj_grail']) {
  const th = um(k), ty = k === 'vcl_ring' ? 'vc_count' : undefined; if (!th) { bad(`${k}: sin umbral`); continue; }
  const x = lone(k, ty); dice(th - 1); R.applyWounds(x.c, 1); n++; if (!(x.c.wounds <= 0 || x.c.models <= 0)) bad(`${k}: con ${th - 1} (<${th}) debería perder la última Herida`);
  const y = lone(k, ty); dice(th); R.applyWounds(y.c, 1); n++; if (!(y.c.wounds === 1 && y.c.models > 0)) bad(`${k}: con ${th}+ debería conservar la última Herida`);
  dice(6); R.applyWounds(y.c, 1); n++; let muerto = y.c.wounds <= 0 || y.c.models <= 0; if (MUT === 'C') muerto = false; if (!muerto) bad(`${k}: 2.ª vez ya no protege (un solo uso)`);
  const z = lone(k, ty); dice(th - 1); R.applyWounds(z.c, 1); n++; /* fallar no gasta: el portador ya murió; control con objeto fallido en 1.er intento no aplicable */
}
{ const k = 'collar_shapesh', th = um(k); const mk = () => { const s = game([{ type: 'tk_king', models: 1, items: [k] }, { type: 'tk_warriors', models: 20 }], [{ type: 'orc_boyz', models: 10 }], { f: ['tk', 'orcs'], phase: 'combat', active: 1 }); const c = put(U(s, 'tk_king', 0), 36, 40); const w = put(U(s, 'tk_warriors', 0), 36, 46); put(U(s, 'orc_boyz', 1), 36, 20, Math.PI / 2); cur(s); c.wounds = 1; return { s, c, w }; };
  const a = mk(), m0 = a.w.models; dice(th); R.applyWounds(a.c, 1); n++; if (!(a.c.wounds === 1 && a.w.models === m0 - 1)) bad(`${k}: con ${th}+ conserva la Herida y muere un modelo amigo`);
  dice(6); R.applyWounds(a.c, 1); n++; let m2 = a.c.wounds <= 0 || a.c.models <= 0; if (MUT === 'D') m2 = false; if (!m2) bad(`${k}: un solo uso`); }
// (c) pociones
const pots = Object.keys(IT).filter((k) => IT[k].potion);
const beber = (items) => { const s = game([{ type: 'empire_captain', models: 1, items }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'strategy', active: 0 }); const u = U(s, 'empire_captain', 0); u.wounds = Math.max(1, u.wounds - 1); cur(s); return { s, u }; };
for (const k of pots) {
  if (!/un solo uso/i.test(IT[k].text)) { bad(`${k}: sin «un solo uso» en el texto`); continue; }
  const { s, u } = beber([k]); diceAll(2); const r1 = R.apply(s, { t: 'drink', id: u.id, k }); n++; if (!r1.ok) { bad(`${k}: la 1.ª vez no se puede beber (${r1.msg || r1.error})`); continue; }
  const r2 = R.apply(s, { t: 'drink', id: u.id, k }); n++; let rej = !r2.ok; if (MUT === 'E') rej = false; if (!rej) bad(`${k}: se bebe dos veces el mismo turno`);
  s.turn += 1; s.active = 0; s.phase = 'strategy'; cur(s); u.potK = null; const r3 = R.apply(s, { t: 'drink', id: u.id, k }); n++; if (r3.ok) bad(`${k}: se bebe otra vez en un turno posterior (un solo uso)`);
}
{ const a = pots.filter((k) => /una sola poci[oó]n por modelo/i.test(IT[k].text)).slice(0, 2); if (a.length === 2) { const { s, u } = beber(a); diceAll(2); const r1 = R.apply(s, { t: 'drink', id: u.id, k: a[0] }); const r2 = R.apply(s, { t: 'drink', id: u.id, k: a[1] }); n++; let rej = r1.ok && !r2.ok; if (MUT === 'F') rej = false; if (!rej) bad(`dos pociones distintas el mismo turno (${a}): «una sola poción por modelo y fase de Mando»`); } }
// (d) aliento de objeto (una vez por partida)
for (const k of Object.keys(IT).filter((x) => IT[x].breathW && IT[x].single)) {
  const wt = carrierOf(IT[k]); const s = game([{ type: wt, models: 1, items: [k] }], [{ type: 'orc_boyz', models: 10 }], { f: [F2(wt), F2(wt) === 'orcs' ? 'empire' : 'orcs'], phase: 'shoot' }); const a = put(U(s, wt, 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 34, Math.PI / 2); cur(s);
  const g1 = R.rangedOf(a); n++; if (!g1 || !g1.breath) { bad(`${k}: sin perfil de aliento antes de usarlo`); continue; }
  a.used = a.used || {}; a.used.breathW = 1; const g2 = R.rangedOf(a); n++; let ok2 = !g2 || !g2.breath; if (MUT === 'G') ok2 = false; if (!ok2) bad(`${k}: tras gastarse el aliento sigue ofreciéndose`);
}
console.log(`Un solo uso (salvaciones especiales, última Herida, pociones, aliento): ${n} mallas.`);
console.log('LÍMITE ABIERTO: pergaminos, sigilos y disipadores automáticos (tests 145), Pendón Reluciente, Moneda del Pagador y rerolls («una vez» con chequeos propios) los cubren los tests de conducta; Fortuna, Favor de Orión, Ojo y objetos de aliento ct_fires (zeroOne) no se comprueban aquí.');
console.log(`Oráculo 89 (Un solo uso, resto de objetos): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
