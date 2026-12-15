// Oráculo 2 — Combates múltiples (Core p.153 «Combat Results & Multiple Units In Combat») y Terreno elevado (Core p.152 «The High Ground»), recalculados desde el texto:
//  • Bonificación por filas: solo la MAYOR entre las unidades del mismo bando; estandarte: uno solo; flanco y retaguardia: una vez por unidad enemiga atacada (se acumulan flanco + retaguardia)
//  • Otros bonos (Orden de combate): se pueden contar por cada unidad que cumpla la regla («podrías reclamarlo dos veces»)
//  • Terreno elevado: +1 solo para el bando cuya fila de combate esté más alta; empate = se anulan
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, put, cur, diceAll, fight, msgs } from '../auto/behavior/lib3.mjs';
import * as G from '../../../app/js/geom.js';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 400) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const horda = (t) => DATA.UNITS[t].sr.includes('horde');
const filas = (u, disr) => { if (disr) return 0; const ranks = Math.ceil(u.models / u.files); let c = 0; for (let r = 2; r <= ranks; r++) if (Math.min(u.files, u.models - u.files * (r - 1)) >= 5) c++; return Math.min(c, 2 + (horda(u.type) ? 1 : 0)); };
const orden = (u) => (u.models >= 10 && u.files >= Math.ceil(u.models / u.files) ? 1 : 0);
// coloca a un atacante contra el defensor d por el lado indicado (frente, flanco izq., flanco der., retaguardia)
const colocar = (a, d, lado) => { const dd = G.dims(d), da = G.dims(a), f = d.face; if (lado === 'front') { const r = dd.d / 2 + da.d / 2; put(a, d.x + Math.cos(f) * r, d.y + Math.sin(f) * r, f + Math.PI); } else if (lado === 'rear') { const r = dd.d / 2 + da.d / 2; put(a, d.x - Math.cos(f) * r, d.y - Math.sin(f) * r, f); } else { const sg = lado === 'flankL' ? 1 : -1, g = f + sg * Math.PI / 2, r = dd.w / 2 + da.d / 2; put(a, d.x + Math.cos(g) * r, d.y + Math.sin(g) * r, g + Math.PI); } };
const escenarios = [ // [modelos A, lado A, modelos B, lado B, modelos orcos]
  [10, 'front', 15, 'flankL', 20], [10, 'flankL', 10, 'flankR', 20], [10, 'flankL', 10, 'rear', 20], [10, 'rear', 15, 'rear', 20], [15, 'front', 10, 'front', 20], [20, 'front', 10, 'rear', 20], [10, 'flankL', 20, 'flankL', 30], [4, 'flankL', 10, 'front', 20], [10, 'front', 5, 'flankR', 20],
];
for (const [mA, lA, mB, lB, mE] of escenarios) {
  const s = game([{ type: 'state_troops', models: mA, std: true }, { type: 'state_troops', models: mB, std: true }], [{ type: 'orc_boyz', models: mE }], { f: ['empire', 'orcs'] });
  const us = s.units.filter((x) => x.owner === 0), A = us[0], B = us[1], E = U(s, 'orc_boyz'); put(E, 36, 30, -Math.PI / 2); A.champ = B.champ = E.champ = 0; A.mus = B.mus = E.mus = 0;
  for (const [u, m] of [[A, mA], [B, mB], [E, mE]]) { u.models = m; u.startModels = m; u.wounds = m * (DATA.UNITS[u.type].W || 1); u.files = Math.min(u.files, m); } // game() impone el mínimo de la unidad: se fija el nº de modelos real
  colocar(A, E, lA); colocar(B, E, lB); R.syncJoined(s); cur(s);
  // separar A y B si se pisan (solo importa el contacto con E)
  const contacto = (x) => R.engagedWith(s, x).includes(E); if (!contacto(A) || !contacto(B)) { bad(`escenario ${mA}${lA}/${mB}${lB}/${mE}: no hay contacto`); continue; }
  const lados = [lA, lB], flancos = new Set(lados.filter((l) => l.startsWith('flank'))), traseras = lados.filter((l) => l === 'rear');
  const flanco = flancos.size ? 1 : 0, rear = traseras.length ? 2 : 0; // «una sola bonificación de flanco por unidad enemiga atacada» (y una de retaguardia)
  const disrE = lados.some((l, i) => l !== 'front' && [mA, mB][i] >= 5);
  const usA = mA + mB, usE = mE;
  const eA = Math.max(filas(A, false), filas(B, false)) + 1 + flanco + rear + orden(A) + orden(B) + (usA > usE ? 1 : 0);
  const eE = filas(E, disrE) + orden(E) + (usE > usA ? 1 : 0);
  diceAll(1); const m = /Combate: .*? (\d+) – (\d+) /.exec(msgs(fight(s))); if (!m) { bad('sin marcador'); continue; }
  eq(`multiple ${mA}${lA} + ${mB}${lB} contra ${mE}: Imperio`, eA, +m[1]);
  eq(`multiple ${mA}${lA} + ${mB}${lB} contra ${mE}: Orcos`, eE, +m[2]);
}
// ── Terreno elevado: gana +1 el bando cuya fila de combate (centro de los modelos en contacto, media peana por detrás de la línea de contacto) está más alta; misma altura o fuera de la colina = nada.
//    Altura de la colina (el libro no da perfil): máxima en el centro y decreciente hacia el borde (distancia de Chebyshev normalizada) ──
const alt = (h, p) => { const dx = Math.abs(p.x - h.x) / (h.w / 2), dy = Math.abs(p.y - h.y) / (h.h / 2), m = Math.max(dx, dy); return m > 1 ? 0 : 2 - m; };
let nh = 0, premios = 0;
for (const lado of ['front', 'flank']) for (let hy = 20; hy <= 32; hy += 0.5) for (const hw of [4, 10, 20]) for (const hx of [30, 36, 42]) {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'] }); const A = U(s, 'state_troops'), E = U(s, 'orc_boyz'); A.champ = E.champ = 0; A.std = E.std = 0; A.mus = E.mus = 0;
  put(E, 36, 24, -Math.PI / 2); colocar(A, E, lado === 'flank' ? 'flankL' : lado); R.syncJoined(s);
  const sc = (terr) => { s.terrain = terr; cur(s); diceAll(1); const s2 = JSON.parse(JSON.stringify(s)); return s2; };
  const marcador = (terr) => { const c = JSON.parse(JSON.stringify(s)); c.terrain = terr; cur(c); diceAll(1); const m = /Combate: .*? (\d+) – (\d+) /.exec(msgs(fight(c))); return m ? [+m[1], +m[2]] : null; };
  const base = marcador([]), con = marcador([{ id: 'h', kind: 'hill', x: hx, y: hy, w: hw, h: hw }]); if (!base || !con) { bad('sin marcador en el barrido de colinas'); continue; }
  const centro = (u, hacia) => { const dm = G.dims(u), prof = dm.d / 2 - (u.baseD || 25) / 25.4 / 2; return { x: u.x + Math.cos(u.face) * prof, y: u.y + Math.sin(u.face) * prof }; };
  // fila de combate: en el lado de contacto; para el flanco del defensor, la fila es la del lado trabado
  const pA = centro(A), hA = alt({ x: hx, y: hy, w: hw, h: hw }, pA);
  let pE; if (lado === 'front') pE = centro(E); else { const g = E.face + Math.PI / 2, dm = G.dims(E), prof = dm.w / 2 - (E.baseW || 25) / 25.4 / 2; pE = { x: E.x + Math.cos(g) * prof, y: E.y + Math.sin(g) * prof }; }
  const hE = alt({ x: hx, y: hy, w: hw, h: hw }, pE);
  const esp = Math.abs(hA - hE) > 0.01 ? (hA > hE ? [1, 0] : [0, 1]) : [0, 0];
  nh++; if (esp[0] + esp[1]) premios++;
  eq(`colina (${hx},${hy}) ${hw}×${hw} contacto ${lado}`, `${esp[0]}/${esp[1]}`, `${con[0] - base[0]}/${con[1] - base[1]}`);
}
console.log(`Terreno elevado: ${nh} posiciones comprobadas, ${premios} con bonificación`);
console.log(`Combates múltiples y terreno elevado: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 20) process.exit(1);
