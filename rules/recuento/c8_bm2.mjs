// v901 — Fase C8, libro 1 (battlemarch.txt + quickref.txt), tramo B: tablas Para Herir / Para Impactar celda a celda y resumen de turno (quickref.txt).
import fs from 'node:fs';
import { c5, add5, na5, setBook5, srcRef, R, rl, rd, S } from './c8_h.mjs';
const QF = 'rules/new/quickref.txt';
export function quickref() {
  setBook5('battlemarch', 'BM', QF);
  const L = rd(QF).split('\n');
  // ---- Tabla Para Herir (Fuerza del arma x Resistencia del objetivo)
  const wnd = []; const hit = [];
  L.forEach((ln, i) => {
    let m = ln.match(/^\s{10,}(\d+)\s+((?:(?:[2-6]\+|-)\s+){9}(?:[2-6]\+|-))\s*(?:\S.*)?$/);
    if (m && i > 150 && i < 190) { const cells = m[2].trim().split(/\s+/).slice(0, 10); if (cells.length === 10) wnd.push([i + 1, +m[1], cells]); }
  });
  // las filas de Para Herir están enmarcadas con huecos a la derecha: se analiza celda a celda con una expresión más tolerante
  const wr = [];
  for (let i = 160; i < 190; i++) { const m = L[i].match(/^\s*(?:Weapon.s Strength)?\s*(\d+)\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-))*)/); if (m) { const k = +m[1]; if (k >= 1 && k <= 10 && !wr.some((x) => x[1] === k)) wr.push([i + 1, k, m[2].trim().split(/\s+/)]); } }
  wr.sort((a, b) => a[1] - b[1]);
  const hr = [];
  for (let i = 190; i < 258; i++) { const m = L[i].match(/(?:^|\s{3,})(\d+)\s{2,}((?:[2-5]\+\s*){10})\s*$/); if (m) { const k = +m[1]; if (k >= 1 && k <= 10 && !hr.some((x) => x[1] === k)) hr.push([i + 1, k, m[2].trim().split(/\s+/)]); } }
  hr.sort((a, b) => a[1] - b[1]);
  const HW = {}; // expectativa leída del libro
  for (const [ln, S_, cells] of wr) for (let t = 1; t <= 10; t++) { const c = cells[t - 1] ?? '-'; add5; HW[S_ + ',' + t] = [ln, c]; }
  for (let S_ = 1; S_ <= 10; S_++) for (let T = 1; T <= 10; T++) {
    const [ln, c] = HW[S_ + ',' + T] || [0, '?'];
    const exp = c === '-' ? 7 : +c[0];
    c5(`Tabla Para Herir: Fuerza ${S_} contra Resistencia ${T} = ${c === '-' ? '— (imposible)' : c}`, ln ? srcRef(ln) + " [quickref.txt]" : "txt:?", () => (c === '?' ? 'celda no leída' : R.woundNeed(S_, T) === exp || `motor ${R.woundNeed(S_, T)} libro ${exp}`), rl(/^function woundNeed\(S, T\)/));
  }
  const HT = {};
  for (const [ln, a, cells] of hr) for (let t = 1; t <= 10; t++) HT[a + ',' + t] = [ln, cells[t - 1]];
  for (let A = 1; A <= 10; A++) for (let T = 1; T <= 10; T++) {
    const [ln, c] = HT[A + ',' + T] || [0, '?'];
    c5(`Tabla Para Impactar en combate: HA atacante ${A} contra HA objetivo ${T} = ${c}`, ln ? srcRef(ln) + " [quickref.txt]" : "txt:?", () => (c === '?' ? 'celda no leída' : R.meleeHitNeed(A, T) === +c[0] || `motor ${R.meleeHitNeed(A, T)} libro ${c}`), rl(/^const HIT_TBL = \[/));
  }
  return { w: wr.length, h: hr.length };
}
