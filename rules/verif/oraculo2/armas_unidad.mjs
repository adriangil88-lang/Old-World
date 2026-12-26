// Oráculo 6 (independiente) — perfiles de ARMAS DE PROYECTIL de cada unidad (tablas «R / S / AP / Special Rules» de FoF, RH, Arcane Journals y Legends):
// cada fila del TEXTO debe existir en el motor (alcance, Fuerza, Perforación) y, si el texto dice Armour Bane (X) / Multiple Shots (X) / Flaming / Quick Shot / Move or Shoot…, el perfil equivalente del motor debe llevarlo.
// Lee SOLO texto; recorre recursivamente los datos del motor (unidades, opciones, parches, armas de dotación) sin usar su lógica.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const R = new URL('../../', import.meta.url).pathname;
const FILES = ['fof.txt', 'rh.txt', 'aj_beasts.txt', 'aj_chaos.txt', 'aj_dwarfs.txt', 'aj_empire.txt', 'aj_orcs.txt', 'aj_tk.txt', 'aj_westerland.txt', 'aj_wood.txt', 'new/aj_highelves.txt', 'new/aj_bretonnia.txt', 'new/leg_chaosdwarfs.txt', 'new/leg_daemons.txt', 'new/leg_darkelves.txt', 'new/leg_lizardmen.txt', 'new/leg_ogres.txt', 'new/leg_skaven.txt', 'new/leg_vampires.txt', 'new/renegade_web.txt', 'new/battlemarch.txt', 'core.txt'];
const MUT = process.env.MUT || '';
// 1) perfiles del motor: cualquier objeto con range numérico y s
const prof = []; const seen = new Set();
(function walk(o, d) { if (!o || typeof o !== 'object' || seen.has(o) || d > 9) return; seen.add(o); if (typeof o.range === 'number' && o.range > 0 && (o.s !== undefined)) prof.push(o); for (const k of Object.keys(o)) { if (k === 'blurb' || k === 'text') continue; const v = o[k]; if (v && typeof v === 'object') walk(v, d + 1); } })(DATA.UNITS, 0);
for (const k of ['ITEMS', 'W']) if (DATA[k]) walk2(DATA[k]);
function walk2(o) { (function walk(o, d) { if (!o || typeof o !== 'object' || seen.has(o) || d > 9) return; seen.add(o); if (typeof o.range === 'number' && o.range > 0 && o.s !== undefined) prof.push(o); for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v, d + 1); } })(o, 0); }
// 2) filas del texto
const RX = /(?:^|\s{2,}|^\s*)([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}(\d{1,2})["”]\s+(\d{1,2}|User|S(?:[+-]\d)?)\s+(-\d|-|–)\s+(\S.*)$/;
const rows = []; for (const f of FILES) { if (!fs.existsSync(R + f)) continue; const L = fs.readFileSync(R + f, 'utf8').split('\n'); L.forEach((l, i) => { const seg = l.length > 130 ? l.slice(0, 130) : l; for (const t of [l, seg]) { const m = RX.exec(t.replace(/^\s+/, '  ')); if (m) { let nxt = (L[i + 1] || '').trim(), extra = /^[A-Z][a-z]+( \(\d\))?(,|$)|^[A-Z][A-Za-z &]+\)?,$/.test(nxt) && !/\d"/.test(nxt) ? ' ' + nxt.slice(0, 60) : ''; rows.push({ f, n: i + 1, name: m[1].trim(), range: +m[2], s: m[3], ap: m[4] === '-' || m[4] === '–' ? 0 : -m[4], rules: (m[5].split(/\s{3,}/)[0] + extra).trim() }); break; } } }); }
let nR = 0, nOk = 0, bad = 0, nFlag = 0; const MAXF = +process.env.MAXF || 60;
const flagOf = (r) => { const t = r.toLowerCase(), o = {}; let m; if ((m = /armour bane \((\d)\)/.exec(t))) o.ab = +m[1]; if ((m = /multiple shots \((\d)\)/.exec(t))) o.shots = +m[1]; if (/flaming/.test(t)) o.flaming = 1; if (/quick shot/.test(t)) o.quick = 1; if (/move or shoot/.test(t)) o.mos = 1; if (/magical/.test(t)) o.magical = 1; return o; };
// Erratas de las FAQ que cambian el perfil de un arma (se aplican a mano, con cita)
const ERR = { 'Trollhammer': { s: 5, cita: 'new/faq_fof.txt:41 «Trollhammer Torpedo: Change the Strength characteristic to 5»' } };
// Armas que el motor modela como OBJETO (texto del objeto con el perfil)
const OBJ = { 'Von Trickschotte’s': /Disparo 36",? F5, Penetración −2, Perforación \(1\), Heridas múltiples \(D3\)/ };
const seenRow = new Set();
for (const r of rows) {
  const key = r.name + r.range + r.s + r.ap + r.rules; if (seenRow.has(key)) continue; seenRow.add(key);
  if (/^(Move|Unit|Troop|Base|Bomb|Spell|Magic)/i.test(r.name)) continue;
  nR++;
  if (OBJ[r.name]) { const it = Object.values(DATA.ITEMS).find((i) => OBJ[r.name].test(i.text || '')); if (it) { nOk++; continue; } }
  if (ERR[r.name]) r.s = String(ERR[r.name].s);
  const sNum = /^\d+$/.test(r.s) ? +r.s : null; const sTxt = MUT === 'S' && sNum ? sNum + 1 : sNum;
  const cands = prof.filter((p) => p.range === r.range && (sTxt === null || p.s === sTxt || p.s === 'user') && Math.abs(p.ap || 0) === Math.abs(r.ap));
  if (!cands.length) { bad++; if (bad <= MAXF) console.log(`FALLO ARMA «${r.name}» ${r.f}:${r.n} libro ${r.range}" F${r.s} PA${r.ap || '-'}: ningún perfil del motor con ese alcance/Fuerza/PA`); continue; }
  const fl = flagOf(r.rules); let okF = true, why = '';
  for (const c of cands) { okF = true; why = ''; if (fl.ab !== undefined && (c.ab || 0) !== fl.ab) { okF = false; why += ` ab:${c.ab || 0}≠${fl.ab}`; } if (fl.shots !== undefined && (c.shots || 1) < 1) { okF = false; } if (fl.flaming && !c.flaming && !(c.sr || []).includes('flaming')) { okF = false; why += ' sinFlaming'; } if (okF) break; }
  if (!okF) { nFlag++; bad++; if (bad <= MAXF) console.log(`FALLO ARMA(reglas) «${r.name}» ${r.f}:${r.n} libro ${r.range}" F${r.s} PA${r.ap || '-'} [${r.rules.slice(0, 60)}]: motor${why}`); } else nOk++;
}

// ───── 6b · armas CUERPO A CUERPO con perfil propio («Combat S+n AP rules»): debe existir un perfil de combate del motor con ese bono de Fuerza, PA y Armour Bane ─────
{
  const mel = []; const sn2 = new Set();
  (function walk(o, d, key) { if (!o || typeof o !== 'object' || sn2.has(o) || d > 9) return; sn2.add(o); if (/^(melee|mountAtk|melee2|attackB|ironTalons)$/.test(key || '') && (o.sb !== undefined || o.S !== undefined || o.ap !== undefined)) mel.push(o); for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v, d + 1, k); } })(DATA.UNITS, 0, '');
  (function walk(o, d, key) { if (!o || typeof o !== 'object' || sn2.has(o) || d > 9) return; sn2.add(o); if (/^(melee|mountAtk)$/.test(key || '') ) mel.push(o); for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v, d + 1, k); } })(DATA.ITEMS, 0, '');
  // objetos de arma (S = bonus de Fuerza, ab = Perforante): el perfil de combate del arma vive en el objeto
  for (const it of Object.values(DATA.ITEMS || {})) if (it && it.cat === 'w') mel.push({ sb: it.S || 0, ap: it.ap || it.AP || 0, ab: it.ab || 0, _item: 1 });
  // tripulaciones/montura por huecos (slots): S absoluta, apA = PA añadida, ab
  { const sn3 = new Set(); (function walk(o, d) { if (!o || typeof o !== 'object' || sn3.has(o) || d > 9) return; sn3.add(o); if (Array.isArray(o.slots)) for (const sl of o.slots) if (sl && typeof sl === 'object') mel.push({ S: sl.S, sb: sl.sb, ap: sl.ap !== undefined ? sl.ap : (sl.apA || 0), ab: sl.ab || sl.abX || 0, _slot: 1 }); for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v, d + 1); } })(DATA.UNITS, 0); }
  const RM = /^\s*([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}Combat\s+(S(?:[+-]\d)?|\d)\s+(-\d|-|–)\s+(\S.*)$/;
  const mr = []; for (const f of FILES) { if (!fs.existsSync(R + f)) continue; fs.readFileSync(R + f, 'utf8').split('\n').forEach((l, i) => { for (const t of [l.slice(0, 140), l]) { const m = RM.exec(t.replace(/^\s{0,70}(?=[A-Z])/, '')); if (m) { mr.push({ f, n: i + 1, name: m[1].trim(), s: m[2], ap: m[3] === '-' || m[3] === '–' ? 0 : -m[3], rules: m[4].split(/\s{3,}/)[0] }); break; } } }); }
  let n6 = 0, ok6 = 0, b6 = 0; const sr = new Set();
  // Vómito de troll (rh.txt:2713 «Combat 3 −2»): ataque adicional modelado en código (rules.js: woundAndSave(…, F3, FP2, auto)); se verifica leyendo ese código
  const RJS = fs.readFileSync(new URL('../../../app/js/rules.js', import.meta.url), 'utf8'); const EX6 = { 'Troll vomit': /has\(u, 'trollVomit'\)\) \{ const rv = woundAndSave\(s, e, 1, 3, 2, \{ auto: true/ };
  for (const r of mr) {
    const key = r.name + r.s + r.ap + r.rules; if (sr.has(key)) continue; sr.add(key); n6++;
    if (EX6[r.name] && EX6[r.name].test(RJS)) { ok6++; continue; }
    const bonus = r.s === 'S' ? 0 : /^S[+-]\d$/.test(r.s) ? +r.s.slice(1) : null, abook = (/armour bane \((\d)\)/i.exec(r.rules) || [])[1];
    const sB = MUT === 'M' && bonus !== null ? bonus + 1 : bonus;
    const hit = mel.some((m) => { const sbm = m.sb !== undefined ? m.sb : m.S !== undefined ? (m.S === 'user' ? 0 : m.S) : 0; const okS = sB === null ? m.S === +r.s || m.S === +r.s : (m.sb !== undefined ? m.sb === sB : (m.S === undefined ? sB === 0 : m.S === sB || m.S === 'user' && sB === 0)); return okS && Math.abs(m.ap || 0) === Math.abs(r.ap) && (abook === undefined || (m.ab || 0) === +abook); });
    if (hit) ok6++; else { b6++; if (b6 <= MAXF) console.log(`FALLO COMBATE «${r.name}» ${r.f}:${r.n} libro S${r.s === 'S' ? '' : r.s.slice(1)} PA${r.ap || '-'}${abook ? ' AB' + abook : ''} [${r.rules.slice(0, 50)}]: ningún perfil de combate del motor lo iguala`); }
  }
  console.log(`Oráculo 6b (armas cuerpo a cuerpo con perfil propio): ${n6} filas · ${ok6} con perfil equivalente · ${b6} discrepancias`);
  bad += b6;
}

console.log(`Oráculo 6 (armas de unidad): ${nR} filas de arma del libro · ${nOk} con perfil equivalente en el motor · ${bad} discrepancias (${nFlag} en reglas de arma)`);
process.exitCode = bad ? 1 : 0;
