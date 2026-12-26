// Oráculo 2 (v951) — Armas mágicas: perfil de combate del portador recalculado desde el TEXTO INGLÉS de los libros
// (tabla «R S AP Special Rules» del objeto), no desde el texto del propio data.js. Se localiza el bloque con el mismo localizador de
// fuentes que la Fase D (solo busca texto) y se compara con R.attackProfile (con y sin el objeto) del motor.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
import { wearItem } from '../auto/behavior/tests/_items.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { DATA, locate, block, SRC_FILES, prefFiles, itemLine } = L;
let n = 0, fallos = 0, omitidos = 0, comparados = 0; const bad = (m) => { fallos++; if (fallos < 400) console.log('FALLO', m); };
const MUT = process.env.MUT || '';
const num = (s) => (s == null || s === '' ? 0 : +s.replace('−', '-'));
// Perfil esperado desde el texto: S (+N / = N / —), AP (−N), reglas especiales
function perfil(blk) {
  const t0 = blk.split('\n'); const fin = t0.findIndex((l, j) => j > 1 && (/\.{4,}\s*\d+\s*points/i.test(l) || /^[A-ZÆ‘’][^.]{3,70}\s\.{8,}/.test(l.trim()))); const t = fin > 0 ? t0.slice(0, fin) : t0; let i = t.findIndex((l) => /\bCombat\b\s+(?:S\s*\+?\s*\d|S\b|S\$|\$\s*\+?\s*\d|\*|\d)/.test(l)); if (i < 0) return null;
  const m = /\bCombat\b\s+(S\s*[+\-−]\s*\d|S\$|\$\s*\+?\s*\d|\*|S\b|\d+)\s+(-|−|–|[+\-−]?\d)(?=\s|$)\s*(.*)$/.exec(t[i]); if (!m) return null;
  let sp = m[3]; for (let j = i + 1; j < Math.min(t.length, i + 3) && /,\s*$/.test(t[j - 1] + (j === i + 1 ? sp : '')) ; j++) { if (/^\s*Notes?:/.test(t[j]) || !t[j].trim()) break; sp += ' ' + t[j].trim(); }
  if (/^(S\$|\$.*|\*)$/.test(m[1].trim())) { m[1] = 'S?'; }
  const sm = /^S\s*([+\-−])\s*(\d)$/.exec(m[1].replace(/\s+/g, '')); const dS = sm ? (sm[1] === '+' ? +sm[2] : -sm[2]) : m[1].trim() === 'S' ? 0 : null; const fixedS = dS == null ? +m[1] : null;
  const ap = /^[-−–]$/.test(m[2]) ? 0 : Math.abs(num(m[2]));
  return { dS, fixedS, ap, sp };
}
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (it.cat !== 'w' || (it.scr && k !== '__plain')) continue; if (k === '__plain') continue;
  const ln = +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0), pref = prefFiles(ln), rx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rx) { omitidos++; continue; }
  const h = L.locate(rx, [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))], it.cost); if (!h) { omitidos++; continue; }
  const blk = block(h.f, h.line, 26, h.idx); const p = perfil(blk); if (!p) { omitidos++; if (process.env.OMIT) console.log('OMIT', k, JSON.stringify(blk.split('\n').slice(0, 6).join(' | ').slice(0, 260))); continue; }
  const t0b = blk.split('\n'), finb = t0b.findIndex((l, j) => j > 1 && (/\.{4,}\s*\d+\s*points/i.test(l) || /^[A-ZÆ‘’][^.]{3,70}\s\.{8,}/.test(l.trim()))); const notas = (finb > 0 ? t0b.slice(0, finb) : t0b).join('\n').replace(/\s+/g, ' '); const condicional = /Notes:.*(?:charge|once per game|first round|while|if the wielder|only|each|against)/i.test(notas);
  let w, b; try { w = wearItem(k, {}); b = wearItem(null, { like: w }); } catch (e) { omitidos++; continue; }
  const base = DATA.UNITS[w.type]; const dS = w.P.S - base.S, dAp = w.P.ap; comparados++; // el arma mágica sustituye a la del portador: valores absolutos (F del modelo + modificador; Penetración del arma)
  const nm = `${k} (${it.name})`;
  if (p.dS != null) { n++; const esp = p.dS + (MUT === 'S' ? 1 : 0); if (dS !== esp && !(condicional && dS === 0)) bad(`${nm}: F del portador ${dS >= 0 ? '+' : ''}${dS}, libro ${p.dS >= 0 ? '+' : ''}${p.dS} [${h.f}:${h.line}]`); }
  n++; const espAp = p.ap + (MUT === 'AP' ? 1 : 0); if (dAp !== espAp && !(condicional && dAp === 0)) bad(`${nm}: Penetración del portador +${dAp}, libro ${p.ap} [${h.f}:${h.line}]`);
  // «No armour, Ward or Regeneration saves are permitted against wounds caused by…» ↔ noArm / noWard / noRegen del perfil
  { const ns = /No ((?:armou?r|Ward|Regeneration)(?:,?\s*(?:and |or )?(?:armou?r|Ward|Regeneration))*) saves?(?: rolls?)? (?:are|is) (?:permitted|allowed)/i.exec(notas); if (ns && !/Leadership test|If the test/i.test(notas) && !/\b(if|against (?:a|an|any) (?:enemy|model|unit)|when|once)\b/i.test(notas.slice(ns.index - 40, ns.index)) ) { const L_ = ns[1].toLowerCase(); const ex = { noArm: /armou?r/.test(L_), noWard: /ward/.test(L_), noRegen: /regeneration/.test(L_) }; for (const f of Object.keys(ex)) { n++; const got = !!w.P[f]; const e2 = MUT === 'NOSAVE' ? !ex[f] : ex[f]; if (got !== e2) bad(`${nm}: ${f} ${got ? 'activo' : 'inactivo'} en el motor; el libro ${ex[f] ? 'impide' : 'permite'} esa salvación («${ns[0]}») [${h.f}:${h.line}]`); } } }
  const ab = /Armou?r Bane\s*\((\d)\)/i.exec(p.sp); if (ab) { n++; if ((w.P.ab || 0) !== +ab[1] + (MUT === 'AB' ? 1 : 0) && !(condicional && !(w.P.ab || 0))) bad(`${nm}: Perforante ${w.P.ab || 0}, libro ${ab[1]}`); }
  if (/Flaming Attacks/i.test(p.sp)) { n++; if (!w.P.flaming === !(MUT === 'FL')) bad(`${nm}: ataques flamígeros ausentes, el libro los da`); }
  const ea = /Extra Attacks\s*\(\+?(\d)\)/i.exec(p.sp); if (ea) { n++; if (w.P.atk - b.P.atk !== +ea[1] + (MUT === 'EA' ? 1 : 0)) bad(`${nm}: Ataques adicionales +${w.P.atk - b.P.atk}, libro +${ea[1]}`); }
}

// ── Salvaciones especiales (talismanes, armaduras, armas con salvación): «N+ Ward Save» sin condiciones, recalculado desde el texto inglés ──
import { R, DATA as D2 } from '../auto/behavior/engine.mjs';
import { cur, diceAll } from '../auto/behavior/lib3.mjs';
import { wearAny } from '../auto/behavior/tests/_items.mjs';
let nw = 0, cw = 0, fw = 0;
const umbral = (key) => { for (let v = 2; v <= 6; v++) { const w = wearAny(key); cur(w.s); diceAll(v); const r = R.woundAndSave(w.s, w.u, 1, 10, 10, { noArmour: true, noRegen: true, auto: true }); if (r.through === 0) return v; } return 7; };
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (it.scr || k === '__plain') continue;
  const ln = +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0), pref = prefFiles(ln), rx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rx) continue;
  const h = L.locate(rx, [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))], it.cost); if (!h) continue;
  const t0 = block(h.f, h.line, 14, h.idx).split('\n'); const fin = t0.findIndex((l, j) => j > 1 && (/\.{4,}\s*\d+\s*points/i.test(l) || /^[A-ZÆ‘’][^.]{3,70}\s\.{8,}/.test(l.trim()))); const b = (fin > 0 ? t0.slice(0, fin) : t0).join(' ').replace(/\s+/g, ' ');
  const m = /(\d)\+\s*Ward\s+Save/i.exec(b); if (!m) continue; nw++;
  const frase = b.split(/(?<=[.!?])\s/).find((x) => /Ward\s+Save/i.test(x)) || ''; if (!/\d\+\s*Ward\s+save\s+against\s+any\s+wounds\s+suffered\s*(?:[.,]|$|and (?:is immune|gains))/i.test(frase) || /(whilst|within|once|during|that were|non-|mount|rune of)/i.test(frase.replace(/^.*?(?=\d\+\s*Ward)/i, (x) => x.replace(/ward/i, 'ward')))) { if (process.env.OMIT) console.log('SKIP', k, frase.slice(0, 160)); continue; }
  let got; try { got = umbral(k); } catch (e) { continue; } cw++;
  n++; const esp = +m[1] + (MUT === 'WARD' ? 1 : 0); if (got !== esp) { fw++; bad(`${k} (${it.name}): salvación especial ${got}+ en el motor, libro ${m[1]}+ [${h.f}:${h.line}]`); }
}
console.log(`Salvaciones especiales: ${nw} objetos con «Ward Save» en el libro, ${cw} sin condiciones comparados, ${fw} fallos`);

// ── Armas de disparo de objetos (rangedI): alcance, F y Penetración desde la fila «Ranged N" S AP» / «N" S AP» del texto inglés ──
let nr = 0, cr_ = 0;
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (!it.rangedI || it.scr) continue;
  const ln = +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0), pref = prefFiles(ln), rx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rx) continue;
  const h = L.locate(rx, [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))], it.cost); if (!h) continue; nr++;
  const t0 = block(h.f, h.line, 26, h.idx).split('\n'); const fin = t0.findIndex((l, j) => j > 1 && (/\.{4,}\s*\d+\s*points/i.test(l) || /^[A-ZÆ‘’][^.]{3,70}\s\.{8,}/.test(l.trim()))); const b = (fin > 0 ? t0.slice(0, fin) : t0).join('\n');
  const m = /(?:Ranged|Missile|Shooting)?\s*(\d{1,2})["”″']{1,2}\s+(\d+)\s+([-−–]|[-−–]?\d)\s/.exec(b); if (!m) continue; cr_++;
  const rg = it.rangedI; n += 3;
  if (rg.range !== +m[1] + (MUT === 'RNG' ? 1 : 0)) bad(`${k} (${it.name}): alcance ${rg.range}" en el motor, libro ${m[1]}" [${h.f}:${h.line}]`);
  if (rg.s !== +m[2]) bad(`${k} (${it.name}): F de disparo ${rg.s}, libro ${m[2]} [${h.f}:${h.line}]`);
  const ap = /^[-−–]$/.test(m[3]) ? 0 : Math.abs(+m[3].replace('−', '-')); if ((rg.ap || 0) !== ap) bad(`${k} (${it.name}): Penetración de disparo ${rg.ap || 0}, libro ${ap} [${h.f}:${h.line}]`);
}
console.log(`Armas de disparo de objetos: ${nr} localizadas, ${cr_} con fila legible`);
console.log(`Armas mágicas: ${comparados} armas comparadas (${omitidos} sin tabla legible), ${n} comprobaciones, ${fallos} fallos`);
if (process.env.MUT) process.exit(fallos ? 1 : 0);
if (fallos || comparados < 60 || cw < 10) process.exit(1);
