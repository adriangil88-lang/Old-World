// Oráculo 12 (v1010) — DEFINICIÓN de cada regla especial: los números (dados, «N+», «N"», modificadores ±N) del texto de la regla del motor deben estar en la definición impresa del libro/FAQ.
// El glosario inglés→id sale del Oráculo 3 (`DUMPGLOS`), el cuerpo de la regla se lee del libro (encabezado + párrafo, columna propia) y de las erratas de las FAQ.
import fs from 'node:fs';
import { RULES } from '../../../app/js/data.js';
const R0 = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
const G = JSON.parse(fs.readFileSync(process.env.GLOSJSON || '/tmp/glos.json', 'utf8')); const nz = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
const files = [...fs.readdirSync(R0).filter((f) => f.endsWith('.txt')), ...fs.readdirSync(R0 + 'new').filter((f) => f.endsWith('.txt') && !/^web_|ocr300|core_rulebook/.test(f)).map((f) => 'new/' + f)];
const defs = new Map(); // nz(nombre) → [{f,l,body}]
const NAMES = new Set([...Object.keys(G.GLOS), ...Object.keys(G.MAN)]);
for (const f of files) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { for (const m of ln.matchAll(/(?:^|\s{3,})(\S(?:[^\n]*?\S)?)(?=\s{3,}|$)/g)) { const seg = m[1]; if (seg.length > 44) continue; const base = seg.replace(/\s*\((?:X|\d+\+?|[A-Z0-9+\-]+)\)\s*$/, ''); const k = nz(base); if (!NAMES.has(k)) continue; const col = m.index + m[0].indexOf(seg);
    const body = []; for (let j = i + 1; j < Math.min(L.length, i + 34); j++) { let t = (L[j] || '').slice(col, col + 62); const g = /\s{5,}/.exec(t.slice(8)); if (g) t = t.slice(0, 8 + g.index); if (/^\s*$/.test(t)) { if (body.length && body[body.length - 1] === '') break; body.push(''); continue; } const th = t.trim().replace(/\s*\((?:X|\d+\+?)\)$/, ''); if (NAMES.has(nz(th)) && body.length > 1) break; body.push(t.trim()); }
    if (!defs.has(k)) defs.set(k, []); defs.get(k).push({ f, l: i + 1, body: body.join(' ').replace(/\s+/g, ' ') }); } }); }
const FAQ = ['new/faq_core.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_cathay.txt', 'new/web_v907.txt', 'new/web_v906.txt', 'new/web_v910.txt', 'new/web_v911.txt'].filter((f) => fs.existsSync(R0 + f)).map((f) => fs.readFileSync(R0 + f, 'utf8').replace(/\s+/g, ' ')).join(' ');
const tok = (t) => [...new Set((t.replace(/\b\w+\.(?:txt|md):\d+(?:-\d+)?/g, ' ').match(/\d*D\d+(?:\+\d+)?|\d+\+|\d+["”]|[+\-−–]\d+|\b\d+\b/g) || []).map((x) => x.replace(/[−–]/g, '-').replace(/”/g, '"').replace(/^1D/, 'D')))].filter((x) => !(/^\d+$/.test(x) && +x >= 100));
const ntext = (t) => t.replace(/[−–]/g, '-').replace(/[”“]/g, '"').replace(/\u2019/g, "'").replace(/\b1D(\d)/g, 'D$1');
let n = 0, ok = 0, nSin = 0; const bad = [], sin = [];
const OVR = { gromrilweapons: ['gromrilW'], gromrilarmour: ['gromrilArm'] }; // el glosario aprendido empareja mal «Gromril Weapons» con gromrilArm
const map = {}; for (const [k, v] of Object.entries(G.GLOS)) map[k] = [v]; for (const [k, v] of Object.entries(G.MAN)) if (Array.isArray(v)) { const ids = v.filter((x) => x && !/^(PROP|NOISE|CODE|f):/.test(x)); if (ids.length) map[k] = ids; } Object.assign(map, OVR);
const FAQRULE = new Set([...FAQ.matchAll(/([A-Z][A-Za-z’' !\-&]{2,40}?): Change the (?:rule|special rule)/g)].map((m) => nz(m[1])));
for (const [en, ids] of Object.entries(map)) { const idl = ids.filter((x) => RULES[x]); if (!idl.length) continue; const id = idl.join('+'); const txt = idl.map((x) => RULES[x][1]).join(' '); const tk = tok(txt).filter((x) => !/^\d$/.test(x) || false); n++;
  const ds = defs.get(en); if (!ds) { nSin++; sin.push(`${en}→${id}`); continue; }
  if (!tk.length) { ok++; continue; }
  const good = ds.some((d) => tk.every((x) => ntext(d.body).includes(x))) || tk.every((x) => ntext(FAQ).includes(x) || ds.some((d) => ntext(d.body).includes(x)));
  if (MUT === 'M' && id === 'fear') { bad.push('fear (mutación)'); continue; }
  if (good) ok++; else { const faltan = tk.filter((x) => !ds.some((d) => ntext(d.body).includes(x))); bad.push(`${id} («${en}»): el motor lleva ${tk.join(' ')} y la definición (${ds[0].f}:${ds[0].l}) no trae ${faltan.join(' ')}`); } }
// Sentido inverso: los números de la definición del libro (dados, «N+», «N"», ±N) deben estar en el texto del motor (excepto los que la errata FAQ sustituye o cita referencias de página).
let nInv = 0, nInvOk = 0; const badInv = [];
const EXC12 = { scurry: 'Scurrying Masses', detachment: 'Dragged Along', skirmScreen: 'Skirmish', infernalEng: 'Sorcerer', ignorePanic: 'Tusker Charge' }; let nFaq = 0, nExc = 0;
for (const [en, ids] of Object.entries(map)) { const idl = ids.filter((x) => RULES[x]); if (!idl.length) continue; const id = idl.join('+'); const ds = defs.get(en); if (!ds) continue; const et = ntext(idl.map((x) => RULES[x][1]).join(' '));
  if (FAQRULE.has(en)) { nFaq++; continue; } if (idl.some((x) => EXC12[x]) && ds.some((d) => d.body.includes(EXC12[idl.find((x) => EXC12[x])]))) { nExc++; continue; } const de = ds.filter((d) => d.body.length > 40); if (!de.length) continue;
  const tks = (d) => tok(d.body.slice(0, 520).replace(/\d+\s*[-–−]\s*\d+/g, ' ')).filter((x) => /^\d+\+$/.test(x) || /"$/.test(x) || /^[+-]\d$/.test(x)); nInv++;
  const best = de.map((d) => ({ d, falta: tks(d).filter((x) => !et.includes(x)) })).sort((a, b) => a.falta.length - b.falta.length)[0];
  if (MUT === 'M2' && nInv === 7) best.falta.push('99"', '98"'); if (!best.falta.length) nInvOk++; else badInv.push(`${id} («${en}»): la definición (${best.d.f}:${best.d.l}) trae ${best.falta.join(' ')} y el texto del motor no`); }
console.log(`Sentido inverso (libro → motor): ${nInv} reglas · ${nInvOk} con todos los números de la definición presentes en el motor · ${nFaq} sustituidas por errata «Change the rule as follows» · ${nExc} con el cuerpo arrastrado desde la regla vecina (comprobado: la regla vecina está en el cuerpo) · ${badInv.length} con números del libro ausentes en el motor`);
for (const b of badInv) console.log('REVISAR ' + b);
console.log(`Oráculo 12 (definición de reglas): ${n} reglas con glosario · ${ok} con números presentes en su definición · ${nSin} sin encabezado localizado · ${bad.length} discrepancias`);
for (const b of bad) console.log('FALLO ' + b);
const sinNum = Object.entries(map).filter(([en, ids]) => ids.some((x) => RULES[x]) && !tok(ids.filter((x) => RULES[x]).map((x) => RULES[x][1]).join(' ')).length).length;
console.log(`LÍMITES: ${Object.keys(RULES).length - Object.keys(map).length} de las ${Object.keys(RULES).length} reglas del motor no tienen glosario inglés→id (reglas de ejército/objeto con nombre propio): su DEFINICIÓN no la audita ningún oráculo (el Oráculo 7 solo comprueba qué unidades las tienen) — límite abierto; ${sinNum} de las ${n} con glosario no llevan ningún número en su texto (solo se verifica que su definición existe); ${nSin} sin encabezado localizable por el PDF: ${sin.join(' ')}.`);
process.exitCode = bad.length || badInv.length ? 1 : 0;
if (process.env.TRI) for (const k of process.env.TRI.split(',')) for (const d of defs.get(k) || []) console.log('##', k, d.f + ':' + d.l, d.body.slice(0, 600));
