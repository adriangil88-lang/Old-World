// Oráculo 66 (v1039) — BANDA VARIOPINTA: DOS bajas de combate seguidas (core.txt:5658-5665: bajas de la mayoría de la fila de combate; «available models are brought forward from rear ranks to fill any gaps, as chosen by the controlling player»).
// Tras la 1.ª baja y el relleno del hueco, la fila de combate cambia (sale el tipo retirado, entra el tipo elegido de atrás); la 2.ª baja debe salir de la mayoría de ESA fila nueva. Se simula aparte la fila 0 con las respuestas dadas.
// Devoradores de 4–8 modelos, todas las disposiciones, contacto frontal, una llamada mgLose(n=2). Se comprueba: tipos retirados = {k1, k2}, k1 y k2 mayoritarios en la fila que existía en su momento, y que el motor pregunta
// la baja SOLO en los empates. MUT A–D rompen la expectativa.
import { R, DATA, game, U, put, cur, engage, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, claves = ['_b', 'ha', 'if'];
for (let L = 4; L <= 8; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, 'front'); cur(s); R.svOf(u);
  for (let c = 0; c < 3 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 3 ** i) % 3]);
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    for (const pick of ['first', 'last']) {
      n++; const cas = [], hue = [];
      const o = asks(s, (st) => { const x = U(st, 'ok_maneaters', 0), f = U(st, 'state_troops', 1); R.mgLose(st, x, 2, false, f); return { ...x.mg }; }, [0, 1], (q) => {
        const sel = pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0];
        if (/baja de combate/.test(q.msg)) cas.push({ ops: q.opts.map((x) => x[0]), sel }); else if (/hueco/.test(q.msg)) hue.push({ r: +/fila (\d+)/.exec(q.msg)[1] - 1, sel, ops: q.opts.map((x) => x[0]) });
        return sel; });
      const fin = o.r; if (!fin) { bad(`${P.join(',')}: sin resultado`); continue; }
      const quit = claves.flatMap((k) => Array(u.mg[k] - fin[k]).fill(k)); if (quit.length !== 2 || claves.some((k) => fin[k] < 0)) { bad(`${P.join(',')}: retirados ${quit}`); continue; }
      // simulación independiente de la fila 0
      const f0 = P.slice(0, files), top = (a) => { const m = {}; for (const k of a) m[k] = (m[k] || 0) + 1; const mx = Math.max(...Object.values(m)); return Object.keys(m).filter((k) => m[k] === mx).sort(); };
      const t1 = top(f0), q1 = MUT === 'A' ? top(P) : t1; let ci = 0;
      const k1 = t1.length > 1 ? (cas[ci++]?.sel) : t1[0];
      if (!q1.includes(k1)) { bad(`${P.join(',')}: 1.ª baja ${k1} no es mayoritaria de la fila ${f0}`); continue; }
      const rear = P.slice(files), rows = P.length > files; let f0b = f0.slice(); f0b.splice(f0b.indexOf(k1), 1);
      if (rows) { const tipos = [...new Set(rear)]; const h0 = hue.find((h) => h.r === 0); const fill = tipos.length > 1 ? h0?.sel : tipos[0]; if (!fill) { bad(`${P.join(',')}: falta la elección del hueco`); continue; } f0b.push(fill); }
      if (f0b.length === 0) { /* unidad agotada */ }
      const t2 = f0b.length ? top(f0b) : []; const q2 = MUT === 'B' ? t1 : t2;
      const k2 = quit.slice().splice(quit.indexOf(k1), 1) && (() => { const r = quit.slice(); r.splice(r.indexOf(k1), 1); return r[0]; })();
      if (t2.length && !q2.includes(k2)) bad(`${P.join(',')}: 2.ª baja ${k2}; fila tras relleno ${f0b} → debe salir de ${t2}`);
      const preguntas = (t1.length > 1 ? 1 : 0) + (t2.length > 1 ? 1 : 0); const esp = MUT === 'C' ? preguntas + 1 : MUT === 'D' ? (t1.length > 1 ? 1 : 0) : preguntas;
      if (cas.length !== esp) bad(`${P.join(',')}: ${cas.length} preguntas de baja; libro ${esp} (empates ${t1.length}/${t2.length})`);
    }
  }
}
console.log('Cubierto (ya no es límite): el grupo de mando en la fila y las bajas encadenadas (oráculo 65 ampliado en v1045: cadena de huecos simulada, mando de 1 a 3 modelos y 5–9 modelos); el hueco de la 2.ª baja se audita con la cadena completa.');
console.log(`Oráculo 66 (2 bajas de combate): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
