// Oráculo 5 — OPCIONES de cada unidad: los «+N points [per model|per unit]» del apartado «Options:» del libro frente a los costes de las opciones del motor (optList).
// Independiente del motor: solo lee el texto. Mismo emparejamiento por fila única (9 características + puntos) que los oráculos 3 y 4.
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
const EXE4 = { bm_ungor_bow: 'variante: el arco corto sustituye a los escudos (rh.txt:4114-4130)', bm_wmerc_hw: 'Mercenarios errantes (Battle March): no son las Tropas Estatales de fof.txt:2228 (mismo perfil)', bm_wmerc_sb: 'ídem', he_reavers_bow: 'variante con arcos: ver bloque de composición', br_cecil: 'personaje con Capa de piel de dragón (aj_bretonnia.txt:1234): la capa mejora la armadura' };
const ARM_MAN = { cd_wolfriders: [5, 'leg_chaosdwarfs.txt:366 «Hobgoblin Wolf Riders: Hand weapons, light armour and shields» (el Lobo Gigante no tiene piel acorazada)'] }; // compuestos montados: solo los que se han leído a mano (jinete+montura)
const { optList } = DATA;
const FAQBLK = { woc_marauders: ['new/faq_rh.txt', 300], woc_marauders_famb: ['new/faq_rh.txt', 300] };
const KW = [['additional hand weapon', /arma(s)? de mano adicional/i], ['great weapon', /arma(s)? a dos manos/i], ['halberd', /alabarda/i], ['lance', /^lanzas?\b(?! de empuje| arroj)|(?<!en vez de )lanza(s)? de caballer/i], ['light armour', /^armadura ligera/i], ['heavy armour', /armadura pesada/i], ['full plate', /armadura completa/i], ['flail', /mayal/i], ['longbow', /arco largo/i], ['crossbow', /^ballesta(s)?\b/i], ['pistol', /pistola(?!s)|^pareja|par de pistolas/i], ['shield', /^escudos?\b/i], ['thrusting spear', /lanza(s)? de empuje/i], ['javelin', /jabalina/i], ['throwing axe', /hacha(s)? arrojadiz/i]];
function optsBook(b) { // [{name, cost, unit}] de las viñetas de «Options:» (el nombre puede ocupar la línea anterior)
  const i = b.findIndex((x) => /Options:/.test(x)); if (i < 0) return null; const col = b[i].indexOf('Options:'); const out = []; let buf = '', mand = false;
  for (let k = i; k < b.length; k++) { if (k > i && /Special Rules:|Magic:|Troop Type:/.test(b[k] || '')) break; const t = (b[k] || '').slice(Math.max(0, col - 2)).replace(/\s{12,}.*/, '').replace(/^\s*Options:\s*/, ''); if (/^\s*•/.test(t)) mand = /must (take|be)/i.test(t) || /Or:?\s*$/.test(t); if (/^\s*[•\-–]/.test(t)) buf = ''; buf += ' ' + t.replace(/\.{3,}.*/, '').trim();
    const m = /\+\s?(\d+)\s*points?(?:\s*per\s*(model|unit))?/i.exec(t); if (m && mand && /^\s*[\-–]/.test(t)) { buf = ''; continue; } if (m) { out.push({ name: buf.replace(/\+.*/, '').replace(/^[\s•\-–]+/, '').trim(), cost: +m[1], unit: /unit/i.test(m[2] || '') }); buf = ''; } }
  return out;
}
// Unidades cuyo perfil comparte fila (y bloque de opciones) con otra unidad del libro: el emparejamiento por fila no da SU bloque, así que no se comparan (motivo en cada una)
const AMBIG = { woc_horsemen: 'faq_rh.txt:336-367 actualiza el perfil (Arcane Journal – Razing of Westerland, aj_westerland.txt:1809): escudos de serie, sin opciones de escudos ni jabalinas; el rh.txt:2896 está sustituido', woc_horsemen_amb: 'ídem', woc_horsemen_famb: 'ídem', orc_arrers: 'comparte la fila de Orcos (rh.txt:831) pero con arcos y sin armas adicionales', goblins_sk: 'comparte la fila de Goblins (rh.txt:878); la variante lleva otras armas', he_spearmen: 'fila de Guerreros Oscuros (leg_darkelves.txt:342): el bloque pertenece a los Guerreros Oscuros', he_spearmen_lc: 'ídem (Capa de león)', de_warriors: 'el bloque 342 mezcla Guerreros Oscuros y Ballesteros repetidores (otra unidad)', lm_skpriest: 'la fila 147 es del Jefe Skink; el Sacerdote Skink tiene otro bloque de opciones', road_wardens_p: 'variante con pistolas de los Guardacaminos: el libro da la ballesta por defecto' };
let nU = 0, nSkip = 0, nOk = 0, nKW = 0;
// Mutaciones de la autoprueba (mutaciones5.mjs): MUT5=<n> rompe UNA opción y el oráculo debe fallar
{ const cs = (id, oid, c) => { UNITS[id].opts.find((o) => o.id === oid).cost = c; }, rm = (id, oid) => { UNITS[id].opts = UNITS[id].opts.filter((o) => o.id !== oid); };
  const M = { 1: () => cs('woc_chosen', 'fp', 3), 2: () => cs('dw_runelord', 'fp', 4), 3: () => cs('dw_quarrellers', 'gw', 3), 4: () => cs('vc_blackknights', 'ln', 3), 5: () => cs('br_yeomen', 'la', 1), 6: () => cs('tk_necroknights', 'cgw', 4), 7: () => rm('bm_ungor', 'sp'), 8: () => cs('demigryph_knights', 'fp', 4), 9: () => cs('dw_rangers', 'ta', 0), 10: () => cs('woc_chosen_knights', 'ln', 3) };
  if (process.env.MUT5 && M[process.env.MUT5]) M[process.env.MUT5](); } const EXO5 = { 'de_beastmaster:lance': 'lanza de caballería solo montado: el motor la ofrece en las versiones montadas (leg_darkelves.txt:169)', 'br_yeoman_guard:halberd': '«Polearms +1» del libro = Alabardas de asta del motor; «Halberds» es gratis (aj_bretonnia.txt:1436-1438)', 'de_warriors:crossbow': 'las ballestas repetidoras son otra unidad del mismo bloque (leg_darkelves.txt:342)' };
for (const [id, u] of Object.entries(UNITS)) {
  if (u.variantOf || !u.faction || u.mount || u.cat === 'mach' || u.faction === 'ct' || SKIP.test(id) || EXENTOS[id] || EXE4[id] || AMBIG[id]) { nSkip++; continue; }
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const ex = pool.filter((r) => !diffs(st, r, u).length && (u.ppm == null || r.pts === u.ppm || r.pts0 === u.ppm)); if (ex.length !== 1) { nSkip++; continue; }
  const r = ex[0]; const bk = optsBook(FAQBLK[id] ? block({ f: FAQBLK[id][0], l: FAQBLK[id][1] }) : block(r)); nU++; const cita = `${r.f}:${r.l}`; if (!bk) { nOk++; continue; }
  const eng = optList(id).map((o) => ({ cost: o.cost, label: (o.label || '').replace(/\(.*?\)/g, '').trim() }));

  const SUFKW = { hb: 'halberd', ph: 'halberd', l: 'lance', gw: 'great weapon', sh: 'shield', sp: 'thrusting spear' };
  const varCost = (en) => [...new Set(Object.entries(UNITS).filter(([vid, vu]) => vid.startsWith(id + '_') && SUFKW[vid.slice(id.length + 1)] === en && vu.ppm != null && u.ppm != null && vu.ppm - u.ppm > 0).map(([, vu]) => vu.ppm - u.ppm))];
  let bad = 0;
  const cav = /Cav|char/i.test(u.tt || '') || u.cat === 'char';
  for (const [en, es0] of KW) {
    const es = en === 'lance' && !cav ? /(?<!en vez de )lanza(s)? de caballer/i : en === 'thrusting spear' && !cav ? /lanza(s)? de empuje|^lanzas?$/i : es0;
    const bc = [...new Set(bk.filter((x) => { const n = x.name.toLowerCase(); if (en === 'shield') return /(take|given|replace) (a |any |the )?shields?\b/.test(n) && !/armour|barding|replace shields/.test(n) || /^shields?\b/.test(n); if (en === 'light armour') return /light armour/.test(n) && !/replace light armour|heavy|full plate/.test(n); if (en === 'heavy armour') return /heavy armour/.test(n) && !/full plate/.test(n); if (en === 'lance') return /\blances?\b|cavalry spears?/.test(n) && !/appropriately mounted/.test(n); if (en === 'thrusting spear') return /thrusting spears?\b/.test(n); if (en === 'handgun') return n.includes(en) && !/repeater/.test(n); return n.includes(en); }).map((x) => x.cost))];
    let ec = [...new Set(eng.filter((o) => es.test(o.label) && o.cost > 0).map((o) => o.cost))]; if (!ec.length) ec = varCost(en);
    if (!bc.length && !ec.length) continue; nKW++;
    if (EXO5[id + ':' + en]) continue;
    if (JSON.stringify(bc.sort((a, b) => a - b)) !== JSON.stringify(ec.sort((a, b) => a - b))) { bad++; bad4(`OPCIONES ${id} «${u.name}» (${cita}) ${en}: libro +${bc.join('/') || '—'} · motor +${ec.join('/') || '—'}`); }
  }
  if (!bad) nOk++;
}
console.log(`Oráculo 5 (opciones): ${nU} unidades con fila única (${nSkip} omitidas) · ${nKW} opciones de arma/armadura comparadas · ${nOk} unidades sin discrepancias · ${fallos} discrepancias`);
process.exitCode = fallos ? 1 : 0;
