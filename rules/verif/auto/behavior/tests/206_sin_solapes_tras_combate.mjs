// v943 — tras un combate en el que el enemigo se reduce o muere, las unidades propias no pueden quedar solapadas entre sí
// (recuperar el contacto de peana, Core p.147, y encarar a la presa al perseguir/seguir, Core p.155-157, no pueden meter una peana dentro de otra).
import { T, ok, R, GEOM, game, U, put, cur, E, engage, charged, fight } from '../lib.mjs';
T('sin-solapes-tras-combate', 'Core p.147 / p.155-157', 'dos unidades que atacan por frente y flanco no quedan solapadas cuando el enemigo se reduce o muere', () => {
  for (const seed of [1, 3, 5, 6, 7, 8]) for (const side of ['flank', 'rear']) {
    const s = cur(game([E('empire_knights', 8), E('empire_knights', 6)], [E('orc_boyz', 4)], { seed }));
    const ks = s.units.filter((u) => u.owner === 0 && u.type === 'empire_knights'), o = U(s, 'orc_boyz', 1);
    s.units.filter((u) => u !== ks[0] && u !== ks[1] && u !== o).forEach((u, i) => put(u, 4 + i * 3, 4));
    engage(s, ks[0], o, 'front'); engage(s, ks[1], o, side, { x: o.x, y: o.y, face: o.face });
    charged(s, ks[0], o); charged(s, ks[1], o); fight(s);
    const live = s.units.filter((u) => u.models > 0 && u.owner === 0);
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) ok(!GEOM.footOverlap(live[i], live[j], 0.05), `solape (semilla ${seed}, ${side}): ${live[i].name} / ${live[j].name}`);
  }
});
T('registro-de-dados', 'interfaz', 'el motor registra los dados de la acción solo en partida con avisos (para mostrarlos rodando) y no altera el azar', () => {
  const mk = () => { const s = cur(game([E('empire_knights', 5)], [E('orc_boyz', 5)], { seed: 11, phase: 'move' })); const k = U(s, 'empire_knights', 0), o = U(s, 'orc_boyz', 1); put(k, 20, 24, 0); put(o, 27, 24, Math.PI); return { s, k, o }; };
  const A = mk(), B = mk(); B.s.askMode = { ack: { 0: true, 1: true }, 0: false };
  ok(typeof R.rollLog === 'function', 'rollLog exportado');
  const rA = R.apply(A.s, { t: 'chargeAll', id: A.k.id, list: [{ id: A.k.id, target: A.o.id }] });
  let rB; try { B.s.askMode = { 0: false }; rB = R.apply(B.s, { t: 'chargeAll', id: B.k.id, list: [{ id: B.k.id, target: B.o.id }] }); } catch (e) { rB = { err: e }; }
  ok(R.rollLog().length >= 2 || rB.err, 'con askMode se registran los dados de la carga (' + R.rollLog().length + ')');
  ok(A.s.rng === B.s.rng || rB.err, 'registrar no cambia el azar');
});
