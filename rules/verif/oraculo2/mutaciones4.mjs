// Autoprueba del oráculo 4: rompe 10 reglas, una a una (MUT4=1..10), y exige que equipo.mjs falle en cada una; sin mutación debe pasar.
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), 'equipo.mjs');
const run = (env) => spawnSync('node', [F], { env: { ...process.env, ...env }, encoding: 'utf8' });
const base = run({}); let ok = base.status === 0; console.log(`${ok ? 'ok' : 'FALLA'}  sin mutación: el oráculo pasa (exit ${base.status})`);
const NAMES = { 1: 'tipo de tropa de Espadones', 2: 'Sv de Saurus', 3: 'nivel de mago en Orcos Boyz', 4: 'Sv propio de Stonehorn (monstruo)', 5: 'Sv del Demonio de Hierro (localizado a mano)', 6: 'armadura de la montura del Conde en Dragón (mountSv)', 7: 'Sv del Campeón Exaltado en corcel (barda)', 8: 'escudo gratis en Tropas Estatales (coherencia)', 9: 'Sv del Skycutter', 10: 'Sv del jinete (Matón en Colmillotrueno) con mountSv' };
let det = 0; for (let i = 1; i <= 10; i++) { const r = run({ MUT4: String(i) }); const caught = r.status !== 0 && /FALLO/.test(r.stdout); if (caught) det++; else ok = false; console.log(`${caught ? 'ok' : 'FALLA'}  mutación ${i} (${NAMES[i]}): ${caught ? 'detectada' : 'NO detectada'}`); }
console.log(`Mutaciones detectadas: ${det}/10`); process.exit(ok && det === 10 ? 0 : 1);
