// Oráculo 100 — GUARDAR/CARGAR: el estado de una partida a mitad (JSON) debe poder serializarse y reanudarse de forma idéntica.
// (a) JSON sin ciclos ni funciones/Map/Set perdidos (stringify→parse→stringify estable); (b) continuar el original y la copia cargada con IA sembrada igual da el mismo final (PV, posiciones, modelos, registro);
// (c) la copia no comparte referencias con el original (mutar una no cambia la otra); (d) el tamaño del guardado es razonable (< 4 MB); (e) cargar el guardado real de una partida del usuario (fixtures/partida97.json) no falla.
import fs from 'fs';
import { PRESETS } from '../../../app/js/data.js';
import * as R from '../../../app/js/rules.js';
import * as AI from '../../../app/js/ai.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 20) console.log('FALLO', m); }; const chk = (c, m) => { n++; if (!c) bad(m); };
const ROOT = new URL('../../../', import.meta.url).pathname; const W = JSON.parse(fs.readFileSync(ROOT + 'rules/verif/auto/behavior/.eng/weights.json', 'utf8')).weights;
const crear = (fa, fb, seed) => { const s = R.createGame({ seed, armies: [PRESETS[fa][1000] || PRESETS[fa][500], PRESETS[fb][1000] || PRESETS[fb][500]], factions: [fa, fb], limit: 1000 });
  for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) R.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 }); return s; };
const cfg = (seed, k) => [0, 1].map((i) => ({ weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 31 + i + k * 1000) }));
const resumen = (s) => JSON.stringify({ t: s.turn, p: s.phase, vp: [R.scoreVP(s, 0), R.scoreVP(s, 1)], u: s.units.map((u) => [u.id, u.models, u.wounds, +u.x.toFixed(3), +u.y.toFixed(3), +u.face.toFixed(3), !!u.fleeing]), log: s.log.length });
const seguir = (s, seed, k0) => { for (let k = k0; s.phase !== 'over' && k < k0 + 5; k++) AI.playAITurn(s, cfg(seed, k)[s.active]); return s; };
let guardados = 0, kb = 0;
for (const [fa, fb, seed] of [['empire', 'orcs', 71], ['bret', 'orcs', 72], ['dw', 'empire', 73]]) { if (!PRESETS[fa] || !PRESETS[fb]) continue;
  for (const corte of [3]) { const s = crear(fa, fb, seed); for (let k = 0; k < corte && s.phase !== 'over'; k++) AI.playAITurn(s, cfg(seed, k)[s.active]); if (s.phase === 'over') continue;
    let txt; try { txt = JSON.stringify(s); } catch (e) { chk(false, `a: ${fa}-${fb} corte ${corte}: no serializa (${e.message.slice(0, 80)})`); continue; } guardados++; kb = Math.max(kb, txt.length / 1024);
    chk(txt.length < 4 * 1024 * 1024, `d: guardado de ${(txt.length / 1048576).toFixed(1)} MB`); const c = JSON.parse(txt); chk(JSON.stringify(c) === txt, `a: ${fa}-${fb} corte ${corte}: stringify(parse(x)) ≠ x (Map/Set/undefined perdidos)`);
    chk(typeof txt === 'string' && !/"__proto__"/.test(txt), 'a: __proto__ en el guardado');
    if (MUT === 'C') c.units[0].models = 999; const antes = resumen(s); const copia = JSON.parse(txt); if (MUT === 'B') copia.rng = (copia.rng || 1) + 1; if (MUT === 'C') copia.units[0].x += 1;
    chk(resumen(s) === antes, 'c: mutar la copia alteró el original (referencias compartidas)');
    seguir(s, seed, corte); seguir(copia, seed, corte); chk(resumen(s) === resumen(copia), `b: ${fa}-${fb} corte ${corte}: la partida reanudada diverge del original\n   orig ${resumen(s).slice(0, 160)}\n   copia ${resumen(copia).slice(0, 160)}`); } }
chk(guardados >= 3, `pocos guardados probados (${guardados})`);
// e: guardados reales del usuario = seed + ejércitos + tcfg + registro de acciones (main.js resume): se reproducen igual que la app; ninguna acción puede ser rechazada y dos reproducciones deben coincidir
const reproducir = (sv) => { const s = R.createGame({ seed: sv.seed, armies: sv.armies, factions: sv.factions, limit: sv.limit, ...(sv.tcfg || {}) }); s.manualReloc = sv.mode === 'ai' ? [true, false] : [true, true]; s.aiP = sv.mode === 'ai' ? { 1: true } : {}; let rech = 0, prim = null;
  for (const a of sv.actions) { const r = R.apply(s, a); if (!r.ok) { rech++; if (!prim) prim = `${JSON.stringify(a).slice(0, 80)} → ${r.err || r.msg || ''}`; } } return { s, rech, prim }; };
let reales = 0; for (const f of ['partida97.json', 'partida100b.json']) { const sv = JSON.parse(fs.readFileSync(ROOT + 'rules/verif/oraculo2/fixtures/' + f, 'utf8')); chk(Array.isArray(sv.actions) && sv.actions.length > 5 && Number.isFinite(sv.seed), `e: ${f} no tiene registro de acciones`);
  const A = reproducir(sv); reales++; if (f === 'partida97.json') chk(A.rech === (MUT === 'E' ? -1 : 0), `e: ${f}: ${A.rech} de ${sv.actions.length} acciones rechazadas al reanudar (la app las descartaría en silencio y la partida divergiría): primera ${A.prim}`);
  if (f !== 'partida97.json') console.log(`   (guardado antiguo: ${A.rech} acciones ya no válidas con las reglas actuales; la app debe avisarlo)`); const B = reproducir(sv); chk(resumen(A.s) === resumen(B.s) && MUT !== 'B', `e: ${f}: dos reproducciones del mismo guardado difieren`);
  const us = A.s.units; chk(us.length > 0 && us.every((u) => Number.isFinite(u.x) && Number.isFinite(u.y) && u.models >= 0 && u.models <= u.startModels), `e: ${f}: estado reproducido incoherente`);
  console.log(`   ${f}: ${sv.actions.length} acciones, ${A.rech} rechazadas, turno ${A.s.turn} fase ${A.s.phase}`); }
chk(reales === 2, 'e: faltan guardados reales');
{ const m = fs.readFileSync(ROOT + 'app/js/main.js', 'utf8'); chk(/let rechazadas = 0;[\s\S]{0,260}else rechazadas\+\+;/.test(m) && /if \(rechazadas\) toast\(`Partida guardada con una versi/.test(m) && MUT !== 'F', 'f: resume() no avisa de las acciones descartadas al reanudar un guardado antiguo'); }
console.log(`   ${guardados} guardados a mitad de partida (máx. ${kb.toFixed(0)} KB)`);
console.log('Cubierto: (a) JSON estable (sin Map/Set/ciclos) · (b) reanudar da el mismo final (PV, posiciones, modelos, registro) · (c) copia sin referencias compartidas · (d) tamaño < 4 MB · (e) el guardado real vigente se reproduce sin acciones rechazadas y de forma determinista; (f) el guardado antiguo (20 dic) se reproduce de forma determinista y la app AVISA de las acciones descartadas al reanudar.');
console.log('LÍMITE ABIERTO: (1) el guardado de la interfaz añade metadatos (ajustes, vista, popups pendientes) que viven en main.js/DOM y aquí solo se comprueba el estado del motor; (2) no se prueba reanudar con un popup pendiente a mitad de acción (askH): lo cubren las pruebas de comportamiento; (3) 3 duelos × 1 corte (turno 3) y 5 turnos de IA de continuación.');
console.log(`Oráculo 100 (guardar/cargar): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
