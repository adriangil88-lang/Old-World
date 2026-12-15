// Oráculo 2 (v951) — Objetos mágicos no-arma: armaduras (valor de armadura), modificadores de características (M, WS, S, T, W, I, A, Ld),
// Resistencia a la magia, Regeneración y salvaciones, recalculados desde el TEXTO INGLÉS del libro (frase a frase) y comparados con el motor.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
import { wearAny, nakedType } from '../auto/behavior/tests/_items.mjs';
import { R } from '../auto/behavior/engine.mjs';
import { cur, diceAll, fight, msgs } from '../auto/behavior/lib3.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { DATA, block, SRC_FILES, prefFiles, itemLine } = L;
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const cnt = {}; const bad = (m) => { fallos++; if (fallos < 400) console.log('FALLO', m); };
const hit = (c) => { cnt[c] = (cnt[c] || 0) + 1; };
const STAT = { Movement: 'M', 'Weapon Skill': 'WS', Strength: 'S', Toughness: 'T', Wounds: 'W', Initiative: 'I', Attacks: 'A', Leadership: 'Ld' };
function texto(k, it) {
  const ln = +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0), pref = prefFiles(ln), rx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rx) return null;
  const h = L.locate(rx, [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))], it.cost); if (!h) return null;
  const t0 = block(h.f, h.line, 22, h.idx).split('\n'); const fin = t0.findIndex((l, j) => j > 1 && (/\.{4,}\s*\d+\s*points/i.test(l) || /^[A-ZÆ‘’][^.]{3,70}\s\.{8,}/.test(l.trim())));
  return { h, b: (fin > 0 ? t0.slice(0, fin) : t0).join(' ').replace(/\s+/g, ' ') };
}
const frases = (b) => b.split(/(?<=[.!?])\s+/);
const COND = /(\bif\b|when|whilst|while|once|until|against|during|each|first|unless|only|mount|charge|\bper\b|for every|every|also|may|can|re-roll|miss|rolls?\b)/i;
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (it.scr || it.cat === 'w' || k === '__plain') continue;
  const x = texto(k, it); if (!x) continue; const fs_ = frases(x.b);
  // 0) Estandartes: «additional bonus of +N combat result point(s)» / «+D3» — marcador real de un combate con y sin el estandarte
  if (it.cat === 's') {
    const cr = /additional bonus of \+(\d|D3) combat result/i.exec(x.b);
    const nomRx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null), frCR = cr ? (frases(x.b).find((f) => f.includes(cr[0])) || '') : ''; // la frase debe nombrar el objeto (el bloque OCR arrastra el siguiente)
    if (cr && nomRx && new RegExp(nomRx.replace(/'/g, '.?'), 'i').test(frCR) && !/(\bif\b|when the|whilst|against|only|for each|during a turn|charged|single use|to a maximum)/i.test(frCR.replace(/When calculating its combat result/i, '')) && !/single use/i.test(x.b.slice(0, cr.index))) {
      const marcador = (key) => { try { const w = key ? wearAny(key) : wearAny(null, { likeKey: k }); cur(w.s); diceAll(2); const m = /Combate: .*? (\d+) – (\d+) /.exec(msgs(fight(w.s))); return m ? +m[w.u.owner === 0 ? 1 : 2] : null; } catch (e) { return null; } };
      const a = marcador(k), b = marcador(null);
      if (a != null && b != null) { n++; hit('estandarte: resultado de combate'); const esp = (cr[1] === 'D3' ? 2 : +cr[1]) + (MUT === 'CR' ? 1 : 0); if (a - b !== esp) bad(`${k} (${it.name}): resultado de combate +${a - b} en el motor, libro +${cr[1]}${cr[1] === 'D3' ? ' (dado=2)' : ''} [${x.h.f}:${x.h.line}]`); }
    }
  }
  // 1) Armaduras (frase a frase): «armour value of N+», «is a suit of light/heavy/full plate armour» (Core: 6+/5+/4+), «is a shield» (+1), «improves their armour value by N»
  if (it.cat === 'a') {
    let esp = null, tipo = '';
    const av = /armour value of (\d)\+/i.exec(x.b), suit = /is a suit of (light|heavy|full plate) armour/i.exec(x.b), imp = /improves? (?:their|its|the wearer.s)? ?armour value (?:of its (?:bearer|wearer) )?by (\d)/i.exec(x.b), sh = /\bis a shield\b/i.exec(x.b);
    const nombre = (EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : '')), propio = nombre && new RegExp('(?:' + nombre + ')\\s+is a suit of (light|heavy|full plate) armour', 'i').exec(x.b);
    const cand = [[av, 'valor'], [propio || suit, 'traje'], [imp, 'mejora'], [sh, 'escudo']].filter((c) => c[0]).sort((p, q) => p[0].index - q[0].index)[0];
    let m0 = null; if (cand) { m0 = cand[0]; tipo = cand[1]; esp = tipo === 'valor' ? +m0[1] : tipo === 'traje' ? { light: 6, heavy: 5, 'full plate': 4 }[m0[1].toLowerCase()] : tipo === 'mejora' ? -m0[m0.length - 1] : -1; }
    const fr = m0 && (frases(x.b).find((f) => f.includes(m0[0])) || ''); const cond = m0 && /(\bif\b|\bwhen\b|whilst|against|choose|may use|once per|until|unless|only if)/i.test(fr.replace(/ability to be equipped with armour, a shield or barding/i, ''));
    if (esp != null && !cond) {
      let w, b; try { const t0 = nakedType(wearAny(k).type); w = wearAny(k, { type: t0 }); b = wearAny(null, { type: t0, likeKey: k }); } catch (e) { w = null; }
      if (w && b) { cur(w.s); cur(b.s); const sv = R.svOf(w.u), sv0 = R.svOf(b.u); n++; hit('armadura ' + tipo); const got = esp > 0 ? sv : sv - sv0; const ex = esp + (MUT === 'SV' ? (esp > 0 ? 1 : -1) : 0); if (got !== ex && !(it.infOnly && false)) bad(`${k} (${it.name}): armadura ${esp > 0 ? got + '+' : 'mejora ' + got} en el motor, libro ${esp > 0 ? ex + '+' : 'mejora ' + ex} (${tipo}) [${x.h.f}:${x.h.line}]`); }
    }
  }
  // 2) Modificadores incondicionales de característica: «its wearer has a +N modifier to their <stat>» / «+N <stat>»
  for (const f of fs_) {
    if (COND.test(f.replace(/their (?:Attacks|Strength|Toughness|Leadership|Initiative|Wounds)/ig, 'X'))) continue;
    const m = /(?:\+|a \+)(\d)\s*(?:modifier to (?:their|its|the wearer.s)\s*)?(Movement|Weapon Skill|Strength|Toughness|Wounds|Initiative|Attacks|Leadership)\b/i.exec(f); if (!m) continue;
    const st = STAT[m[2][0].toUpperCase() + m[2].slice(1).toLowerCase().replace('weapon skill', 'Weapon Skill')] || STAT[m[2]]; if (!st || !it.prof || it.prof[st] == null) continue;
    n++; hit('característica ' + st); const esp = +m[1] + (MUT === 'STAT' ? 1 : 0); if (it.prof[st] !== esp) bad(`${k} (${it.name}): ${st} +${it.prof[st]} en el motor, libro +${esp} («${f.slice(0, 90)}») [${x.h.f}:${x.h.line}]`);
  }
  // 3) Resistencia a la magia (−N) y Regeneración (N+): comparadas con mrItems / el umbral real de woundAndSave
  const mr = /Magic Resistance\s*\(\s*[-−–]\s*(\d)\s*\)/i.exec(x.b);
  if (mr && it.mr != null && !/improves? (?:its|their) Magic Resistance/i.test(x.b)) { let w; try { w = wearAny(k); } catch (e) { w = null; } if (w) { cur(w.s); n++; hit('resistencia a la magia'); const got = R.mrItems(w.u); const esp = +mr[1] + (MUT === 'MR' ? 1 : 0); if (got < esp) bad(`${k} (${it.name}): Resistencia a la magia ${got} en el motor, libro (−${esp}) [${x.h.f}:${x.h.line}]`); } }
  const rg = /Regeneration\s*\(\s*(\d)\+\s*\)/i.exec(x.b);
  if (rg && it.regen && !/against|only|if /i.test(x.b.slice(Math.max(0, rg.index - 60), rg.index))) { let w; try { w = wearAny(k); } catch (e) { w = null; } if (w) { n++; hit('regeneración'); let got = 7; for (let v = 2; v <= 6; v++) { cur(w.s); diceAll(v); const r = R.woundAndSave(w.s, w.u, 2, 10, 10, { noArmour: true, noWard: true, auto: true }); if (r.through === 0) { got = v; break; } } const esp = +rg[1] + (MUT === 'RG' ? 1 : 0); if (got !== esp) bad(`${k} (${it.name}): Regeneración ${got}+ en el motor, libro ${esp}+ [${x.h.f}:${x.h.line}]`); } }
}
console.log('Cobertura por tipo:', JSON.stringify(cnt));
console.log(`Objetos no-arma: ${n} comprobaciones, ${fallos} fallos`);
if (process.env.MUT) process.exit(fallos ? 1 : 0);
if (fallos || n < 30) process.exit(1);
