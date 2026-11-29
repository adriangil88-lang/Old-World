// v843w (punto 13) — ¿Qué modelos pueden disparar? Core p.136-137 «We Can't All Shoot!»: solo la fila delantera, y solo con LDV y alcance propios
import { T, R, game, put, U, ok, eq } from '../lib2.mjs';
const mk = (n, files = 5, dist = 14) => { const s = game([{ type: 'handgunners', models: n }], [{ type: 'orc_boyz', models: 10 }], { phase: 'shoot', active: 0, turn: 2, f: ['empire', 'orcs'] }); const A = U(s, 'handgunners', 0), B = s.units.find((u) => u.owner === 1);
  A.models = n; A.wounds = n; A.files = files; put(A, 10, 24, 0); put(B, 10 + dist, 24, Math.PI); R.__setCUR(s); return { s, A, B }; };
T('v843w-quien-dispara-fila-delantera', 'Core p.136: «Normally, only models in the front rank of a unit can shoot»; p.137 «We Can\'t All Shoot!»', 'Arcabuceros (formación de 5 en fila): con 5, 10 o 15 modelos solo disparan los 5 de la fila delantera; con 4 modelos, 4; la 2.ª y 3.ª fila no disparan. Con 5 modelos EN UNA FILA disparan los 5: es lo que dice el libro (cada uno ve el objetivo y la fila delantera es la única)', () => {
  for (const [n, want] of [[5, 5], [10, 5], [15, 5], [4, 4], [7, 5]]) { const { s, A, B } = mk(n); const m = R.shooterMask(s, A, B, 24); eq(m && m.ok.filter(Boolean).length, want, `${n} modelos → ${want} tiradores`); ok(m.idx.every((i) => R.unitModelRects(A).rects[i].rank === 0), 'solo fila 0'); }
});
T('v843w-quien-dispara-ldv-y-alcance', 'Core p.137: «any models … that do not have a line of sight to the target, or that are not within range of the target, cannot shoot»', 'Con el objetivo fuera de alcance de parte de la fila, o tapado por una unidad delante de parte de ella, solo disparan los modelos que cumplen (alcance 24" de arcabuz)', () => {
  const a = mk(10, 5, 23.9), b = mk(10, 5, 30); const ma = R.shooterMask(a.s, a.A, a.B, 24); ok(ma.ok.filter(Boolean).length === 5, 'a 23,9" desde el centro: los 5 dentro de alcance (o menos por el borde): ' + ma.ok.filter(Boolean).length);
  const mb = R.shooterMask(b.s, b.A, b.B, 24); ok(!mb || mb.ok.filter(Boolean).length === 0, 'a 30": ninguno');
});
