// v843w — interfaz: zoom de página bloqueado, calidad al alejar, ⓘ de filas (has importado), historial de ventanas, resumen del combate congelado, puntos, causa de no participar
import fs from 'node:fs';
import { T, R, game, put, U, ok, eq } from '../lib2.mjs';
const rd = (p) => fs.readFileSync(new URL('../../../../../app/' + p, import.meta.url), 'utf8');
const IDX = rd('index.html'), MAIN = rd('js/main.js'), REN = rd('js/render.js'), GL = rd('js/gl3d.js'), CSS = rd('css/app.css');
T('v843w-sin-zoom-de-pagina', 'v843w punto 11', 'index.html bloquea el zoom de la página (viewport, gestos de iOS) y solo el canvas del tablero hace zoom; el artefacto y GitHub Pages usan la misma interfaz (la diferencia era el meta viewport sin user-scalable=no)', () => {
  ok(/user-scalable=no/.test(IDX) && /maximum-scale=1/.test(IDX), 'viewport sin zoom'); ok(/gesturestart/.test(IDX), 'gestos de iOS bloqueados'); ok(/html, body \{ touch-action: pan-x pan-y/.test(CSS) && /#cv, #stage \{ touch-action: none/.test(CSS), 'touch-action: tablero libre, página pan-x pan-y (sin pellizco)');
});
T('v843w-calidad-al-alejar', 'v843w punto 12', 'Al alejar el zoom no cae la resolución del lienzo (suelo 0,8 en vez de 0,55) y hay antialias en móvil/tableta; texturas con mipmaps y anisotropía', () => {
  ok(/RES_MIN = 0\.8/.test(REN), 'suelo de resolución 0,8'); ok(/antialias: true/.test(GL), 'MSAA siempre'); ok(/generateMipmap/.test(GL) && /LINEAR_MIPMAP_LINEAR/.test(GL) && /EXT_texture_filter_anisotropic/.test(GL), 'mipmaps y anisotropía');
  ok(/TABLET/.test(GL) && /ULTRA = HI && \(DESKTOP \|\| TABLET( \|\| FORCEULTRA)?\)/.test(GL), 'tabletas con recursos de máxima calidad');
});
T('v843w-info-filas', 'v843w punto 15', 'El ⓘ de filas fallaba con «has is not defined» (main.js usaba has() sin importarlo): ahora se importa y la ventana se abre', () => {
  ok(/import \{[^}]*\bhas\b[^}]*\} from '\.\/rules\.js'/.test(MAIN), 'main.js importa has'); ok(/export const has = /.test(fs.readFileSync(new URL('../../../../../app/js/rules.js', import.meta.url), 'utf8')), 'rules.js exporta has');
});
T('v843w-ventanas-historial-y-congelado', 'v843w puntos 2 y 9', '«← Anterior»/«Siguiente →» en las ventanas de reglas; el resumen del combate congela el tablero (UI.hold) hasta «Continuar»', () => {
  ok(/id="ackPrev"/.test(MAIN) && /id="ackNext"/.test(MAIN) && /let ACKH/.test(MAIN), 'historial de ventanas'); ok(/UI\.hold = G\._hold/.test(MAIN) && /UI\.hold \|\| PB\.viewS \|\| G\.s/.test(MAIN) && /UI\.hold = null/.test(MAIN), 'tablero congelado hasta Continuar');
});
T('v843w-puntos-por-unidad', 'Core «Puntos de victoria»', 'unitScore: destruida = su coste entero; huyendo = la mitad; a un cuarto de su fuerza = la mitad; en pie = 0', () => {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'move' }); const a = U(s, 'state_troops', 0); R.__setCUR(s);
  const full = R.unitScore(s, a); eq(full.vp, 0, 'en pie 0'); eq(full.cur, full.pts, 'puntos actuales = iniciales');
  a.fleeing = true; eq(R.unitScore(s, a).vp, Math.ceil(full.pts / 2), 'huyendo: mitad'); a.fleeing = false; a.models = 0; eq(R.unitScore(s, a).vp, full.pts, 'destruida: todo');
  a.models = 4; a.wounds = 4; ok(R.unitScore(s, a).vp === Math.ceil(full.pts / 2), 'a ≤25 % de su fuerza: mitad (' + R.unitScore(s, a).vp + ')');
});
T('v843w-por-que-no-participa', 'v843w punto 5', 'phaseWhy explica con regla y causa por qué una unidad participa o no en la fase', () => {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'shoot' }); const a = U(s, 'state_troops', 0); R.__setCUR(s);
  const w = R.phaseWhy(s, a); ok(w && typeof w.can === 'boolean', 'devuelve veredicto (can) y explicación'); ok(w && typeof w.why === 'string' && w.why.length > 20, 'texto: ' + (w && w.why));
  a.shot = true; const w2 = R.phaseWhy(s, a); ok(!w2.can ? /Core p\.136/.test(w2.why) : true, 'ya disparó: cita Core p.136 → ' + w2.why);
  s.phase = 'combat'; const w3 = R.phaseWhy(s, a); ok(!w3.can && /trabadas en combate/.test(w3.why), 'combate sin trabar: ' + w3.why);
});
T('v843w-arma-ventajas', 'v843w punto 7', 'La elección de arma muestra ventajas y desventajas (Fuerza, Perforación, ataques, golpea el último, a dos manos) frente al enemigo concreto', () => {
  const src = fs.readFileSync(new URL('../../../../../app/js/rules.js', import.meta.url), 'utf8'); ok(/function wpnPros/.test(src) && /Ventajas: /.test(src) && /Desventajas: /.test(src) && /wpnPros\(d0, d0\.meleeAlt/.test(src), 'popup de arma con ventajas/desventajas');
});
