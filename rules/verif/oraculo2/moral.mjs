// Oráculo 2 — Chequeo de Liderazgo (Core p.97) y Reagrupar con Pérdidas insuperables (Core p.114/«Rally Fleeing Units»), recalculados desde el texto:
//  • 2D6 ≤ Ld supera el chequeo; un doble 6 natural siempre falla y un doble 1 natural siempre supera
//  • Reagrupar: con menos de la mitad de los modelos iniciales −1 Ld; con menos de un cuarto solo reagrupa un doble 1 natural
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, cur, dice } from '../auto/behavior/lib.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 25) console.log('FALLO', m); };
const esperado = (a, b, ld0, mod, cuarto, mus) => { const ld = mus ? Math.min(10, ld0 + 1) : ld0; // Ritmo estable (Core p.201): +1 Ld al reagrupar con músico, máx. 10
  if (cuarto) return a === 1 && b === 1; if (a === 1 && b === 1) return true; if (a === 6 && b === 6) return false; return a + b <= ld + mod; };
const Ld0 = DATA.UNITS.state_troops.Ld;
for (const ld of [2, 3, 4, 5, 6, 7, 8, 9, 10]) for (const [m, ini] of [[20, 20], [11, 20], [10, 20], [9, 20], [6, 20], [5, 20], [4, 20], [1, 20], [40, 80], [19, 80], [20, 80], [21, 80]]) for (const mus of [0, 1]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  DATA.UNITS.state_troops.Ld = ld;
  const s = game([{ type: 'state_troops', models: m }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'] });
  const u = U(s, 'state_troops'); u.startModels = ini; u.models = m; u.mus = mus; u.champ = 0; u.fleeing = true; cur(s); dice(a, b); // sin campeón: la unidad usaría su Ld más alto (Core p.~57), se audita aparte
  const r = R.rallyTest(s, u, u.owner, []);
  const frac = m / ini, cuarto = frac < 0.25, mod = frac < 0.5 ? -1 : 0, esp = esperado(a, b, ld, mod, cuarto, mus);
  n++; if (r !== esp) bad(`reagrupar Ld${ld} ${m}/${ini} músico ${mus} dados ${a}+${b}: libro ${esp} motor ${r}`);
}
DATA.UNITS.state_troops.Ld = Ld0;
console.log(`Reagrupar: ${n} combinaciones comprobadas, ${fallos} fallos`);
if (fallos || n < 1000) process.exit(1);
