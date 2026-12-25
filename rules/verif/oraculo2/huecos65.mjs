// Oráculo 65 (v1039) — BANDA VARIOPINTA: relleno de huecos tras una baja (core.txt:5662-5665: «In either case, available models are brought forward from rear ranks to fill any gaps, as chosen by the controlling player»).
// Devoradores sin grupo de mando, 5–8 modelos (anchura 3 → 2–3 filas), todas las disposiciones (_b, ha, if), baja de combate frontal (ya auditada en el oráculo 64). Tras la baja, el hueco de la fila r se cubre desde las filas traseras:
// (1) el motor pregunta SOLO si en las filas traseras hay más de un tipo de modelo; (2) las opciones son exactamente los tipos presentes detrás; (3) el modelo que avanza es el elegido y el total de cada tipo
// baja en 1 solo para el tipo retirado (los modelos no se crean ni se pierden); (4) sin filas traseras no hay pregunta. MUT A–D rompen la expectativa.
import { R, DATA, game, U, put, cur, engage, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, claves = ['_b', 'ha', 'if'];
for (let L = 5; L <= 9; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, 'front'); cur(s); R.svOf(u);
  for (let c = 0; c < 3 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 3 ** i) % 3]);
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    // solo posiciones en que la fila de combate tiene un único tipo mayoritario no importa: se admite cualquiera; los huecos se leen del mensaje
    for (const pick of ['first', 'last']) {
      n++; const hue = []; let mensajes = 0;
      const o = asks(s, (st) => { const x = U(st, 'ok_maneaters', 0), f = U(st, 'state_troops', 1); R.mgLose(st, x, 1, false, f); return { mg: { ...x.mg }, P: x.mgP.slice() }; }, [0, 1], (q) => {
        const t = /fila (\d+)/.exec(q.msg || ''); if (/hueco/.test(q.msg)) { mensajes++; hue.push({ r: +t[1] - 1, ops: q.opts.map((x) => x[0]).sort().join() }); }
        return pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0]; });
      const R2 = o.r; if (!R2) { bad(`${P.join(',')}: sin resultado`); continue; }
      const suma = Object.values(R2.mg).reduce((a, b) => a + b, 0); if (suma !== L - 1 || R2.P.length !== L - 1) { bad(`${P.join(',')}: quedan ${suma}/${R2.P.length}, deben quedar ${L - 1}`); continue; }
      // coherencia mg ↔ mgP
      for (const k of claves) if (R2.P.filter((x) => x === k).length !== R2.mg[k]) bad(`${P.join(',')}: mg ${JSON.stringify(R2.mg)} no coincide con la disposición ${R2.P}`);
      // la baja de combate frontal deja el hueco en la fila 0: detrás están las filas 1…
      const tras = [...new Set(P.slice(files))].sort(); let pregunta = tras.length > 1; if (MUT === 'C') pregunta = tras.length >= 1; if (MUT === 'D') pregunta = false;
      if ((hue.length > 0) !== pregunta) bad(`${P.join(',')}: ${hue.length ? 'pregunta' : 'no pregunta'} el hueco con ${tras.length} tipo(s) detrás; libro ${pregunta ? 'elige el jugador' : 'avance sin elección'}`);
      // cada pregunta (también las de huecos encadenados): las filas más allá del hueco no se han tocado, así que las opciones son EXACTAMENTE los tipos que había detrás en la disposición original; las filas del hueco crecen
      for (let q = 0; q < hue.length; q++) { const h = hue[q], dt = [...new Set(P.slice((h.r + 1) * files))].sort(); let esp = dt.join(); if (MUT === 'A') esp = claves.join(); if (MUT === 'B') esp = dt.slice(1).join();
        if (h.ops !== esp) bad(`${P.join(',')}: pregunta ${q + 1} (fila ${h.r + 1}): opciones ${h.ops}; libro: tipos detrás ${esp}`);
        if (q > 0 && h.r <= hue[q - 1].r) bad(`${P.join(',')}: la fila del hueco no avanza hacia atrás (${hue.map((x) => x.r)})`);
        if (dt.length < 2) bad(`${P.join(',')}: pregunta ${q + 1} con ${dt.length} tipo(s) detrás`); }
      if (hue.length > Math.ceil(L / files) - 1) bad(`${P.join(',')}: ${hue.length} preguntas de hueco para ${Math.ceil(L / files)} filas`);
    }
  }
}
// v1043 — HUECO CON GRUPO DE MANDO (Core p.199-201: el mando cae el último y ocupa ranuras de la fila delantera sin equipo): con campeón+estandarte, tras una baja de combate el total baja en 1, mg ↔ mgP coherentes,
// las ranuras de mando siguen sin equipo ('_b') y el modelo que se pierde NUNCA es de mando mientras haya tropa (el tipo '_b' baja en 1 solo si se retiró un '_b').
for (let L = 6; L <= 8; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, champ: true, std: true, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, 'front'); cur(s); R.mgOf(u); const cmd = R.mgCmdIdx(u), libres = Array.from({ length: L }, (_, i) => i).filter((i) => !cmd.includes(i));
  for (let c = 0; c < 3 ** libres.length; c++) { const P = Array(L).fill('_b'); libres.forEach((i, j) => { P[i] = claves[Math.floor(c / 3 ** j) % 3]; }); u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    for (const pick of ['first', 'last']) { n++; const o = asks(s, (st) => { const x = U(st, 'ok_maneaters', 0), f = U(st, 'state_troops', 1); R.mgLose(st, x, 1, false, f); return { mg: { ...x.mg }, P: x.mgP.slice(), cmd: R.mgCmdIdx(x) }; }, [0, 1], (q) => (pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0]));
      const r = o.r; if (!r) { bad(`mando ${P.join(',')}: sin resultado`); continue; }
      const suma = Object.values(r.mg).reduce((a, b) => a + b, 0); if (suma !== L - 1 || r.P.length !== L - 1) bad(`mando ${L} ${P.join(',')}: quedan ${suma}/${r.P.length}; deben quedar ${L - 1}`);
      for (const k of claves) if (r.P.filter((x) => x === k).length !== r.mg[k]) bad(`mando ${L} ${P.join(',')}: mg ${JSON.stringify(r.mg)} ≠ disposición ${r.P}`);
      if (r.cmd.length !== 2 || r.cmd.some((i) => r.P[i] !== (MUT === 'E' ? 'ha' : '_b'))) bad(`mando ${L} ${P.join(',')}: tras la baja las ranuras de mando ${r.cmd} no quedan sin equipo (${r.P})`); } } }
console.log('LÍMITE ABIERTO: huecos encadenados: se verifican las opciones de cada pregunta (hasta 3 filas) pero no si debió haber una pregunta en un hueco posterior; el hueco con grupo de mando se ejercita solo con campeón+estandarte y 6–8 modelos.');
console.log(`Oráculo 65 (Huecos variopintos): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
