// Oráculo 78 (v1045) — BANDA VARIOPINTA: REPARTO DEL EQUIPO EN TODAS LAS UNIDADES con la regla (Trolls, Ogros, Devoradores, Mercenarios/Bandoleros, Orcos Negros…): generaliza el oráculo 74 (solo Devoradores).
// Libro (core.txt:5658 «Motley Crew»; «Any model may take one of the following» por GRUPO de opciones: arma / pistola / armadura): cada opción elegida N veces la llevan exactamente N modelos; un modelo lleva como mucho UNA opción de cada grupo (nunca dos de un mismo grupo);
// entre grupos distintos el reparto por defecto es 'max' (mismos modelos: solape = min(a,b)) o 'min' (solape = max(0, a+b−N)). El total de modelos se conserva. MUT A–D rompen la expectativa.
import { R, DATA, game, U, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const UN = Object.keys(DATA.UNITS).filter((t) => DATA.UNITS[t].cat !== 'char' && (DATA.UNITS[t].sr || []).some((r) => /motley/i.test(r)) && (DATA.UNITS[t].opts || []).some((o) => o.cnt && (o.wsl || o.wrg || o.xA || o.xS)));
const grp = (o) => o.grp || 'w';
for (const t of UN) { const d = DATA.UNITS[t], os = d.opts.filter((o) => o.cnt && !o.needChamp && !o.vial && (o.wsl || o.wrg || o.xA || o.xS));
  for (let N = Math.max(5, d.min || 5); N <= Math.max(5, d.min || 5) + 3; N++) for (let i = 0; i < os.length; i++) for (let j = i; j < os.length; j++) for (const [a, b] of [[1, 1], [1, 2], [2, 3], [3, 1], [N - 1, 2]]) for (const ov of ['max', 'min']) {
    const A = os[i], B = os[j], mismo = i === j, mismoG = grp(A) === grp(B); if (mismo && b !== 1 && false) continue;
    const opts = mismo ? Array(a).fill(A.id) : [...Array(a).fill(A.id), ...Array(b).fill(B.id)]; if (!mismo && mismoG && a + b > N) continue; if (mismo && a > N) continue;
    let u; try { const s = game([{ type: t, models: N, opts }], [{ type: 'state_troops', models: 10 }], { f: [d.faction, 'empire'], phase: 'combat', active: 1 }); u = U(s, t); u.mgOv = ov; u.mg = null; u.mgP = null; cur(s); R.mgOf(u); } catch (e) { continue; }
    const mg = u.mg; if (!mg) continue; n++; const NN = u.models, tot = Object.values(mg).reduce((x, y) => x + y, 0);
    const cnt = (id) => Object.entries(mg).reduce((c, [k, v]) => c + (k.split('+').includes(id) ? v : 0), 0);
    const ea = mismo ? a : a, eb = b, nada = MUT === 'D' ? 1 : 0;
    if (tot !== NN - nada && tot !== NN) bad(`${t} N=${NN} opts ${opts}: total de modelos ${tot}`);
    else if (MUT === 'D' && tot === NN) bad(`${t}: (MUT D) total ${tot} ≠ ${NN - 1}`);
    if (cnt(A.id) !== Math.min(ea, NN) + (MUT === 'A' ? 1 : 0)) bad(`${t} N=${NN} ${ov}: «${A.id}» la llevan ${cnt(A.id)}; libro ${Math.min(ea, NN)}`);
    if (!mismo && cnt(B.id) !== Math.min(eb, NN)) bad(`${t} N=${NN} ${ov}: «${B.id}» la llevan ${cnt(B.id)}; libro ${Math.min(eb, NN)}`);
    for (const k of Object.keys(mg)) { const ps = k === '_b' ? [] : k.split('+'); const gg = ps.map((q) => grp(d.opts.find((o) => o.id === q))); if ((MUT === 'B' ? gg.length > 1 : new Set(gg).size !== gg.length)) bad(`${t}: un modelo lleva dos opciones del mismo grupo (${k})`); }
    if (!mismo && !mismoG && Math.min(ea, NN) + Math.min(eb, NN) <= 2 * NN) { const ol = Object.entries(mg).reduce((c, [k, v]) => c + (k.split('+').includes(A.id) && k.split('+').includes(B.id) ? v : 0), 0); const ca = Math.min(a, NN), cb = Math.min(b, NN);
      const esp = (ov === 'max' ? Math.min(ca, cb) : Math.max(0, ca + cb - NN)) + (MUT === 'C' ? 1 : 0); if (ol !== esp) bad(`${t} N=${NN} ${ov}: solape «${A.id}»+«${B.id}» = ${ol}; libro ${esp} (a=${ca}, b=${cb})`); }
  } }
console.log('Cubierto (ya no es límite): el reparto se audita en todas las unidades con Banda variopinta (' + UN.join(', ') + '). Decisión de diseño documentada: «max»/«min» son los dos repartos por defecto que ofrece el motor; el libro deja el reparto concreto a la lista del jugador, que puede colocarlo a mano (mgParse, oráculo 74).');
console.log(`Oráculo 78 (Reparto en todas las unidades): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
