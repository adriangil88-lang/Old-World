// Oráculo 109 (independiente) — Dispersión: alcance de la dispersión de Mago y dispersión del Destino (Core p.110).
// Libro: el Mago nominado debe estar a «Dispel range» del lanzador: Nivel 1-2 → 18", Nivel 3-4 → 24" (la distancia se mide entre peanas); la dispersión del Destino (sin Mago, una vez por turno)
// no suma Nivel: su resultado es la tirada de 2D6. Resultado de dispersión > resultado de lanzamiento dispersa; doble 6 siempre dispersa.
// MUT=R: alcance +6" / F: la dispersión del Destino puede repetirse en el turno → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice, diceAll, msgs } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0, vacios = 0; const bad = (m) => { if (fallos++ < 15) console.log('FALLO', m); };
const IN = (mm) => mm / 25.4, W = DATA.UNITS.empire_mage, L0 = W.wizard.level;
const edge = IN(W.baseW) / 2 + IN(W.baseW) / 2;
// 1) alcance de la dispersión de Mago: lanzamiento 5+4 (+1) = 10; dispersión 5+5 (+Nivel÷2 ≥ 1) = 11 > 10 solo si hay Mago a alcance (la dispersión del Destino, 5+5 = 10, no basta)
for (const lvl of [1, 2, 3, 4]) for (const gap of [16, 17.6, 18.4, 20, 23.6, 24.4, 28]) {
  W.wizard.level = lvl; const s = game([{ type: 'empire_mage', models: 1 }], [{ type: 'state_troops', models: 20 }, { type: 'empire_mage', models: 1 }], { f: ['empire', 'empire'], phase: 'shoot' });
  const w = U(s, 'empire_mage', 0), t = U(s, 'state_troops', 1), dm = U(s, 'empire_mage', 1); put(w, 6, 40); put(t, 6, 26, Math.PI / 2); put(dm, 6 + edge + gap, 40); w.spells = ['fireball']; w.casted = []; cur(s);
  dice(5, 4, 5, 5, 1, 1, 3, 3, 3); diceAll(1); // lanzamiento 3+3+Nivel/2; dispersión doble 6 (desata) → solo si el dispersor es elegible
  const txt = msgs(R.apply(s, { t: 'cast', id: w.id, spell: 'fireball', target: t.id }).events || []); if (!(/ lanza |dispersa el hechizo/.test(txt)) || /no logra|falla estrepitosamente/.test(txt)) { vacios++; continue; }
  const rango = (lvl <= 2 ? 18 : 24) + (MUT === 'R' ? 6 : 0), esp = gap <= rango, got = /dispersa el hechizo|desata/.test(txt); n++;
  if (esp !== got) bad(`Nivel ${lvl} a ${gap}": libro ${esp ? 'dispersa' : 'no dispersa'} (alcance ${rango}"), motor ${got ? 'dispersa' : 'no dispersa'}`); }
W.wizard.level = L0;
// 2) dispersión del Destino: una vez por turno (sin Mago a alcance), sin sumar Nivel; dos lanzamientos seguidos, dispersión 6+5 = 11 > 10 → solo el primero se dispersa
{ const s = game([{ type: 'empire_mage', models: 1 }, { type: 'empire_mage', models: 1 }], [{ type: 'state_troops', models: 20 }, { type: 'empire_mage', models: 1 }], { f: ['empire', 'empire'], phase: 'shoot' });
  const ws = s.units.filter((u) => u.owner === 0 && u.type === 'empire_mage'), t = U(s, 'state_troops', 1), dm = s.units.find((u) => u.owner === 1 && u.type === 'empire_mage'); put(ws[0], 6, 40); put(ws[1], 8, 40); put(t, 6, 26, Math.PI / 2); put(dm, 60, 5); for (const w of ws) { w.spells = ['fireball']; w.casted = []; } cur(s);
  const res = []; for (const w of ws) { dice(5, 4, 6, 5, 1, 1, 3, 3, 3); diceAll(1); const txt = msgs(R.apply(s, { t: 'cast', id: w.id, spell: 'fireball', target: t.id }).events || []); res.push(/dispersa el hechizo/.test(txt)); }
  n += 2; const want = [true, MUT === 'F']; for (let i = 0; i < 2; i++) if (res[i] !== want[i]) bad(`dispersión del Destino, lanzamiento ${i + 1}: motor ${res[i] ? 'dispersa' : 'no dispersa'}, libro ${want[i] ? 'dispersa' : 'no dispersa'} (una vez por turno)`); }
console.log(`Cubierto: alcance de la dispersión de Mago por Nivel (18"/24") con una dispersión desatada (5+5; el Destino con 5+5 no basta).`);
console.log(`Oráculo 109 (dispersión): ${n} comprobaciones · ${fallos} fallos (${vacios} no aplicables)`); process.exit(fallos ? 1 : 0);
