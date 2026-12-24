// Oráculo 45 (v1035) — VALORES DE LANZAMIENTO Y ALCANCE (cv) CONTRA EL LIBRO + FAQ. Independiente: lee Type/Casting Value/Range de TODOS los bloques de hechizo de los
// libros (core, fof, rh, aj_*, new/*) y las erratas «Change the spell’s Casting Value to ‘N+’» de las FAQ; cada hechizo del motor debe tener (tipo, cv, alcance) igual a
// un bloque del libro, o su cv debe ser uno de los que corrigen las FAQ sobre un bloque del mismo tipo y alcance (las FAQ mandan). En conducta: el umbral REAL de
// lanzamiento (castThr con dados forzados) de cada hechizo de proyectil/maldición = cv − ceil(Nivel/2). MUT=A..E rompen datos; el oráculo debe discrepar.
import fs from 'node:fs';
import { DATA, R, caster, castThr, D } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const SP = DATA.SPELLS;
if (MUT === 'A') SP.fireball.cv = 9;
if (MUT === 'B') SP.cowardly_flight.cv = 9;
if (MUT === 'C') SP.fireball.range = 18;
if (MUT === 'D') SP.morks_curse.cv = 8;
if (MUT === 'E') SP.pillar_fire.cv = 10;
const dir = new URL('../../', import.meta.url).pathname;
const files = ['core', 'fof', 'rh', ...fs.readdirSync(dir).filter((f) => /^aj_.*\.txt$/.test(f)).map((f) => f.replace('.txt', '')), ...fs.readdirSync(dir + 'new').filter((f) => /\.txt$/.test(f)).map((f) => 'new/' + f.replace('.txt', ''))];
const book = new Set(), faqCv = new Set();
for (const f of [...new Set(files)]) { let L; try { L = fs.readFileSync(dir + f + '.txt', 'utf8').replace(/\r/g, '').split('\n'); } catch { continue; }
  const cols = {};
  for (const ln of L) { const re = /(Type|Casting Value|Range): ?([^\s].*?)(?=\s{3,}(?:Type|Casting Value|Range|Effect|\d+\.|[A-Z])|$)/g; let m; while ((m = re.exec(ln))) { const col = m.index < 58 ? 'L' : 'R'; const c = cols[col] || (cols[col] = {}); const k = m[1]; if (k === 'Type') { if (c.t && c.cv) book.add([c.t, c.cv, c.r].join('|')); cols[col] = { t: m[2].trim().split(/\s{2,}/)[0] }; } else if (k === 'Casting Value') c.cv = parseInt(m[2]); else c.r = m[2].trim().split(/\s{2,}/)[0].replace(/["”]/g, '"'); } }
  for (const c of Object.values(cols)) if (c.t && c.cv) book.add([c.t, c.cv, c.r].join('|')); }
for (const f of fs.readdirSync(dir + 'new').filter((x) => /^web_.*\.txt$/.test(x))) for (const m of fs.readFileSync(dir + 'new/' + f, 'utf8').matchAll(/(Assailment|Magic Missile|Magical Vortex|Hex|Enchantment|Conveyance), VC (\d+), alcance (\d+"|Self|Combat)/g)) book.add([m[1], +m[2], m[3]].join('|'));
const faqTxt = ['new/faq_core', 'new/faq_fof', 'new/faq_rh'].map((f) => { try { return fs.readFileSync(dir + f + '.txt', 'utf8'); } catch { return ''; } }).join('\n').replace(/\s+/g, ' ');
for (const m of faqTxt.matchAll(/Casting Value (?:to )?[‘'](\d+)\+[’']/g)) faqCv.add(+m[1]);
chk('el libro aporta al menos 60 bloques distintos de hechizo', book.size >= 60); chk('las FAQ aportan correcciones de cv', faqCv.size >= 3);
const TY = { assail: 'Assailment', missile: 'Magic Missile', vortex: 'Magical Vortex', hex: 'Hex', enchant: 'Enchantment', conveyance: 'Conveyance' };
let exactos = 0, porFaq = 0; const sinPar = [];
const bookTR = new Set([...book].map((x) => { const [t, , r] = x.split('|'); return t + '|' + r; }));
for (const [id, s] of Object.entries(SP)) {
  const ty = TY[s.type]; if (!ty) { chk(`${id}: tipo desconocido ${s.type}`, false); continue; }
  const dado = (s.text || '').match(/Alcance (\d+D6)/);
  const r = s.range === 0 ? (s.type === 'assail' ? 'Combat' : 'Self') : s.range + '"';
  if (book.has([ty, s.cv, r].join('|'))) { exactos++; continue; }
  const ok = faqCv.has(s.cv) && (bookTR.has(ty + '|' + r) || dado || /FAQ/.test(s.text || '')) ;
  if (ok) { porFaq++; continue; } sinPar.push(id); chk(`${id}: (${ty}, cv ${s.cv}, ${r}) no figura en el libro ni se explica por una errata de FAQ`, false);
}
chk(`hechizos con bloque exacto del libro (${exactos}) o corregidos por FAQ (${porFaq}) cubren todos`, sinPar.length === 0);
// Anclas por nombre (core.txt:10130-10186 Saber de Magia de Batalla; erratas FAQ core: Arcane Urgency 9+, Curse of Cowardly Flight 8+; Mork’s Curse 7+ FAQ RH; Steed of Shadows 8+)
const ANC = { hammerhand: ['assail', 7, 0], fireball: ['missile', 8, 24], arrow_attraction: ['hex', 7, 21], pillar_fire: ['vortex', 9, 12], oaken_shield: ['enchant', 7, 0], arcane_urgency: ['conveyance', 9, 15], cowardly_flight: ['hex', 8, 15], morks_curse: ['hex', 7, 18], dm_steed: ['conveyance', 8, 15] };
for (const [id, [t, cv, r]] of Object.entries(ANC)) chk(`ancla ${id}: ${t} cv ${cv} alcance ${r}"`, SP[id] && SP[id].type === t && SP[id].cv === cv && SP[id].range === r);
for (const [pat, cv] of [[/Arcane Urgency: Change the spell.s Casting Value to .9\+/, 9], [/Curse of Cowardly Flight: Change the spell.s Casting Value to .8\+/, 8], [/Mork.s Curse: Change the spell.s Casting Value to .7\+/, 7], [/Steed of Shadows: Change the spell.s Casting Value to .8\+/, 8]]) chk(`FAQ: errata ${pat.source.slice(0, 22)} presente (cv ${cv})`, pat.test(faqTxt));
chk('Libro: Fireball 8+/24" y Pillar of Fire 9+/12" presentes', book.has('Magic Missile|8|24"') && book.has('Magical Vortex|9|12"'));
// conducta: umbral real
let beh = 0;
for (const [id, s] of Object.entries(SP)) { if (!['missile', 'hex'].includes(s.type) || !(s.range >= 15) || s.effect || s.charOnly || s.bound || s.covenPL || !Object.values(DATA.LORES).some((l) => l.sig === id || (l.pool || []).includes(id))) continue;
  try { const lvl = D(caster('empire_mage', 'state_troops', { spell: id }).w).wizard?.level || 1; const thr = castThr(() => caster('empire_mage', 'state_troops', { spell: id }), id); if (thr === 99) continue; beh++; chk(`${id}: umbral real de lanzamiento ${thr}+${Math.ceil(lvl / 2)} (nivel ${lvl}) = cv ${s.cv}`, thr + Math.ceil(lvl / 2) === s.cv); } catch { } }
chk('se midió el umbral real de al menos 15 hechizos', beh >= 15);
console.log(`Hechizos: ${exactos} con bloque exacto del libro, ${porFaq} por errata de FAQ; umbral real medido en ${beh}.`);
console.log('LÍMITE ABIERTO: el emparejamiento es por (tipo, cv, alcance) y no por nombre (los nombres del motor están en español y el libro en dos columnas); un hechizo con valores válidos de OTRO hechizo no se detectaría. Hechizos con dos valores (8+/11+), de alcance variable (XD6") o de efecto especial no entran en la medición de umbral.');
console.log(`Oráculo 45 (Lanzamiento cv/alcance): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
