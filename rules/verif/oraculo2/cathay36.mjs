// Oráculo 36 (v1031) — CONDUCTA EN PARTIDA de los objetos que el oráculo 35 dejó como LÍMITE ABIERTO: Estandarte de Xen Wun (chequeo de Liderazgo solo para Aguantar y disparar / Disparar y huir),
// Brújula de Relojería (dispersa sola y disipa todo lo «permanece en juego», un uso) y Feng Shi Bo Guardián (−1 para impactar al que ataca al portador). Texto del libro con anclas; el motor, en caja negra.
// MUT=A..F rompen una regla de cada grupo; el oráculo debe discrepar.
import fs from 'node:fs';
import { R, DATA, game, U, cur, diceAll, engage, charged, put, asks, fight } from '../auto/behavior/lib3.mjs';
const rd = (f) => fs.readFileSync(new URL('../../new/' + f, import.meta.url), 'utf8').replace(/\r/g, '').replace(/\s+/g, ' ');
const DAWN = rd('cathay_dawn.txt'), NOTES = rd('cathay_notes.md');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const anc = (src, re, what) => { n++; if (!re.test(src)) { bad(`libro: ancla ausente «${what}»`); return false; } return true; };
const IT = DATA.ITEMS;
if (MUT === 'A') IT.ct_xenwun.xenwun = false; if (MUT === 'B') IT.ct_xenwun.xenwun = true, IT.ct_xenwun.bn = false;
if (MUT === 'D') IT.ct_compass.dispRip = false; if (MUT === 'E') IT.ct_fengshi.bedaz = false; if (MUT === 'F') IT.ct_compass.autoDisp = false;
// ---------- Xen Wun ----------
anc(DAWN, /Xen Wun/, 'Estandarte de Xen Wun'); anc(DAWN, /(Stand (&|and) Shoot|Fire (&|and) Flee).{0,200}Leadership test|Leadership test.{0,200}(Stand (&|and) Shoot|Fire (&|and) Flee)/i, 'Xen Wun: Ld antes de declarar Aguantar y disparar / Disparar y huir');
const xw = (react, v, banner = 'ct_xenwun') => { const s = game([{ type: 'ct_jade', models: 10, std: true, banner }], [{ type: 'ct_levy_bow', models: 10 }], { f: ['ct', 'ct'], phase: 'move', active: 0 }); const a = U(s, 'ct_jade', 0), t = s.units.find((u) => u.owner === 1); put(a, 36, 40, -Math.PI / 2); put(t, 36, 31, Math.PI / 2); cur(s); diceAll(v); const o = asks(s, (x) => R.apply(x, { t: 'charge', id: a.id, target: t.id }), [0, 1], (q) => (/Reacci/.test(q.title) ? react : undefined)); return (o.r.events || []).map((e) => e.msg).join(' | '); };
const LD = /chequeo de Liderazgo por el Estandarte de Xen Wun/;
for (const r of ['shoot', 'fireflee']) { chk(`Xen Wun: «${r}» exige chequeo de Liderazgo`, LD.test(xw(r, 1))); chk(`Xen Wun: «${r}» con 6+6 falla y debe Mantener (no dispara)`, /falla: debe Mantener/.test(xw(r, 6)) && !/dispara a/.test(xw(r, 6))); chk(`Xen Wun: «${r}» con 1+1 supera y dispara`, /supera/.test(xw(r, 1)) && /dispara a/.test(xw(r, 1))); chk(`control sin estandarte: «${r}» no tira Liderazgo`, !LD.test(xw(r, 1, null))); }
chk('Xen Wun: huir sin disparar NO exige chequeo y la unidad huye', !LD.test(xw('flee', 6)) && /huye ante la carga/.test(xw('flee', 6)));
chk('Xen Wun: Mantener no exige chequeo', !LD.test(xw('hold', 6)));
// ---------- Brújula ----------
if (anc(DAWN, /the spell is automatically dispelled with no Dispel roll required\. In addition, all ‘?Remains in Play’? spells currently in play are dispelled, including spells cast by friendly Wizards/, 'Brújula de Relojería')) {
  const cast = (items, extra) => { let s = game([{ type: 'ct_astromancer', models: 1, items }, { type: 'ct_jade', models: 10 }], [{ type: 'orc_weirdboy', models: 1 }], { f: ['ct', 'orcs'], phase: 'shoot', active: 1 }); let w = U(s, 'orc_weirdboy', 1), a = U(s, 'ct_astromancer', 0), j = U(s, 'ct_jade', 0); put(w, 36, 20, Math.PI / 2); put(j, 36, 34, -Math.PI / 2); put(a, 36, 38, -Math.PI / 2); w.spells = ['gaze_gork']; w.casted = []; w.wizLevel = 1; cur(s); if (extra) { a.fx = [{ rip: 1, name: 'prueba', t: 3 }]; } const rs = []; for (let i = 0; i < 2; i++) { diceAll(5); w.casted = []; const o = asks(s, (x) => R.apply(x, { t: 'cast', id: w.id, spell: 'gaze_gork', target: j.id }), [0, 1], (q) => (/dispers/i.test(q.title) ? 'ad' : undefined)); rs.push((o.r.events || []).map((e) => e.msg).join(' | ')); s = o.s; w = U(s, 'orc_weirdboy', 1); a = U(s, 'ct_astromancer', 0); j = U(s, 'ct_jade', 0); } return { rs, a }; };
  const c = cast(['ct_compass'], true);
  chk('Brújula: el hechizo se dispersa automáticamente sin tirada', /usa Br.jula de Relojer.a: el hechizo se dispersa autom/.test(c.rs[0]));
  chk('Brújula: se disipan todos los hechizos «permanece en juego» (también de Magos amigos)', /se disipan todos los hechizos que permanec/.test(c.rs[0]) && !(c.a.fx || []).some((x) => x.rip));
  chk('Brújula: un solo uso (la segunda vez ya no se dispersa sola)', !/usa Br.jula de Relojer.a/.test(c.rs[1]));
  const k = cast([], false); chk('control sin Brújula: no se dispersa sola', !/Br.jula/.test(k.rs[0]));
}
// ---------- Feng Shi Bo Guardián ----------
if (anc(NOTES, /Guardian Feng Shi Bo\* 35 \(-1 impactar a quien ataca al portador en Combate\)/, 'Guardián Feng Shi Bo')) {
  const hits = (items) => { const s = game([{ type: 'ct_astromancer', models: 1, items }], [{ type: 'orc_boyz', models: 5 }], { f: ['ct', 'orcs'], phase: 'combat' }); const a = U(s, 'ct_astromancer', 0), e = U(s, 'orc_boyz', 1); engage(s, a, e); charged(s, e, a, 5); cur(s); diceAll(4); const m = fight(s).map((x) => x.msg).filter((x) => /^Orcos golpea/.test(x)).join(' '); const q = m.match(/\((\d+) ataques, (\d+) impactos/); return q ? +q[2] : -1; };
  const sin = hits([]), con = hits(['ct_fengshi']);
  chk(`Feng Shi Bo: con un 4 los orcos impactan sin el objeto (${sin}) y no con él (${con}, −1 para impactar)`, sin > 0 && con === 0);
}
console.log('LÍMITE ABIERTO: sin simular en partida completa el Muro de escudos del Bastión (no se ofrece en la prueba directa), el Fragmento de las Fauces (doble natural de un Mago enemigo a 18"), la Armadura del Ave de Guerra (Contracarga/Volar 9) y el tope de lanzamientos de los Rollos.');
console.log(`Oráculo 36 (conducta de Xen Wun, Brújula y Feng Shi Bo): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
