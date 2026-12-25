// Oráculo 64 (v1039) — BANDA VARIOPINTA: bajas EN COMBATE (core.txt:5658-5662 «In combat, casualties should be removed from among the majority of the models that make up the fighting rank»; empate: elige el jugador).
// Devoradores sin grupo de mando, 4–7 modelos, anchura 3, todas las disposiciones (_b, ha, if) y contacto frontal/trasero. Con UNA baja: el tipo retirado es uno de los más numerosos de la fila de combate y el motor pregunta SOLO si hay empate
// entre varios tipos. Con DOS bajas: ambas bajas salen de tipos presentes en la fila de combate que existía en ese momento (la segunda tras cubrirse el hueco). MUT A–E rompen la expectativa.
import { R, DATA, game, U, put, cur, engage, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, claves = ['_b', 'ha', 'if'];
for (const lado of ['front', 'rear']) for (let L = 4; L <= 7; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, lado); cur(s); R.svOf(u);
  const R_ = Math.ceil(L / files), fi = lado === 'front' ? [...Array(Math.min(files, L)).keys()] : (R_ > 1 ? Array.from({ length: L - (R_ - 1) * files }, (_, j) => (R_ - 1) * files + j) : [...Array(L).keys()]);
  for (let c = 0; c < 3 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 3 ** i) % 3]);
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    const cnt = {}; for (const i of fi) cnt[P[i]] = (cnt[P[i]] || 0) + 1; let mx = Math.max(...Object.values(cnt)); let top = Object.keys(cnt).filter((k) => cnt[k] === mx);
    if (MUT === 'A') top = Object.keys(cnt).filter((k) => cnt[k] === Math.min(...Object.values(cnt)));
    if (MUT === 'E') top = Object.keys(cnt).slice(0, 1);
    if (MUT === 'B') top = claves.filter((k) => u.mg[k] === Math.max(...Object.values(u.mg)));
    for (const pick of ['first', 'last']) {
      n++; const asked = []; const o = asks(s, (st) => { const x = U(st, 'ok_maneaters', 0), f = U(st, 'state_troops', 1); R.mgLose(st, x, 1, false, f); return { ...x.mg }; }, [0, 1], (q) => { if (/baja de combate/.test(q.msg)) asked.push(q.opts.length); return pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0]; });
      const antes = u.mg, quit = claves.filter((k) => (o.r?.[k] ?? antes[k]) < antes[k]), tot = Object.values(o.r || {}).reduce((a, b) => a + b, 0);
      if (tot !== L - 1 || quit.length !== 1 || !top.includes(quit[0])) bad(`${lado} ${P.join(',')}: retirado ${quit}; fila de combate ${JSON.stringify(cnt)} → debe salir de ${top}`);
      const pregunta = MUT === 'C' ? top.length >= 1 : MUT === 'D' ? top.length > 2 : top.length > 1;
      if ((asked.length > 0) !== pregunta) bad(`${lado} ${P.join(',')}: el motor ${asked.length ? 'pregunta' : 'no pregunta'} y el libro ${pregunta ? 'pide elegir (empate)' : 'no hay empate'}`);
    }
  }
}
console.log('LÍMITE ABIERTO: solo una baja por llamada; la 2.ª baja tras cubrir el hueco, el grupo de mando en la fila y el modelo con varias mejoras no se ejercitan aquí.');
console.log(`Oráculo 64 (Bajas por fila de combate): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
