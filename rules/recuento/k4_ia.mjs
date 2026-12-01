// v909 Fase H4, bloque 4 (HR-0036): la IA elige jugadas por modelo con su aprendizaje (sin heurística fija ni forzado).
import fs from 'node:fs';
import { row, emit, R, DATA, srcLine, engLine, ROOT } from './k_lib.mjs';
import { game, U, put, cur, PI } from './k_h.mjs';
const EN = await import('../verif/auto/behavior/engine.mjs'); const AI = EN.AI;
const W = JSON.parse(fs.readFileSync(ROOT + 'app/weights.json', 'utf8')).weights;
function probe() {
  const scen = []; for (const ey of [8, 14, 20, 28]) for (const forest of [0, 1, 2]) for (const n of [8, 10]) scen.push({ ey, forest, n });
  let chosen = 0, forestChosen = 0, openChosen = 0;
  for (const [k, sc] of scen.entries()) {
    const s = game([{ type: 'emp_archers', models: sc.n }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0, turn: 2 });
    const a = put(U(s, 'emp_archers', 0), 36, 40, -PI / 2); put(U(s, 'orc_boyz', 1), 36, sc.ey, PI / 2); a.sp = 1; a.spPref = 1;
    s.terrain = []; if (sc.forest === 1) s.terrain.push({ id: 'f1', kind: 'forest', x: 36, y: 34, w: 9, h: 5 }); if (sc.forest === 2) s.terrain.push({ id: 'f2', kind: 'forest', x: 30, y: 36, w: 8, h: 6 });
    s.aiP = [true, true]; cur(s);
    const act = AI.nextAction(s, { weights: W, level: AI.LEVELS.medium_fast, rng: AI.mkRng(k + 1) }, { done: new Set() });
    if (act && act.t === 'move' && act.mp) { chosen++; if (sc.forest) forestChosen++; else openChosen++; }
  }
  return { chosen, forestChosen, openChosen, total: scen.length };
}
export function run() {
  const E1 = engLine('ai.js', /const covAt = /);
  let P = null; const get = () => (P ||= probe());
  row('IA por modelo', 'La IA puntúa y ELIGE jugadas por modelo cuando convienen (sondeo de 24 escenarios con el decisor aprendido, sin forzado)', 'rules/recuento/k_ab.json (A/B)', E1, () => { const p = get(); return { ok: p.chosen >= 4 && p.forestChosen >= 3, note: `elegidas ${p.chosen}/${p.total} (en bosque ${p.forestChosen}, a campo abierto ${p.openChosen}); antes de v909: 2/24` }; }, { desc: 'AI.nextAction sobre 24 escenarios de Escaramuzadores (distancia enemiga × bosque × tamaño) con app/weights.json', fix: true, mut: 'K14', nota: 'La jugada por modelo sale de la misma valoración aprendida que las demás (aiPick): no hay regla fija ni forzado; la característica de cobertura (f[17]) ahora mide la cobertura de cada modelo suelto.' });
  row('IA por modelo', 'La IA no usa la jugada por modelo a campo abierto sin motivo (no se fuerza)', 'rules/recuento/k_ab.json', E1, () => { const p = get(); return { ok: p.openChosen <= p.chosen - 2 || p.openChosen <= 2, note: `a campo abierto ${p.openChosen} de 8` }; }, { desc: 'mismo sondeo: pocas elecciones sin bosque', mut: 'K14' });
  row('IA por modelo', 'El nivel de la IA en partidas no empeora (A/B de 48 partidas, puntuación media ≥ 0,5)', 'rules/recuento/k_ab.json', engLine('ai.js', /f\[17\]/), () => {
    const j = JSON.parse(fs.readFileSync(ROOT + 'rules/recuento/k_ab.json', 'utf8')); const m = j.series.reduce((t0, x) => t0 + x.puntuacion_candidata * x.partidas, 0) / j.series.reduce((t0, x) => t0 + x.partidas, 0);
    return { ok: j.total_partidas === 48 && Math.abs(m - j.puntuacion_media) < 0.002 && m >= 0.5, note: `media ${m.toFixed(3)}` };
  }, { desc: 'k_ab.json (exp/ab.mjs: candidata con cobertura por modelo contra la anterior, mismos pesos): media ≥ 0,5', nota: 'Dato registrado (sin mutación de código aplicable). Los pesos app/weights.json no cambian: la mejora viene de que la característica ve cada modelo; reentrenar no era necesario porque el decisor ya los elige al verlos mejor cubiertos.' });
  row('IA por modelo', 'Las decisiones opcionales de la IA salen del aprendizaje: la jugada por modelo pasa por aiPick (ask:)/valoración, no por una regla fija', 'memoria del proyecto (decisiones de la IA = aprendizaje)', engLine('ai.js', /covAt/), () => {
    const t = fs.readFileSync(ROOT + 'app/js/ai.js', 'utf8'); const i = t.indexOf('const covAt = '); const blk = t.slice(i, i + 900); return !/forceMp|force.*mp|always.*mp/i.test(blk) && /modelPts/.test(blk);
  }, { desc: 'el bloque de cobertura usa modelPts y no contiene forzado', mut: 'K14' });
}
