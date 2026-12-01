// v910 Fase H5, bloque 6: IA por modelo en cada tipo de escenario (decisor aprendido, sin forzado) y A/B.
import fs from 'node:fs';
import { row, R, DATA, srcLine, engLine, ROOT } from './l_lib.mjs';
const EN = await import('../verif/auto/behavior/engine.mjs'); const AI = EN.AI;
const W = JSON.parse(fs.readFileSync(ROOT + 'app/weights.json', 'utf8')).weights;
const types = { campo_abierto: () => ({ ter: [], locs: [] }), bosque: () => ({ ter: [{ id: 'f', kind: 'forest', x: 36, y: 37, w: 9, h: 5 }], locs: [] }), colina: () => ({ ter: [{ id: 'h', kind: 'hill', x: 36, y: 37, w: 10, h: 6 }], locs: [] }), edificio: () => ({ ter: [{ id: 'b', kind: 'building', x: 36, y: 36, w: 6, h: 5 }], locs: [] }), ruina: () => ({ ter: [{ id: 'r', kind: 'ruin', x: 36, y: 37, w: 8, h: 4 }], locs: [] }), objetivo: () => ({ ter: [], locs: [{ x: 38, y: 37, vp: 25, rad: 3 }] }) };
let P = null;
function probe() {
  const out = {};
  for (const [name, mk] of Object.entries(types)) {
    let ch = 0, tot = 0;
    for (const ey of [12, 18, 24, 30]) for (const n of [8, 10]) for (const seed of [1, 2]) {
      const s = R.createGame({ seed: 3, armies: [[{ type: 'emp_archers', models: n, items: [], opts: [] }], [{ type: 'orc_boyz', models: 10, items: [], opts: [] }]], factions: ['empire', 'orcs'], limit: 1000, scn: 'glory', comp: 'open', sec: 'none' });
      R.__setCUR(s); const a = s.units.find((u) => u.owner === 0), e = s.units.find((u) => u.owner === 1);
      Object.assign(a, { x: 36, y: 40, face: -Math.PI / 2, sp: 1, spPref: 1 }); Object.assign(e, { x: 36, y: ey, face: Math.PI / 2 });
      const t = mk(); s.terrain = t.ter; s.locs = t.locs; s.phase = 'move'; s.active = 0; s.turn = 2; s.aiP = [true, true]; R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face));
      const act = AI.nextAction(s, { weights: W, level: AI.LEVELS.medium_fast, rng: AI.mkRng(seed * 31 + n) }, { done: new Set() }); tot++; if (act && act.t === 'move' && act.mp) ch++;
    }
    out[name] = ch;
  }
  return out;
}
export function run() {
  globalThis.__DF = null; globalThis.__DQ = [];
  const get = () => (P ||= probe()), E1 = engLine('ai.js', /const covAt = /);
  for (const [name, min] of [['bosque', 12], ['colina', 12], ['ruina', 12], ['objetivo', 12], ['edificio', 1]]) row('IA por modelo', `La IA elige jugadas por modelo con su decisor aprendido en escenario de tipo «${name}» (sondeo de 16 casos)`, 'rules/recuento/l_ab.json (sondeo)', E1, () => { const p = get(); return { ok: p[name] >= min, note: `${p[name]}/16 (mínimo ${min})` }; }, { desc: `AI.nextAction con app/weights.json sobre 16 casos de ${name}`, fix: name === 'edificio', mut: name === 'edificio' ? 'L33' : undefined });
  row('IA por modelo', 'A campo abierto la IA no usa la jugada por modelo sin motivo (no se fuerza)', 'rules/recuento/l_ab.json', E1, () => { const p = get(); return { ok: p.campo_abierto <= 4, note: `${p.campo_abierto}/16` }; }, { desc: 'mismo sondeo: pocas elecciones sin terreno ni objetivo' });
  row('IA por modelo', 'El nivel de la IA en partidas no empeora (A/B de 48 partidas contra la IA v909, puntuación media ≥ 0,5)', 'rules/recuento/l_ab.json', E1, () => {
    const j = JSON.parse(fs.readFileSync(ROOT + 'rules/recuento/l_ab.json', 'utf8')); const m = j.series.reduce((t0, x) => t0 + x.puntuacion_candidata * x.partidas, 0) / j.series.reduce((t0, x) => t0 + x.partidas, 0);
    return { ok: j.total_partidas === 48 && Math.abs(m - j.puntuacion_media) < 0.002 && m >= 0.5, note: `media ${m.toFixed(3)}` };
  }, { desc: 'l_ab.json (partidas ejecutadas con el harness de app/train.mjs): media ≥ 0,5', nota: 'Dato registrado: una variante previa (término de objetivo en f[17]) empeoraba (0,417) y se descartó.' });
}
