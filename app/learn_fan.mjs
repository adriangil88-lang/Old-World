// v913 H12 frente 3 — A/B por autojuego del peso de la característica «Fanáticos sueltos» (ai.js f[20]). La IA no tiene una regla fija de disparar a Fanáticos:
// valora su estado con pesos aprendidos y esta prueba elige, por partidas de Goblins Nocturnos con Fanáticos contra el Imperio, qué peso rinde mejor.
// Uso: node learn_fan.mjs [partidas por valor] [valores separados por comas]
import fs from 'node:fs';
import { playGame } from './train.mjs';
import { PRESETS } from './js/data.js';
import { DEFAULT_WEIGHTS, NF } from './js/ai.js';
globalThis.OPT_FAST = 1;
const games = +process.argv[2] || 10, vals = (process.argv[3] || '0,0.3,0.8,1.5').split(',').map(Number);
const W0 = (() => { try { return JSON.parse(fs.readFileSync('./weights.json', 'utf8')).weights.slice(); } catch { return DEFAULT_WEIGHTS.slice(); } })();
while (W0.length < NF) W0.push(DEFAULT_WEIGHTS[W0.length]);
const orcF = PRESETS.orcs[1000].map((e) => e.type === 'night_goblins' ? { ...e, type: 'night_goblins_fan' } : e), emp = PRESETS.empire[1000];
const res = {};
for (const v of vals) {
  let sc = 0, mg = 0, shots = 0, fanKills = 0, rel = 0, n = 0;
  for (let g = 0; g < games; g++) {
    const wA = W0.slice(); wA[20] = v; const wB = W0.slice(); wB[20] = 0; // A prueba el valor v; B es la referencia (peso 0 = «los Fanáticos no importan»)
    const swap = g % 2 === 1; // A juega unas partidas con los Goblins (los Fanáticos son suyos) y otras con el Imperio (puede dispararles)
    const r = playGame({ wA, wB, seed: 4000 + g, facs: swap ? ['orcs', 'empire'] : ['empire', 'orcs'], armiesOv: swap ? [orcF, emp] : [emp, orcF], maxPlies: 60, limit: 1000 });
    const a = r.winner === 0 ? 1 : r.winner === 'draw' ? 0.5 : 0; sc += a; mg += (r.vpA - r.vpB) / 500; n++;
    const lg = JSON.stringify(r.s.log || []); fanKills += (lg.match(/abate a un Fanático/g) || []).length; shots += (lg.match(/dispara[^"]{0,40}Fanático|abate a un Fanático/g) || []).length; rel += r.s.fanSeq || 0;
  }
  res[v] = { score: +(sc / n).toFixed(3), margin: +(mg / n).toFixed(3), fanShots: shots, fanKills, soltados: rel };
  console.log(`w[20]=${v}: partidas ${n} · puntuación ${res[v].score} · margen ${res[v].margin} · disparos a Fanáticos ${shots} · Fanáticos abatidos ${fanKills} · soltados ${rel}`);
}
fs.writeFileSync('./learn_fan_result.json', JSON.stringify({ games, when: new Date().toISOString(), res }, null, 1));
