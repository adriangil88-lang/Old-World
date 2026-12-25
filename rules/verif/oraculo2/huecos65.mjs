// Oráculo 65 (v1039) — BANDA VARIOPINTA: relleno de huecos tras una baja (core.txt:5662-5665: «In either case, available models are brought forward from rear ranks to fill any gaps, as chosen by the controlling player»).
// Devoradores sin grupo de mando, 5–8 modelos (anchura 3 → 2–3 filas), todas las disposiciones (_b, ha, if), baja de combate frontal (ya auditada en el oráculo 64). Tras la baja, el hueco de la fila r se cubre desde las filas traseras:
// (1) el motor pregunta SOLO si en las filas traseras hay más de un tipo de modelo; (2) las opciones son exactamente los tipos presentes detrás; (3) el modelo que avanza es el elegido y el total de cada tipo
// baja en 1 solo para el tipo retirado (los modelos no se crean ni se pierden); (4) sin filas traseras no hay pregunta. MUT A–D rompen la expectativa.
import { R, DATA, game, U, put, cur, engage, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 12)) console.log('FALLO', m); };
const files = DATA.UNITS.ok_maneaters.files, claves = ['_b', 'ha', 'if'];
for (let L = 5; L <= 9; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, 'front'); cur(s); R.svOf(u);
  for (let c = 0; c < 3 ** L; c++) {
    const P = Array.from({ length: L }, (_, i) => claves[Math.floor(c / 3 ** i) % 3]);
    u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    // solo posiciones en que la fila de combate tiene un único tipo mayoritario no importa: se admite cualquiera; los huecos se leen del mensaje
    for (const pick of ['first', 'last']) {
      n++; const hue = [], seq = []; let mensajes = 0;
      const o = asks(s, (st) => { const x = U(st, 'ok_maneaters', 0), f = U(st, 'state_troops', 1); R.mgLose(st, x, 1, false, f); return { mg: { ...x.mg }, P: x.mgP.slice() }; }, [0, 1], (q) => {
        const t = /fila (\d+)/.exec(q.msg || ''); if (/hueco/.test(q.msg)) { mensajes++; hue.push({ r: +t[1] - 1, ops: q.opts.map((x) => x[0]).sort().join() }); }
        const ch = pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0]; seq.push({ hueco: /hueco/.test(q.msg), r: t ? +t[1] - 1 : -1, ops: q.opts.map((x) => x[0]).sort().join(), ch }); return ch; });
      const R2 = o.r; if (!R2) { bad(`${P.join(',')}: sin resultado`); continue; }
      const suma = Object.values(R2.mg).reduce((a, b) => a + b, 0); if (suma !== L - 1 || R2.P.length !== L - 1) { bad(`${P.join(',')}: quedan ${suma}/${R2.P.length}, deben quedar ${L - 1}`); continue; }
      // coherencia mg ↔ mgP
      for (const k of claves) if (R2.P.filter((x) => x === k).length !== R2.mg[k]) bad(`${P.join(',')}: mg ${JSON.stringify(R2.mg)} no coincide con la disposición ${R2.P}`);
      // la baja de combate frontal deja el hueco en la fila 0: detrás están las filas 1…
      const tras = [...new Set(P.slice(files))].sort(); let pregunta = tras.length > 1; if (MUT === 'C') pregunta = tras.length >= 1; if (MUT === 'D') pregunta = false;
      if ((hue.length > 0) !== pregunta) bad(`${P.join(',')}: ${hue.length ? 'pregunta' : 'no pregunta'} el hueco con ${tras.length} tipo(s) detrás; libro ${pregunta ? 'elige el jugador' : 'avance sin elección'}`);

      // v1045 — CADENA DE HUECOS simulada desde el libro («available models are brought forward from rear ranks to fill any gaps, as chosen by the controlling player», core.txt:5662): cada hueco de la fila r se cubre con un modelo de las filas traseras de
      // un tipo que elige el jugador (el último de ese tipo, el más retrasado: «from rear ranks»), lo que deja un hueco en la fila de ese modelo, y así hasta que el hueco cae en la última fila (se cierra sin pregunta). Se comprueba el número, la fila y las
      // opciones de CADA pregunta (también si debió haber una pregunta posterior) y la disposición final.
      { const F = files, Q = P.slice(), esp = []; let ci = 0, ok = true;
        const cnt = {}; for (let i = 0; i < Math.min(F, Q.length); i++) cnt[Q[i]] = (cnt[Q[i]] || 0) + 1; const mx = Math.max(...Object.values(cnt)), top = Object.keys(cnt).filter((k) => cnt[k] === mx).sort();
        const tomar = (ops, esHueco, r) => { const e = seq[ci++]; if (!e) { ok = false; return null; } if (e.hueco !== esHueco || e.ops !== ops.slice().sort().join() || (esHueco && e.r !== r)) { bad(`${P.join(',')}: pregunta ${ci} (${e.hueco ? 'hueco fila ' + (e.r + 1) : 'empate'}) opciones ${e.ops}; libro ${esHueco ? 'hueco fila ' + (r + 1) : 'empate'} ${ops.slice().sort().join()}`); ok = false; } return e.ch; };
        const kk = top.length > 1 ? tomar(top, false, -1) : top[0]; if (kk != null) { const fil = []; for (let i = 0; i < Math.min(F, Q.length); i++) if (Q[i] === kk) fil.push(i); const mid = (Math.min(F, Q.length) - 1) / 2; fil.sort((a, b) => Math.abs(b % F - mid) - Math.abs(a % F - mid) || b - a); let hole = fil[0];
          for (;;) { const last = Math.floor((Q.length - 1) / F), r = Math.floor(hole / F); if (r >= last) { Q.splice(hole, 1); break; } const det = [...new Set(Q.slice((r + 1) * F))]; const k2 = det.length > 1 ? tomar(det, true, r) : det[0]; if (k2 == null) { ok = false; break; }
            let j = -1; for (let q2 = Q.length - 1; q2 >= (r + 1) * F; q2--) if (Q[q2] === k2) { j = MUT === 'F' ? Math.min(...Q.map((x, i) => (x === k2 && i >= (r + 1) * F ? i : 1e9))) : q2; break; } Q[hole] = k2; hole = j; } }
        if (ok && ci !== seq.length) bad(`${P.join(',')}: el motor hizo ${seq.length} preguntas, el libro ${ci} (sobra una)`);
        else if (ok && Q.join() !== R2.P.join() && MUT !== 'F') bad(`${P.join(',')} (elecciones ${seq.map((x) => x.ch).join('/')}): disposición final del motor ${R2.P.join(',')}; libro ${Q.join(',')}`);
        else if (ok && MUT === 'F' && Q.join() !== R2.P.join()) bad(`${P.join(',')}: (MUT F) disposición distinta, detectada`); }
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
for (const CM of [{ champ: true }, { std: true }, { champ: true, std: true }, { champ: true, std: true, mus: true }]) for (let L = 5; L <= 9; L++) {
  const s = game([{ type: 'ok_maneaters', models: L, ...CM, opts: ['ha', 'if'] }], [{ type: 'state_troops', models: 10 }], { f: ['ogres', 'empire'], phase: 'combat', active: 1 });
  const u = U(s, 'ok_maneaters', 0), e = U(s, 'state_troops', 1); put(u, 36, 33, Math.PI / 2); put(e, 36, 40); engage(s, e, u, 'front'); cur(s); R.mgOf(u); const cmd = R.mgCmdIdx(u), libres = Array.from({ length: L }, (_, i) => i).filter((i) => !cmd.includes(i));
  for (let c = 0; c < 3 ** libres.length; c++) { const P = Array(L).fill('_b'); libres.forEach((i, j) => { P[i] = claves[Math.floor(c / 3 ** j) % 3]; }); u.mgP = P.slice(); u.mg = Object.fromEntries(claves.map((k) => [k, P.filter((x) => x === k).length]));
    for (const pick of ['first', 'last']) { n++; const o = asks(s, (st) => { const x = U(st, 'ok_maneaters', 0), f = U(st, 'state_troops', 1); R.mgLose(st, x, 1, false, f); return { mg: { ...x.mg }, P: x.mgP.slice(), cmd: R.mgCmdIdx(x) }; }, [0, 1], (q) => (pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0]));
      const r = o.r; if (!r) { bad(`mando ${P.join(',')}: sin resultado`); continue; }
      const suma = Object.values(r.mg).reduce((a, b) => a + b, 0); if (suma !== L - 1 || r.P.length !== L - 1) bad(`mando ${L} ${P.join(',')}: quedan ${suma}/${r.P.length}; deben quedar ${L - 1}`);
      for (const k of claves) if (r.P.filter((x) => x === k).length !== r.mg[k]) bad(`mando ${L} ${P.join(',')}: mg ${JSON.stringify(r.mg)} ≠ disposición ${r.P}`);
      { const F0 = files, cm0 = cmd; const frenteMando = Array.from({ length: Math.min(F0, L) }, (_, i) => i).every((i) => cm0.includes(i));
        if (frenteMando) { // la fila de combate es solo mando (cae el último): la baja sale de la última fila con tropa, de la mayoría de sus modelos (Core p.102)
          let lr = -1; P.forEach((x, i) => { if (!cm0.includes(i)) lr = Math.max(lr, Math.floor(i / F0)); }); const c2 = {}; P.forEach((x, i) => { if (!cm0.includes(i) && Math.floor(i / F0) === lr) c2[x] = (c2[x] || 0) + 1; }); const m2 = Math.max(...Object.values(c2)), ok2 = Object.keys(c2).filter((x) => c2[x] === m2);
          const perdido = claves.filter((k) => (P.filter((x) => x === k).length - r.P.filter((x) => x === k).length) === 1); const hayB = P.some((x, i) => x === '_b' && !cm0.includes(i)); const ok3 = hayB ? ['_b'] : ok2 /* la fila de combate (solo mando) es de tipo base «_b»: si queda tropa base en otra fila, la mayoría de la fila es «_b» y la baja es de un «_b» de tropa */; const permitido = MUT === 'G' ? claves.filter((k) => !ok3.includes(k)) : ok3;
          if (perdido.length !== 1 || !permitido.includes(perdido[0])) bad(`mando ${L} ${P.join(',')}: fila de combate solo de mando; la baja es de ${perdido}; libro: de la última fila con tropa (${ok2})`); } }
      if (r.cmd.length !== Object.keys(CM).length || r.cmd.some((i) => r.P[i] !== (MUT === 'E' ? 'ha' : '_b'))) bad(`mando ${L} ${P.join(',')}: tras la baja las ranuras de mando ${r.cmd} no quedan sin equipo (${r.P})`); } } }
console.log('Cubierto (ya no es límite): huecos encadenados (cadena completa simulada: número, fila y opciones de cada pregunta + disposición final) y el hueco con grupo de mando (campeón, estandarte, campeón+estandarte y con músico, 5–9 modelos). LÍMITE ABIERTO: qué modelo concreto de un tipo avanza (el más retrasado) es lectura del motor del «from rear ranks».');
console.log(`Oráculo 65 (Huecos variopintos): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
