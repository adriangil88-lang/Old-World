// Oráculo 2 (v957) — objetos de un solo uso con orden de la Fase de Mando (cmdUse) y con hechizo atado (boundSpell/scrollBM): el SEGUNDO uso no surte efecto.
// Esperado: libro «single use» (ya verificado en items5: el motor lo marca); aquí se comprueba el comportamiento en partida.
import { R, DATA, game, put, cur, diceAll } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0, sinCtx = []; const bad = (m) => { fallos++; console.log('FALLO', m); };
const I = DATA.ITEMS, U = DATA.UNITS;
const reset = () => { globalThis.__DF = undefined; globalThis.__DQ = []; };
const typeFor = (it) => { const o = I[it]; const fac = o.fac || 'empire'; const cands = Object.keys(U).filter((k) => U[k].faction === fac && U[k].cat === 'char' && !U[k].hidden && (!o.onlyT || o.onlyT.includes(k)) && (!o.wiz || U[k].wizard || true)); return cands.find((k) => U[k].general) || cands[0]; };
for (const it of Object.keys(I).filter((k) => I[k].single && I[k].cmdUse)) {
  reset(); const t = typeFor(it); if (!t) { sinCtx.push(it + ' (sin tipo)'); continue; }
  const fa = U[t].faction === 'merc' ? 'empire' : U[t].faction, fb = fa === 'orcs' ? 'empire' : 'orcs';
  let s, u;
  try { s = game([{ type: t, models: 1, gen: true, items: [it] }, { type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: [fa, fb], phase: 'strategy' }); u = s.units.find((x) => x.owner === 0 && x.type === t); cur(s); s.phase = 'strategy'; s.active = 0; u.wounds = Math.max(2, u.wounds || 2); diceAll(3); } catch (e) { sinCtx.push(it + ' (' + e.message.slice(0, 40) + ')'); continue; }
  if (it === 'skl_skalm') u.wounds = 1;
  let r1 = R.apply(s, { t: 'useItem', id: u.id, item: it }); n++;
  if (!r1.ok && /no disponible/.test(r1.reason || r1.error || '')) { u.items = (u.items || []).filter((k) => k !== it); u.banner = it; r1 = R.apply(s, { t: 'useItem', id: u.id, item: it }); }
  if (!r1.ok) { sinCtx.push(`${it} (1.er uso: ${r1.reason || r1.error || '?'})`); continue; }
  const snap = JSON.stringify([u.items, u.used, u.wounds, s.log.length]);
  const r2 = R.apply(s, { t: 'useItem', id: u.id, item: it }); n++;
  const changed = JSON.stringify([u.items, u.used, u.wounds, s.log.length]) !== snap;
  if (MUT === 'M' ? !(r2.ok && changed) : (r2.ok && changed)) bad(`${it}: el segundo uso de un objeto de un solo uso surte efecto`);
}
// --- hechizo atado / pergamino BM de un solo uso: tras el primer lanzamiento el objeto desaparece y el hechizo ya no está disponible
import { wearAny } from '../auto/behavior/tests/_items.mjs';
for (const it of Object.keys(I).filter((k) => I[k].single && I[k].boundSpell && (I[k].boundPL || I[k].scrollBM))) {
  reset(); let w; try { w = wearAny(it); } catch (e) { sinCtx.push(it + ' (' + e.message.slice(0, 40) + ')'); continue; }
  const { s, u, e } = w; if (it === 'moonstone') { /* Caminante del Bosque: personaje élfico silvano dentro de un bosque, otro bosque libre a >6" de enemigos */ s.terrain = [{ id: 'fw1', kind: 'forest', x: 12, y: 24, w: 12, h: 12 }, { id: 'fw2', kind: 'forest', x: 60, y: 8, w: 12, h: 12 }]; e.x = 36; e.y = 40; }
  if (it === 'moonstone') { u.x = 12; u.y = 24; } e.x = it === 'moonstone' ? 36 : 21; e.y = it === 'moonstone' ? 40 : 24; e.face = 0; u.x = it === 'moonstone' ? 12 : 30; u.y = 24; u.face = Math.PI; u.engagedWith = null; e.engagedWith = null; s.phase = 'magic'; s.active = 0; u.casted = []; u.pw = 9; u.dice = 9; diceAll(5); cur(s);
  n++; const antes = R.spellKeys(u).includes(I[it].boundSpell);
  if (!antes) { bad(`${it}: el portador no dispone del hechizo atado`); continue; }
  let why = '', ok1 = false; for (const ph of ['strategy', 'shoot', 'move', 'magic']) for (const t of [e, u]) { if (ok1) break; s.phase = ph; const r = R.apply(s, { t: 'cast', id: u.id, spell: I[it].boundSpell, target: t.id }); if (r.ok) { ok1 = true; } else why += '[' + ph + ':' + (r.reason || r.error) + ']'; }
  if (!ok1) { sinCtx.push(it + ' (1.er lanzamiento rechazado: ' + why + ')'); continue; }
  n++; const quedan = (u.items || []).includes(it) || u.banner === it;
  if (MUT === 'M' ? !quedan : quedan) bad(`${it}: tras lanzar el hechizo atado de un solo uso el objeto sigue en poder del portador`);
  n++; const sigue = R.spellKeys(u).includes(I[it].boundSpell) && !DATA.UNITS[u.type].wizard;
  if (MUT === 'M' ? !sigue : sigue) bad(`${it}: el hechizo atado sigue disponible tras el primer uso`);
}
console.log('sin contexto de prueba:', sinCtx.join('; ') || 'ninguno');
console.log(`Un solo uso (cmdUse, 2.º uso): ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
