// v876 — Fase B3 (tramo 2): reverificación ciega de lo heredado de Core + FAQ (rules/RECUENTO_CIEGO.md «Fase B3», tramo 2)
import { T, R, GEOM, DATA, ok, eq, cur, put, game, U, dice, diceAll, asks, by } from '../lib3.mjs';
const SRC = 'rules/core.txt pp.121, 128-129 (cargar a través de terreno), p.169 (Etéreo), p.170 (Volar), p.174 (Moverse a través de cobertura); rules/new/faq_core.txt p.176 (Zancada veloz); v876, rules/RECUENTO_CIEGO.md «Fase B3» tramo 2';
const odds = (ty, fa, n, terr, ty0 = 20) => { const s = game([{ type: ty, models: n }], [{ type: 'state_troops', models: 10 }], { f: [fa, 'empire'], phase: 'move', terrain: terr === false ? [] : [{ id: 'f1', kind: 'forest', x: 36, y: 30, w: 30, h: 8 }] }); const u = put(U(s, ty, 0), 36, 38); const t = put(U(s, 'state_troops', 1), 36, ty0, Math.PI / 2); cur(s); return { s, u, t, o: R.chargeOdds(s, u, t) }; };

T('v876-carga-volador-sin-penalizacion-terreno', SRC, 'Volar (X): una unidad que vuela y carga a través de un bosque pasa «sin penalización»: ni −1 al Movimiento ni descarta el dado más alto', () => {
  const a = odds('de_harpies', 'de', 5), b = odds('de_harpies', 'de', 5, false);
  eq(a.o.range, b.o.range, 'alcance con y sin bosque');
  eq(a.o.p, b.o.p, 'probabilidad con y sin bosque');
  // contraste: infantería normal sí sufre el bosque
  const c = odds('state_troops', 'empire', 10), d = odds('state_troops', 'empire', 10, false);
  ok(c.o.range < d.o.range && c.o.p <= d.o.p, 'la infantería sí sufre el terreno en la carga');
});
T('v876-carga-etereo-terreno-abierto', SRC, 'Etéreo: todo terreno es terreno abierto para el movimiento (también al cargar y mover)', () => {
  const a = odds('vc_spirithosts', 'vc', 3), b = odds('vc_spirithosts', 'vc', 3, false);
  eq(a.o.range, b.o.range, 'alcance de carga con y sin bosque');
  const s = game([{ type: 'vc_spirithosts', models: 3 }], [{ type: 'orc_boyz', models: 10 }], { f: ['vc', 'orcs'], phase: 'move', terrain: [{ id: 'f1', kind: 'forest', x: 36, y: 34, w: 30, h: 10 }] });
  const u = put(U(s, 'vc_spirithosts', 0), 36, 44); cur(s);
  const r = R.previewMove(s, u.id, { x: 36, y: 44 - DATA.UNITS.vc_spirithosts.M, face: u.face }, false);
  ok(r.ok, 'mueve su Movimiento completo a través del bosque: ' + (r.reason || ''));
});
T('v876-carga-moverse-a-traves-de-cobertura', SRC, 'Moverse a través de cobertura: sin −1 al Movimiento en terreno difícil, pero la tirada de carga descarta el dado más alto (no es un modificador al Movimiento)', () => {
  const ty = Object.keys(DATA.UNITS).find((k) => DATA.UNITS[k].sr.includes('mtCover') && !DATA.UNITS[k].sr.includes('flyer') && !DATA.UNITS[k].sr.includes('ethereal') && DATA.UNITS[k].cat === 'inf' && DATA.UNITS[k].faction === 'wood');
  ok(ty, 'hay infantería con Moverse a través de cobertura');
  const n = Math.max(5, DATA.UNITS[ty].min || 1), a = odds(ty, 'wood', n, true, 28), b = odds(ty, 'wood', n, false, 28);
  eq(a.o.range, b.o.range, 'el Movimiento base no se reduce');
  ok(a.o.p < b.o.p, 'pero descarta el dado más alto: menor probabilidad que en campo abierto');
});
T('v876-zancada-veloz-huida-opcional', SRC, 'Zancada veloz (FAQ Core p.176): el +D6 a la tirada de Huida es opcional; popup en el momento y, si se rechaza, solo cuentan los 2D6', () => {
  const ty = Object.keys(DATA.UNITS).find((k) => DATA.UNITS[k].sr.includes('swiftstride') && DATA.UNITS[k].cat === 'cav' && !DATA.UNITS[k].sr.includes('flyer') && !DATA.UNITS[k].sr.includes('frenzy'));
  ok(ty, 'hay una unidad con Zancada veloz');
  const f = DATA.UNITS[ty].faction === 'merc' ? 'empire' : DATA.UNITS[ty].faction;
  const go = (ans) => {
    const s = game([{ type: 'state_troops', models: 10 }], [{ type: ty, models: Math.max(5, DATA.UNITS[ty].min || 1) }], { f: ['empire', f], phase: 'move', active: 0 });
    const ch = put(U(s, 'state_troops', 0), 36, 40), fl = put(U(s, ty, 1), 36, 30, Math.PI / 2); cur(s); const y0 = fl.y; dice(2, 3, 4); diceAll(1);
    const r = asks(s, (c) => { const ev = []; cur(c); R.doCharge(c, by(c, ch), by(c, fl), ev); return ev; }, [0, 1], (n) => (n.title.includes('Reacción') ? 'flee' : n.title.includes('Zancada') ? ans : undefined));
    const q = by(r.s, fl); return { r, q, moved: Math.abs(q.y - y0), needs: r.needs };
  };
  const yes = go('y'), no = go('n');
  ok(yes.needs.some((n) => n.title.includes('Zancada veloz')), 'se pregunta por Zancada veloz al huir');
  ok(yes.q.fleeing && no.q.fleeing, 'huye en ambos casos');
  ok(Math.abs(no.moved - 5) < 0.6, 'sin +D6: 2+3 = 5" (movió ' + no.moved.toFixed(1) + ')');
  ok(yes.moved > no.moved + 3, 'con +D6: 2+3+4 = 9" (movió ' + yes.moved.toFixed(1) + ')');
});
T('v876-iniciativa-de-carga-por-pulgadas-movidas', SRC, 'Iniciativa por cargar (Core p.146): +1 por pulgada completa MOVIDA antes del contacto; con una rueda cuenta lo que mueve el modelo exterior (p.124), no solo la distancia en línea recta', () => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'state_troops', models: 10 }], { f: ['empire', 'empire'], phase: 'move' });
  const u = put(U(s, 'state_troops', 0), 36, 39.3), t = put(U(s, 'state_troops', 1), 44, 33, Math.PI * 0.75); cur(s); // v977: con el coste exacto de la rueda (recto · giro · recto) el mínimo desde y=40 es 10,07" (> 4+6); se acerca la unidad 0,7" para que el alcance de 10" baste
  const gap = GEOM.unitDist(u, t); dice(6, 6); diceAll(1);
  const r = asks(s, (c) => { const ev = []; cur(c); R.doCharge(c, by(c, u), by(c, t), ev); return ev; }, [0, 1], (n) => (n.title.includes('Reacción') ? 'hold' : undefined));
  const q = by(r.s, u);
  ok(q.chargeOK, 'la carga llega');
  ok(q.chargeDist >= gap + 1, 'distancia movida (' + q.chargeDist.toFixed(1) + '") mayor que la recta (' + gap.toFixed(1) + '")');
  ok(q.chargeDist <= 4 + 6 + 1e-6, 'nunca más que el alcance de carga tirado');
});
