// Oráculo 2 — Lanzamiento de hechizos (Core p.108-110 «Casting Roll, Casting Result & Casting Value»; «Miscasts & Perfect Invocations») recalculado desde el texto:
//  • resultado = 2D6 + Nivel del Mago ÷ 2 redondeando arriba (FAQ Core p.108, que sustituye al «+ Nivel» del libro); se lanza si resultado ≥ valor de lanzamiento
//  • doble 6 natural: se lanza siempre (invocación perfecta); doble 1 natural: pifia, no se lanza, sea cual sea el resultado
import fs from 'node:fs';
import { R, DATA } from '../auto/behavior/engine.mjs';
import { dice, diceAll, msgs, cur, put, U, game, join, withSr } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 40) console.log('FALLO', m); };
// Valor de lanzamiento de la Bola de Fuego leído del libro (primer «Casting Value» tras el título «1. Fireball»)
const txt = fs.readFileSync(new URL('../../core.txt', import.meta.url), 'utf8').split('\n'), i0 = txt.findIndex((l, i) => /^\f?1\. Fireball/.test(l) && /Casting Value/.test(txt.slice(i, i + 12).join('\n')));
const CV = +(/Casting Value:\s*(\d+)\+/.exec(txt.slice(i0, i0 + 14).join('\n')) || [0, 0])[1]; // columna izquierda (primer valor de la línea)
if (!(CV >= 5 && CV <= 12)) { console.log('no se pudo leer el valor de lanzamiento'); process.exit(1); }
const L0 = DATA.UNITS.empire_mage.wizard.level;
for (const lvl of [1, 2, 3, 4]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  DATA.UNITS.empire_mage.wizard.level = lvl;
  const s = game([{ type: 'empire_mage', models: 1 }], [{ type: 'state_troops', models: 20 }], { f: ['empire', 'empire'], phase: 'shoot' });
  const w = U(s, 'empire_mage', 0), t = U(s, 'state_troops', 1); put(w, 36, 40); put(t, 36, 26, Math.PI / 2); w.spells = ['fireball']; w.casted = []; cur(s);
  dice(a, b, 1, 1, 3, 3, 3); diceAll(1);
  const r = R.apply(s, { t: 'cast', id: w.id, spell: 'fireball', target: t.id }), txtE = msgs(r.events || []), lanzado = / lanza /.test(txtE) && !/no logra|falla estrepitosamente/.test(txtE);
  const esp = (a === 6 && b === 6) ? true : (a === 1 && b === 1) ? false : a + b + Math.ceil(lvl / 2) >= CV;
  n++; if (esp !== lanzado) bad(`Nivel ${lvl} dados ${a}+${b} (valor ${CV}+): libro ${esp ? 'se lanza' : 'no se lanza'} motor ${lanzado ? 'se lanza' : 'no se lanza'}`);
}

// ── Dispersión (Core p.110-111 + FAQ p.110): tirada de dispersión + Nivel ÷ 2 (arriba) > resultado de lanzamiento; doble 6 desata (siempre dispersa); doble 1 = superado en el Arte (no dispersa);
//    una invocación perfecta (doble 6 al lanzar) no se puede dispersar ──
let nd = 0;
for (const lvl of [1, 2, 3, 4]) for (const [a, b] of [[4, 5], [2, 6], [3, 5], [5, 6], [6, 6]]) for (let c = 1; c <= 6; c++) for (let d = 1; d <= 6; d++) {
  DATA.UNITS.empire_mage.wizard.level = lvl;
  const s = game([{ type: 'empire_mage', models: 1 }], [{ type: 'state_troops', models: 20 }, { type: 'empire_mage', models: 1 }], { f: ['empire', 'empire'], phase: 'shoot' });
  const w = U(s, 'empire_mage', 0), t = U(s, 'state_troops', 1), dm = U(s, 'empire_mage', 1); put(w, 36, 40); put(t, 36, 26, Math.PI / 2); put(dm, 40, 30); w.spells = ['fireball']; w.casted = []; cur(s);
  dice(a, b, c, d, 1, 1, 3, 3, 3); diceAll(1);
  const txtE = msgs(R.apply(s, { t: 'cast', id: w.id, spell: 'fireball', target: t.id }).events || []);
  const h = Math.ceil(lvl / 2), perfecta = a === 6 && b === 6, res = a + b + h;
  if (!perfecta && res < CV) continue; // no se lanza: no hay dispersión
  const disp = !perfecta && ((c === 6 && d === 6) || (!(c === 1 && d === 1) && c + d + h > res));
  nd++; n++; if (disp !== /dispersa el hechizo/.test(txtE)) bad(`dispersión Nivel ${lvl} lanzamiento ${a}+${b}=${res} dispersión ${c}+${d}: libro ${disp ? 'dispersa' : 'no dispersa'} motor ${disp ? 'no dispersa' : 'dispersa'}`);
}
console.log(`Dispersión: ${nd} combinaciones comprobadas`);

// ── Resistencia a la magia (-X) (Core p.108): la tirada de lanzamiento de cualquier hechizo contra una unidad enemiga que incluya modelos con la regla sufre el modificador; no es acumulable (vale el mayor) ──
let nr = 0;
const cargar = (hostSr, charSr, lvl, a, b) => { const run = () => { DATA.UNITS.empire_mage.wizard.level = lvl; const s = game([{ type: 'empire_mage', models: 1 }], [{ type: 'state_troops', models: 20 }, ...(charSr.length ? [{ type: 'empire_captain', models: 1 }] : [])], { f: ['empire', 'empire'], phase: 'shoot' });
  const w = U(s, 'empire_mage', 0), t = U(s, 'state_troops', 1); put(w, 36, 40); put(t, 36, 26, Math.PI / 2); w.spells = ['fireball']; w.casted = []; if (charSr.length) join(s, U(s, 'empire_captain', 1), t); cur(s); dice(a, b, 1, 1, 3, 3, 3); diceAll(1);
  const m = msgs(R.apply(s, { t: 'cast', id: w.id, spell: 'fireball', target: t.id }).events || []); return / lanza /.test(m) && !/no logra|falla estrepitosamente/.test(m); };
  return withSr('state_troops', hostSr, () => withSr('empire_captain', charSr, run)); };
for (const [hostSr, charSr, X] of [[[], [], 0], [['magRes'], [], 1], [['magRes2'], [], 2], [['magRes3'], [], 3], [['magRes'], ['magRes2'], 2], [['magRes'], ['magRes3'], 3], [['magRes2'], ['magRes'], 2], [[], ['magRes2'], 2]]) for (const lvl of [2, 4]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const esp = (a === 6 && b === 6) ? true : (a === 1 && b === 1) ? false : a + b + Math.ceil(lvl / 2) - X >= CV;
  nr++; n++; const got = cargar(hostSr, charSr, lvl, a, b); if (got !== esp) bad(`Resistencia a la magia (-${X}) [unidad ${hostSr} / personaje ${charSr}] Nivel ${lvl} dados ${a}+${b}: libro ${esp ? 'se lanza' : 'no se lanza'} motor ${got ? 'se lanza' : 'no se lanza'}`);
}
console.log(`Resistencia a la magia: ${nr} combinaciones comprobadas`);
DATA.UNITS.empire_mage.wizard.level = L0;
console.log(`Lanzamiento (valor ${CV}+): ${n} combinaciones comprobadas, ${fallos} fallos`);
if (fallos || n < 400) process.exit(1);
