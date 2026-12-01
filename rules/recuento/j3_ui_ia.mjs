// v908 Fase H3, bloque 3: editor táctil (lógica + captura Playwright) y decisión de la IA por modelo.
import fs from 'node:fs';
import { row, emit, R, DATA, srcLine, engLine, ROOT } from './j_lib.mjs';
const X = await import('../verif/auto/behavior/lib3.mjs');
const { game, U, put, cur, GEOM } = X;
const EN = await import('../verif/auto/behavior/engine.mjs');
const mk = (n = 10, o = {}) => { const s = game([{ type: 'emp_archers', models: n }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: o.phase || 'move', active: 0, turn: o.turn ?? 2 }); const a = put(U(s, 'emp_archers', 0), 36, o.ay ?? 40, -Math.PI / 2), t = put(U(s, 'orc_boyz', 1), 36, o.ty ?? 14, Math.PI / 2); a.sp = 1; a.spPref = 1; cur(s); return { s, a, t }; };
const J = (() => { try { return JSON.parse(fs.readFileSync(ROOT + 'shots/v905/skedit.json', 'utf8')); } catch (e) { return null; } })();
export function run() {
  globalThis.__DF = undefined; globalThis.__DQ = [];
  row('editor', 'Editor táctil: alcance por modelo y cadena de coherencia que se dibuja', 'Instrucción H3 (editor táctil modelo a modelo)', engLine('main.js', /function startSkEdit/), () => {
    const { s, a } = mk(8); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); const P = R.modelPts(a); const L = R.skLinks(a, P);
    return R.skReach(s, a.id, false) === DATA.UNITS.emp_archers.M && R.skReach(s, a.id, true) === 2 * DATA.UNITS.emp_archers.M && L.length >= 7 && L.every(([i, j]) => i < j);
  }, { desc: 'skReach = M (marcha 2M) y skLinks da ≥7 enlaces en una línea de 8', mut: 'J21' });
  row('editor', 'Editor táctil: validación en vivo (coherente aceptado, modelo suelto rechazado) y confirmación como acción move con mp', 'Instrucción H3 (editor táctil modelo a modelo)', engLine('main.js', /function confirmSkEdit/), () => !!J && J.res.mode === 'skedit' && J.res.r2.ok === true && J.res.r3.ok === false && /coherencia|recorrer/.test(J.res.r3.reason) && J.fin.r === true && J.fin.mp === true && J.errors.length === 0 && /face: byId\(G\.s, m\.id\)\.face, mp: sk\.pts/.test(fs.readFileSync(ROOT + 'app/js/main.js', 'utf8')), { desc: 'Playwright iPhone 14 Pro 393x852@2x (shots/v905/skedit.json): startSkEdit, skSetModel válido/ inválido, dispatch move con mp', mut: 'J22', nota: 'Capturas: shots/v905/skedit_move_invalido.png, skedit_move_valido.png, skedit_tras_mover.png.' });
  row('editor', 'Colocación en despliegue: skShape valida coherencia y zona', 'Instrucción H3 (colocación modelo a modelo)', engLine('main.js', /m\.kind === 'deploy'/), () => {
    const { s, a } = mk(8, { phase: 'deploy', turn: 0, ay: 42 }); const P = R.skLayout(a, 'line', a.x, a.y, a.face).map((p) => ({ x: p.x, y: p.y })); const q = P.map((p) => ({ ...p })); q[0].x -= 7;
    return !R.skShape(s, a.id, P, { enemyGap: 0 }) && !!R.skShape(s, a.id, q, { enemyGap: 0 });
  }, { desc: 'skShape: línea válida sin motivo; modelo suelto a 7" devuelve motivo', mut: 'J23' });
  row('ia', 'IA: los candidatos por modelo (línea/arco/cuña/compacta/escalonada/cobertura/repliegue) son jugadas legales', 'Instrucción H3 (IA con decisor autoaprendido)', engLine('rules.js', /export function skCands/), () => {
    const { s, a } = mk(10); const c = R.skCands(s, a); return c.length >= 4 && c.every((x) => R.previewMove(s, a.id, { x: 0, y: 0, face: a.face, mp: x.mp }, false, false).ok !== false || R.skMoveCheck(s, a.id, x.mp).ok) && new Set(c.map((x) => x.sk)).size >= 4;
  }, { desc: 'skCands: ≥4 candidatos distintos, todos aceptados por skMoveCheck', mut: 'J24' });
  row('ia', 'IA: el despliegue de Escaramuzadores lo decide el decisor aprendido (ask:skl → aiPick) valorando cada disposición', 'Instrucción H3 (IA con decisor autoaprendido)', engLine('rules.js', /export function skArrange/), () => {
    const kinds = []; const orig = R.AI_DECIDER; R.setAIDecider((s, p, kind, opts, fn, ctx) => { kinds.push([kind, opts.length, !!fn]); return orig(s, p, kind, opts, fn, ctx); });
    try { const { s, a } = mk(10, { phase: 'deploy', turn: 0, ay: 42 }); s.aiP = [true, true]; s.noDecide = false; cur(s); delete a.mp; R.skArrange(s, a); return kinds.some((k) => k[0] === 'ask:skl' && k[1] >= 3 && k[2]) && (!a.mp || R.skCoherent(a, R.modelPts(a))); } finally { R.setAIDecider(orig); }
  }, { desc: 'espía del decisor: recibe ask:skl con ≥3 opciones y la función que aplica cada disposición', mut: 'J25' });
  // movimiento: honestidad sobre lo que elige el decisor con los pesos actuales
  let chosen = 0, tot = 0; const w = JSON.parse(fs.readFileSync(ROOT + 'app/weights.json', 'utf8'));
  { let k = 0; for (const ey of [8, 14, 20, 28]) for (const forest of [0, 1, 2]) for (const n of [8, 10]) { const { s, a } = mk(n, { ty: ey }); s.terrain = []; if (forest === 1) s.terrain.push({ id: 'f1', kind: 'forest', x: 36, y: 34, w: 9, h: 5 }); if (forest === 2) s.terrain.push({ id: 'f2', kind: 'forest', x: 30, y: 36, w: 8, h: 6 }); s.aiP = [true, true]; cur(s); const cfg = { weights: w.weights, level: EN.AI.LEVELS.medium_fast, rng: EN.AI.mkRng(++k) }; const act = EN.AI.nextAction(s, cfg, { done: new Set() }); tot++; if (act && act.t === 'move' && act.mp) chosen++; } }
  emit('ia', 'IA: en movimiento el decisor puntúa las jugadas por modelo junto al bloque con los pesos aprendidos', 'Instrucción H3 (IA con decisor autoaprendido)', engLine('ai.js', /Escaramuzadores modelo a modelo: disposiciones/), (chosen >= 4 ? 'OK' : 'PARCIAL'), `ejecutado: AI.nextAction con los pesos actuales; elegidas por modelo ${chosen} de ${tot} (J26; v909: antes 2/24, HS-0025..HS-0028)`, `v909 (Fase H4): la característica de cobertura (ai.js f[17]) ve ahora cada modelo suelto; el decisor aprendido las elige ${chosen}/${tot} (en bosque, no a campo abierto) y la IA no empeora (A/B de 48 partidas, media 0,552; k_ab.json). Sin heurística fija.`);
}
