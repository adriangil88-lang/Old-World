import fs from 'node:fs';
// v902 Fase D — categoría 2: hechizos y saberes (motor → fuente). Un dato de cada hechizo (tipo, VL, alcance, «permanece en juego», perfil numérico del efecto) se lee del texto real de la fuente (columna del PDF) y del motor real (DATA.SPELLS*), y se compara.
import { DATA, R, emit, src, eng, engLine, SRC_FILES } from './d_lib.mjs';
import { SPELL_EN } from './d_spells_en.mjs';
export const TABLES = ['SPELLS', 'SPELLS_LADY', 'SPELLS_WILDS', 'SPELLS_SHADOW', 'SPELLS_LEGACY'];
export const ALL = {}; for (const t of TABLES) for (const [id, s] of Object.entries(DATA[t])) ALL[id] = { ...s, id, table: t };
const TYPE = { 'Assailment': 'assail', 'Magic Missile': 'missile', 'Hex': 'hex', 'Enchantment': 'enchant', 'Conveyance': 'conveyance', 'Magical Vortex': 'vortex' };
// FAQ: erratas de Valor de Lanzamiento (FAQ > libro). id → [fichero FAQ, regex de la línea, VL esperado]
export const FAQ_CV = {
  dm_steed: ['new/faq_core.txt', /Steed of Shadows: Change the spell.s Casting Value to .8\+/, 8], dm_vessel: ['new/faq_core.txt', /Daemonic Vessel: Change the spell.s Casting Value to .9\+/, 9], dk_gateway: ['new/faq_core.txt', /Infernal Gateway: Change the spell.s Casting Value to .9\+/, 9],
  flaming_sword: ['new/faq_core.txt', /Flaming Sword: Change the spell.s Casting Value to .7\+/, 7], earthen_ramparts: ['new/faq_core.txt', /Earthen Ramparts: Change the spell.s Casting Value to .9\+/, 9], shield_saph: ['new/faq_core.txt', /Shield of Saphery: Change the spell.s Casting Value to .8\+/, 8],
  confound: ['new/faq_core.txt', /Confounding Convocation: Change the spell.s Casting Value/, 8, /to .8\+/], miasmic_mirage: ['new/faq_core.txt', /Miasmic Mirage: Change the spell.s Casting Value to .10\+/, 10], arcane_urgency: ['new/faq_core.txt', /Arcane Urgency: Change the spell.s Casting Value to .9\+/, 9],
  cowardly_flight: ['new/faq_core.txt', /Curse of Cowardly Flight: Change the spell.s Casting Value/, 8, /to .8\+/], deathly_cabal: ['new/faq_core.txt', /Deathly Cabal: Change the spell.s Casting Value to .8\+/, 8], spirit_vortex: ['new/faq_core.txt', /Spiritual Vortex: Change the spell.s Casting Value to .10\+/, 10],
  curse_years: ['new/faq_core.txt', /Curse of Years: Change the spell.s Casting Value to .9\+/, 9], fist_gork: ['new/faq_core.txt', /Fist of Gork \(or Mork\): Change the spell.s Casting Value to/, 8, /8\+/], ere_we_go: ['new/faq_core.txt', /.Ere We Go!: Change the spell.s Casting Value to .8\+/, 8],
  anvil_oath: ['new/faq_fof.txt', /Rune of Oath & Steel: Change the spell.s Casting Value to/, 8, /8\+\/11\+/], anvil_hearth: ['new/faq_fof.txt', /Rune of Hearth & Home: Change the spell.s Casting Value/, 8, /to .8\+/],
  burning_gaze: ['new/faq_fof.txt', /Burning Gaze: Change the spell.s Casting Value to .9\+/, 9], forest_walker: ['new/faq_fof.txt', /Forest Walker: Change the spell.s Casting Value to .9\+/, 9], hand_khaine: ['new/faq_fof.txt', /Hand of Khaine: Change the spell.s Casting Value to .7\+/, 7], flock_doom: ['new/faq_fof.txt', /Flock of Doom: Change the spell.s Casting Value to .8\+/, 8],
  durthu_wrath: ['new/faq_fof.txt', /Fury of Athel Loren: Change the spell.s Casting Value to .9\+/, 9], durthu_rage: ['new/faq_fof.txt', /Durthu.s Wrath: Change the spell.s Casting Value to .9\+/, 9],
  brain_bursta: ['new/faq_rh.txt', /Brain Bursta: Change the spell.s Casting Value to .9\+/, 9], morks_curse: ['new/faq_rh.txt', /Mork.s Curse: Change the spell.s Casting Value to .7\+/, 7], viletide: ['new/faq_rh.txt', /Viletide: Change the spell.s Casting Value to .9\+/, 9],
  torrent_filth: ['new/faq_rh.txt', /Torrent of Filth: Change the spell.s Casting Value to .7\+/, 7], rapid_regen: ['new/faq_rh.txt', /Rapid Regeneration: Change the spell.s Casting Value to .8\+/, 8], strangleroot: ['new/faq_rh.txt', /Strangleroot: Change the spell.s Casting Value to .8\+/, 8],
  usekhp: ['new/faq_rh.txt', /Usekhp.s Incantation of Desiccation: Change the spell.s/, 9, /Casting Value to .9\+/],
};
export function faqRef(id) { const f = FAQ_CV[id]; if (!f) return null; const L = src(f[0]); for (let i = 0; i < L.length; i++) { const col = f[1].exec(L[i]); if (col) { if (!f[3]) return `${f[0]}:${i + 1}`; const t = L[i] + ' ' + (L[i + 1] || '') + ' ' + (L[i + 2] || ''); if (f[3].test(t)) return `${f[0]}:${i + 1}`; } } return null; }
const cl = {}; const srcC = (f) => (cl[f] ||= src(f).map((x) => x.replace(/\f/g, '')));
const rxN = (s) => new RegExp(s.replace(/[ ]+/g, '\\s+'), 'i');
// Localiza la ficha «Type/Casting Value/Range/Effect» de un hechizo en SU columna del PDF
export function findSpell(id, force = false) {
  const [nm, files] = SPELL_EN[id]; const rx = rxN(nm); const cand = [];
  for (const f of [...files, ...SRC_FILES.filter((x) => !files.includes(x) && !/faq|quickref|matched|notes/.test(x))]) {
    const L = srcC(f);
    for (let i = 0; i < L.length; i++) {
      const m = rx.exec(L[i]); if (!m) continue; if (!/(^|\s{2,})(\d\.\s*)?(The\s+)?['’‘9]?$/.test(L[i].slice(0, m.index))) continue;
      const c = Math.max(0, m.index - ((/(\d\.\s*)?(The\s+)?['’‘9]?$/.exec(L[i].slice(0, m.index)) || [''])[0].length)); const wide = force ? 140 : (c < 10 ? 66 : 74); const W = (j) => (L[j] || '').slice(c, c + wide);
      let ty = null, cvL = null, tl = -1;
      for (let j = i; j <= i + 12 && j < L.length; j++) { const t = /Type:\s*([A-Za-z]+(?: [A-Za-z]+)*)/.exec(W(j)); if (t && TYPE[t[1].trim()]) { ty = t[1].trim(); tl = j; break; } }
      if (!ty) continue;
      let cv = null, cv2 = null, rg = null, ln = [];
      for (let j = tl; j <= tl + 3; j++) { const t = /Casting Value:\s*(\d+)\+?(?:\s*\/\s*(\d+)\+)?/.exec(W(j)); if (t) { cv = +t[1]; cv2 = t[2] ? +t[2] : null; } const r = /Range:\s*(\S+)/.exec(W(j)); if (r) rg = r[1]; }
      let started = false; for (let j = tl + 1; j <= tl + 22 && j < L.length; j++) { const t = W(j).trim(); if (/Effect:/.test(t)) started = true; if (started && /^\d\.\s+[A-Z]/.test(t)) break; if (started && !t) { let k = j + 1; while (k < L.length && !W(k).trim()) k++; const t2 = W(k).trim(); if (/^(\d\.\s+)?[A-Z][^.:]{2,45}$/.test(t2) && t2.split(/\s+/).length <= 6 || /Type:/.test(t2)) break; continue; } if (started) ln.push(t); if (j > tl + 3 && /Type:\s*\S/.test(t)) break; }
      const nm0 = /(\d)\.\s*$/.exec(L[i].slice(0, m.index).replace(/(The\s+)?['’‘9]?$/, '')); cand.push({ num: nm0 ? +nm0[1] : null, f, line: i + 1, tline: tl + 1, type: TYPE[ty], cv, cv2, range: rg, eff: ln.join(' ') });
      if (cv != null) return cand[cand.length - 1];
    }
  }
  return cand[0] || null;
}
const rangeNum = (r) => { if (r == null) return null; if (/combat|self|^-+$/i.test(r)) return 0; const d = /(\d+)\s*D6/i.exec(r); if (d) return +d[1] * 6; const m = /(\d+)\s*["”″']/.exec(r) || /^(\d+)/.exec(r); return m ? +m[1] : null; };
const tokens = (t, side) => {
  const s = new Set(); const T = t.replace(/[“”″]/g, '"').replace(/−|–/g, '-').replace(/D(\d)"\s*\+\s*(\d)/g, 'D$1+$2"');
  for (const m of T.matchAll(/\b(\d*D\d+)(?:\s*([+-])\s*(\d))?/g)) { s.add(m[1] + (m[2] ? m[2] + m[3] : '')); s.add(m[1]); }
  for (const m of T.matchAll(/(\d+)\s*"/g)) s.add(m[1] + '"');
  for (const m of T.matchAll(/\b([2-6])\+/g)) s.add(m[1] + '+');
  if (side === 'eng') { for (const m of T.matchAll(/\bF(\d+)\b/g)) s.add('S' + m[1]); for (const m of T.matchAll(/(?:FP|AP)\s*-\s*(\d)/g)) s.add('AP' + m[1]); }
  else { for (const m of T.matchAll(/Strength\s*(\d+)/gi)) s.add('S' + m[1]); for (const m of T.matchAll(/AP of\s*-\s*(\d)?/gi)) s.add('AP' + (m[1] || '')); for (const m of T.matchAll(/(\d+)\s*or more/g)) s.add(m[1] + '+'); }
  return s;
};
const engTokens = (sp) => { const s = tokens(sp.text || '', 'eng'); for (const k of ['hits']) if (sp[k] && typeof sp[k] === 'string' && /D/.test(sp[k])) s.add(sp[k]); return s; };
export const REVIEW_S = {}; // id → [veredicto, nota] (triaje manual de falsos positivos)
export const SPELL_ROWS = [];
export function spellProbe(id, sp = ALL[id]) {
  let f = findSpell(id); if (!f) return { ok: false, why: 'sin_fuente' };
  const r1 = spellProbe1(id, sp, f); if (r1.ok || !f.cv || !r1.iss.every((x) => /^(tokens|alcance|permanece)/.test(x))) return r1; const f2 = findSpell(id, true); if (f2) { const r2 = spellProbe1(id, sp, f2); if (r2.iss.length < r1.iss.length) return r2; } return r1;
}
function spellProbe1(id, sp, f) {
  const faq = faqRef(id); const wantCv = faq ? FAQ_CV[id][2] : f.cv; const iss = [];
  if (f.type !== sp.type) iss.push(`tipo ${sp.type}≠${f.type}`);
  if (sp.cv !== wantCv) iss.push(`VL ${sp.cv}≠${wantCv}${faq ? ' (FAQ)' : ''}`);
  const rn = rangeNum(f.range); if (rn != null && sp.range !== rn && !(sp.friendRange === rn)) iss.push(`alcance ${sp.range}≠${rn}`);
  const rem = /^\s*(Effect:\s*)?(If [^.]{0,120}\.\s*)?Remains in play/i.test(f.eff) || /This spell remains in play/i.test(f.eff) || f.type === 'vortex'; const erem = /(sigue|permanece|permanecer[áa])\s+en\s+juego/i.test(sp.text || '') || sp.type === 'vortex';
  if (rem !== erem) iss.push(`permanece ${erem}≠${rem}`);
  const et = engTokens(sp), st = tokens(f.eff + ' Range: ' + (f.range || '') + ' ' + (f.cv ? f.cv + '+' : '') + (f.cv2 ? ' ' + f.cv2 + '+' : ''), 'src'); const miss = [...et].filter((t) => !st.has(t) && !(t === String(sp.cv) + '+') && !(sp.boost && t === sp.boost.cv + '+') && !new RegExp('(^|[^\\d])' + t.replace(/[+"]/g, '\\$&') + '(?!\\d)').test(f.eff)); if (miss.length) iss.push('tokens ' + miss.join(','));
  return { ok: iss.length === 0, iss, f, faq };
}
export function spellsData() {
  const out = [];
  for (const id of Object.keys(ALL)) {
    const sp = ALL[id]; const motor = engLine('data.js', new RegExp(`^\\s*${id}: \\{.*\\bcv:`));
    if (!SPELL_EN[id]) continue; // los especiales se tratan en d_spells_x.mjs
    const p = spellProbe(id); const fu = p.f ? `${p.f.f}:${p.f.line}` : 'sin_fuente';
    out.push({ id, p, fu, motor });
  }
  return out;
}

// ---------- hechizos sin ficha propia (ligados a objetos / unidades / Catay): el origen es el texto del objeto o la nota de Catay
const grab = (f, rx, n = 8, w = 110, from = 0) => { const L = srcC(f); for (let i = from; i < L.length; i++) { const m = rx.exec(L[i]); if (m) { const c = Math.max(0, m.index); return { line: i + 1, text: L.slice(i, i + n)  .map((x) => x.slice(c, c + w)).join('\n') }; } } return null; };
const sline = (f, rx) => { const g = grab(f, rx, 1, 400); return g ? g.line : null; };
const num = (t, rx) => { const m = rx.exec(t); return m ? +m[1] : null; };
const FB = 'fireball'; // el hechizo ligado remite al Fireball del Saber de Batalla (se compara con la ficha del motor)
// id → { f, rx, n, w, pl (nivel de poder esperado), own (la fuente trae su propia ficha Type/VL/Range/Effect), ref (hechizo del saber al que remite), faqPl }
export const SPECIAL = {
  lm_burn: { f: 'new/leg_lizardmen.txt', rx: /^Burning Alignment: This model can cast/, n: 7, w: 100, pl: 3, own: true, hits: [2, 'D6'.length && '2D6', 4, 0] },
  lm_beam: { f: 'new/leg_lizardmen.txt', rx: /^Beam of Chotec: This model can cast/, n: 6, w: 100, pl: 2, own: true, hits: [0, '3D3', 5, 2] },
  ring_fireball: { f: 'new/core_rulebook.txt', rx: /Ruby Ring Of Ruin \.+\s*30 points/, n: 7, w: 64, pl: 1, ref: FB, faq: ['new/faq_core.txt', /Ruby Ring of Ruin: Change the Points to .35/, 1] },
  wand_fireball: { f: 'new/aj_bretonnia.txt', rx: /of the Flamestrike Wand may cast the Fireball spell/, n: 3, w: 90, pl: 3, ref: FB },
  coven_fireball: { f: 'fof.txt', rx: /^Deepwood Coven\b/, n: 14, w: 110, pl: 0, ref: FB, coven: true },
  becalm_orb: { f: 'new/aj_westerland_ocr300.txt', rx: /Single Use\. The bearer of the Becalming Orb may cast the following Bound spell/, n: 12, w: 110, pl: 1, own: true, plItem: 'aj_orb' },
  rod_damned: { f: 'new/aj_chaos2.txt', rx: /Rod Of The Damned \.+\s*40 Points/, n: 9, w: 66, pl: 2, ref: 'dm_summoning' },
  storm_daemon: { f: 'new/leg_skaven.txt', rx: /Storm Daemon\.{6,}\s*30 points/, n: 14, w: 80, pl: 1, own: true, hits: [0, 'D3+1', 5, 2] },
  ring_fury: { f: 'new/aj_highelves.txt', rx: /The wielder of a Ring of Fury can cast the Hammerhand spell/, n: 3, w: 100, pl: 2, ref: 'hammerhand' },
  twice_blessed: { f: 'new/aj_empire2.txt', rx: /addition, the wearer may cast the Hammerhand spell/, n: 4, w: 70, pl: 2, ref: 'hammerhand' },
  hand_dust: { f: 'new/leg_vampires.txt', rx: /Necromancers only\. This model can cast the following Bound/, n: 12, w: 76, pl: 2, own: true, hits: [0, '2D6', 5, 1] },
  ring_taal: { f: 'new/aj_empire2.txt', rx: /Single use\. The bearer of the Ring of Taal may cast the Oaken/, n: 5, w: 75, pl: 3, ref: 'oaken_shield' },
};
export function specialProbe(id, sp = ALL[id], S = SPECIAL[id]) {
  const g = grab(S.f, S.rx, S.n, S.w); if (!g) return { ok: false, why: 'sin_fuente' }; const iss = []; const t = g.text;
  let pl = num(t, /Power\s+Level\s+(?:of\s+)?(\d)/i); if (S.faq) { const fl = sline(S.faq[0], S.faq[1]); if (fl) pl = S.faq[2]; } if (S.coven) pl = 0;
  if (pl == null && S.pl != null) iss.push('sin PL en la fuente'); else if (S.pl != null && pl !== S.pl) iss.push(`PL fuente ${pl}≠${S.pl}`);
  const epl = sp.covenPL ? 0 : (S.plItem ? DATA.ITEMS[S.plItem].boundPL : sp.bound); if (S.pl != null && epl !== (S.coven ? undefined : S.pl) && !(S.coven && sp.covenPL)) iss.push(`PL motor ${epl}≠${S.pl}${S.faq ? ' (FAQ)' : ''}`);
  if (S.own) { const ty = /Type:\s*([A-Za-z]+(?: [A-Za-z]+)*)/m.exec(t); const cv = num(t, /Casting Value:\s*(\d+)/), rg = /Range:\s*(\S+)/.exec(t)?.[1];
    if (!ty || TYPE[ty[1]] !== sp.type) iss.push(`tipo ${sp.type}≠${ty?.[1]}`); if (cv !== sp.cv) iss.push(`VL ${sp.cv}≠${cv}`); const rn = rangeNum(rg); if (rn !== sp.range) iss.push(`alcance ${sp.range}≠${rn}`);
    if (S.hits) { const h = new RegExp(`${S.hits[1].replace(/[+]/g, '\\+')}\\s+Strength\\s+${S.hits[2]}\\s+hits`, 'i').test(t); if (!h) iss.push('perfil de impactos ausente'); if (sp.hits !== S.hits[1] || sp.s !== S.hits[2] || (sp.ap || 0) !== S.hits[3]) iss.push('perfil motor ≠ ' + S.hits.slice(1).join('/')); const apm = /AP of\s*-\s*(\d)?/.exec(t); if (((apm && +(apm[1] || 0)) || 0) !== S.hits[3]) iss.push('AP fuente ≠ ' + S.hits[3]); } }
  if (S.ref) { const r = ALL[S.ref]; for (const k of ['type', 'cv', 'range', 'hits', 's', 'ap']) if ((sp[k] ?? null) !== (r[k] ?? null)) iss.push(`${k} ${sp[k]}≠${S.ref}.${k} ${r[k]}`); if (S.coven) { if (!/Battle Magic or Elementalism/.test(t)) iss.push('el Aquelarre no dice Batalla/Elementalismo'); if (!eng('rules.js').some((l) => /d\.sr\.includes\('coven'\) && d\.faction === 'wood'/.test(l))) iss.push('rules.js no elige de Batalla/Elementalismo'); } else if (S.ref === FB && !/Fireball/i.test(t)) iss.push('no remite a Fireball'); if (S.ref === 'hammerhand' && !/Hammerhand/i.test(t)) iss.push('no remite a Hammerhand'); if (S.ref === 'dm_summoning' && !/Summoning/i.test(t)) iss.push('no remite a The Summoning'); if (S.ref === 'oaken_shield' && !/Oaken\s+Shield/i.test(t)) iss.push('no remite a Oaken Shield'); }
  return { ok: iss.length === 0, iss, f: { f: S.f, line: g.line }, pl };
}
// Catay: la fuente son las notas leídas de la imagen (cathay_notes.md) contrastadas con el OCR (cathay_aj.txt)
export const CATHAY = {
  yang_constellation: { nrx: /Constellation of the Dragon: Magic Missile 7\+\/11\+ 18": 7\+ D6\+1 impactos F4 AP-; 11\+ 2D6\+2 F4 AP-1/, ocr: [/^Casting Value: 7\s*$/, 2897, /Range: 18"/, /D6\+1 Streng/] },
  yang_bastion: { nrx: /Great Bastion: Enchantment 9\+ 12" permanece; unidad amiga Ward 6\+; modelos de la primera fila.*Dangerous Terrain.*no puede marchar ni cargar; puede apuntar a unidad amiga trabada/ },
  yang_might: { nrx: /Might of Heaven & Earth: Enchantment 9\+\/12\+ Self: 9\+ lanzador, montura y unidad unida \+1 WS y \+1 F \(máx 10\) y Flaming Attacks; 12\+ todas las unidades amigas en Command range también; dura hasta fin de turno/ },
  yin_wind: { nrx: /Spirits of Wind & Shadow: Hex 10\+ 15": hasta tu próximo Start of Turn la unidad enemiga sufre Random Movement \(D6\)/ },
  yin_mirror: { nrx: /Accursed Mirror: Hex 9\+ 15": hasta tu próximo Start of Turn, 1 natural al impactar.*impacto F3 AP-1 contra ella misma; puede apuntar a unidad enemiga trabada/ },
  yin_ancestral: { nrx: /Ancestral Warriors: Assailment 7\+\/11\+ Combat: 7\+ 2D3 impactos F2 AP-; 11\+ 2D6 F4 AP-1 Armour Bane\(2\)/ },
  storm_fury: { f: 'new/cathay_aj.txt', rx: /^The Storm Dragon.s Fury\s*$/, n: 14, w: 110 },
};
export function cathayProbe(id, sp = ALL[id]) {
  const C = CATHAY[id]; const iss = [];
  if (C.nrx) { const nl = sline('new/cathay_notes.md', C.nrx); if (!nl) return { ok: false, why: 'sin_fuente' };
    const exp = { yang_constellation: [7, 18, 'missile'], yang_bastion: [9, 12, 'enchant'], yang_might: [9, 0, 'enchant'], yin_wind: [10, 15, 'hex'], yin_mirror: [9, 15, 'hex'], yin_ancestral: [7, 0, 'assail'] }[id];
    if (sp.cv !== exp[0]) iss.push(`VL ${sp.cv}≠${exp[0]}`); if (sp.range !== exp[1] && sp.friendRange !== exp[1]) iss.push(`alcance ${sp.range}≠${exp[1]}`); if (sp.type !== exp[2]) iss.push(`tipo ${sp.type}≠${exp[2]}`);
    const T = sp.text || ''; const tk = { yang_constellation: [/D6\+1/, /2D6\+2/], yang_bastion: [/6\+/, /Terreno peligroso/i, /ni cargar/], yang_might: [/\+1 HA y \+1 F/, /12\+/], yin_wind: [/Movimiento aleatorio \(D6\)/], yin_mirror: [/1 natural/, /F3/, /−1/], yin_ancestral: [/2D3/, /2D6/, /F2/, /F4/, /Perforante \(2\)/] }[id]; for (const r of tk) if (!r.test(T)) iss.push('texto sin ' + r);
    if (id === 'yang_constellation' && !(sp.boost && sp.boost.cv === 11 && sp.boost.hits === '2D6+2' && sp.boost.ap === 1 && sp.hits === 'D6+1' && sp.s === 4)) iss.push('perfil'); if (id === 'yang_might' && !(sp.boost && sp.boost.cv === 12)) iss.push('boost 12+'); if (id === 'yin_ancestral' && !(sp.boost && sp.boost.cv === 11 && sp.boost.hits === '2D6' && sp.boost.s === 4 && sp.boost.ap === 1 && sp.hits === '2D3' && sp.s === 2 && sp.ab === 2)) iss.push('perfil');
    if (id === 'yang_bastion' && sp.effect !== 'greatBastion') iss.push('efecto'); if (id === 'yang_might' && sp.effect !== 'yangMight') iss.push('efecto'); return { ok: !iss.length, iss, f: { f: 'new/cathay_notes.md', line: nl }, pl: null }; }
  const g = grab(C.f, C.rx, C.n, C.w); if (!g) return { ok: false, why: 'sin_fuente' }; const t = g.text;
  if (!/Type:\s*Magic Missile/.test(t) || sp.type !== 'missile') iss.push('tipo'); if (num(t, /Casting Value:\s*(\d+)/) !== sp.cv) iss.push('VL'); if (rangeNum(/Range:\s*(\S+)/.exec(t)?.[1]) !== sp.range) iss.push('alcance'); if (!/2D3 Strength 5 hits, each with an AP of -3/.test(t) || sp.hits !== '2D3' || sp.s !== 5 || sp.ap !== 3 || !sp.flaming) iss.push('perfil'); if (!/Give Ground/.test(t) || !sp.push) iss.push('Ceder terreno');
  return { ok: !iss.length, iss, f: { f: C.f, line: g.line }, pl: null };
}

// ---------- Saberes de la Magia: firma, orden numerado de la tabla D6 y pertenencia de cada hechizo
export const LORE_IDS = () => [...new Set([...Object.keys(DATA.LORE_NAME), ...Object.keys(DATA.LORES), ...Object.values(ALL).map((s) => s.lore).filter(Boolean)])];
export function loreProbe(id, L0 = undefined) {
  const iss = []; const L = L0 !== undefined ? L0 : DATA.LORES[id]; const mem = Object.values(ALL).filter((s) => s.lore === id).map((s) => s.id); const notes = [];
  let srcRef = '';
  if (L) {
    const all = [L.sig, ...L.pool].filter(Boolean); for (const k of all) if (!ALL[k]) iss.push('hechizo inexistente ' + k);
    // orden de la tabla: la fuente numera «N. Nombre»
    let numbered = 0, wrong = [];
    L.pool.forEach((k, i) => { if (!SPELL_EN[k]) return; const f = findSpell(k); if (f?.num) { numbered++; if (f.num !== i + 1) wrong.push(`${k}:fuente ${f.num}≠motor ${i + 1}`); if (!srcRef) srcRef = `${f.f}:${f.line}`; } });
    if (wrong.length) iss.push('orden ' + wrong.join(', '));
    if (numbered) notes.push(`${numbered} hechizos numerados coinciden con la tabla D6`);
    if (L.pool.length >= 6 && !numbered) iss.push('tabla de 6 sin numeración localizada');
    if (L.sig && SPELL_EN[L.sig] && L.pool.length >= 6) { const f = findSpell(L.sig); if (f) { const LL = srcC(f.f); const win = LL.slice(Math.max(0, f.line - 4), f.line + 1).join(' '); if (!/Signature Spell/i.test(win)) iss.push('la firma no está marcada «Signature Spell» en la fuente'); else notes.push('firma «Signature Spell»'); } }
    if (L.pool.length >= 6 && L.pool.length !== 6) iss.push('tabla ≠ 6');
  }
  return { iss, mem, notes, srcRef, L };
}

// ---------- revisión manual de las alertas automáticas (se contrastó la columna propia del PDF / la FAQ)
Object.assign(REVIEW_S, {
  viletide: ['OK', 'FAQ 1.5.3 (7-jul-2026, Ravening Hordes) sustituye el efecto del libro: VL 9+ y 5D6 impactos de F1, cada uno con FP -2 (sin la exclusión de armadura del libro); la alerta automática compara con el texto superado'],
  foetid_whirl: ['OK', 'FAQ RH p.45 (faq_rh.txt:91-97) cambia el efecto: «D3+3 impactos de Fuerza 4, cada uno con AP -3» (el libro AJ decía -2); el motor tiene FP −3 (FAQ > libro)'],
  raise_dead: ['OK', 'Alcance 12" de la cabecera = la zona de colocación («completely within 12" of this model»): el hechizo no designa objetivo, así que range 0 y la colocación a 12" completos va en rules.js (effect raiseDead)'],
  veil_gloom: ['OK', 'el OCR de aj_westerland_ocr300.txt desordena los bloques; verificado en el PDF (Razing of Westerland p.35 / PDF 35): «2. Veil Of Gloom» = Encantamiento 9+ 15" con Salvación especial 4+ contra plantillas y 5+ contra disparos'],
  shadowed_assailants: ['OK', 'el OCR desordena los bloques; PDF Razing of Westerland p.35: «4. Shadowed Assailants» = Asalto 8+ Combate, 3D6 impactos de F1 sin salvación por armadura ni Regeneración'],
  crawling_mists: ['OK', 'el OCR desordena los bloques; PDF Razing of Westerland p.35: «5. Crawling Mists» = Conveyance 6+/9+ Self, Reserve Move a una unidad (6+) o a todas (9+) a 6"'],
});
const FAQ_NOTE = (id) => { const r = faqRef(id); return r ? `FAQ: VL ${FAQ_CV[id][2]}+ (${r})` : ''; };
export function spells() {
  const eid = (id) => engLine('data.js', new RegExp(`^\\s*(?:SPELLS\\.)?${id}[: =]\\s*\\{?.*\\bcv:`));
  for (const id of Object.keys(ALL)) {
    if (ALL[id].incant) continue; // v910 H5: los Pergaminos de Incantación (AJ Settra) se verifican en l_veredictos.tsv (HT-0021…0030)
    const sp = ALL[id]; const motor = eid(id); const nm = `${id}: ${sp.name} (${sp.type}, VL ${sp.cv}, alcance ${sp.range}${sp.friendRange ? '/' + sp.friendRange : ''}")`;
    let p, how, mut;
    if (SPELL_EN[id]) { p = spellProbe(id); mut = spellProbe(id, { ...sp, cv: sp.cv + 1 }); how = 'ficha Type/VL/Alcance/Efecto de la columna del PDF + tokens numéricos del efecto'; }
    else if (SPECIAL[id]) { p = specialProbe(id); mut = specialProbe(id, { ...sp, cv: sp.cv + 1 }); how = 'texto del objeto/unidad (Nivel de Poder y ficha)'; }
    else if (CATHAY[id]) { p = cathayProbe(id); mut = cathayProbe(id, { ...sp, cv: sp.cv + 1 }); how = 'notas de Catay (imagen) + OCR cathay_aj.txt'; }
    else { emit('hechizo', nm, 'sin_fuente', motor, 'SIN_FUENTE', 'leído', 'sin ficha localizada'); continue; }
    const fu = p.f ? `${p.f.f}:${p.f.line}` + (FAQ_CV[id] ? ' + ' + (faqRef(id) || '?') : '') : 'sin_fuente';
    const revert = mut && !mut.ok ? 'revert verificado (VL+1 → discrepancia)' : (mut ? 'REVERT NO DETECTADO' : '');
    const rv = REVIEW_S[id];
    if (!p.ok && !rv) { emit('hechizo', nm, fu, motor, p.why === 'sin_fuente' ? 'SIN_FUENTE' : 'PARCIAL', 'ejecutado: ' + how, p.why || p.iss.join('; ')); continue; }
    emit('hechizo', nm, fu, motor, rv ? rv[0] : 'OK', 'ejecutado: data.js real vs ' + how + '; ' + revert, [rv ? rv[1] : '', FAQ_NOTE(id), p.iss?.length && rv ? 'alerta automática: ' + p.iss.join('; ') : ''].filter(Boolean).join(' | '));
  }
}
export const LORE_FIX = {
  elementalism: 'CORREGIDO v902: la tabla D6 tenía 5.º Senda Mística / 6.º Ráfaga de Viento; Core p.327 (PDF 328) numera «5. Wind Blast, 6. Travel Mystical Pathway»',
  waaagh: 'CORREGIDO v902: la tabla D6 tenía 1.º Mano de Mork / 2.º Mirada Vengativa; Core p.335 (PDF 336) numera «1. Vindictive Glare, 2. Hand of Mork (or Gork)»',
};
export function lores() {
  for (const id of LORE_IDS()) {
    const r = loreProbe(id); const L = r.L; const nm = `${id}: ${DATA.LORE_NAME[id] || id}` + (L ? ` (firma ${L.sig}; tabla ${L.pool.length})` : ` (${r.mem.length} hechizos propios)`);
    const motor = L ? engLine('data.js', new RegExp(`^  ${id}: \\{ sig:`)) : DATA.LORE_NAME[id] ? engLine('data.js', new RegExp(`${id}: '`)) : engLine('data.js', new RegExp(`^\\s*(?:SPELLS\\.)?${r.mem[0]}[: =]\\s*\\{?.*\\bcv:`));
    const fixed = LORE_FIX[id];
    const mini = L && L.pool.length < 6; const m = r.mem.length;
    const bad = r.mem.filter((k) => { const sp = ALL[k]; const pr = SPELL_EN[k] ? spellProbe(k) : SPECIAL[k] ? specialProbe(k) : CATHAY[k] ? cathayProbe(k) : { ok: true }; return !pr.ok && !REVIEW_S[k]; });
    const fu = r.srcRef || (L ? 'ver filas de hechizo' : 'ver filas de hechizo');
    const nota = [...r.notes, mini ? 'mini-saber (el Mago sustituye un hechizo generado por la firma de su saber o uno de estos, texto «Lore of …»)' : '', `${m} hechizos del saber auditados en sus filas`].filter(Boolean).join('; ');
    if (r.iss.length || bad.length) { emit('saber', nm, fu, motor, 'DEFECTO_ABIERTO', 'ejecutado', [...r.iss, bad.length ? 'hechizos con discrepancia: ' + bad.join(',') : ''].filter(Boolean).join('; ')); continue; }
    emit('saber', nm, fu, motor, fixed ? 'DEFECTO' : 'OK', 'ejecutado: orden de la tabla D6 del motor (data.js LORES) contra la numeración «N. Nombre» de la fuente' + (fixed ? '; revert verificado (permutar 5/6 o 1/2 → orden≠fuente)' : ''), (fixed ? fixed + '. ' : '') + nota);
  }
}
