// Autoprueba del oráculo 5 (opciones): rompe 10 reglas, una a una (MUT5=1..10), y exige que opciones.mjs falle en cada una; sin mutación debe pasar.
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), 'opciones.mjs');
const run = (env) => spawnSync('node', [F], { env: { ...process.env, ...env }, encoding: 'utf8' });
const base = run({}); let ok = base.status === 0; console.log(`${ok ? 'ok' : 'FALLA'}  sin mutación: el oráculo pasa (exit ${base.status})`);
const NAMES = { 1: 'coste de armadura completa de Elegidos', 2: 'armadura completa del Señor de las Runas', 3: 'armas a dos manos de Ballesteros', 4: 'lanzas de Caballeros Negros', 5: 'armadura ligera de Jinetes Terratenientes', 6: 'arma a dos manos del Capitán de Caballeros de la Necrópolis', 7: 'lanzas de empuje de Ungors', 8: 'armadura completa de Demigrifos', 9: 'hachas arrojadizas de Montaraces', 10: 'lanzas de Caballeros Elegidos' };
let det = 0; for (let i = 1; i <= 10; i++) { const r = run({ MUT5: String(i) }); const caught = r.status !== 0 && /FALLO/.test(r.stdout); if (caught) det++; else ok = false; console.log(`${caught ? 'ok' : 'FALLA'}  mutación ${i} (${NAMES[i]}): ${caught ? 'detectada' : 'NO detectada'}`); }
console.log(`Mutaciones detectadas: ${det}/10`); process.exit(ok && det === 10 ? 0 : 1);
