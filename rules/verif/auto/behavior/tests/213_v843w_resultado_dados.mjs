// v843w (puntos 3 y 8) — tras cada tanda (impactar / herir / salvar) una ventana de RESULTADO muestra los dados reales con ✔/✘ y espera OK; el resultado no cambia respecto a sin avisos
import { T, R, game, U, ok, eq, bout, cur, diceAll, dlog } from '../lib2.mjs';
import fs from 'node:fs';
function ackRun(s, f) { const needs = [], ans = {}; for (let k = 0; k < 400; k++) { const c = structuredClone(s); c.ans = { ...ans }; c.askMode = { ack: { 0: true, 1: true } }; const log0 = dlog().slice(); try { const r = f(c); return { r, s: c, needs }; } catch (e) { if (!e.need) throw e; needs.push(e.need); ans[e.need.k] = 'ok'; globalThis.__DLOG = log0; } } throw new Error('demasiados avisos'); }
T('v843w-resultado-dados-combate', 'Core p.148-150 (impactar, herir) y p.150 (salvaciones)', 'En un combate cuerpo a cuerpo salen, cada una con su OK, la ventana «Resultado de impactar» (con los dados lanzados y su ✔/✘) y la de «Resultado: heridas y salvaciones» (dados para herir y salvaciones); con todos los dados = 5 se ven 5✔ (impactar 4+)', () => {
  const s = bout('state_troops', {}, 'orc_boyz', {}, { noFight: true, charge: 4, fa: 'empire', fb: 'orcs' }).s; cur(s); diceAll(5);
  const a = ackRun(s, (c) => { cur(c); const ev = []; R.resolveCombats(c, ev); return ev; });
  const h = a.needs.find((n) => /^Resultado de impactar/.test(n.title)), w = a.needs.find((n) => /^Resultado: heridas y salvaciones/.test(n.title));
  ok(h, 'ventana de resultado de impactar: ' + a.needs.map((n) => n.title).join(' | ')); ok(w, 'ventana de resultado de heridas y salvaciones');
  const row = h.tbls[0].rows[0]; ok(row.dice ? row.dice.length >= 1 && row.dice.every((d) => d.v === 5 && d.ok) : /dados?$/.test(row[0]) && /5✔/.test(row[1]), 'se ven los dados lanzados: ' + JSON.stringify(row));
  ok(h.opts[0][0] === 'ok', 'espera OK'); ok(a.needs.findIndex((n) => n === h) < a.needs.findIndex((n) => n.title === 'Tirada para herir') && a.needs.findIndex((n) => n.title === 'Tirada para herir') < a.needs.findIndex((n) => n === w), 'orden: impactar → herir → resultado');
});
T('v843w-dados-solo-con-ok', 'v843w punto 3', 'La ventana de dados del tablero (#dice) ya no se cierra sola: no hay temporizador y lleva el botón OK', () => {
  const src = fs.readFileSync(new URL('../../../../../app/js/main.js', import.meta.url), 'utf8');
  ok(!/diceTm = setTimeout\(\(\) => \{ box\.hidden = true/.test(src), 'sin cierre automático'); ok(/id="diceOk"/.test(src), 'botón OK de la ventana de dados');
});
