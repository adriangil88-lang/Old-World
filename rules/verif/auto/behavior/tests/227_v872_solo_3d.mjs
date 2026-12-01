// v872 — No existe vista 2D: la interfaz solo ofrece la vista 3D; sin WebGL hay un mensaje en castellano (no otra vista)
import fs from 'node:fs';
import { T, ok, eq } from '../lib2.mjs';
const rd = (p) => fs.readFileSync(new URL('../../../../../app/' + p, import.meta.url), 'utf8');
const IDX = rd('index.html'), MAIN = rd('js/main.js'), REN = rd('js/render.js');
const SRC = 'v872: el usuario no quiere vista 2D (app/js/render.js, main.js, index.html)';
T('v872-sin-selector-2d', SRC, 'index.html y main.js no tienen selector, botón, ajuste ni bandera de vista 2D (ni textos visibles que la mencionen)', () => {
  const vis = IDX.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  ok(!/\b2D\b(?!\s*[0-9]|6|3)/.test(vis.replace(/2D6|2D3/g, '')), 'index.html menciona 2D');
  ok(!/__TOW_2D|view2d|mode2d|vista2d|btn2d|id="z2d"|id="z3"/i.test(MAIN + REN + IDX), 'queda una bandera/botón de vista 2D');
  ok(!/(Vista|vista|Modo|modo|Ver en|ver en) 2D/.test(MAIN + IDX), 'texto visible con «vista 2D»');
});
T('v872-render-solo-3d', SRC, 'render.js no contiene el dibujo plano (drawTable, drawUnitBody, drawTerrain, drawRival, drawRing, rama m3) y draw() va siempre a t3draw', () => {
  for (const f of ['drawTable', 'drawUnitBody', 'drawTerrain', 'drawChars2D', 'drawRival', 'drawRing']) ok(!new RegExp('function ' + f + '\\(').test(REN), 'sigue existiendo ' + f);
  ok(!/\bm3\b/.test(REN + MAIN), 'queda la rama view.m3');
  ok(/export function draw\([^)]*\) \{[\s\S]{0,300}return t3draw\(canvas, s, UI\);/.test(REN), 'draw() no delega siempre en t3draw');
});
T('v872-proyeccion-3d', SRC, 'w2s y s2w son la proyección 3D y son inversas entre sí en toda la mesa (selección y colocación por toque)', async () => {
  const V = await import('../.eng/render.js').catch(() => null);
  const R2 = V || await import(new URL('../../../../../app/js/render.js', import.meta.url).href).catch(() => null);
  if (!R2) throw new Error('no se pudo cargar render.js');
  R2.view.w = 393; R2.view.h = 556; R2.view.k = 0; R2.fit();
  let n = 0; for (const [x, y] of [[10, 10], [36, 24], [60, 40], [5, 44]]) { const p = R2.w2s({ x, y }), q = R2.s2w(p); ok(Math.hypot(q.x - x, q.y - y) < 1e-6, `ida y vuelta (${x},${y})`); n++; }
  eq(n, 4, 'puntos probados'); ok(R2.view.pitch > 0 && R2.view.pitch < 1.5, 'cámara inclinada (3D)');
});
T('v872-sin-webgl-mensaje', SRC, 'Sin WebGL no hay vista alternativa: solo el mensaje #glNote en castellano que cubre la mesa y draw() no dibuja nada; el arranque abre siempre en 3D', () => {
  ok(/id="glNote"[^>]*hidden><div><h2>Este juego necesita WebGL<\/h2>/.test(IDX), 'mensaje en index.html'); ok(/view\.noGL = true;[^\n]*\$\('glNote'\)\.hidden = false/.test(MAIN), 'main.js muestra el mensaje si falla WebGL');
  ok(/if \(view\.noGL\) \{[^}]*return; \}/.test(REN), 'draw() no dibuja sin WebGL'); ok(/yaw: 0\.42, pitch: 0\.62/.test(REN), 'arranque en 3D (yaw/pitch)');
});
T('v872-partida-guardada-abre-3d', SRC, 'Una partida guardada con preferencia de vista 2D (campo antiguo) se abre en 3D: ningún campo de la partida elige la vista', () => {
  ok(!/sv\.(view|vista|m3|mode2d|v2d)|s\.(view|vista|m3)\b/.test(MAIN), 'main.js lee un campo de vista de la partida'); ok(!/localStorage[\s\S]{0,60}(vista|view|2d)/i.test(MAIN), 'preferencia de vista en almacenamiento');
});
