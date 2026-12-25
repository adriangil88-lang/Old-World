// Oráculo 75 (v1043) — «¡MACHÁCALOS!» DECISIÓN DE LA IA (cierra el límite del oráculo 57). Norma fija del usuario: las decisiones opcionales de la IA salen del AUTOAPRENDIZAJE (decisor aprendido), no se toman siempre.
//  El libro: «may re-roll» (opcional). Esperado: (1) bando humano → popup «Machácalos» con la tirada a la vista y respuesta por defecto «sí» si queda por debajo de la media (D3: media 2 por dado) y «no» si no; el decisor de la IA NO interviene;
//  (2) bando de la IA → ningún popup; la decisión se pide al decisor aprendido (clase 'grindDown', opciones ['y','n'] si la tirada queda baja y ['n','y'] si no, para que su valor por defecto sea el razonable) y se HONRA su respuesta
//      ('y' = segunda tirada, 'n' = se queda la primera); (3) con el decisor ausente la IA usa la primera opción (el valor razonable). MUT A–D rompen la expectativa.
import { R, game, U, put, cur, asks, engage, charged } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const montar = (dice) => { const s = game([{ type: 'tk_king', models: 1 }, { type: 'tk_chariot', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['tk', 'empire'], phase: 'combat', active: 0, lists: ['royalhost', 'empire'] });
  const a = U(s, 'tk_chariot', 0), k = U(s, 'tk_king', 0), h = U(s, 'state_troops', 1); a.files = 1; put(a, 36, 40); put(h, 36, 33, Math.PI / 2); engage(s, a, h, 'front'); charged(s, a, h, 5); a.impactPend = { t: h.id, dist: 5 }; put(k, a.x + 6, a.y);
  globalThis.__DQ = [...dice]; globalThis.__DF = () => 1; cur(s); return s; };
const impactos = (ev) => { const t = JSON.stringify(ev); return +(/Impactos de carga de [^"]*?: (\d+) impactos/.exec(t)?.[1] ?? /repite los impactos \(\d+ → (\d+)\)/.exec(t)?.[1] ?? -1); };
// (1) humano: valor por defecto del popup según la media (D3 → 2)
for (const [p, q] of [[1, 3], [2, 3], [3, 1]]) { n++; const s = montar([p, q]); let def = null, spy = 0; R.setAIDecider(() => { spy++; return 'n'; });
  asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], (qq) => { if (/Mach/i.test(qq.title)) { def = qq.msg; return 'n'; } return undefined; });
  R.setAIDecider(null); if (!def || !new RegExp(`ha causado ${p} impactos de impacto \\(media 2\\.0\\)`).test(def)) bad(`humano ${p}→${q}: el popup debe mostrar la tirada y la media (D3: 2.0): ${def}`); if (spy && !MUT) bad(`humano ${p}: el decisor de la IA intervino ${spy} veces en una decisión del jugador`); if (MUT === 'A' && !spy) bad('(mutación A) esperado que el decisor intervenga con humano'); }
// (2) IA: sin popup, decisor aprendido con clase 'grindDown' y se honra su respuesta
for (const [p, q] of [[1, 3], [3, 1], [2, 2]]) for (const resp of ['y', 'n']) { n++; const s = montar([p, q]); const rec = []; R.setAIDecider((ss, pl, kind, opts) => { rec.push([kind, opts.join('')]); return resp; });
  s.noDecide = false; const ev = []; cur(s); s.phase = 'combat'; R.resolveCombats(s, ev); R.setAIDecider(null);
  const llam = rec.filter((x) => x[0] === (MUT === 'B' ? 'otra' : 'grindDown')); const baja = p < 2; const esperaOpts = baja ? 'yn' : 'ny';
  if (llam.length !== 1) bad(`IA ${p}→${q} resp ${resp}: ${llam.length} consultas al decisor aprendido (clase grindDown); esperado 1`); else if (llam[0][1] !== (MUT === 'C' ? 'yn' : esperaOpts)) bad(`IA ${p}→${q}: opciones ${llam[0][1]}; esperado ${esperaOpts} (la primera = valor razonable)`);
  const imp = impactos(ev), esp = MUT === 'D' ? (resp === 'y' ? p : q) : (resp === 'y' ? q : p); if (imp !== esp) bad(`IA ${p}→${q} resp ${resp}: impactos ${imp}; esperado ${esp} (se honra la decisión aprendida)`); }
// (3) sin decisor: la IA toma la primera opción (el valor razonable)
for (const [p, q] of [[1, 3], [3, 1]]) { n++; const s = montar([p, q]); R.setAIDecider(null); s.noDecide = false; const ev = []; cur(s); s.phase = 'combat'; R.resolveCombats(s, ev); const imp = impactos(ev), esp = p < 2 ? q : p; if (imp !== esp) bad(`sin decisor ${p}→${q}: impactos ${imp}; esperado ${esp} (repite solo si queda baja)`); }
console.log('LÍMITE ABIERTO: la calidad de la decisión aprendida (qué política gana al entrenar) no se audita aquí; solo que existe, que se consulta con la clase correcta y que se honra. Los Impactos propios del jinete por objeto no se ejercitan.');
console.log(`Oráculo 75 (Machácalos, decisión de la IA): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
