// Oráculo 4 — EQUIPO, ARMADURA, TIPO DE TROPA, MAGIA y MANDO de cada unidad, calculados SOLO desde el bloque de texto del libro que sigue a la fila de perfil.
// Independiente del motor y de los oráculos anteriores: la armadura se calcula con la tabla del Core (Light 6+, Heavy 5+, Full plate 4+, sin armadura 7+; escudo, barding y Scaly Skin (X) −1 cada uno; mejor valor 2+) y se compara con el Sv del motor;
// el tipo de tropa con la tabla «Troop Type» del Core (p.«Troop Type Table»); el nivel de mago con «Level N Wizard»; el mando con «Upgrade one model to a champion/standard bearer/musician … +N points per unit» frente a unitCost del motor.
// El emparejamiento unidad↔fila es el del oráculo de perfiles (sin nombres: 9 características + puntos, fila ÚNICA en los libros de la facción).
import fs from 'fs';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, unitCost, cmdAllowed } = DATA;
const R = '/home/claude/old-world/rules/';
const files = [...fs.readdirSync(R).filter((f) => /\.txt$/.test(f) && !/matched/.test(f)).map((f) => R + f), ...fs.readdirSync(R + 'new').filter((f) => /^(aj_|leg_|cathay_aj|cathay_dawn|renegade|battlemarch|sc_)/.test(f) && /\.txt$/.test(f)).map((f) => R + 'new/' + f)];
const N = '(\\d{1,2}|-|—|–)';
const NA8 = '(\\d{1,2}|-|—|–|\\*)';
const NM0 = '(\\d{1,2}|\\dD\\d|-|—|–)';
const RX = new RegExp(`(?:^|\\s{2,}|[•"])\\s*([A-Z][^\\n\\d]{2,60}?)\\s{1,}${NM0}"?\\s+${N}\\+?\\s+${N}\\+?\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+${NA8}\\s+${N}\\s+(\\d{1,4}|-|—|–)(?!\\d)`, 'g');
const v = (x) => (/D/.test(x) ? 0 : /\d/.test(x) ? +x : 0);
const LINES = {}; const rows = []; // {f, l, name, st:[M WS BS S T W I A Ld], pts}
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n'); LINES[f.replace(R, '')] = lines;
  lines.forEach((ln, i) => { RX.lastIndex = 0; let m; while ((m = RX.exec(ln))) { const st = m.slice(2, 11).map(v); if ((st[8] !== 0 && st[8] < 2) || st[8] > 10 || st[5] > 12) continue; if (st[8] === 0 && !/horse|steed|boar|wolf|dragon|griffon|pegasus|eagle|hawk|stag|unicorn|nightmare|cold one|gryph|bat|terror|disc|juggernaut|steg|terradon|ripper|taurus|spider|squig|hound|cat|bear|lion|chariot|crew|handler|steer|mount|beast|cart|wagon|tank|engine|coach|cauldron|wheel|altar|shrine|wyvern|steed/i.test(m[1])) continue; rows.push({ f: f.replace(R, ''), l: i + 1, name: m[1].trim(), st, pts: /\d/.test(m[11]) ? +m[11] : 0, raw: ln.trim().slice(0, 80) }); } });
}

// Filas de montura/dotación con valores aditivos «(+1)» (p. ej. Great Stag 8 4 - 5 (+1) (+1) 4 2 - +50): solo se usan como montura en el bloque A2
const NA = '(\\d{1,2}|-|—|–|\\(\\+\\d\\))'; const MRX = new RegExp(`(?:^|\\s{2,}|[•"])\\s*([A-Z][^\\n\\d]{2,60}?)\\s{1,}${NA}"?\\s+${NA}\\+?\\s+${NA}\\+?\\s+${NA}\\s+${NA}\\s+${NA}\\s+${NA}\\s+${NA}\\s+${NA}\\s+(\\+?\\d{1,4}|-|—|–)(?!\\d)`, 'g');
const MROWS = [];
for (const f of files) { const ls = LINES[f.replace(R, '')]; ls.forEach((ln, i) => { MRX.lastIndex = 0; let m; while ((m = MRX.exec(ln))) { const raw = m.slice(2, 11); if (!raw.some((x) => /\(\+/.test(x)) && !(raw[8] === '-' || raw[8] === '—' || raw[8] === '–')) continue; const st = raw.map((x) => (/^\d/.test(x) ? +x : 0)), add = raw.map((x) => { const q = /\(\+(\d)\)/.exec(x); return q ? +q[1] : null; }); if (st[5] > 12) continue; MROWS.push({ f: f.replace(R, ''), l: i + 1, name: m[1].trim(), st, add }); } }); }
// ───── Erratas (FAQ/web): «Nombre(s): Change the <característica> to ‘N’ [and the points to ‘N’]» → fila ajustada ─────
const STAT = { movement: 0, 'weapon skill': 1, 'ballistic skill': 2, strength: 3, toughness: 4, wounds: 5, initiative: 6, attacks: 7, leadership: 8 };
const ERR = []; // {names:[norm], st:{idx:val}, pts, cita}
const normN = (x) => x.toLowerCase().replace(/&amp;/g, '&').replace(/[’']/g, "'").replace(/s\b/g, '').trim();
for (const f of ['faq_fof', 'faq_rh', 'faq_cathay', 'faq_core', 'web_v907', 'web_v906', 'web_v910', 'web_v911']) {
  const lines = fs.readFileSync(R + 'new/' + f + '.txt', 'utf8').split('\n');
  lines.forEach((ln0, li) => {
    const ln = ln0.replace(/^\s*\d+\s+[MB]\s+(?:Page \d+\s+)*/, '').replace(/\bPage \d+\s+/g, '');
    const RE = /([A-Z][A-Za-z0-9’'&; ,\-]{2,70}?):\s*Change the ([^:‘]{3,90}?)\s+to\s+‘(\d+)’(?:\s*(?:,|and)\s*(?:then\s*)?(?:the\s+)?([^:‘.]{3,60}?)\s+to\s+‘(\d+)’)?/g; let m;
    const RE2 = /([A-Z][A-Za-zÀ-ÿ’'&; ,\-]{2,70}?):\s*Change the ([A-Za-z ]+?)(?:\s{3,}.*)?$/, m2 = RE2.exec(ln), nx = m2 && (lines[li + 1] || '').slice(Math.max(0, m2.index - 3)).match(/^\s*(?:characteristics?\s+)?to\s+‘(\d+)’/);
    if (m2 && nx) { const names = m2[1].replace(/&amp;/g, '&').split(/\s*(?:&|,| and )\s*/).map(normN).filter((x) => x.length > 2), st = {}; for (const [k, ix] of Object.entries(STAT)) if (m2[2].toLowerCase().includes(k)) st[ix] = +nx[1]; if (Object.keys(st).length) ERR.push({ names, st, pts: null, cita: `${f}.txt:${li + 1}`, src: f });  }
    while ((m = RE.exec(ln))) {
      const names = m[1].replace(/&amp;/g, '&').split(/\s*(?:&|,| and )\s*/).map(normN).filter((x) => x.length > 2);
      const st = {}; let pts = null;
      for (const [lab, val] of [[m[2], +m[3]], [m[4], m[5] != null ? +m[5] : null]]) { if (lab == null || val == null) continue; const l = lab.toLowerCase();
        if (/points/.test(l)) pts = val; else for (const [k, ix] of Object.entries(STAT)) if (l.includes(k)) st[ix] = val; }
      if (names.length && (Object.keys(st).length || pts != null)) ERR.push({ names, st, pts, cita: `${f}.txt:${li + 1}`, src: f });
    }
  });
}
const nameOk = (rn, en) => { const a = normN(rn.replace(/,$/, '')); return a === en || (a.length > 6 && en.startsWith(a + ' ') && /\b(von|van|de|del)\b/.test(en)) || a.endsWith(' ' + en); };
for (const r of rows) { r.st0 = r.st.slice(); r.pts0 = r.pts; r.err = []; for (const e of ERR) if (!(r.f === 'new/leg_ogres.txt' && e.cita === 'web_v907.txt:115') /* RH 1.5.3 p.38 «Giants» = Orcos y Goblins; el Gigante Ogro (Legends) no tiene errata */ && !(/venerable/i.test(r.name) && !e.names.some((x) => /venerable/.test(x))) && e.names.some((en) => nameOk(r.name, en))) { for (const [ix, v] of Object.entries(e.st)) r.st[ix] = v; if (e.pts != null) r.pts = e.pts; r.err.push(e.cita); } }
let fallos = 0;
// Decisiones de diseño documentadas (recuento/*.tsv): el motor suma la montura/jauría o el equipo básico en la característica
const DISENO = new Set(['we_orion:A']);
// Unidades que este oráculo no puede comparar con una fila impresa propia (cada una con su motivo documentado)
const EXENTOS = { we_dryads_amb: 'aj_wood2.txt:951 «Awakened Wood»: Emboscadores a +1 punto por modelo', we_treekin_amb: 'aj_wood2.txt:951 «Awakened Wood»: Emboscadores a +1 punto por modelo', tk_guardchariot: 'emparejamiento espurio con la fila de un Chaos Ogre (las filas de los carros no están en la tabla)', rc_vfreeblades: 'Renegade Crowns: web, sin libro impreso', we_orion_hounds: 'los Sabuesos de Orión forman una sola unidad con Orión (fila sin puntos)', bm_cart: 'carro de equipaje de la dotación de un campamento (sin coste)', tk_summoned: 'invocadas por hechizo: sin coste', we_beastkeeper: 'forma parte de una Manada (se paga con ella)', woc_cultists: 'solo en la web v910 (Hordas del Caos), no en un libro impreso', woc_hhandler: 'dotación de los Perros del Caos',
  cd_centaurs: 'la tabla impresa de Centauros Toro no trae columna de puntos en este texto (la lista da 32 por modelo)', imp_ogres: 'precio de la web actualizada 2026-07-10 (renegade_web.txt:241), manda sobre el libro impreso', rc_wizard1: 'Renegade Crowns: web, sin libro impreso', rc_freeblades: 'Renegade Crowns: web, sin libro impreso', rc_brigands: 'Renegade Crowns: web, sin libro impreso', vc_risen: 'zombis invocados por hechizo (Levantar a los muertos), no se elige en la lista' };
// Peanas fijadas por una página de FAQ que sustituye el perfil completo (faq_rh.txt:296-297 «Chaos Marauders»: 30 x 30 mm)
const BASE_FAQ = new Set(['woc_marauders', 'woc_marauders_famb']);
if (process.env.MUT === '2') { UNITS.lm_saurus.baseW = 40; UNITS.state_halberds.min = 3; UNITS.lm_saurus.min = 3; }
if (process.env.MUT === '1') { UNITS.lm_saurus.T = 5; UNITS.state_halberds.Ld = 9; UNITS.empire_knights.ppm = 17; UNITS.orc_boy ? (UNITS.orc_boy.S = 4) : 0; UNITS.dw_longbeards && (UNITS.dw_longbeards.WS = 5); }
if (process.env.MUT === '3') { UNITS.ct_jade.Ld = 9; UNITS.ct_sentinel.ppm = 225; let a = 0, b = 0; for (const u of Object.values(UNITS)) { if (u.ppm > 5 && a < 40 && !u.variantOf) { u.ppm += 1; a++; } if ((u.sr || []).includes('closeOrder') && b < 40) { u.sr = u.sr.filter((x) => x !== 'closeOrder'); b++; } } }
const SKIP = new RegExp(process.env.SKIP || '^$'); const NM = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
const diffs = (st, r, u) => NM.map((k, i) => (r.st[i] !== st[i] && !(i === 7 && /\*/.test(r.raw || '')) && !DISENO.has(u.id + ':' + NM[i]) && !(i === 0 && (u.cat === 'cav' || r.st[0] <= 2 || (u.sr || []).some((x) => /^fl(y|ier)/i.test(x)))) && !(i === 7 && (u.mount || ['cav', 'chariot', 'monster', 'beast', 'war'].includes(u.cat) || /cav|chariot/i.test(u.tt || ''))) ? i : -1)).filter((i) => i >= 0);
const fam = (u) => u.faction;
// Fuentes de cada facción: se aprende de las coincidencias exactas (≥3 filas) para no emparejar contra libros de otra facción
const FF = {}; { const cnt = {};
  for (const [id, u] of Object.entries(UNITS)) { if (u.variantOf || !u.faction || u.mount || u.cat === 'mach') continue; const st = NM.map((k) => u[k] || 0);
    for (const r of rows) if (!diffs(st, r, u).length && (u.ppm == null || r.pts === u.ppm)) { ((cnt[u.faction] ||= {})[r.f] ||= new Set()).add(id); } }
  for (const [fa, o] of Object.entries(cnt)) FF[fa] = new Set(Object.entries(o).filter(([, ids]) => ids.size >= 3).map(([f]) => f)); }

// ───── bloque de texto de cada unidad ─────
fallos = 0; const MAXF = +process.env.MAXF || 80; const bad4 = (m) => { fallos++; if (fallos <= MAXF) console.log("FALLO", m); };
const TTMAP = { 'regular infantry': 'regInf', 'heavy infantry': 'heavyInf', 'monstrous infantry': 'monInf', swarm: 'swarm', swarms: 'swarm', 'light cavalry': 'lightCav', 'heavy cavalry': 'heavyCav', 'monstrous cavalry': 'monCav', 'war beasts': 'warBeasts', 'war beast': 'warBeasts', 'light chariot': 'lightChar', 'heavy chariot': 'heavyChar', 'monstrous creature': 'monCreature', behemoth: 'behemoth', 'war machine': 'war' };
const LAB = /(Troop Type|Base Size|Unit Size|Equipment|Armour Value|Special Rules|Magic|Options):[ \t]*/;
const isRow = (l) => /^\s*[A-Z][^\n]{2,40}\s{2,}(\d{1,2}|\dD\d|-)\s+\d{1,2}\s+(\d{1,2}|-)\s+\d/.test(l);
function block(r) {
  const L = (LINES[r.f] ||= fs.readFileSync(R + r.f, 'utf8').split('\n')), out = []; let tts = 0;
  for (let k = r.l; k < Math.min(L.length, r.l + 60); k++) { const ln = L[k] || ''; if (/Troop Type:/.test(ln) && ++tts > 1) break; if (k > r.l + 1 && isRow(ln) && tts) break; out.push(ln); }
  return out;
}
// valor de una etiqueta («Equipment:») en el texto a dos columnas: desde la etiqueta hasta un hueco de ≥12 espacios; continuación = líneas siguientes desde la misma columna
function lab(b, name, cont) {
  const re = new RegExp(name + ':[ \\t]*'); const i = b.findIndex((x) => re.test(x)); if (i < 0) return null;
  const m = re.exec(b[i]), col = m.index + m[0].length; let v = b[i].slice(col).split(/\s{12,}/)[0].trim(); const gap = b[i].slice(col).search(/\S/);
  if (/\s{30,}/.test(b[i].slice(m.index + name.length + 1, col + 40)) && !v) v = '';
  const out = { v, col, i, gapEmpty: m[0].length - name.length - 1 > 25 };
  if (out.gapEmpty) out.v = '';
  for (let k = i + 1; cont && k < b.length; k++) { const open = out.v.split('(').length > out.v.split(')').length, c = open || /(,|\band|\bor|\bwith)\s*$/.test(out.v.trim()); if (!c) break; const t = (b[k] || '').slice(col).split(/\s{12,}/)[0].trim(); if (!t || LAB.test(t)) break; out.v += ' ' + t; }
  return out;
}
const b0 = (b) => b.map((x) => x.replace(/^[•"–\-\s]+/, ''));
function parse(b) {
  const o = { multi: false }; const txt = b.map((x) => x.replace(/\s{12,}/g, '  ')).join('\n'); o.txt = txt;
  const tt = lab(b, 'Troop Type', false); if (tt && tt.v) { o.ttRaw = tt.v; o.char = /\(character\)/i.test(tt.v); o.tt = tt.v.replace(/\(.*?\)/g, '').trim().toLowerCase(); }
  const eq = lab(b, 'Equipment', true);
  if (eq) { // equipo en viñetas «• Jinetes: …» (compuestos): se une todo el bloque de viñetas
    let e = eq.v; if (!e) { o.multi = true; const parts = []; for (let k = eq.i + 1; k < b.length; k++) { const t = (b[k] || '').trim(); if (/^(Options|Special Rules|Magic|Troop|Base|Unit)\b/.test(t.replace(/\s{12,}.*/, ''))) break; if (/^[•"]/.test(t)) parts.push(t.replace(/\s{12,}.*/, '')); else if (parts.length && t && !/\s{12,}/.test(t) && !/^[A-Z][a-z]+ [A-Z]/.test(t)) parts[parts.length - 1] += ' ' + t; } o.bard = parts.some((x) => /barding/i.test(x)); e = parts[0] || ''; }
    o.eq = e.toLowerCase() + (o.bard ? ' barding' : ''); }
  const av = lab(b, 'Armour Value', false); if (av) { const m = /(\d)\+/.exec(av.v); if (m) o.av = +m[1]; }
  const sp = lab(b, 'Special Rules', true); if (sp) o.sr = sp.v;
  const mi = txt.search(/Magic:/); if (mi >= 0) { const par = txt.slice(mi).split(/\n\s*\n|Options:/)[0]; const ls = [...par.matchAll(/Level\s*(\d)\s*Wizard/gi)].map((m) => +m[1]); if (ls.length) o.wiz = ls; }
  o.cmd = {}; for (const ln of b) { const k0 = ln.search(/Upgrade one model to an?\s/i); if (k0 < 0) continue; const m = /Upgrade one model to an?\s+([^.�]+?)[.�\s]*\(?\+\s*(\d+)\s*points?\s*per\s*unit/i.exec(ln.slice(k0)); if (!m) continue; const nm = m[1]; const k = /standard bearer/i.test(nm) ? 'std' : /musician|bellower/i.test(nm) ? 'mus' : /grail monk/i.test(nm) ? null : 'champ'; if (k && o.cmd[k] == null) o.cmd[k] = +m[2]; }
  o.champ = o.cmd.champ ?? null; o.std = o.cmd.std ?? null; o.mus = o.cmd.mus ?? null;
  return o;
}
const svBook = (o) => { // devuelve el conjunto de valores válidos (los bloques con viñetas por variante pueden o no llevar «Armoured Hide (X)»)
  if (o.av) return [o.av]; if (o.eq == null || o.eqEmpty) return null; const e = o.eq;
  let base = /full plate|plate armour/.test(e) ? 4 : /heavy armour/.test(e) ? 5 : /light armour/.test(e) ? 6 : 7;
  if (/counts as (a )?heavy armour|counts as full plate/.test(e)) base = Math.min(base, /full plate/.test(e) ? 4 : 5); else if (/counts as (a )?light armour/.test(e)) base = Math.min(base, 6);
  let sv = base; if (/\bshield/.test(e) && !/\boption/.test(e)) sv -= 1; if (/barding/.test(e)) sv -= 1;
  const hides = [...(o.txt || '').matchAll(/(?:scaly skin|armoured hide) \((\d)\)/gi)].map((m) => +m[1]); const hs = hides.length ? [...new Set([0, ...hides])] : [0];
  return [...new Set(hs.map((h) => Math.max(2, Math.min(7, sv - h))))];
};
if (process.env.MUT === '1') { UNITS.lm_saurus.Sv = 3; UNITS.state_halberds.tt = 'heavyInf'; UNITS.empire_knights.wizard = { level: 1 }; }
const EXE4 = { bm_ungor_bow: 'variante: el arco corto sustituye a los escudos (rh.txt:4114-4130)', bm_wmerc_hw: 'Mercenarios errantes (Battle March): no son las Tropas Estatales de fof.txt:2228 (mismo perfil)', bm_wmerc_sb: 'ídem', he_reavers_bow: 'variante con arcos: ver bloque de composición', br_cecil: 'personaje con Capa de piel de dragón (aj_bretonnia.txt:1234): la capa mejora la armadura' };
const ARM_MAN = { cd_wolfriders: [5, 'leg_chaosdwarfs.txt:366 «Hobgoblin Wolf Riders: Hand weapons, light armour and shields» (el Lobo Gigante no tiene piel acorazada)'] }; // compuestos montados: solo los que se han leído a mano (jinete+montura)
const FAQBLK = { woc_marauders: ['new/faq_rh.txt', 300], woc_marauders_famb: ['new/faq_rh.txt', 300] }; // «This page updates the profile for Chaos Marauders»: la FAQ sustituye el bloque del libro
let nT = 0, nS = 0, nW = 0, nC = 0, nU = 0, nSkip = 0; const dump = process.env.DUMP ? [] : null;
for (const [id, u] of Object.entries(UNITS)) {
  if (EXENTOS[id] || u.variantOf || !u.faction || u.mount || u.cat === 'mach' || u.faction === 'ct' || SKIP.test(id)) { nSkip++; continue; }
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const ex = pool.filter((r) => !diffs(st, r, u).length && (u.ppm == null || r.pts === u.ppm || r.pts0 === u.ppm)); if (ex.length !== 1) { nSkip++; continue; }
  if (EXE4[id]) { nSkip++; continue; } if (process.env.MUT === '2' && nU < 9 && u.cat !== 'char') { const m = nU % 3; if (m === 0) u.tt = 'swarm'; else if (m === 1) u.Sv = Math.max(2, (u.Sv || 5) - 1); else u.wizard = { level: 2 }; }
  const r = ex[0], o = parse(FAQBLK[id] ? block({ f: FAQBLK[id][0].replace(/^/, ''), l: FAQBLK[id][1] }) : block(r)); nU++; const cita = `${r.f}:${r.l}`;
  if (dump) dump.push(`${id}\t${cita}\t${o.ttRaw}\t${o.eq ?? ''}\tav=${o.av ?? ''}\tw=${o.wiz ?? ''}\tc=${o.champ}/${o.std}/${o.mus}\tSv=${u.Sv}\ttt=${u.tt}`);
  // 1) tipo de tropa
  if (o.tt && !/,/.test(o.ttRaw)) { nT++; const named = /named character/i.test(o.ttRaw), want = o.char || named ? 'char' : TTMAP[o.tt.replace(/\s*\(.*$/, '')]; const okc = (o.char || named) && (u.cat === 'char' || u.tt === 'char'); if (u.tt === 'char' || okc) { /* personaje: el motor no guarda el tipo base */ } else if (want && u.tt !== want) bad4(`TIPO ${id} «${u.name}» (${cita}): el libro da «${o.ttRaw}» (${want}) y el motor ${u.tt}`); else if (!want) bad4(`TIPO ${id}: tipo «${o.ttRaw}» sin traducción en el oráculo`); }
  // 2) armadura
  const sv = svBook(o); if (sv != null && u.Sv != null && (!o.multi || ARM_MAN[id])) { if (ARM_MAN[id]) sv.splice(0, sv.length, ARM_MAN[id][0]); nS++; if (!sv.includes(u.Sv)) bad4(`ARMADURA ${id} «${u.name}» (${cita}): equipo del libro «${o.av ? 'Armour Value ' + o.av + '+' : o.eq}»${o.sr && /scaly skin/i.test(o.sr) ? ' + Scaly Skin' : ''} → ${sv.join('/')}+ y el motor ${u.Sv}+`); }
  // 3) magia
  const multiRow = rows.filter((x) => x.f === r.f && Math.abs(x.l - r.l) <= 7).length > 1 || /upgraded to an? [^\n]*\(champion\)/i.test(o.txt || ''); // tablas de varias filas (jefe/sacerdote…) o mago que es el campeón: no se asigna por fila
  if (o.ttRaw && !multiRow) { nW++; const lvl = u.wizard?.level || 0, set = o.wiz || [0]; if (!set.includes(lvl)) bad4(`MAGIA ${id} «${u.name}» (${cita}): el libro da ${o.wiz ? 'mago de nivel ' + o.wiz.join('/') : 'sin magia'} y el motor ${lvl ? 'nivel ' + lvl : 'sin magia'}`); }
  // 4) mando: coste y disponibilidad
  if (u.cat !== 'char' && (o.champ != null || o.std != null || o.mus != null)) {
    const n = Math.max(u.min || 5, 5), c0 = unitCost(id, n, false, false, false), al = cmdAllowed(id);
    const eng = { champ: al.champ ? unitCost(id, n, false, false, true) - c0 : null, std: al.std ? unitCost(id, n, true, false, false) - c0 : null, mus: al.mus ? unitCost(id, n, false, true, false) - c0 : null };
    for (const k of ['champ', 'std', 'mus']) { nC++; if (o[k] !== eng[k]) bad4(`MANDO ${id} «${u.name}» (${cita}): ${k === 'champ' ? 'campeón' : k === 'std' ? 'portaestandarte' : 'músico'}: el libro da ${o[k] == null ? 'no disponible' : '+' + o[k]} y el motor ${eng[k] == null ? 'no disponible' : '+' + eng[k]}`); }
  }
}
if (dump) fs.writeFileSync(process.env.DUMP, dump.join('\n') + '\n');
console.log(`Oráculo 4: ${nU} unidades con fila única (${nSkip} omitidas por composición) · tipo de tropa ${nT} · armadura ${nS} · magia ${nW} · mando ${nC} comprobaciones · ${fallos} discrepancias`);
process.exitCode = fallos ? 1 : 0;
// ───── Comprobación de coherencia del Sv derivado: el Sv de una unidad a pie/caballería sin montura propia debe salir de arm + avOpt (el fallo que dio a Tropas Estatales, Guerreros y Barbaslargas el escudo gratis) ─────
{ const ARM = { none: 7, light: 6, heavy: 5, plate: 4 }; const EXE = { dw_royalwarriors_ga: 'Guerreros del Clan Real con grandes hachas: Sv 4+ con escudo (aj_dwarfs2.txt:1169 «Hand weapons, shields and heavy armour»); el escudo no se usa en combate con arma a dos manos (Core)' }; let nl = 0, ml = 0;
  for (const [id, u] of Object.entries(UNITS)) { if (!u.arm || u.Sv == null || u.mount || u.variantOf || ['heavyChar', 'lightChar', 'behemoth', 'monCreature'].includes(u.tt)) continue; nl++; const o = u.avOpt || {}, e = Math.max(2, Math.min(7, ARM[u.arm] - (o.shield || 0) - (o.barding || 0) - (o.hide || 0))); if (e !== u.Sv && !EXE[id]) { ml++; fallos++; console.log(`FALLO SV-DERIVADO ${id} «${u.name}»: arm ${u.arm} + ${JSON.stringify(o)} da ${e}+ y el Sv guardado es ${u.Sv}+`); } }
  console.log(`Coherencia del Sv derivado: ${nl} unidades sin montura propia, ${ml} incoherentes`); process.exitCode = fallos ? 1 : 0; }
