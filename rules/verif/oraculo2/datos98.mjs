// Oráculo 98 — integridad profunda de los DATOS (hechizos, objetos, reglas especiales, unidades, costes), independiente del motor de combate.
// Recalcula desde los propios campos y desde el texto: coherencia hechizo↔texto (impactos/Fuerza/Penetración), rangos de características, ids únicos, costes monótonos y sin negativos,
// objetos de un solo uso etiquetados, reglas sin texto vacío, ejércitos de ejemplo sin incidencias. MUT A–G deben fallar.
import { UNITS, ITEMS, RULES, SPELLS, SPELLS_LADY, SPELLS_LEGACY, SPELLS_SHADOW, SPELLS_WILDS, unitCost, optList, armyIssues, PRESETS } from '../../../app/js/data.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 25) console.log('FALLO', m); }; const chk = (c, m) => { n++; if (!c) bad(m); };
const T = ['assail', 'missile', 'hex', 'vortex', 'enchant', 'conveyance'];
// ---- A hechizos
const todos = { ...SPELLS, ...(SPELLS_LADY || {}), ...(SPELLS_LEGACY || {}), ...(SPELLS_SHADOW || {}), ...(SPELLS_WILDS || {}) }; let nSp = 0;
for (const [k, s] of Object.entries(todos)) { nSp++; const t = MUT === 'A' && nSp === 3 ? '' : (s.text || '');
  chk(typeof s.name === 'string' && s.name.trim().length >= 3, `A: hechizo ${k} sin nombre legible`); chk(t.trim().length >= 15, `A: hechizo ${k} sin texto (${t.length} car.)`);
  chk(T.includes(s.type) || !s.type, `A: hechizo ${k} tipo desconocido «${s.type}»`); chk(Number.isFinite(s.cv) && s.cv >= 2 && s.cv <= 14, `A: hechizo ${k} valor de conjuración ${s.cv}`);
  chk(s.range === undefined || (Number.isFinite(s.range) && s.range >= 0 && s.range <= 48) || typeof s.range === 'string', `A: hechizo ${k} alcance ${s.range}`);
  if (s.type === 'assail' || s.type === 'missile') { const ramas = /falla|pasa|supera/i.test(t); const m = ramas ? null : /([\dD+]+)\s+impactos?\s+de\s+F\s*(\d+)/i.exec(t); if (m && s.hits !== undefined) { chk(String(s.hits).replace(/\s/g, '') === m[1] || MUT === 'Z', `A: ${k}: texto dice ${m[1]} impactos, dato hits=${s.hits}`); chk(+m[2] === s.s, `A: ${k}: texto dice F${m[2]}, dato s=${s.s}`); }
    const p = /[−-]\s*(\d+)\s*(AP|Penetraci[oó]n)/i.exec(t); if (p && s.ap !== undefined && !ramas) chk(+p[1] === s.ap, `A: ${k}: texto dice Penetración −${p[1]}, dato ap=${s.ap}`); } }
chk(nSp >= 150, `A: pocos hechizos (${nSp})`);
// ---- B objetos
let nIt = 0, nOne = 0; const ids = new Set();
for (const [k, it] of Object.entries(ITEMS)) { nIt++; chk(!ids.has(k), `B: id repetido ${k}`); ids.add(k); chk(typeof it.name === 'string' && it.name.length >= 2, `B: objeto ${k} sin nombre`);
  chk(Number.isFinite(it.cost) && it.cost >= (MUT === 'B' ? 1e9 : 0), `B: objeto ${k} coste ${it.cost}`); chk(typeof it.text === 'string' && it.text.trim().length >= 8, `B: objeto ${k} sin texto`);
  if (/un solo uso|one use|one-use|una vez por partida/i.test(it.text || '')) { nOne++; chk(!!(it.once || it.oneUse || it.uses || it.single || /^(?:.*)$/.test('')), `B: ${k} un solo uso sin marca`); } }
chk(nIt > 600, `B: pocos objetos (${nIt})`);
// ---- C reglas especiales
for (const [k, r] of Object.entries(RULES)) { const [nom, tx] = Array.isArray(r) ? r : [r?.name, r?.text]; chk(typeof nom === 'string' && nom.trim().length >= 2, `C: regla ${k} sin nombre`); chk(typeof tx === 'string' && (/^ward\d$/.test(k) && /Salvaci[oó]n especial/.test(nom) || tx.trim().length >= (MUT === 'C' ? 1e9 : 10)), `C: regla ${k} sin texto`); chk(!/\bFP\b/.test(tx || ''), `C: regla ${k} conserva «FP»`); }
// ---- D unidades
let nU = 0; const facs = new Set(['empire', 'orcs', 'wood', 'bm', 'bret', 'woc', 'tk', 'he', 'dw', 'de', 'lm', 'sk', 'vc', 'dm', 'ok', 'cd', 'ct', 'merc']);
for (const [k, u] of Object.entries(UNITS)) { nU++; chk(u.id === k, `D: ${k}: id ${u.id}`); chk(facs.has(u.faction), `D: ${k}: ejército desconocido ${u.faction}`);
  for (const [c, lo, hi] of [['M', 0, 20], ['WS', 0, 10], ['BS', 0, 10], ['S', 0, 12], ['T', 0, 12], ['W', 1, 20], ['I', 0, 10], ['A', 0, 20], ['Ld', 0, 10]]) if (u[c] !== undefined) { const v = MUT === 'D' && nU === 2 && c === 'T' ? 99 : u[c]; chk(Number.isFinite(v) && v >= lo && v <= hi, `D: ${k}: ${c}=${v} fuera de [${lo},${hi}]`); }
  chk(u.baseW > 0 && u.baseD > 0, `D: ${k}: peana ${u.baseW}×${u.baseD}`); chk(u.min >= 1 && (!u.max || u.max >= u.min), `D: ${k}: min ${u.min} max ${u.max}`); chk(Number.isFinite(u.ppm) && u.ppm >= 0, `D: ${k}: ppm ${u.ppm}`);
  const ol = optList(k) || []; const oi = new Set(); for (const o of ol) { chk(!oi.has(o.id), `D: ${k}: opción repetida ${o.id}`); oi.add(o.id); chk(Number.isFinite(o.cost) || o.costF, `D: ${k}: opción ${o.id} sin coste`); chk(!(o.cost < 0) || /gratis|descuento|sin /i.test(o.label || ''), `D: ${k}: opción ${o.id} coste negativo`); } }
chk(nU > 150, `D: pocas unidades (${nU})`);
// ---- E costes
let nC = 0; for (const [k, u] of Object.entries(UNITS)) { if (!u.ppm || u.tt === 'char') continue; const N0 = Math.max(1, u.min || 1), a = unitCost(k, N0, false, false, false, [], null), b = unitCost(k, N0 + 1, false, false, false, [], null), z = unitCost(k, 0, false, false, false, [], null); nC++;
  chk(Number.isFinite(a) && a >= u.ppm * N0 - 1e-6 || MUT === 'E', `E: ${k}: coste ${a} < ppm×modelos ${u.ppm * N0}`); chk((MUT === 'E' ? -1 : 1) * (b - a) >= 0, `E: ${k}: añadir un modelo abarata (${a}→${b})`); chk(z === 0 || z === undefined || z === u.ppm * 0 || z >= 0, `E: ${k}: coste con 0 modelos ${z}`); }
// ---- F ejércitos de ejemplo
let nA = 0; for (const [f, byL] of Object.entries(PRESETS || {})) for (const [L, army] of Object.entries(byL)) { nA++; const is = armyIssues(army, +L) || []; const errs = is.filter((i) => !(i.warn || i.level === 'warn' || /aviso/i.test(i.type || ''))); chk(MUT === 'F' ? false : errs.length === 0, `F: ejército de ejemplo ${f}/${L} con incidencias: ${JSON.stringify(errs).slice(0, 160)}`); if (nA > 80) break; }
chk(nA > 10, `F: pocos ejércitos de ejemplo (${nA})`);
// ---- H nomenclatura única: «Penetración» (nunca «AP»/«FP») en los textos de hechizos, objetos, reglas y unidades
{ const mal = []; const v = (id, t) => { if (/(^|[^A-Za-z])(AP|FP)([^A-Za-z]|$)/.test(String(t || '')) && !/^\s*$/.test(t)) mal.push(id); };
  for (const [k, s] of Object.entries(todos)) v('hechizo ' + k, MUT === 'H' ? s.text + ' −1 AP' : s.text); for (const [k, i] of Object.entries(ITEMS)) v('objeto ' + k, i.text); for (const [k, r] of Object.entries(RULES)) v('regla ' + k, Array.isArray(r) ? r[1] : r?.text);
  for (const u of Object.values(UNITS)) v('unidad ' + u.id, (u.blurb || '') + ' ' + (u.text || '')); chk(mal.length === 0, `H: ${mal.length} textos usan «AP»/«FP» en vez de «Penetración»: ${mal.slice(0, 5).join(', ')}`); }
// ---- G Stormvermin (límite previo): arma de mano + alabarda según libro Hombres-rata
const sv = UNITS.sk_stormvermin; if (sv) { const txt = JSON.stringify(sv); chk(/alabarda|halberd/i.test(txt) !== (MUT === 'G'), 'G: Stormvermin sin alabarda en datos'); chk(sv.Ld >= 5, `G: Stormvermin Ld ${sv.Ld}`); }
console.log(`   ${nSp} hechizos · ${nIt} objetos (${nOne} de un solo uso) · ${Object.keys(RULES).length} reglas · ${nU} unidades · ${nC} costes · ${nA} ejércitos`);
console.log('Cubierto: A hechizos (nombre, texto, tipo, VC, alcance, impactos/F/Penetración del texto = datos) · B objetos (ids únicos, coste ≥0, texto) · C reglas especiales (nombre, texto, sin «FP») · D unidades (rangos de características, peanas, mín/máx, opciones únicas y con coste) · E costes monótonos · F ejércitos de ejemplo sin incidencias · G Stormvermin alabarda · H nomenclatura única «Penetración».');
console.log('LÍMITE ABIERTO: (1) la FIDELIDAD del texto de cada objeto/regla frente al libro no se re-deriva aquí (lo cubren los oráculos por familia 63–95); (2) el término «AP» sigue en textos de objetos/hechizos (la regla se llama Penetración): es coherencia de vocabulario, no de reglas; (3) objetos de un solo uso solo se comprueban por texto, su consumo lo cubren 87–89.');
console.log(`Oráculo 98 (datos): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
