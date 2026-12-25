// Oráculo 71 (v1042) — DUELISTAS ESPECIALES (Core p.210 «Challenges» + reglas de ejército): quién puede DAR/ACEPTAR un desafío y quién NO puede rechazarlo.
//  Libro: solo un personaje o un campeón de unidad puede dar/aceptar desafíos. Excepciones por regla especial:
//   · Orgullo marcial (Caballeros de Sangre, Legacy Vampiros): «los modelos de la unidad pueden dar y aceptar desafíos como personajes; la unidad no puede rechazar» → elegible sin campeón y no puede rechazar;
//   · Campeones de Chrace (Guardia del León): cualquier modelo puede dar y aceptar desafíos (rechazar es libre);
//   · Monje del Grial (Guardia de Terratenientes, segundo campeón con campeón propio y >2 modelos): segundo duelista de la unidad;
//   · Voto del Grial (Duque, Caballeros del Grial): «no pueden rechazar un desafío» (el personaje, o el campeón de unidad si lo hay);
//   · Control: sin campeón ni regla, la tropa no es duelista; con campeón sí y puede rechazar.
//  Se mide con setupDuels (preguntas reales): opciones de duelista de cada bando y si «Rechazar» aparece. MUT A–E rompen la expectativa.
import { R, DATA, game, U, cur, engage, charged, asks, join, fight, msgs, diceAll, all, dice, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
// defensor: unidad B (tipo tb, opciones eb) frente a atacante orco con campeón (lanza el desafío); devuelve los duelistas que B puede nominar y si puede rechazar
const medir = (tb, eb, extraB) => { const s = game([{ type: 'orc_boyz', models: 20, champ: true }], [{ type: tb, models: 10, ...eb }, ...(extraB || [])], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'orc_boyz'), b = U(s, tb); a.files = 5; b.files = 5; if (extraB) for (const x of extraB) join(s, U(s, x.type), b); engage(s, a, b, 'front'); charged(s, a, b); cur(s);
  const log = []; const r = asks(s, (c) => { const A = c.units.find((x) => x.type === 'orc_boyz'), B = c.units.find((x) => x.type === tb); R.setupDuels(c, [A, B], []); return { dB: !!B.duel, dA: !!A.duel, eleg: R.duelists(B, c).map((d) => d.key) }; }, [0, 1], (q) => { if (!/^Desafío/.test(q.title)) return q.opts[0][0]; log.push(q.title + ' | ' + q.msg.slice(0,140) + ' | ' + q.opts.map((o) => String(o[0])).join(',')); return q.opts.find((o) => o[0] !== 'no' && o[0] !== 'n')?.[0] ?? q.opts[0][0]; });
  return { ...r.r, preg: log }; };
const puedeRechazar = (m) => m.preg.some((o) => /Aceptar|acepta/i.test(o) && /,n|n,|no/.test(o.split(' | ')[2]));
const caso = (nom, m, esp) => { n++; const e = { eleg: esp.eleg, rech: esp.rech }; if (MUT) { if (MUT === 'A' && nom === 'orgullo') e.eleg = []; if (MUT === 'B' && nom === 'orgullo') e.rech = true; if (MUT === 'C' && nom === 'chrace') e.rech = false; if (MUT === 'D' && nom === 'monje') e.eleg = ['c:']; if (MUT === 'E' && nom === 'ctrlSin') e.eleg = ['c:']; }
  const got = m.eleg.join(','); if (got !== e.eleg.join(',')) bad(`${nom}: duelistas elegibles [${got}]; libro [${e.eleg}]`);
  if (e.rech !== undefined && puedeRechazar(m) !== e.rech) bad(`${nom}: ¿puede rechazar? ${puedeRechazar(m)}; libro ${e.rech}`); };
caso('orgullo', medir('vc_bloodknights', {}), { eleg: ['c:'], rech: false });
caso('chrace', medir('he_lionguard', {}), { eleg: ['c:'], rech: true });
caso('monje', medir('br_yeoman_guard', { champ: true, opts: ['gm'] }), { eleg: ['c:', 'c:2'], rech: true });
caso('monjeSolo2', (() => { const m = medir('br_yeoman_guard', { champ: true, opts: ['gm'] }); return m; })(), { eleg: ['c:', 'c:2'], rech: true });
caso('ctrlSin', medir('state_troops', {}), { eleg: [], rech: undefined });
caso('ctrlCamp', medir('state_troops', { champ: true }), { eleg: ['c:'], rech: true });
caso('grailCamp', medir('br_grail', { champ: true }), { eleg: ['c:'], rech: false });
caso('duque', medir('br_duke', {}), { eleg: ['s:'], rech: false });
// Duelista experto (Harald, AJ Imperio): si mata a su rival en un desafío en un turno en que su unidad cargó, puede lanzar de inmediato un segundo desafío (solo uno por turno; los retados son personajes, no campeones)
const harald = (carga, dado, nChars) => { const chal = (q) => (q.title === 'Desafío' ? q.opts.find((x) => x[0] !== 'no' && x[0] !== 'n')?.[0] : q.title === 'Duelista experto' ? '1' : undefined);
  const s = game([{ type: 'emp_harald', models: 1 }, { type: 'state_troops', models: 20 }], [{ type: 'orc_bigboss', models: 1 }, ...Array.from({ length: nChars - 1 }, () => ({ type: 'orc_warboss', models: 1 })), { type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'] });
  const b = U(s, 'emp_harald'), o = U(s, 'state_troops'), h = U(s, 'orc_boyz'), ch = all(s).filter((x) => x.owner === 1 && /orc_(bigboss|warboss)/.test(x.type)); o.files = h.files = 5; join(s, b, o); for (const c of ch) join(s, c, h); engage(s, o, h); if (carga) charged(s, o, h, 5); cur(s); diceAll(dado);
  const r = asks(s, (x) => fight(x), [0, 1], chal); const m = msgs(r.r); return { seg: (m.match(/Duelista experto\) lanza un segundo desafío/g) || []).length, pop: r.needs.some((q) => q.title === 'Duelista experto') }; };
{ n++; const a = harald(true, 5, 3); const e = MUT === 'A' ? 0 : 1; if (a.seg !== e) bad(`Harald cargó y mata: segundos desafíos ${a.seg}; libro 1 (solo uno por turno)`); if (!a.pop && MUT !== 'B') bad('con varios retables debe preguntar al jugador a quién retar'); }
{ n++; const a = harald(false, 5, 3); const e = MUT === 'C' ? 1 : 0; if (a.seg !== e) bad(`Harald sin haber cargado: segundos desafíos ${a.seg}; libro 0 (solo en un turno en que cargó)`); }
{ n++; const a = harald(true, 1, 3); const e = MUT === 'D' ? 1 : 0; if (a.seg !== e) bad(`Harald no mata a su rival (dados 1): segundos desafíos ${a.seg}; libro 0`); }
{ n++; const a = harald(true, 5, 1); const e = MUT === 'E' ? 1 : 0; if (a.seg !== e) bad(`sin otro personaje que retar: segundos desafíos ${a.seg}; libro 0`); }
// Desdén de los Dragones (Miao Ying): «los enemigos que quieran lanzar un desafío en su rango de mando deben superar un chequeo de Ld; trabados con ella, +1 (Humana) o +2 (Dragón) a la tirada. Sus desafíos no pueden rechazarse.»
// Chequeo de Ld = 2D6 + modificador ≤ Ld (doble 1 siempre pasa, doble 6 siempre falla)
const desdén = (tm, d1, d2) => { const s = game([{ type: 'orc_boyz', models: 20, champ: true }], [{ type: tm, models: 1 }], { f: ['orcs', 'cathay'], phase: 'combat', active: 0 });
  const a = U(s, 'orc_boyz'), m = U(s, tm); a.files = 5; engage(s, a, m, 'front'); charged(s, a, m); cur(s); const Ld = R.ldOf(s, a); diceAll(4); dice(d1(Ld), d2(Ld));
  const r = asks(s, (c) => { const A = c.units.find((x) => x.type === 'orc_boyz'), M = c.units.find((x) => x.type === tm); const ev = []; R.setupDuels(c, [A, M], ev); return { dA: !!A.duel, ev }; }, [0, 1], (q) => (/^Desafío/.test(q.title) ? q.opts.find((o) => o[0] !== 'no' && o[0] !== 'n')?.[0] : q.opts[0][0]));
  return { Ld, pregunta: r.needs.some((q) => /^Desafío/.test(q.title)), msg: msgs(r.r.ev) }; };
for (const [tm, mod] of [['ct_miaoying_h', 1], ['ct_miaoying', 2]]) {
  n++; { const a = desdén(tm, (L) => Math.max(2, L - mod - 3), () => 3); const fall = /muere en sus labios/.test(a.msg); if (!MUT && fall) bad(`${tm}: 2D6 = ${a.Ld - mod}+... con +${mod}: debe pasar el chequeo de Ld ${a.Ld} (suma ${a.Ld - mod} + ${mod} ≤ Ld) y lanzar el desafío`); }
  n++; { const a = desdén(tm, (L) => Math.max(2, L - mod - 3 + 1), () => 3); const fall = /muere en sus labios/.test(a.msg); const e = MUT === 'F' ? false : true; if (fall !== e) bad(`${tm}: suma ${a.Ld - mod + 1} + ${mod} > Ld ${a.Ld}: el desafío debe morir en sus labios (${fall})`); }
}
n++; { const a = desdén('ct_miaoying_h', () => 6, () => 6); if (!/muere en sus labios/.test(a.msg) !== (MUT === 'G')) bad('doble 6 siempre falla el chequeo'); }
n++; { const a = desdén('ct_miaoying', () => 1, () => 1); if (/muere en sus labios/.test(a.msg)) bad('doble 1 siempre pasa el chequeo'); }
// sus desafíos no pueden rechazarse: Miao Ying lanza, el rival no tiene opción de rechazar
n++; { const s = game([{ type: 'ct_miaoying_h', models: 1 }], [{ type: 'orc_boyz', models: 20, champ: true }], { f: ['cathay', 'orcs'], phase: 'combat', active: 0 });
  const m = U(s, 'ct_miaoying_h'), o = U(s, 'orc_boyz'); o.files = 5; engage(s, m, o, 'front'); charged(s, m, o); cur(s);
  const r = asks(s, (c) => { const M = c.units.find((x) => x.type === 'ct_miaoying_h'), O = c.units.find((x) => x.type === 'orc_boyz'); R.setupDuels(c, [M, O], []); return { d: !!O.duel }; }, [0, 1], (q) => (/^Desafío/.test(q.title) ? q.opts.find((o2) => o2[0] !== 'no' && o2[0] !== 'n')?.[0] : q.opts[0][0]));
  const pregRech = r.needs.some((q) => /^Desafío/.test(q.title) && q.opts.some((o2) => o2[0] === 'n')); if (pregRech !== (MUT === 'H')) bad(`desafío de Miao Ying: el rival ${pregRech ? 'puede' : 'no puede'} rechazar; libro: no puede rechazarse`); }
// Desdén de los Dragones SIN trabar con ella: solo «dentro del Mando de Miao Ying» → chequeo de Ld sin modificador; fuera de su Mando no hay chequeo
const desdenMando = (dy, suma) => { const s = game([{ type: 'orc_boyz', models: 20, champ: true }], [{ type: 'ct_jade', models: 10, champ: true }, { type: 'ct_miaoying_h', models: 1 }], { f: ['orcs', 'cathay'], phase: 'combat', active: 0 });
  const a = U(s, 'orc_boyz'), j = U(s, 'ct_jade'), m = U(s, 'ct_miaoying_h'); a.files = 5; j.files = 5; engage(s, a, j, 'front'); charged(s, a, j); put(m, j.x, j.y + dy, j.face); cur(s); const Ld = R.ldOf(s, a); const x = Math.min(6, Math.max(1, suma(Ld) - 3)), y = suma(Ld) - x; diceAll(4); dice(x, y);
  const r = asks(s, (c) => { const A = c.units.find((q) => q.type === 'orc_boyz'), J = c.units.find((q) => q.type === 'ct_jade'); const ev = []; R.setupDuels(c, [A, J], ev); return { d: !!A.duel, m: msgs(ev) }; }, [0, 1], (q) => (/^Desafío/.test(q.title) ? q.opts.find((o) => o[0] !== 'no' && o[0] !== 'n')?.[0] : q.opts[0][0])); return { Ld, ...r.r, muere: /muere en sus labios/.test(r.r.m), cmd: R.cmdIn(m, a, m), eng: R.engagedWith(s, m).length }; };
n++; { const a = desdenMando(8, (L) => L); if (a.eng || !a.cmd) bad('montaje: Miao Ying debe estar en el Mando y sin trabar'); if (a.muere !== (MUT === 'I')) bad(`en su Mando sin trabar: 2D6 = Ld ${a.Ld} (mod 0) debe pasar; muere=${a.muere}`); }
n++; { const a = desdenMando(8, (L) => L + 1); if (a.muere !== (MUT === 'J' ? false : true)) bad(`en su Mando sin trabar: 2D6 = Ld+1 (${a.Ld + 1}) debe fallar; muere=${a.muere}`); }
n++; { const a = desdenMando(60, (L) => L + 1); if (a.cmd) bad('montaje: Miao Ying debería estar fuera del Mando'); if (a.muere !== (MUT === 'K')) bad(`fuera de su Mando no hay chequeo: muere=${a.muere}`); }

// v1045 — LANZAR el desafío: solo «siempre lanza y acepta» obliga a lanzar (Virtud de Confianza fof.txt:4177, Runa del Intrépido, Campeón de Settra). El Orgullo marcial (leg_vampires.txt:599), el Voto del Grial (fof.txt:4386) y Settra («must always accept», aj_tk.txt:904) solo obligan a ACEPTAR: el jugador decide si lanza (se le pregunta).
const emite = (tipo, extra) => { const s = game([{ type: tipo, models: extra?.m ?? 1, ...(extra?.o || {}) }], [{ type: 'orc_boyz', models: 20, champ: true }], { f: [extra?.f || 'bret', 'orcs'], phase: 'combat', active: 0 }); const a = U(s, tipo), b = U(s, 'orc_boyz'); b.files = 5; engage(s, a, b, 'front'); charged(s, a, b); cur(s); let preg = false;
  asks(s, (c) => { const A = c.units.find((x) => x.type === tipo), B = c.units.find((x) => x.type === 'orc_boyz'); R.setupDuels(c, [A, B], []); return !!A.duel; }, [0, 1], (q) => { if (/^Desafío/.test(q.title) && /¿Lanzas un desafío/.test(q.msg)) preg = true; return q.opts[0][0]; }); return preg; };
const emCaso = (nom, tipo, extra, pregunta) => { n++; const e = (MUT === 'L' && nom === 'grialEmite') || (MUT === 'M' && nom === 'orgulloEmite') ? !pregunta : (MUT === 'N' && nom === 'confianzaEmite') ? !pregunta : pregunta; const r = emite(tipo, extra); if (r !== e) bad(`${nom}: ¿se pregunta si lanza el desafío? ${r}; libro ${e}`); };
emCaso('grialEmite', 'br_duke', {}, true);
emCaso('orgulloEmite', 'vc_bloodknights', { m: 5, f: 'vc' }, true);
emCaso('settraEmite', 'tk_settra', { f: 'tk' }, true);
emCaso('confianzaEmite', 'br_duke', { o: { items: ['kv_confidence'] } }, false);
emCaso('nekaphEmite', 'tk_nekaph', { f: 'tk' }, false);
emCaso('intrepidoEmite', 'dw_thane', { f: 'dw', o: { items: ['tat_dauntless'] } }, false);
// v1045 — Voto del Grial (fof.txt:4386): Inmune a Psicología, Ataques mágicos y Tozudo; siempre disfruta de las Bendiciones de la Dama sin rezar. Todos los modelos con el Voto (incluida la opción «Juramento del Grial» de Barón/Paladín) deben tener las cuatro reglas
for (const [t, o] of [...Object.entries(DATA.UNITS).filter(([k, d]) => d.sr.includes('grailVow')).map(([k]) => [k, []]), ...['br_baron', 'br_paladin', 'br_baron_pegasus'].map((k) => [k, ['gv']])]) { n++;
  const s = game([{ type: t, models: 1, opts: o }], [{ type: 'orc_boyz', models: 10 }], { f: ['bret', 'orcs'] }); const u = U(s, t); const falta = ['immunePsy', 'magical', 'stubborn', 'blessings'].filter((r) => !R.has(u, r) && !(MUT === 'O' && false)); if (falta.length) bad(`${t}${o.length ? ' (' + o + ')' : ''} con el Voto del Grial no tiene: ${falta.join(', ')}`); }
{ // sin rezar (el ejército rival también es bretoniano o no hay tirada): los modelos con Voto del Grial conservan las Bendiciones; los demás las pierden; un ejército solo con Grial no tiene que rezar
  n++; const s = game([{ type: 'br_duke', models: 1 }, { type: 'br_realm_foot', models: 5 }], [{ type: 'orc_boyz', models: 10 }], { f: ['bret', 'orcs'] }); s.bless = [false, null]; cur(s);
  const dk = R.has(U(s, 'br_duke'), 'blessings'), kn = R.has(U(s, 'br_realm_foot'), 'blessings'); if (dk !== (MUT !== 'P') || kn !== false) bad(`ejército que no reza: Duque (Voto del Grial) bendecido ${dk} (libro true), caballeros ${kn} (libro false)`);
  n++; const s2 = game([{ type: 'br_duke', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['bret', 'orcs'] }); if (R.blessArmy(s2, 0) !== (MUT === 'Q')) bad('un ejército solo con modelos con Voto del Grial no tiene que rezar'); }
console.log('Cubierto (ya no es límite): el Voto del Grial se mide entero (no rechazar, no obliga a lanzar, reglas que otorga, Bendiciones sin rezar). Pendiente documentado: la prohibición de unirse a Campesinos choca con la Virtud de Empatía («can join»); el motor da prioridad a la Virtud (regla específica).');
console.log(`Oráculo 71 (Duelistas especiales): ${n} escenarios · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
