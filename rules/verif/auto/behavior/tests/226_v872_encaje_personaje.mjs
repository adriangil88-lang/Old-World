// v872 — Criterio exacto de colocación de personajes (Core p.207 «Positioning Characters»; FAQ Core p.14 y p.16). Sin umbral de «media peana».
import { T, R, ok, eq, cur, put, game, U, join, asks } from '../lib3.mjs';
const CR = 'rules/core.txt:6912-6930 (Positioning Characters) + rules/new/faq_core.txt:805-815';
const sc = (n, chars, files = 5, setup, hostBase) => {
  const s = game([{ type: 'state_troops', models: n }, ...chars.map((t) => ({ type: t, models: 1 }))], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const h = U(s, 'state_troops', 0); h.files = files; if (hostBase) { h.baseW = hostBase[0]; h.baseD = hostBase[1]; } put(h, 36, 30); const cs = s.units.filter((u) => u.owner === 0 && u !== h);
  if (setup) setup(cs); for (const c of cs) join(s, c, h); cur(s); R.syncJoined(s); return { s, h, cs };
};
T('v872-exacta-multiplo-entero', CR, 'Peana múltiplo exacto de la tropa (50×50 sobre 25×25): entra en la fila delantera, sin popup y desplazando 4 modelos', () => {
  const { s, h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 50; c[0].baseD = 50; });
  const o = asks(s, (c) => { cur(c); R.ensureRear(c); return c; }, [0]); ok(!o.needs.some((n) => /encaja limpiamente/.test(n.msg)), 'no se pregunta si encaja');
  eq(R.charGeom(h).get(cs[0].id).kind, 'front', 'delante'); eq(h.dsp, 4, 'cuatro casillas');
});
T('v872-sin-umbral-media-peana', CR, 'Un hueco menor que media peana (40×40 sobre 25×25: sobran 10 mm) YA NO se da por «limpio» por un umbral: sin decisión del jugador va al flanco', () => {
  const { h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 40; c[0].baseD = 40; });
  eq(R.charFit(cs[0], h).exact, false, 'no exacta'); eq(R.charGeom(h).get(cs[0].id).kind, 'flank', 'flanco'); eq(h.dsp || 0, 0, 'no desplaza tropa');
});
T('v872-popup-encaja', CR, 'Con hueco, el libro no mide «neatly»: popup en el momento; «Sí encaja» la coloca en la fila delantera desplazando tropa', () => {
  const { s, h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 40; c[0].baseD = 40; });
  const o = asks(s, (c) => { cur(c); R.ensureRear(c); return c; }, [0], (n) => (/encaja limpiamente/.test(n.msg) ? 'y' : undefined));
  ok(o.needs.some((n) => /encaja limpiamente/.test(n.msg) && n.opts.length === 2), 'popup con dos opciones'); const h2 = o.s.units.find((x) => x.id === h.id); cur(o.s);
  eq(R.charGeom(h2).get(cs[0].id).kind, 'front', 'delante'); ok(h2.dsp >= 4, 'desplaza casillas (' + h2.dsp + ')');
});
T('v872-popup-no-encaja', CR, 'Con hueco y respuesta «No encaja»: flanco, en contacto de peana con la fila delantera', () => {
  const { s, h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 35; c[0].baseD = 35; });
  const o = asks(s, (c) => { cur(c); R.ensureRear(c); return c; }, [0], (n) => (/encaja limpiamente/.test(n.msg) ? 'n' : undefined)); const h2 = o.s.units.find((x) => x.id === h.id); cur(o.s);
  eq(R.charGeom(h2).get(cs[0].id).kind, 'flank', 'flanco'); eq(h2.neatOk[cs[0].id], false, 'respuesta guardada');
});
T('v872-una-sola-pregunta', CR, 'La respuesta se recuerda: no se vuelve a preguntar tras más acciones', () => {
  const { s, h } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 40; c[0].baseD = 40; });
  const o = asks(s, (c) => { cur(c); R.ensureRear(c); return c; }, [0], (n) => 'n'); const o2 = asks(o.s, (c) => { cur(c); R.ensureRear(c); return c; }, [0]); eq(o2.needs.length, 0, 'sin nuevos popups');
});
T('v872-flanco-uno-por-lado', CR, 'Flanco «adjacent to, and in base contact with, its front rank»: máximo uno por lado; el tercero (sin hueco) va a la retaguardia (Core p.207 «no room»)', () => {
  const { h, cs } = sc(20, ['empire_captain', 'empire_captain', 'empire_captain'], 5, (c) => { for (const x of c) { x.baseW = 35; x.baseD = 35; } }); const G = R.charGeom(h), k = cs.map((c) => G.get(c.id).kind).sort();
  eq(k.filter((x) => x === 'flank').length, 2, 'dos flancos'); eq(k.filter((x) => x === 'rear').length, 1, 'uno atrás');
  const sd = cs.map((c) => G.get(c.id).side).filter(Boolean).sort(); eq(sd.join(), 'L,R', 'lados distintos');
});
T('v872-peanas-distintas-exactas', CR, 'Peana de otro tamaño pero múltiplo exacto (30×60 sobre 30×30 de tropa) ocupa 1×2 casillas', () => {
  const { h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 30; c[0].baseD = 60; }, [30, 30]); const f = R.charFit(cs[0], h);
  eq(f.exact, true, 'exacta'); eq(f.kw * f.kd, 2, '2 casillas'); eq(R.charGeom(h).get(cs[0].id).kind, 'front', 'delante');
});
T('v872-faq-sin-bonus-retaguardia', 'rules/new/faq_core.txt:816-818', 'FAQ Core p.14: el personaje que queda en la retaguardia no confiere bonificaciones', () => {
  const { h } = sc(10, ['empire_captain', 'empire_captain', 'empire_captain'], 2); eq(R.rearChars(h).length, 1, 'uno atrás'); ok(h.joined.length === 3, 'sigue unido');
});
T('v872-ia-decisor', CR, 'La IA decide «encaja o flanco» por el decisor aprendido (ask:neat), sin umbral fijo', () => {
  const { s, h, cs } = sc(20, ['empire_captain'], 5, (c) => { c[0].baseW = 40; c[0].baseD = 40; }); s.aiP = { 0: true, 1: true }; s.askMode = null; cur(s); R.ensureRear(s);
  ok(h.neatOk && cs[0].id in h.neatOk, 'respuesta registrada para el personaje');
});
