// Oráculo 2 — resultado de combate y prueba de ruptura (Core p.152-154), recalculados desde el texto del libro:
//  • gana quien tiene más puntos; empate = sin ruptura
//  • Ruptura: 2D6 natural; doble 1 → cede terreno; natural > Ld → rompe y huye; natural ≤ Ld pero natural + diferencia > Ld → retrocede en buen orden
//    (rompe si la Fuerza de Unidad ganadora es más del doble de la perdedora); si no, cede terreno
// Se monta un combate real con dados fijados (todos fallan al impactar) y se lee del registro el marcador, la tirada y el resultado.
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, engage, charged, fight, dice, diceAll, msgs, cur } from '../auto/behavior/lib.mjs';
let n = 0, fallos = 0, vacios = 0; const bad = (m) => { fallos++; if (fallos < 25) console.log('FALLO', m); };
const esperado = (a, b, ld, diff, usW, usL) => { const nat = a + b; if (a === 1 && b === 1) return 'cede'; if (nat > ld) return 'rompe'; if (nat + diff > ld) return usW > usL * 2 ? 'rompe' : 'retrocede'; return 'cede'; };
const motor = (txt) => (/→ rompe|huye/.test(txt) ? 'rompe' : /retrocede en buen orden/.test(txt) ? 'retrocede' : /cede terreno/.test(txt) ? 'cede' : '?');
const escenarios = [ // [modelos ganadora, estandarte, lado, modelos perdedora]
  [10, true, 'front', 10], [10, true, 'flank', 10], [10, true, 'rear', 10], [20, true, 'front', 10], [30, true, 'front', 10], [30, true, 'rear', 10], [25, true, 'front', 12], [24, true, 'front', 12], [26, true, 'front', 12],
];
const U0 = DATA.UNITS.orc_boyz.Ld; const SR0 = DATA.UNITS.orc_boyz.sr;
const montar = (e, ld) => {
  DATA.UNITS.orc_boyz.Ld = ld; DATA.UNITS.orc_boyz.sr = SR0.filter((x) => x !== 'warband'); // sin Banda de guerra (+filas al Ld): se audita aparte
  const s = game([{ type: 'state_troops', models: e[0], std: e[1] }], [{ type: 'orc_boyz', models: e[3] }], { f: ['empire', 'orcs'] });
  const a = U(s, 'state_troops'), d = U(s, 'orc_boyz'); engage(s, a, d, e[2]); charged(s, a, d); return { s, a, d };
};
for (const e of escenarios) {
  // calibrar: nº de dados anteriores a la tirada de ruptura (se reconoce porque la natural es 3+4=7)
  let K = -1;
  for (let k = 0; k <= 80 && K < 0; k++) { const { s } = montar(e, 7); cur(s); dice(...Array(k).fill(1), 3, 4); diceAll(1); const t = msgs(fight(s)); if (/ruptura 7\+/.test(t)) K = k; }
  if (K < 0) { vacios++; console.log('sin calibrar', JSON.stringify(e)); continue; }
  for (const ld of [4, 5, 6, 7, 8, 9, 10]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    const { s } = montar(e, ld); cur(s); dice(...Array(K).fill(1), a, b); diceAll(1);
    const t = msgs(fight(s)), m = /Combate: .*? (\d+) – (\d+) /.exec(t), r = /ruptura (\d+)\+(-?\d+) contra Ld (\d+)/.exec(t);
    if (!m || !r) { vacios++; continue; }
    const sW = +m[1], sL = +m[2]; if (sW <= sL) { vacios++; continue; }
    n++; const diff = sW - sL, esp = esperado(a, b, ld, diff, e[0], e[3]), got = motor(t);
    if (r[3] != ld || +r[1] !== a + b) bad(`lectura ${JSON.stringify(e)} Ld${ld} dados ${a},${b}: registro ${r[0]}`);
    else if (esp !== got) bad(`ruptura ${JSON.stringify(e)} Ld ${ld} dados ${a}+${b} marcador ${sW}-${sL}: libro ${esp} motor ${got}`);
  }
}
DATA.UNITS.orc_boyz.Ld = U0;

// ── Marcador (Core p.151-153 + Tabla de tipos de tropa p.105 + FAQ p.101/190): se recalcula sin usar sideScore ──
// Infantería regular: 5 modelos por fila, bonificación máx. +2 (+1 con Horda); Fuerza de Unidad 1 por modelo.
const rangoMax = (horda) => 2 + (horda ? 1 : 0), minFila = 5;
const bonoFilas = (models, files, horda, disrupta) => { if (disrupta) return 0; const ranks = Math.ceil(models / files); let c = 0; for (let r = 2; r <= ranks; r++) if (Math.min(files, models - files * (r - 1)) >= minFila) c++; return Math.min(c, rangoMax(horda)); };
const ordenCombate = (models, files) => models >= 10 && files >= Math.ceil(models / files); // Orden cerrado, no en Columna de marcha, FU ≥ 10 (FAQ p.101)
let nm = 0;
for (const e of escenarios) {
  const { s, a, d } = montar(e, 7); cur(s); diceAll(1);
  const t = msgs(fight(s)), m = /Combate: .*? (\d+) – (\d+) /.exec(t); if (!m) { vacios++; continue; }
  const lado = e[2], hA = DATA.UNITS.state_troops.sr.includes('horde'), hD = DATA.UNITS.orc_boyz.sr.includes('horde');
  const usA = e[0], usD = e[3];
  const dispD = lado !== 'front' && usA >= 5, dispA = false;
  let sA = bonoFilas(e[0], a.files, hA, dispA) + (e[1] ? 1 : 0) + (ordenCombate(e[0], a.files) ? 1 : 0) + (lado === 'flank' ? 1 : lado === 'rear' ? 2 : 0) + (usA > usD ? 1 : 0);
  let sD = bonoFilas(e[3], d.files, hD, dispD) + (ordenCombate(e[3], d.files) ? 1 : 0) + (usD > usA ? 1 : 0);
  nm++; if (+m[1] !== sA || +m[2] !== sD) bad(`marcador ${JSON.stringify(e)} (filas ${a.files}/${d.files}): libro ${sA}–${sD} motor ${m[1]}–${m[2]}`);
}
console.log(`Marcadores comprobados: ${nm}`);
DATA.UNITS.orc_boyz.sr = SR0;

// ── Terror (Core p.168/180): si el bando ganador incluye una unidad que causa Terror, cada unidad perdedora aplica −1 a su Liderazgo en la prueba de ruptura ──
{ const dW = DATA.UNITS.state_troops, srW = dW.sr; dW.sr = [...srW, 'terror']; let nt = 0;
  try { for (const ld of [4, 6, 8, 10]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    const e = escenarios[0]; let K = -1;
    for (let k = 0; k <= 80 && K < 0; k++) { const { s: s2 } = montar(e, 7); cur(s2); dice(...Array(k).fill(1), 3, 4); diceAll(1); if (/ruptura 7\+/.test(msgs(fight(s2)))) K = k; }
    const { s } = montar(e, ld); cur(s); dice(...Array(K).fill(1), a, b); diceAll(1); const t = msgs(fight(s)), m = /Combate: .*? (\d+) – (\d+) /.exec(t), r = /ruptura (\d+)\+(-?\d+) contra Ld (\d+)/.exec(t);
    if (!m || !r || +m[1] <= +m[2]) { vacios++; continue; }
    nt++; n++; const esp = esperado(a, b, ld - 1, +m[1] - +m[2], e[0], e[3]); if (+r[3] !== ld - 1 || esp !== motor(t)) bad(`Terror Ld ${ld} dados ${a}+${b}: libro Ld ${ld - 1} ${esp}, motor Ld ${r[3]} ${motor(t)}`);
  } } finally { dW.sr = srW; }
  console.log(`Terror en la ruptura: ${nt} casos comprobados`); }
console.log(`Rupturas comprobadas: ${n} · fallan ${fallos} · sin leer ${vacios}`);
if (fallos || n < 500) process.exit(1);
