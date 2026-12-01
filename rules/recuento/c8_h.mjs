// v901 — Fase C8: ayudantes comunes (sondas de Battle March, Cathay y Dawn/Renegade/escenarios)
import fs from 'node:fs';
import * as C from './c8_lib.mjs';
export * from './c8_lib.mjs';
const { R, DATA, UN, game, U, put, cur, resetDice, dice, diceAll, mk, iss } = C;
export const ROOT = new URL('../../', import.meta.url).pathname;
export const E = DATA.EXAMPLES; export const ex = (k) => E[k].army.map((e) => ({ ...e }));
export const rd = (f) => fs.readFileSync(ROOT + f, 'utf8');
export const mainJs = rd('app/js/main.js');
// partida de Battle March con las listas de ejemplo; d: dados que se consumen en orden durante createGame (D6 de objetivo, propiedad…)
export const cgb = (scn, o = {}, d = []) => { resetDice(); if (d.length) dice(...d); const s = R.createGame({ seed: 7, armies: [ex('empire'), ex('orcs')], factions: ['empire', 'orcs'], limit: 600, scn, lists: ['grand', 'grand'], ...o }); resetDice(); return s; };
// escaramuza mínima en mesa de Battle March (sin despliegue; unidades apartadas); a, b: listas de entradas
export const gbm = (a, b, o = {}) => { const s = game(a, b, { f: ['empire', 'orcs'], scn: 'bm_pitched', limit: 600, ...o }); return s; };
export const inI = (arr, rx) => arr.some((x) => rx.test(x));
export const IB = (a, l, c = 'bm', list = 'grand') => DATA.armyIssues(a, l, c, list);
export const rectGap = R.rectGap;
