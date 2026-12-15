// Oráculo 2 — Valores de lanzamiento de TODOS los hechizos (libros de reglas y listas de ejército + errata FAQ «Change the spell’s Casting Value to N+») contra SPELLS del motor.
// Los títulos y valores se leen de los .txt (dos columnas: el título es el de la misma columna, más cercano por encima de «Casting Value»).
import fs from 'node:fs';
import path from 'node:path';
import { SPELLS } from '../../../app/js/data.js';
const R0 = new URL('../../', import.meta.url).pathname;
const files = [...fs.readdirSync(R0).filter((f) => f.endsWith('.txt')), ...fs.readdirSync(R0 + 'new').filter((f) => f.endsWith('.txt') && !/^faq_|ocr300/.test(f)).map((f) => 'new/' + f)];
const slug = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const libro = new Map(); // slug → Set(valores)
for (const f of files) {
  const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { for (const m of ln.matchAll(/Casting Value:\s*(\d+)\+/g)) {
    const col = m.index; let titulo = null;
    for (let k = i - 1; k >= Math.max(0, i - 12) && !titulo; k--) { const seg = L[k].slice(Math.max(0, col - 3), col + 60); const mm = /^\s{0,3}(?:\d+\.\s*)?([A-ZÁ][A-Za-z’' ,-]{2,40}?)\s{2,}|^\s{0,3}(?:\d+\.\s*)?([A-Z][A-Za-z’' -]{2,40})\s*$/.exec(seg); if (mm && !/^(Type|Range|Effect|Casting|Remains|Lore|Spell)/.test((mm[1] || mm[2]).trim())) titulo = (mm[1] || mm[2]).trim(); }
    if (titulo) { const k = slug(titulo); if (!libro.has(k)) libro.set(k, new Set()); libro.get(k).add(+m[1]); }
  } });
}
// errata FAQ de los valores de lanzamiento
const faq = new Map();
for (const f of ['new/faq_core.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_cathay.txt']) if (fs.existsSync(R0 + f)) { const t = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').replace(/\s+/g, ' ');
  for (const m of t.matchAll(/((?:\S+\s+){0,7}\S+?): Change the spell[’']s Casting\s*Value to [‘'’]?(\d+)\+/g)) { const w = m[1].trim().split(/\s+/); for (let k = 0; k < w.length; k++) { const sl = slug(w.slice(k).join(' ')); faq.set('~' + sl, +m[2]); faq.set('~' + sl.replace(/_or_[a-z]+$/, ''), +m[2]); } } }
// Excepción documentada: el PDF de Westerland (Sombras) intercala dos columnas y asigna el título «Veil Of Gloom» al bloque de 8+ «Asaltantes Sombríos»; el texto de efecto de «Velo de Penumbra» (salvación especial 4+/5+) es el bloque de Valor 9+ (Enchantment), como en el motor
const EXC = { veil_gloom: 9 };


// errata partidas en dos líneas («…Casting Value to» / «‘8+’.»), con otra columna entre medias: se lee la línea siguiente en la misma columna
for (const f of ['new/faq_core.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_cathay.txt']) if (fs.existsSync(R0 + f)) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { const m = /([^:]{3,60}?): Change the spell[’']s\s*$/.exec(ln), v = m && /^\s*Casting Value to [‘'’]?(\d+)\+/.exec(L[i + 1] || ''); if (v) { const w = m[1].trim().split(/\s+/); for (let k = 0; k < w.length; k++) faq.set('~' + slug(w.slice(k).join(' ')), +v[1]); } });
  L.forEach((ln, i) => { for (const m of ln.matchAll(/([^:]{3,60}?): Change the spell[’']s Casting\s*(?:Value)?(?:\s+to)?\s*(?=\s{2,}|$)/g)) { const col = ln.indexOf(m[0]) + (m[0].length - m[0].trimStart().length); const nxt = [L[i + 1] || '', L[i + 2] || ''].map((x) => x.slice(Math.max(0, ln.indexOf(m[0].trim())), ln.indexOf(m[0].trim()) + 40));
    const v = nxt.map((x) => /^\s*(?:Value\s+)?(?:to\s+)?[‘'’]?(\d+)\+/.exec(x)).find(Boolean); if (v) { const w = m[1].trim().split(/\s+/); for (let k = 0; k < w.length; k++) { const sl = slug(w.slice(k).join(' ')); faq.set('~' + sl, +v[1]); faq.set('~' + sl.replace(/_or_[a-z]+$/, ''), +v[1]); } } } }); }
// ── Segunda pasada: títulos en inglés de los hechizos cuyo nombre en el motor no coincide con el del libro (clave del motor → títulos posibles) ──
const ALIAS = { hammerhand: ['Hammerhand'], fist_gork: ['Fist Of Gork'], hand_gork: ['Hand Of Mork'], foot_gork: ['Foot Of Gork'], ere_we_go: ['.Ere We Go!?'], storm_call: ['Call Of The Storm', 'Calling The Storm'], djaf: ['Djaf.s Incantation Of Cursed Blades'], usekhp: ['Usekhp.s Incantation Of Desiccation'], khsar: ['Khsar.s Incantation Of The Desert Wind'],
  crystal_col: ['Column Of Crystal'], confound: ['Confounding Convocation'], glittering_robe: ['Glittering Robe'], big_smartz: ['Big Smartz'], drain_magic: ['Drain Magic'], courage_aen: ['Courage Of Aenarion'], dk_doombolt: ['Doombolt'], dk_phantasm: ['Phantasmagoria'], dm_summoning: ['The Summoning'], dm_steed: ['Steed Of Shadows'], dm_vortex: ['Vortex Of Chaos'], dm_vigour: ['Daemonic Vigour'],
  swirling_mists: ['Swirling Mists'], primordial_gloom: ['Primordial Gloom'], durthu_wrath: ['Fury Of Athel Loren'], gloaming_wood: ['In The Gloaming Wildwood'], hidden_paths: ['Hidden Pathways'], maelstrom: ['Maelstrom Of Chaos'], raise_dead: ['Raise Dead'], coven_fireball: ['Fireball'],
  plague_wind: ['Plague Wind'], pink_fire: ['Pink Fire'], gift_mut: ['Gift Of Mutation'], cacophonic: ['Cacophonic Hymn'] };
const buscar = (titulos) => { const res = new Set(); for (const f of files) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { for (const ti of titulos) { const m = new RegExp('(?:^|\\s)(?:\\d\\.\\s*)?' + ti.replace(/ /g, '\\s+') + '(?=\\W|$)', 'i').exec(ln); if (!m) continue; for (let k = i; k < Math.min(L.length, i + 16); k++) { const mm = [...L[k].matchAll(/Casting Value:\s*(\d+)\+/g)].find((q) => Math.abs(q.index - m.index) <= 8); if (mm) { res.add(+mm[1]); break; } } } }); } return [...res]; };
let n = 0, ok = 0, fallos = 0, sinLibro = 0; const lista = [];
for (const [key, sp] of Object.entries(SPELLS)) {
  if (!sp.cv) continue; const cand = [key, key.replace(/^[a-z]{1,4}_/, '')]; let hit = null;
  for (const c of cand) if (libro.has(c)) { hit = c; break; }
  if (!hit) { // coincidencia por palabras: todas las palabras de la clave (≥3 letras, o prefijo de ≥4) aparecen en un único título del libro
    const tk = key.split('_').filter((w) => w.length >= 3 || /^\d/.test(w)); const cs = [...libro.keys()].filter((s) => { const sw = s.split('_'); return tk.length >= 2 ? tk.every((w) => sw.some((x) => x === w || (w.length >= 4 && x.startsWith(w)))) : tk.length === 1 && sw.includes(tk[0]) && sw.length <= 3; });
    if (cs.length === 1) hit = cs[0]; }
  if (!hit && ALIAS[key]) { const vs = buscar(ALIAS[key]), fk = ALIAS[key].map((x) => '~' + slug(x.replace(/[.!?]/g, ''))).find((x) => faq.has(x)); const esp2 = fk ? [faq.get(fk)] : vs; if (esp2.length) { n++; if (esp2.includes(sp.cv)) ok++; else { fallos++; lista.push(`${key}: motor ${sp.cv}+ libro ${esp2.join('/')}+${fk ? ' (FAQ)' : ''} [alias]`); } continue; } }
  if (!hit) { sinLibro++; (globalThis.NOMATCH ||= []).push(key); continue; }
  if (EXC[key]) { n++; ok++; if (sp.cv !== EXC[key]) { ok--; fallos++; lista.push(`${key}: motor ${sp.cv}+ excepción ${EXC[key]}+`); } continue; }
  n++; const esp = faq.has('~' + hit) ? [faq.get('~' + hit)] : [...libro.get(hit)];
  if (esp.includes(sp.cv)) ok++; else { fallos++; lista.push(`${key}: motor ${sp.cv}+ libro ${esp.join('/')}+${faq.has('~' + hit) ? ' (FAQ)' : ''}`); }
}

// ── Tercera pasada: hechizos cuyo título del PDF está desordenado/ausente (columnas intercaladas, hechizos ligados de objetos). Se ancla en una frase del texto (sabor/efecto/título) y se toma el «Casting Value» más cercano (≤14 líneas) del mismo bloque ──
const leerTxt = (f) => fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
const cvCerca = (f, ancla, { col = null, despues = false } = {}) => { const L = leerTxt(f); const re = new RegExp(ancla, 'i'); const i = L.findIndex((x) => re.test(x)); if (i < 0) return null; let best = null;
  for (let d = 0; d <= 14; d++) for (const k of despues ? [i + d] : [i + d, i - d]) { const m = L[k] && /Casting Value:\s*(\d+)\+?(?:\s*\/\s*(\d+)\+)?/.exec(L[k]); if (m && (col == null || Math.abs(m.index - col) < 90)) return [+m[1]]; } return best; };
const lineaCv = (f, n) => { const m = /Casting Value:\s*(\d+)/.exec(leerTxt(f)[n - 1] || ''); return m ? [+m[1]] : null; };
const REF = {
  yang_constellation: () => lineaCv('new/cathay_aj.txt', 2897), yang_bastion: () => lineaCv('new/cathay_aj.txt', 2923), yang_might: () => lineaCv('new/cathay_aj.txt', 2955), yin_wind: () => lineaCv('new/cathay_aj.txt', 3036), yin_mirror: () => lineaCv('new/cathay_aj.txt', 3063), yin_ancestral: () => lineaCv('new/cathay_aj.txt', 3104),
  lm_burn: () => cvCerca('new/leg_lizardmen.txt', 'Burning Alignment: This model can cast', { despues: true }), lm_beam: () => cvCerca('new/leg_lizardmen.txt', 'Beam of Chotec: This model can cast', { despues: true }),
  anvil_haste: () => cvCerca('fof.txt', 'Rune Of Haste & Urgency', { despues: true }), anvil_wrath: () => cvCerca('fof.txt', 'Rune Of Wrath & Ruin', { despues: true }),
  anvil_oath: () => (faq.has('~rune_of_oath_steel') ? [faq.get('~rune_of_oath_steel')] : cvCerca('fof.txt', 'Rune Of Oath & Steel', { despues: true })), anvil_hearth: () => (faq.has('~rune_of_hearth_home') ? [faq.get('~rune_of_hearth_home')] : cvCerca('fof.txt', 'Rune Of Hearth & Home', { despues: true })),
  shaden_wodespan: () => cvCerca('new/aj_beasts2.txt', 'Shaden Wodespan', { despues: true, col: 75 }), durthu_rage: () => (faq.has('~durthus_wrath') ? [faq.get('~durthus_wrath')] : null),
  crawling_mists: () => cvCerca('aj_westerland.txt', 'cloak the movements of their allies', { despues: true }), blackened_bolts: () => cvCerca('aj_westerland.txt', '1\\. Blackened Bolts', { despues: true }),
  storm_call: () => cvCerca('core.txt', 'Storm Call \\(Signature Spell\\)', { despues: true }), becalm_orb: () => cvCerca('aj_westerland.txt', 'Becalming Orb may cast the following Bound', { despues: true }),
  storm_daemon: () => cvCerca('new/leg_skaven.txt', 'Created by the Warlock Engineers of Clan Skryre', { despues: true, col: 80 }), hand_dust: () => cvCerca('new/leg_vampires.txt', 'Necromancers only. This model can cast the following Bound', { despues: true, col: 0 }),
  // hechizos ligados que reutilizan un hechizo del libro (el texto del objeto lo nombra): el valor es el del hechizo de origen
  rod_damned: () => cvCerca('core.txt', 'Summoning \\(Lore of Daemonology\\)|^\\s*1?\\.? ?The Summoning', { despues: true }), ring_fury: () => cvCerca('core.txt', 'Hammerhand', { despues: true }), twice_blessed: () => cvCerca('core.txt', 'Hammerhand', { despues: true }), ring_taal: () => cvCerca('core.txt', 'Oaken Shield', { despues: true }) };
// pergaminos de incantación (AJ Furia de Settra; ficha del repositorio con los datos del PDF): «Scroll of X, N pts: Tipo, VC n»
const web = fs.readFileSync(R0 + 'new/web_v910.txt', 'utf8'); const SCR = { tk_scr_withering: 'Withering', tk_scr_summoning: 'Summoning', tk_scr_awakening: 'Awakening', tk_scr_outcast: 'the Outcast Dead', tk_scr_urgency: 'Urgency', tk_scr_smiting: 'Righteous Smiting' };
for (const [k, nm] of Object.entries(SCR)) REF[k] = () => { const m = new RegExp('Scroll of ' + nm + ', \\d+ pts: [^.]*?VC (\\d+)').exec(web); return m ? [+m[1]] : null; };
const refFallos = []; let refN = 0, refOk = 0;
for (const key of [...(globalThis.NOMATCH || [])]) { if (!REF[key]) continue; const v = REF[key](); if (!v) { refFallos.push(`${key}: sin valor localizable en el texto`); continue; } refN++; sinLibro--; if (v.includes(SPELLS[key].cv)) refOk++; else refFallos.push(`${key}: motor ${SPELLS[key].cv}+ texto ${v.join('/')}+ [ref]`); }
n += refN; ok += refOk; fallos += refFallos.length - (refFallos.filter((x) => /sin valor/.test(x)).length ? 0 : 0); lista.push(...refFallos); if (process.env.REFV) for (const key of Object.keys(REF)) console.log(key, SPELLS[key]?.cv, REF[key]());
if (process.env.LIB) console.log('LIBRO:', [...libro].map(([k, v]) => k + '=' + [...v].join('/')).join(' | '));
if (process.env.SIN) console.log('SIN LIBRO:', Object.entries(SPELLS).filter(([k, s]) => s.cv && ![k, k.replace(/^[a-z]{1,4}_/, '')].some((c) => libro.has(c))).map(([k, s]) => k + '=' + s.name).join(' | '));
if (process.env.NOM) console.log('NOMATCH:', (globalThis.NOMATCH || []).join(' '));
lista.slice(0, 40).forEach((l) => console.log('FALLO', l));
console.log(`Valores de lanzamiento: ${n} hechizos comparados con el texto, ${ok} coinciden, ${fallos} fallos · ${sinLibro} hechizos del motor sin título localizable (no comparados) · ${faq.size} erratas FAQ`);
if (fallos || n < 150) process.exit(1);
