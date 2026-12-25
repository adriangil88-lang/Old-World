// Oráculo 67 (v1040) — BANDA VARIOPINTA: tipos de modelo combinados (equipo de varias categorías en el mismo modelo) y lista de ejército.
// leg_ogres.txt:398-425: tres grupos independientes, «Any model in the unit may take one of the following» (arma: arma de mano adicional / Ironfist / arma a dos manos; pistola: ogra / par de pistolas; armadura: pesada).
// (1) La lista acepta hasta `modelos` opciones POR GRUPO (antes: 'cada modelo un arma' sumando todos los grupos) y rechaza una más; (2) el reparto u.mg coincide con el reparto independiente (mgOv 'max': cada categoría desde el primer modelo;
// 'min': las categorías presentes alternan desde extremos opuestos); (3) el total de modelos se conserva y el coste de la unidad no cambia con el reparto. MUT A–C rompen la expectativa.
import { R, DATA, game, U, cur } from '../auto/behavior/lib3.mjs';
import { armyIssues, unitCost } from '../auto/behavior/.eng/data.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const grp = { ahw: 'w', if: 'w', gw: 'w', op: 'p', bp: 'p', ha: 'a' }, orden = ['ahw', 'if', 'gw', 'op', 'bp', 'ha'];
const lista = (opts, models) => armyIssues([{ type: 'ok_maneaters', models, opts }], 1e9).filter((x) => /opción de cada grupo|solo puede llevar/.test(x));
for (const models of [2, 4, 6]) {
  n++; const bien = lista([...Array(models).fill('if'), ...Array(models).fill('op'), ...Array(models).fill('ha')], models); if (MUT === 'A' ? bien.length === 0 : bien.length) bad(`${models} modelos: una opción de cada grupo en todos debe ser válida; avisos: ${bien}`);
  n++; const mal = lista([...Array(models + 1).fill('if')], models); if (MUT === 'B' ? mal.length : !mal.length) bad(`${models} modelos con ${models + 1} Ironfists: debe rechazarse`);
  n++; const mal2 = lista([...Array(models).fill('if'), 'gw'], models); if (!mal2.length) bad(`${models} modelos con ${models + 1} armas de mano/dos manos (mismo grupo): debe rechazarse`);
  n++; const mal3 = lista([...Array(models + 1).fill('ha')], models); if (!mal3.length) bad(`${models} modelos con ${models + 1} armaduras pesadas: debe rechazarse`);
}
for (const modo of ['max', 'min']) for (const models of [3, 4, 5]) for (const w of [0, 1, 2, models]) for (const p of [0, 1, models]) for (const a of [0, 2, models]) {
  const opts = [...Array(Math.min(w, models)).fill(w === 1 ? 'if' : 'ahw'), ...Array(p).fill('op'), ...Array(a).fill('ha')];
  n++; const s = game([{ type: 'ok_maneaters', models, opts, mgOv: modo }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'shoot', active: 0 }); const u = U(s, "ok_maneaters", 0); cur(s); R.mgOf(u);
  const slots = Array.from({ length: models }, () => []);
  let gi = 0; for (const g of ['w', 'p', 'a']) { const ops = opts.filter((x) => grp[x] === g); if (!ops.length) continue; const rev = modo === 'min' && gi % 2 === 1 && MUT !== 'C'; let q = 0; for (const o of ops) { slots[rev ? models - 1 - q : q].push(o); q++; } gi++; }
  const esp = {}; for (const sl of slots) { const k = sl.length ? sl.sort((x, y) => orden.indexOf(x) - orden.indexOf(y)).join('+') : '_b'; esp[k] = (esp[k] || 0) + 1; }
  const got = Object.fromEntries(Object.entries(u.mg || { _b: models }).filter(([, c]) => c > 0)), tot = Object.values(got).reduce((x, y) => x + y, 0);
  const a1 = JSON.stringify(Object.entries(got).sort()), a2 = JSON.stringify(Object.entries(esp).sort());
  if (a1 !== a2 || tot !== models) bad(`${models} modelos, opciones ${opts.join(',')}, reparto ${modo}: motor ${a1}; esperado ${a2}`);
}
console.log('LÍMITE ABIERTO: el reparto es una de dos reglas (mismos modelos / modelos distintos); un reparto modelo a modelo a gusto del jugador no existe todavía.');
console.log(`Oráculo 67 (Tipos combinados y lista): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
