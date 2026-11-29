// v843y — fotos del usuario (iPad, 28-nov): zoom de página, popups largos, botones de giro, giros legales, solapes
import fs from 'node:fs';
import { T, R, GEOM, DATA, game, put, U, ok, eq, cur } from '../lib2.mjs';
const rd = (f) => fs.readFileSync(new URL('../../../../../app/' + f, import.meta.url), 'utf8');
const IDX = rd('index.html'), CSS = rd('css/app.css'), MAIN = rd('js/main.js');
T('v843y-sin-pellizco-de-pagina', 'caso 1 (vídeo)', 'Ningún gesto de dos dedos puede ampliar la página en iPadOS/iPhone: viewport, gesture*, touchstart/touchmove multitáctil en captura (también dentro de popups que paran la propagación), touch-action sin pinch-zoom en el UI, text-size-adjust', () => {
  ok(/user-scalable=no/.test(IDX) && /maximum-scale=1/.test(IDX) && /minimum-scale=1/.test(IDX), 'viewport');
  ok(/gesturestart/.test(IDX) && /gesturechange/.test(IDX) && /gestureend/.test(IDX) && /capture: true/.test(IDX), 'gesture* en captura');
  ok(/\['touchstart', 'touchmove'\][^;]*touches\.length > 1[^;]*preventDefault/.test(IDX), 'multitáctil bloqueado');
  ok(/dblclick/.test(IDX), 'doble toque');
  ok(/html, body \{ touch-action: pan-x pan-y;/.test(CSS) && !/html, body \{ touch-action: manipulation/.test(CSS), 'touch-action de la página sin pinch-zoom (manipulation lo permite)');
  ok(/-webkit-text-size-adjust: 100%/.test(CSS), 'text-size-adjust');
  ok(/#cv, #stage \{ touch-action: none/.test(CSS), 'el tablero recibe sus gestos');
});
T('v843y-popups-largos', 'caso 2', 'El cuerpo de los popups largos se desplaza con el dedo y el OK queda siempre visible', () => {
  ok(/#reactPop \.tbscroll, #spellPop \.tbscroll \{ touch-action: pan-y/.test(CSS), 'cuerpo desplazable al tacto (la capa tiene touch-action:none)');
  ok(/#reactPop \.tbcard, #spellPop \.tbcard \{ max-height: 92vh; max-height: calc\(100dvh - 24px\)/.test(CSS), 'altura dinámica (barras de Safari)');
  ok(/\.tbcard \.nrow, #spellPop \.tbcard \.nrow \{ flex: 0 0 auto/.test(CSS), 'fila del OK fija, sin encoger ni solapar');
  ok(/#noticePop \.ncard, #reactPop \.ncard:not\(\.tbcard\) \{ max-height: calc\(100dvh - 24px\); overflow-y: auto; touch-action: pan-y/.test(CSS), 'avisos largos desplazables');
  ok(/orientation: landscape\) and \(max-height: 520px\)/.test(CSS), 'apaisado bajo (iPhone 393x852 girado)');
});
T('v843y-giros-legales', 'caso 5 · Core p.124 (Turn) y p.125 (Reform)', 'En el sitio: 90° cuesta ¼ del Movimiento, 180° la ½; otro ángulo es Reformar (todo el Movimiento, ≤180°); el aviso «Maniobra demasiado larga» solo sale al girar de ala desplazando la unidad (nunca por un giro en el sitio) y ahora indica los botones de giro', () => {
  const s = game([{ type: 'state_troops', models: 24, files: 8 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); const a = put(U(s, 'state_troops', 0), 36, 40, -Math.PI / 2); put(U(s, 'orc_boyz', 1), 10, 10); cur(s);
  const pv = (deg) => R.previewMove(s, a.id, { x: a.x, y: a.y, face: a.face + deg * Math.PI / 180, files: a.files }, false);
  eq(pv(90).cost, 1, 'Turn 90° = ¼ de M (4")'); eq(pv(-90).cost, 1, 'Turn −90°'); eq(pv(180).cost, 2, 'Turn 180° = ½ de M');
  ok(pv(15).ok && pv(15).cost === 4, 'otro ángulo = Reformar: todo el Movimiento'); ok(!pv(200).ok && /180°/.test(pv(200).reason || '') || pv(200).cost >= 4, 'más de 180° no es un giro legal en el sitio');
  for (const d of [15, 30, 90, 135, 180]) ok(!pv(d).tooLong, `giro en el sitio de ${d}° nunca da «Maniobra demasiado larga»`);
  const w = R.previewMove(s, a.id, { x: a.x + 3, y: a.y + 1, face: a.face + 0.26, files: a.files }, false); ok(!w.ok && w.tooLong, 'desplazada y girada = giro de ala ilegal (largo)');
  ok(/pbT1/.test(MAIN) && /pbT2/.test(MAIN) && /pbT3/.test(MAIN) && /Turn \(Core p\.124\)/.test(MAIN), 'botones ⟲90 ⟳90 180 en el sitio (Turn)'); ok(/Para girar en el sitio usa/.test(MAIN), 'el aviso dice cómo girar en el sitio');
});
T('v843y-botones-giro-sin-tapar', 'caso 3', 'Los botones ⟲ ⟳ de despliegue se colocan en el hueco que menos solape con etiquetas y otras unidades (debajo, lados o sobre la etiqueta)', () => {
  const i = MAIN.indexOf('function updateRotHud'), seg = MAIN.slice(i, i + 3500);
  ok(/avoid\.push\(b, lab\(b\)\)/.test(seg) && /avoid\.push\(lab\(own\)\)/.test(seg), 'evita las demás unidades y todas las etiquetas'); ok(/cand = \[/.test(seg) && /best/.test(seg), 'elige entre varias posiciones candidatas');
  ok(!/translate\(-50%, -100%\)/.test(CSS.slice(CSS.indexOf('#rotHud {'), CSS.indexOf('#rotHud {') + 200)), 'ya no se ancla siempre encima de la unidad');
});
const SH = Object.keys(DATA.UNITS).find((k) => k === 'orc_weirdboy');
T('v843y-sin-solapes-de-peanas', 'caso 4 · Core p.123 «Moving»', 'Dos unidades (p. ej. un personaje solitario enemigo y mi General) no pueden ocupar el mismo sitio: colocar una sobre otra se rechaza; el contacto de peana legal deja separación ≥ 0 y las etiquetas se apilan sin tapar', () => {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'empire_general', models: 1 }], [{ type: 'orc_boyz', models: 10 }, { type: SH, models: 1 }], { f: ['empire', 'orcs'], phase: 'move' });
  const g = s.units.find((u) => /general/.test(u.type) && u.owner === 0), sh = s.units.find((u) => u.type === 'orc_weirdboy' && u.owner === 1);
  if (g && sh) { put(sh, 36, 20); put(g, 36, 30); cur(s); const r = R.previewMove(s, g.id, { x: 36, y: 20, face: g.face, files: g.files }, false); ok(!r.ok, 'mover mi General encima del Chamán enemigo se rechaza: ' + (r.reason || '')); }
  else ok(false, 'faltan unidades del escenario: ' + s.units.map((u) => u.type));
  const lab = fs.readFileSync(new URL('../../../../../app/js/render.js', import.meta.url), 'utf8'); ok(/for \(let k = 0; k < 4 && !b; k\+\+\) \{ const c = box\(txt, k \* \(h \+ 3\)\); if \(!hit\(c\)\) b = c; \}/.test(lab), 'las etiquetas que chocan se apilan (no se tapan)');
});
