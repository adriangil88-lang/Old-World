// Oráculo 5 — OPCIONES de cada unidad: los «+N points [per model|per unit]» del apartado «Options:» del libro frente a los costes de las opciones del motor (optList).
// Independiente del motor: solo lee el texto. Mismo emparejamiento por fila única (9 características + puntos) que los oráculos 3 y 4.
// Oráculo 4 — EQUIPO, ARMADURA, TIPO DE TROPA, MAGIA y MANDO de cada unidad, calculados SOLO desde el bloque de texto del libro que sigue a la fila de perfil.
// Independiente del motor y de los oráculos anteriores: la armadura se calcula con la tabla del Core (Light 6+, Heavy 5+, Full plate 4+, sin armadura 7+; escudo, barding y Scaly Skin (X) −1 cada uno; mejor valor 2+) y se compara con el Sv del motor;
// ORÁCULO 7 (2ª auditoría independiente, reglas especiales): lee «Special Rules:» del libro para cada unidad emparejada y compara (a) los parámetros (X) —Regeneración, Pisotón, Impactos, Indomable, Resistencia mágica— y (b) en sentido inverso, cada regla que el motor da y que el libro no nombra. Respaldos admitidos y documentados en el código: regla «padre» (Nehekharan Undead, Daemonic…), voto/opción que la concede (Questing/Grail/Exile's Vow), errata «Add ‘X’ to the list of special rules» leída del texto, y «Emboscadores» de opciones/linajes. Mutaciones Y (Regeneración) y Z (Orden cerrado). Límite: unidades montadas y compuestas (u.mount) se auditan por el bloque de la montura en 6d; las reglas de unidades cuyo bloque no tiene «Special Rules:» legible no se comparan.
// el tipo de tropa con la tabla «Troop Type» del Core (p.«Troop Type Table»); el nivel de mago con «Level N Wizard»; el mando con «Upgrade one model to a champion/standard bearer/musician … +N points per unit» frente a unitCost del motor.
// El emparejamiento unidad↔fila es el del oráculo de perfiles (sin nombres: 9 características + puntos, fila ÚNICA en los libros de la facción).
import fs from 'fs';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, unitCost, cmdAllowed, ARROWS, hasBow } = DATA;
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
const KW = [['additional hand weapon', /arma(s)? de mano adicional/i], ['great weapon', /arma(s)? a dos manos/i], ['halberd', /alabarda/i], ['lance', /^lanzas?\b(?! de empuje| arroj)|(?<!en vez de )lanza(s)? de caballer/i], ['light armour', /^armadura ligera/i], ['heavy armour', /armadura pesada/i], ['full plate', /armadura completa/i], ['flail', /mayal|mangual/i], ['longbow', /arco largo/i], ['crossbow', /^ballesta(s)?\b(?! de repetici)/i], ['repeater crossbow', /^ballesta(s)? de repetici/i], ['pistol', /pistola(?!s)|^pareja de pistolas|par de pistolas/i], ['repeater handbow', /^arco de mano de repetici/i], ['brace of repeater handbows', /^pareja de arcos de mano de repetici/i], ['shield', /^escudos?\b/i], ['thrusting spear', /lanza(s)? de empuje/i], ['javelin', /jabalina/i], ['throwing axe', /hacha(s)? arrojadiz/i]];
function optsBook(b, sk) { // [{name, cost, unit}] de las viñetas de «Options:» (el nombre puede ocupar la línea anterior)
  const i = b.findIndex((x) => /Options:/.test(x)); if (i < 0) return null; const col = b[i].indexOf('Options:'); const out = []; let buf = '', mand = false, skp = false;
  for (let k = i; k < b.length; k++) { if (k > i && /Special Rules:|Magic:|Troop Type:/.test(b[k] || '')) break; const t = (b[k] || '').slice(Math.max(0, col - 2)).replace(/\s{12,}.*/, '').replace(/^\s*Options:\s*/, ''); if (/^\s*•/.test(t)) skp = !!(sk && sk.test(t)); if (skp) { buf = ''; continue; } if (/^\s*•/.test(t)) mand = /must (take|be)/i.test(t) || /Or:?\s*$/.test(t); if (/^\s*[•\-–]/.test(t)) buf = ''; buf += ' ' + t.replace(/\.{3,}.*/, '').trim();
    const m = /\+\s?(\d+)\s*points?(?:\s*per\s*(model|unit))?/i.exec(t); if (m && mand && /^\s*[\-–]/.test(t)) { buf = ''; continue; } if (m) { out.push({ name: buf.replace(/\+.*/, '').replace(/^[\s•\-–]+/, '').trim(), cost: +m[1], unit: /unit/i.test(m[2] || '') }); buf = ''; } else if (/\.{3,}/.test(t)) buf = ''; }
  return out;
}
// Unidades cuyo perfil comparte fila (y bloque de opciones) con otra unidad del libro: el emparejamiento por fila no da SU bloque, así que no se comparan (motivo en cada una)
const AMBIG = { woc_horsemen: 'faq_rh.txt:336-367 actualiza el perfil (Arcane Journal – Razing of Westerland, aj_westerland.txt:1809): escudos de serie, sin opciones de escudos ni jabalinas; el rh.txt:2896 está sustituido', woc_horsemen_amb: 'ídem', woc_horsemen_famb: 'ídem', orc_arrers: 'comparte la fila de Orcos (rh.txt:831) pero con arcos y sin armas adicionales', goblins_sk: 'comparte la fila de Goblins (rh.txt:878); la variante lleva otras armas', he_spearmen: 'fila de Guerreros Oscuros (leg_darkelves.txt:342): el bloque pertenece a los Guerreros Oscuros', he_spearmen_lc: 'ídem (Capa de león)', de_warriors: 'el bloque 342 mezcla Guerreros Oscuros y Ballesteros repetidores (otra unidad)', lm_skpriest: 'la fila 147 es del Jefe Skink; el Sacerdote Skink tiene otro bloque de opciones', road_wardens_p: 'variante con pistolas de los Guardacaminos: el libro da la ballesta por defecto' };
let nU = 0, nSkip = 0, nOk = 0, nKW = 0;
// Mutaciones de la autoprueba (mutaciones5.mjs): MUT5=<n> rompe UNA opción y el oráculo debe fallar
{ const cs = (id, oid, c) => { UNITS[id].opts.find((o) => o.id === oid).cost = c; }, rm = (id, oid) => { UNITS[id].opts = UNITS[id].opts.filter((o) => o.id !== oid); };
  const M = { 1: () => cs('woc_chosen', 'fp', 3), 2: () => cs('dw_runelord', 'fp', 4), 3: () => cs('dw_quarrellers', 'gw', 3), 4: () => cs('vc_blackknights', 'ln', 3), 5: () => cs('br_yeomen', 'la', 1), 6: () => cs('tk_necroknights', 'cgw', 4), 7: () => rm('bm_ungor', 'sp'), 8: () => cs('demigryph_knights', 'fp', 4), 9: () => cs('dw_rangers', 'ta', 0), 10: () => cs('woc_chosen_knights', 'ln', 3) };
  if (process.env.MUT5 && M[process.env.MUT5]) M[process.env.MUT5](); } const EXO5 = { 'de_beastmaster:lance': 'lanza de caballería solo montado: el motor la ofrece en las versiones montadas (leg_darkelves.txt:169)', 'br_yeoman_guard:halberd': '«Polearms +1» del libro = Alabardas de asta del motor; «Halberds» es gratis (aj_bretonnia.txt:1436-1438)', 'woc_horsemen:shield': 'faq_rh.txt:336-367 actualiza el perfil de los Jinetes Bárbaros (Arcane Journal – Razing of Westerland, aj_westerland.txt:1809 «Hand weapons, light armour and shields»): escudos de serie, sin opción de escudos', 'woc_horsemen:javelin': 'ídem: la FAQ del perfil no deja jabalinas (faq_rh.txt:336-367)',
  'woc_horsemen_amb:shield': 'ídem', 'woc_horsemen_amb:javelin': 'ídem', 'woc_horsemen_famb:shield': 'ídem', 'woc_horsemen_famb:javelin': 'ídem',
  'bm_ungor_bow:thrusting spear': 'rh.txt:4114-4128: «Or: May replace shields with shortbows» — los arcos cortos son la alternativa excluyente a las lanzas de empuje/arrojadizas', 'bm_ungor_bow_amb:thrusting spear': 'ídem',
  'lm_skirmishers:javelin': 'la opción «Cerbatanas en vez de jabalinas y escudos» (+1) es el «Blowpipes +1» del libro; «Javelins and shields» es gratis (leg_lizardmen.txt:300-302)',
  'road_wardens_p:pistol': 'es la versión con pistolas (aj_empire.txt:1327 «replace crossbows with braces of pistols +1»): el +1 ya está en su precio base' };
// Unidades cuyo perfil comparte fila con otra del libro (varias unidades en un mismo bloque): se fija a mano el bloque del libro y qué viñetas son de OTRA unidad del mismo bloque
const BLK5 = {
  emp_archers: ['fof.txt', 2343], br_squires: ['fof.txt', 3626], dw_warriors: ['fof.txt', 673], dw_warriors_gw: ['fof.txt', 673],
  he_spearmen: ['fof.txt', 6294, /Elven Archers/], he_spearmen_lc: ['fof.txt', 6294, /Elven Archers/], he_spearmen_mc: ['fof.txt', 6294, /Elven Archers/], he_spearmen_lcmc: ['fof.txt', 6294, /Elven Archers/],
  he_archers: ['fof.txt', 6294, /Elven Spearmen/], he_archers_lc: ['fof.txt', 6294, /Elven Spearmen/],
  de_warriors: ['new/leg_darkelves.txt', 341, /Repeater Crossbowmen/],
  he_prince: ['fof.txt', 6058], he_prince_h: ['fof.txt', 6058], he_prince_griffon: ['fof.txt', 6058], he_prince_moon: ['fof.txt', 6058], he_prince_star: ['fof.txt', 6058], he_prince_sun: ['fof.txt', 6058], he_prince_tiranoc: ['fof.txt', 6058], he_noble: ['fof.txt', 6058], he_noble_eagle: ['fof.txt', 6058], he_noble_griffon: ['fof.txt', 6058], he_noble_sun: ['fof.txt', 6058], he_noble_tiranoc: ['fof.txt', 6058], he_noble_h: ['fof.txt', 6058],
  tk_horse_archers: ['rh.txt', 5888], tk_horse_archers_cr: ['rh.txt', 5888], tk_horse_archers_mo: ['rh.txt', 5888],
  emp_grandmaster: ['fof.txt', 1895], emp_chaptermaster: ['fof.txt', 1895], br_duke: ['fof.txt', 3362], br_baron: ['fof.txt', 3362], br_paladin: ['fof.txt', 3362], br_duke_hippo: ['fof.txt', 3362], br_baron_pegasus: ['fof.txt', 3362], br_duke_peg: ['fof.txt', 3362], br_duke_rpeg: ['fof.txt', 3362], br_baron_peg: ['fof.txt', 3362], br_baron_hippo: ['fof.txt', 3362], br_paladin_peg: ['fof.txt', 3362], br_paladin_rpeg: ['fof.txt', 3362], dm_prince: ['new/leg_daemons.txt', 939], ok_slaughter_cauldron: ['new/leg_ogres.txt', 135], dw_slayers_g: ['fof.txt', 1067], vc_corpsecart: ['new/leg_vampires.txt', 775], steam_tank: ['fof.txt', 2740], emp_general_griffon: ['fof.txt', 1799], emp_general_igriffon: ['fof.txt', 1799],
  bm_ghorgon: ['rh.txt', 4708], cd_blackorcs: ['rh.txt', 786], cd_blackboss: ['rh.txt', 356], wolf_riders_amb_hp: ['rh.txt', 1261],
  de_crossbows: ['new/leg_darkelves.txt', 346, /Dark Elf Warriors/], lm_skpriest: ['new/leg_lizardmen.txt', 147, /A Skink Chief may/], lm_skpriest_ancient: ['new/leg_lizardmen.txt', 147, /A Skink Chief may/], bm_ungor_amb: ['rh.txt', 4114], road_wardens: ['aj_empire.txt', 1319], road_wardens_p: ['aj_empire.txt', 1319],
};
const LEG = [], HID = [], NOROW = [], AMBL = []; let nLeg = 0, nHid = 0;
for (const [id, u] of Object.entries(UNITS)) {
  if (!u.faction || SKIP.test(id)) continue;
  // Unidades antiguas con equipo fijo: normEntry las convierte en «unidad base + opciones» (legacy:{to,opts}); se comprueba que el destino y cada opción existen y se compara la base
  if (u.legacy) { nLeg++; const t = UNITS[u.legacy.to]; for (const o of u.legacy.opts || []) if (!t || !(t.opts || []).some((x) => x.id === o)) { fallos++; console.log(`FALLO LEGACY ${id}: la opción «${o}» no existe en ${u.legacy.to}`); } continue; }
  if (u.hidden || u.list === '_none') { nHid++; continue; } if (/^(rc_|imp_ogres$|orc_ogre_bulls$|dw_impmerc)/.test(id)) continue; // los de la web Renegade/Dogs of War se comprueban en 5b // no se ofrece en el editor de ejércitos
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  let r, bk, cita, viaBase = null, multi = null;
  if (BLK5[id]) { const [f, l, sk] = BLK5[id]; r = { f, l }; bk = optsBook(block(r), sk); cita = `${f}:${l}`; }
  else {
    // fof.txt: Elfos Silvanos < línea 5900 · Altos Elfos ≥ 5900
    const FILEONLY5 = { de: ['new/leg_darkelves.txt'], lm: ['new/leg_lizardmen.txt'], vc: ['new/leg_vampires.txt'], sk: ['new/leg_skaven.txt'], dm: ['new/leg_daemons.txt'], ok: ['new/leg_ogres.txt'], cd: ['new/leg_chaosdwarfs.txt'], he: ['fof.txt', 'new/aj_highelves.txt'] }; // libros propios de cada facción: evita emparejar con filas idénticas de otra (Altos Elfos ↔ Elfos Oscuros)
    const exact = (uu) => { const s2 = NM.map((k) => uu[k] || 0); let pl = FF[uu.faction]?.size ? rows.filter((r) => FF[uu.faction].has(r.f)) : rows; if (FILEONLY5[uu.faction]) pl = pl.filter((r) => FILEONLY5[uu.faction].includes(r.f)); if (uu.faction === 'he') pl = pl.filter((r) => r.f !== 'fof.txt' || r.l >= 5900); return pl.filter((x) => !diffs(s2, x, uu).length && (uu.ppm == null || x.pts === uu.ppm || x.pts0 === uu.ppm)); };
    let ex = exact(u), via = ''; for (let p = id; !ex.length && p.includes('_');) { p = p.slice(0, p.lastIndexOf('_')); const bu = UNITS[p]; if (bu && bu.faction === u.faction && !bu.legacy && bu.cat === u.cat && (bu.cat === 'char' || (!/chariot|_cc$|_sons$|_em$|_shield$|_bb$/.test(id) && /_(amb|famb|gw|hb|ph|l|sh|sp|sk|mc|lc|lcmc|mo|ca|p|w1|w2)$/.test(id)))) { ex = exact(bu); if (ex.length) { via = ` (vía ${p})`; viaBase = bu; } } } if (!ex.length) { NOROW.push(id); nSkip++; continue; }
    const fq = FAQBLK[id] || (viaBase && FAQBLK[viaBase.id]); const bks = ex.map((x) => optsBook(fq ? block({ f: fq[0], l: fq[1] }) : block(x))); const sg = (b) => JSON.stringify(b && b.map((x) => x.cost).sort((a, c) => a - c));
    if (new Set(bks.map(sg)).size > 1) { AMBL.push(id); multi = bks.map((b, i) => ({ b, cita: `${ex[i].f}:${ex[i].l}` })); }
    r = ex[0]; bk = bks[0]; cita = `${r.f}:${r.l}${via}`;
  }
  nU++; if (!bk) { (globalThis.CMP6 ||= []).push({ id, u, r, viaBase }); nOk++; continue; }
  const eng = optList(id).map((o) => ({ cost: o.cost, label: (o.label || '').replace(/\(.*?\)/g, '').trim() }));

  const SUFKW = { hb: 'halberd', ph: 'halberd', l: 'lance', gw: 'great weapon', sh: 'shield', sp: 'thrusting spear', p: 'pistol' };
  const varCost = (en) => [...new Set(Object.entries(UNITS).filter(([vid, vu]) => vid.startsWith(id + '_') && SUFKW[vid.slice(id.length + 1)] === en && vu.ppm != null && u.ppm != null && vu.ppm - u.ppm > 0 && !vu.legacy).map(([, vu]) => vu.ppm - u.ppm))];
  const cmpBk = (bk, cita) => { const res = []; let nk = 0;
  const cav = /Cav|char/i.test(u.tt || '') || u.cat === 'char';
  for (const [en, es0] of KW) {
    const es = en === 'lance' && !cav ? /(?<!en vez de )lanza(s)? de caballer/i : en === 'thrusting spear' && !cav ? /lanza(s)? de empuje|^lanzas?$/i : es0;
    // Core «Lance»: modelos de tipo ‘cavalry’ o ‘monster’ (FAQ Core p.215); «Cavalry spear»: ‘cavalry’, ‘monster’ o ‘chariot’
    const bc = [...new Set(bk.filter((x) => { const n = x.name.toLowerCase(); if (en === 'shield') return /(take|given|replace) (a |any |the )?shields?\b/.test(n) && !/armour|barding|replace shields/.test(n) || /^shields?\b/.test(n); if (en === 'light armour') return /light armour/.test(n) && !/replace light armour|heavy|full plate/.test(n); if (en === 'heavy armour') return /heavy armour/.test(n) && !/full plate/.test(n); if (en === 'lance') { if (!/\blances?\b|cavalry spears?/.test(n) || /replace (their |the )?(lances?|cavalry spears?)/.test(n)) return false; if (!/appropriately mounted|if mounted/.test(n)) return true; const tt = u.tt || ''; return /\blance/.test(n) ? (u.mount ? !/Char$/.test(tt) : /Cav$/.test(tt)) : (u.mount ? true : /Cav$|Char$/.test(tt)); } if (en === 'thrusting spear') return /thrusting spears?\b/.test(n); if (en === 'handgun') return n.includes(en) && !/repeater/.test(n); if (en === 'crossbow') return /crossbows?\b(?!men)/.test(n) && !/replace (their |the )?crossbows?|repeater/.test(n); if (en === 'repeater crossbow') return /repeater crossbows?\b(?!men)/.test(n); if (en === 'repeater handbow') return /repeater handbow/.test(n) && !/brace/.test(n); if (en === 'brace of repeater handbows') return /brace of repeater handbows/.test(n); return n.includes(en); }).map((x) => x.cost))];
    let ec = [...new Set([...eng.filter((o) => es.test(o.label) && o.cost > 0).map((o) => o.cost), ...varCost(en)])];
    if (viaBase && SUFKW[id.slice(viaBase.id.length + 1)] === en) { if (bc.length) { nk++; const d = u.ppm - viaBase.ppm; if (!bc.includes(d)) { res.push(`OPCIONES ${id} «${u.name}» (${cita}) ${en} incluido en el precio de la variante: libro +${bc.join('/')} · variante +${d}`); } } continue; }
    if (!bc.length && !ec.length) continue; nk++;
    if (EXO5[id + ':' + en]) continue;
    if (JSON.stringify(bc.sort((a, b) => a - b)) !== JSON.stringify(ec.sort((a, b) => a - b))) { if (process.env.DUMP5 && !ec.length) (globalThis.DUMP ||= []).push({ id, fam: en, costs: bc, pairs: bk.filter((x) => /lance|cavalry spear/i.test(x.name)).map((x) => [x.name, x.cost]), names: bk.filter((x) => bc.includes(x.cost) && (es0.test(x.name.toLowerCase()) || x.name.toLowerCase().includes(en) || /lance|cavalry spear/i.test(x.name))).map((x) => x.name) }); res.push(`OPCIONES ${id} «${u.name}» (${cita}) ${en}: libro +${bc.join('/') || '—'} · motor +${ec.join('/') || '—'}`); }
  }
  return { res, nk }; };
  if (!bk && multi) bk = (multi.find((m) => m.b) || {}).b; if (!bk) { (globalThis.CMP6 ||= []).push({ id, u, r, viaBase }); nOk++; continue; }
  let out = cmpBk(bk, cita); if (multi) for (const m of multi) { if (!m.b) continue; const o2 = cmpBk(m.b, m.cita); if (!o2.res.length) { out = o2; break; } }
  (globalThis.CMP5 ||= []).push({ id, u, bk: out.bkUsed || bk, cita, r, viaBase }); (globalThis.CMP6 ||= []).push({ id, u, r, viaBase }); nKW += out.nk; for (const m of out.res) bad4(m); if (!out.res.length) nOk++;
}

// ───── 5b · Unidades de la web de Renegade Crowns / Dogs of War (new/renegade_web.txt): «Options: … +N» frente a las opciones del motor ─────
{
  const SRC = [['new/renegade_web.txt', /^-{20,}/], ['new/web_v910.txt', /^## \[/], ['new/web_v911.txt', /^## \[/]];
  const WL = Object.fromEntries(SRC.map(([f]) => [f, fs.readFileSync(R + f, 'utf8').split('\n')]));
  const FW = [['great weapon', /great weapons?|arma a dos manos/, /arma(s)? a dos manos/i], ['halberd', /halberds?/, /alabarda/i], ['lance', /\blances?\b|cavalry spears?|\blanza|appropriately mounted/, /^lanzas? de caballer|^lanzas?\b(?! de empuje)/i], ['thrusting spear', /thrusting spears?/, /lanzas? de empuje/i], ['crossbow', /crossbows?/, /ballesta/i], ['handgun', /handguns?/, /arcabu[cz](es)?\b(?! lanz)/i], ['brace of pistols', /brace of pistols/, /par de pistolas/i], ['pistol', /^(ranged[^)]*\)?:?\s*)?pistol/, /^pistolas?\b(?! ogra)/i], ['shield', /shields?|escudo/, /^escudos?\b/i], ['full plate', /full plate/, /armadura completa/i], ['heavy armour', /heavy armour|\bpesada|armadura pesada/, /armadura pesada/i], ['light armour', /light armour|armadura ligera/, /armadura ligera/i], ['additional hand weapon', /additional hand weapons?|arma (de mano )?adicional/, /arma(s)? de mano adicional/i], ['morning star', /morning star/, /lucero/i], ['warbow', /warbows?/, /arco(s)? de guerra/i], ['shortbow', /shortbows?/, /arcos? cortos?/i], ['blunderbuss', /blunderbuss/, /trabuco/i], ['flail', /flail|mangual/, /mayal|mangual/i], ['ironfist', /ironfist/, /pu\u00f1o de hierro/i], ['light cannon', /light cannon/, /ca\u00f1\u00f3n ligero/i], ['ogre pistol', /ogre pistol/, /pistola ogra/i]];
  const SEC = { 'renegade-captain': ['rc_prince', 'rc_prince_h', 'rc_captain', 'rc_captain_h'], 'outcast-wizard': ['rc_wizard1', 'rc_wizard1_h', 'rc_wizard2', 'rc_wizard2_h', 'rc_wizard3', 'rc_wizard3_h'], 'veteran-sellswords': ['rc_vsellswords', 'rc_vsellswords_ph'], 'sellsword-infantry': ['rc_sellswords', 'rc_sellswords_ph'], 'freeblade-knights': ['rc_freeblades'], 'hireling-outriders': ['rc_outriders'], 'veteran-freeblades': ['rc_vfreeblades'], 'border-princes-brigands': ['rc_brigands'], 'badlands-ogre-bulls': ['orc_ogre_bulls'], 'imperial-dwarf-mercenaries': ['dw_impmerc'], 'imperial-ogres': ['imp_ogres'], 'cult-magister': ['woc_magister'], 'champion-of-ruin': ['woc_champion_ruin', 'woc_champion_ruin_steed', 'woc_champion_ruin_daemon', 'woc_champion_ruin_dragon', 'woc_champion_ruin_chariot'], 'chieftain-of-ruin': ['bm_chieftain_ruin', 'bm_chieftain_ruin_tusk'] };
  const VARSUF = { gw: 'great weapon', sp: 'thrusting spear', xb: 'crossbow', hg: 'handgun' };
  let nW = 0, nWk = 0;
  for (const [slug, ids] of Object.entries(SEC)) {
    let W, endRx, fW; for (const [f, e] of SRC) { const i = WL[f].findIndex((x) => x.includes('/unit/' + slug)); if (i >= 0) { W = WL[f]; endRx = e; fW = f; break; } } if (!W) { fallos++; console.log('FALLO WEB sección no encontrada', slug); continue; }
    const i0 = W.findIndex((x) => x.includes('/unit/' + slug)); let i1 = i0 + 1; while (i1 < W.length && !endRx.test(W[i1])) i1++;
    const txt = W.slice(i0, i1).join('\n'); const oi = txt.search(/Options:|Required \(|Optional:|Opciones:/); const body = oi < 0 ? '' : txt.slice(oi).split(/Special rules:|Dogs of War:|Paraphrase|Reglas:|Montura:/)[0].replace(/[«»]/g, '').replace(/\[ANOMALY[^\]]*\]/g, (m) => /full plate/.test(m) ? ' full plate +4 ' : ' ');
    const bw = {}; const add = (nm, c) => { const n = nm.toLowerCase().trim(); for (const [fam, re] of FW) if (re.test(n)) { (bw[fam] ||= new Set()).add(c); if (/if mounted|appropriately mounted/.test(n)) (bw.__mounted ||= new Set()).add(fam); return; } };
    for (const m of body.matchAll(/(?:take|taking|MUST take)\s+([^()+;]+?)\s*\(\+(\d+) per model\)/gi)) for (const nm of m[1].split(/ or |, /)) add(nm, +m[2]);
    for (const m of body.matchAll(/([A-Za-z][A-Za-z' ]{2,34}?)\s*(?:\(|instead of light )?\)?\s*\+(\d+)/g)) add(m[1].replace(/^.*(?::|;|,|\.|\bone of|\(one\)|instead of light| to)\s+/, ''), +m[2]);
    for (const id of ids) {
      const u = UNITS[id]; if (!u) { fallos++; console.log('FALLO WEB unidad inexistente', id); continue; }
      const vars = Object.entries(UNITS).filter(([vid]) => vid.startsWith(id + '_') && VARSUF[vid.slice(id.length + 1)]);
      const eng = optList(id).filter((o) => o.cost > 0 && !/^(Origen infame|Proscrito|Caballeros Proscritos|Duelista)/.test(o.label || '')).map((o) => ({ cost: o.cost, label: (o.label || '').replace(/\(.*?\)/g, '').trim() }));
      const mounted = !!(u.mount || /_h$/.test(id) || u.cat === 'cav'); nW++; let bad = 0;
      for (const [fam, , es] of FW) {
        if (fam === 'lance' && !mounted && bw.__mounted?.has('lance') && bw.lance?.size === 1) continue;
        const bc = [...(bw[fam] || [])]; const ec = new Set(eng.filter((o) => es.test(o.label)).map((o) => o.cost)); for (const [vid, vu] of vars) if (VARSUF[vid.slice(id.length + 1)] === fam && vu.ppm > u.ppm) ec.add(vu.ppm - u.ppm);
        if (!bc.length && !ec.size) continue; nWk++;
        if (JSON.stringify(bc.sort((a, b) => a - b)) !== JSON.stringify([...ec].sort((a, b) => a - b))) { fallos++; if (fallos <= MAXF) console.log(`FALLO OPCIONES(web) ${id} «${u.name}» (${fW}:${i0 + 1}) ${fam}: libro +${bc.join('/') || '—'} · motor +${[...ec].join('/') || '—'}`); bad++; }
      }
    }
  }
  console.log(`Oráculo 5b (web Renegade/Dogs of War): ${nW} unidades · ${nWk} opciones comparadas`);
}


// ───── 5c · Unidades SIN texto utilizable: Catai (PDF de imagen, sin capa de texto) y Carro de Orcos Negros (compartía bloque con el Carro de Orcos) ─────
// Tabla leída A MANO de las páginas del PDF «Arcane Journal – Armies of Grand Cathay» (pág. libro 30 Maestros de la Puerta, 31 Magistrados, 29 Shugengan; web_v911.txt W11-LEVY/HAIL/CRANE/ASTRO)
// y de aj_orcs.txt:1160-1172 (Black Orc Boar Chariots). Valor = coste de cada opción que el motor debe ofrecer (o de variante/objeto).
{
  const T = [
    ['ct_gatemaster', 'Maestro de la Puerta: espada celestial +6', [6]], ['ct_gatekeeper', 'Guardián: espada celestial +6', [6]],
    ['ct_gatemaster_horse', 'Maestro a caballo: espada +6 · lanza cathayana +4 · Caballo cathayano +16 (96−80)', [6, 4], 16, 'ct_gatemaster'],
    ['ct_gatekeeper_horse', 'Guardián a caballo: espada +6 · lanza +4 · Caballo +16 (61−45)', [6, 4], 16, 'ct_gatekeeper'],
    ['ct_shugengan', 'Señor Shugengan: espada +6 · lanza +4 · pistola de fuego de dragón +4 · armadura pesada +4 · nivel 3 +30 · nivel 4 +60', [6, 4, 4, 4, 30, 60]],
    ['ct_shugengan_gen', 'General Shugengan: espada +6 · lanza +4 · pistola +4 · armadura pesada +4 · nivel 2 +30', [6, 4, 4, 4, 30]],
    ['ct_levy', 'Leva Campesina (lanzas): armadura ligera +1 · Emboscadores +1', [1, 1]], ['ct_levy_bow', 'Leva Campesina (arcos): armadura ligera +1 · Emboscadores +1 (Escaramuzadores gratis)', [1, 1]],
    ['ct_ironhail', 'Fusileros Granizo de Hierro: bombas de pólvora +2', [2]], ['ct_crane', 'Artilleros Grulla: Emboscadores +1 · Movimiento de reserva +2', [1, 2]],
    ['black_chariot', 'Carro de Orcos Negros: tripulación (arma adicional +1 c/u =2 · adicional+dos manos =3 · dos manos c/u =4)', [2, 3, 4]],
  ];
  let n5c = 0, b5c = 0;
  for (const [id, desc, costs, mount, baseId] of T) {
    const u = UNITS[id]; n5c++;
    if (!u) { fallos++; console.log('FALLO 5c unidad inexistente', id); continue; }
    const ec = optList(id).filter((o) => o.cost > 0).map((o) => o.cost).sort((a, b) => a - b), bc = [...costs].sort((a, b) => a - b);
    const okO = bc.every((c) => { const i = ec.indexOf(c); if (i < 0) return false; ec.splice(i, 1); return true; });
    let okM = true; if (mount) okM = (u.ppm - UNITS[baseId].ppm) === mount;
    if (!okO || !okM) { b5c++; fallos++; console.log(`FALLO 5c ${id}: ${desc} · motor ${JSON.stringify(optList(id).map((o) => o.id + ':' + o.cost))}${mount ? ' · Δppm ' + (u.ppm - UNITS[baseId].ppm) : ''}`); }
  }
  // estandarte del carro de Orcos Negros +10
  { const d = DATA.unitCost('black_chariot', 1, true) - DATA.unitCost('black_chariot', 1, false); n5c++; if (d !== 10) { b5c++; fallos++; console.log(`FALLO 5c black_chariot: estandarte +10 (aj_orcs.txt:1172) · motor +${d}`); } }
  console.log(`Oráculo 5c (Catai e imagen/sin bloque propio): ${n5c} unidades · ${b5c} discrepancias`);
}

// ───── 5d · TODAS las opciones con coste del libro (no solo armas/armadura): el número de opciones de cada coste del libro debe existir en el motor ─────
{
  const CMD = /upgrade one|champion|standard bearer|musician|magic (items?|standard|banner)|purchase|runes?|up to a total|talisman|enchanted|arcane item|see page|\bspell|lore\b|wizard|level \d|mounted|be mounted|mount\b|warhorse|steed|barded|barding|special rule|per 1,000|0-1|replace the|replace .*special rule|ambushers|scouts|vanguard|skirmishers|veteran|drilled|stubborn|mark of|cult|chaos/i; // mando, objetos, magia, monturas y reglas especiales tienen sus propios oráculos (2-4) o dependen de la lista
  // EXENCIONES documentadas de 5d: la opción existe en el motor por otra vía, o el libro la reserva a otra unidad/fila.
  const EX5D = [
    [/^we_/, /Arcane bodkins|Hagbane tips|Swiftshiver shards|Moonfire shot|Trueflight arrows|Additional hand weapon/i, 'flechas encantadas: comprobadas en 5e (tabla ARROWS); arma de mano adicional ya en opts'],
    [/^(he_|we_)/, /Arcane bodkins|Hagbane tips|Swiftshiver shards|Moonfire shot|Trueflight arrows/i, 'flechas encantadas: 5e'],
    [/^br_duke/, /Questing Vow|Grail Vow/i, 'fof.txt:3378 "A Baron or Paladin may replace the Knight’s Vow": el Duque ya tiene el Voto del Grial de serie'],
    [/^(dw_king|dw_thane)/, /Oathstone|Shieldbearers/i, 'Piedra de juramento = objeto dw_oathstone (+15); Escoltas de escudo = variante dw_king_shield (+62 = +60 escoltas +2 escudo)'],
    [/^(dw_runelord|dw_runesmith)/, /Oathstone/i, 'Piedra de juramento = objeto dw_oathstone (+15)'],
    [/^dw_slayers/, /Giant Slayers/i, 'Matagigantes = variante dw_slayers_g (+7)'],
    [/^dw_miners/, /blasting/i, 'Errata web_v907 (Page 26 Miners): cargas de demolición +1 por modelo, no +2 (data.js:7601)'],
    [/^(crossbowmen|handgunners)$/, /replace crossbows|light armour/i, 'cambiar ballestas por arcabuces = unidad handgunners (+1); armadura ligera = opción la'],
    [/^bm_ungor_bow/, /Thrusting spears|Throwing spears/i, 'alternativa "Or: shortbows" del libro (EXO5)'],
    [/^(de_corsairs)$/, /Any unit of/i, 'fila compartida con Guerreros Oscuros/Ballesteros de Repetición; cada uno tiene sus opciones'],
    [/^de_beastmaster$/, /cavalry spear|shield/i, 'lanza de caballería solo si monta (variantes de montura, ver LN5); escudo +2 = sh'],
    [/^squig_hoppers$/, /Cavalry spears|Shortbows|Light armour/i, 'cs y la modelados; el arco corto no existe en la fila de Saltagarrapatos (fila Bounder Squigs)'],
    [/^we_waystalker$/, /Moonfire shot|Trueflight arrows|additional hand weapon|light armour/i, 'flechas: 5e; arma adicional y armadura ligera ya en opts (we_waystalker 2× +3)'],
    [/^bm_primalhounds$/, /Any unit may/i, 'Ungor Ravager +7 = unidad aliada incluida en la lista, no opción de equipo'],
  ];
  let nEx = 0, nVar = 0;
  let nU5 = 0, nB = 0, nM = 0; const seen = new Set();
  for (const { id, u, bk, cita } of globalThis.CMP5 || []) {
    if (seen.has(id) || !bk) continue; seen.add(id); nU5++;
    const bc = bk.filter((x) => !CMD.test(x.name) && x.cost > 0 && !/^\s*$/.test(x.name)).map((x) => x.cost);
    const ec = optList(id).filter((o) => o.cost > 0).map((o) => o.cost);
    const cnt = (a) => a.reduce((m, c) => (m[c] = (m[c] || 0) + 1, m), {});
    const cb = cnt(bc), ce = cnt(ec); nB += bc.length;
    // coste cubierto por una variante de la unidad (montura, caldero, escoltas, reliquia…): diferencia de ppm o extraCost
    const vc = new Set(); if (u.extraCost) vc.add(u.extraCost);
    const sib = Object.entries(UNITS).filter(([k, v]) => v.faction === u.faction && !v.legacy && (k === id || k.startsWith(id + '_') || id.startsWith(k + '_') || k.split('_').slice(0, 2).join('_') === id.split('_').slice(0, 2).join('_') || k.startsWith(id.slice(0, 11)) || id.startsWith(k.slice(0, 11)))).map(([, v]) => v);
    for (const a of sib) { if (a.extraCost) vc.add(a.extraCost); for (const b of sib) { const d = Math.abs((a.ppm || 0) - (b.ppm || 0)); if (d > 0) vc.add(d); } }
    for (const [c, n] of Object.entries(cb)) if ((ce[c] || 0) < n) {
      const names = bk.filter((x) => x.cost == c && !CMD.test(x.name)).map((x) => x.name);
      const ex = EX5D.find(([ri, rn]) => ri.test(id) && names.every((nm) => rn.test(nm)));
      if (ex) { nEx++; continue; }
      if ((ce[c] || 0) + (vc.has(+c) ? n : 0) >= n) { nVar++; continue; }
      nM++; fallos++; bad4(`5d ${id} (${cita}) libro ${n}× +${c} · motor ${ce[c] || 0}×  [${names.map((x) => x.slice(0, 40)).join(' | ')}]`);
    }
  }
  console.log(`Oráculo 5d (todas las opciones con coste): ${nU5} unidades · ${nB} opciones del libro · ${nM} sin equivalente en el motor (${nEx} con exención documentada · ${nVar} cubiertas por una variante de la unidad)`);
}

// ───── 5e · Flechas encantadas de los Elfos Silvanos (Arcane bodkins, Hagbane tips, Moonfire shot, Swiftshiver shards, Trueflight arrows): coste y quién puede llevarlas ─────
{
  const AK = { 'arcane bodkins': 'bodkin', 'hagbane tips': 'hag', 'moonfire shot': 'moon', 'swiftshiver shards': 'swift', 'trueflight arrows': 'true' };
  let nA = 0, nAu = 0, bad = 0; const seen = new Set();
  for (const { id, u, bk, cita } of globalThis.CMP5 || []) {
    if (seen.has(id) || !bk) continue; seen.add(id);
    const ar = bk.filter((x) => AK[x.name.toLowerCase().replace(/^[\s\-–•]+/, '').replace(/\s*\(.*$/, '').trim()]); const offered = ar.length > 0;
    if (u.faction !== 'wood' && !offered) continue;
    if (!ARROWS) continue; nAu++;
    for (const x of ar) { const k = AK[x.name.toLowerCase().replace(/^[\s\-–•]+/, '').replace(/\s*\(.*$/, '').trim()], a = ARROWS[k]; nA++; const exp = u.cat === 'char' ? a?.flat : a?.pm; if (!a || exp !== x.cost) { bad++; fallos++; bad4(`FLECHAS ${id} (${cita}) ${x.name}: libro +${x.cost}${u.cat === 'char' ? '' : '/modelo'} · motor ${a ? '+' + exp : 'no existe'}`); } }
    // EXENCIÓN documentada: el Señor en Dragón Forestal (fof.txt:5475) usa el aliento como único perfil de disparo del motor; la longbow del jinete no se modela aparte.
    if (id === 'we_lord_dragon') continue;
    if (offered !== !!hasBow(id)) { bad++; fallos++; bad4(`FLECHAS ${id} (${cita}): el libro ${offered ? 'ofrece' : 'no ofrece'} flechas encantadas y el motor ${hasBow(id) ? 'las permite' : 'no las permite'}`); }
  }
  console.log(`Oráculo 5e (flechas encantadas): ${nAu} unidades · ${nA} tipos de flecha comparados · ${bad} discrepancias`);
}

// ───── 6d · UNIDADES COMPUESTAS (jinete + montura, máquina + dotación, carro + tripulación + tiro): bloque del libro declarado a mano (el emparejado por estadísticas no las encuentra) → las MISMAS comprobaciones de 6c (armas + reglas de arma) ─────
const BLK6 = {
  mortar: ['fof.txt', 2897], helblaster: ['fof.txt', 2927], great_cannon: ['fof.txt', 2879], we_glade_riders: ['fof.txt', 5291], we_pack_cats: ['aj_wood.txt', 2462],
  orc_boar_chariot: ['rh.txt', 1351], wolf_chariot: ['rh.txt', 1402], arachnarok: ['rh.txt', 1501], mangler_squig: ['rh.txt', 1553], woc_forsaken: ['rh.txt', 2593], woc_spawn: ['rh.txt', 2745],
  tk_catapult: ['rh.txt', 6342], tk_casket: ['rh.txt', 6391], he_tiranoc: ['fof.txt', 6754], tk_chariot: ['rh.txt', 5554], woc_chariot: ['rh.txt', 2995], woc_gorechariot: ['rh.txt', 3045], bm_tuskchariot: ['rh.txt', 4359], bm_razorchariot: ['rh.txt', 4380],
  dw_bolt: ['fof.txt', 1205], dw_grudge: ['fof.txt', 1222], dw_cannon: ['fof.txt', 1255], dw_organ: ['fof.txt', 1272], dw_flame: ['fof.txt', 1285],
  de_boltthrower: ['new/leg_darkelves.txt', 906], lm_stegadon: ['new/leg_lizardmen.txt', 535], lm_bastiladon: ['new/leg_lizardmen.txt', 590], lm_troglodon: ['new/leg_lizardmen.txt', 645],
  sk_warplightning: ['new/leg_skaven.txt', 797], sk_doomwheel: ['new/leg_skaven.txt', 713], sk_hellpit: ['new/leg_skaven.txt', 754],
  ok_ironblaster: ['new/leg_ogres.txt', 517], ok_stonehorn: ['new/leg_ogres.txt', 600], ok_thundertusk: ['new/leg_ogres.txt', 633], cd_magma: ['new/leg_chaosdwarfs.txt', 642], cd_ironDaemon: ['new/leg_chaosdwarfs.txt', 409],
  ct_cannon: ['new/cathay_aj.txt', 2298], tk_guardchariot: ['new/aj_tk2.txt', 1304], cd_hellcannon: ['rh.txt', 3242], de_coldchariot: ['new/leg_darkelves.txt', 695],
  vc_necro_terror: ['new/leg_vampires.txt', 921], vc_count_terror: ['new/leg_vampires.txt', 921], vc_count_dragon: ['new/leg_vampires.txt', 851], vc_necro_dragon: ['new/leg_vampires.txt', 851], vc_necro_mortis: ['new/leg_vampires.txt', 734], de_scourge: ['new/leg_darkelves.txt', 668],
};
for (const [id, [f, l]] of Object.entries(BLK6)) { const u = UNITS[id]; if (!u) { fallos++; console.log(`FALLO 6d: ${id} no existe (BLK6)`); continue; } if (!(globalThis.CMP6 ||= []).some((x) => x.id === id)) CMP6.push({ id, u, r: { f, l }, viaBase: null, noRow: true }); }
// ───── 6c · ARMAS POR UNIDAD (Oráculo 6, unidad a unidad): cada fila de arma del bloque del libro de ESTA unidad debe existir en el perfil de ESA unidad del motor (o de su base/variantes), no en cualquier otra ─────
{
  const RP = /([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}(\d{1,2})["”]\s+(\d{1,2}|User|S(?:[+-]\d)?)\s+(-\d|-|–)\s+(\S.*)$/, RC = /([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}Combat\s+(S(?:[+-]\d)?|\d)\s+(-\d|-|–)\s+(\S.*)$/;
  const ERR6 = { 'Trollhammer': 5 };
  // EXENCIONES documentadas de 6c: [id, nombre del arma, motivo + comprobación en el código]
  const RJ = fs.readFileSync(new URL('../../../app/js/rules.js', import.meta.url), 'utf8'), DJ = fs.readFileSync(new URL('../../../app/js/data.js', import.meta.url), 'utf8');
  // Armas SUSTITUIDAS por una opción del libro («replace X with Y»): la variante NO debe llevar el arma sustituida (se comprueba aquí) y el libro debe decirlo literalmente
  const REPL6 = [
    { id: /^tk_ushabti_bow$/, wpn: /Ritual blade/, f: 'rh.txt', txt: /replace ritual blades with greatbows/i, gone: (u) => !(u.melee && (u.melee.sb === 2 && u.melee.ap === 3)), has: (u) => u.ranged && u.ranged.range === 30 && u.ranged.s === 6 && u.ranged.ap === 1 && u.ranged.ab === 2 && (String(u.ranged.mw) === '2' || String(u.ranged.dmg) === '2') },
  ];
  const EX6C = REPL6.map((r) => [r.id, r.wpn, () => /replace ritual blades with greatbows/i.test(fs.readFileSync(R + r.f, 'utf8')) && r.gone(UNITS.tk_ushabti_bow) && r.has(UNITS.tk_ushabti_bow), 'Arma sustituida por una opción del libro (rh.txt:5736); la variante no la lleva y sí el arma que la sustituye']);

  const own = (x) => { const P = [], M = [], S = new Set(); (function walk(o, d, k) { if (!o || typeof o !== 'object' || S.has(o) || d > 9) return; S.add(o); if (typeof o.range === 'number' && o.range > 0 && o.s !== undefined) P.push(o); if (/^(melee|mountAtk|melee2|meleeChoice)$/.test(k || '')) M.push(o); if (k === 'mountAtk' && o && o.tail) M.push({ S: 0, sb: 0, ap: o.tailAp || 0, ab: 0 }); if (k === 'mountAdd' && o && o.ap !== undefined) M.push({ S: 0, sb: 0, ap: o.ap, ab: (x.mountAtk && x.mountAtk.ab) || 0, abGE: true, _mountAdd: 1 }); if (k === 'maw' && o && typeof o === 'object' && !Array.isArray(o)) M.push({ S: o.S !== undefined ? o.S : 0, sb: o.sb !== undefined ? o.sb : 0, ap: o.ap || 0, ab: o.ab || 0 }); if (o.spear) M.push({ sb: 1, ap: o.spearAp || 0, ab: o.spearAb || 0 }); if (Array.isArray(o.slots)) for (const sl of o.slots) if (sl && sl.xD3m) M.push({ S: 'tail', sb: 0, ap: sl.apA || 0, ab: sl.abX || 0 }); if (Array.isArray(o.sr) && o.sr.includes('trollVomit')) M.push({ S: 3, ap: 2, ab: 0, _vomit: 1 }); if (Array.isArray(o.slots)) for (const sl of o.slots) if (sl && typeof sl === 'object') M.push({ S: sl.S, sb: sl.sb, ap: sl.ap !== undefined ? ((o.melee && o.melee.ap) || 0) + sl.ap : (sl.apA || 0), ab: sl.ab || sl.abX || 0 }); for (const kk of Object.keys(o)) { if (kk === 'blurb') continue; const v = o[kk]; if (v && typeof v === 'object') walk(v, d + 1, kk); } })(x, 0, ''); return { P, M }; };
  globalThis.OWN6 = own;
  const fam = (id, viaBase) => { const ids = new Set([id]); if (viaBase) ids.add(viaBase.id); const l = UNITS[id]?.legacy?.to; if (l) ids.add(l); for (const k of Object.keys(UNITS)) if (k.startsWith(id + '_') && !UNITS[k].hidden) ids.add(k); const P = [], M = []; for (const k of ids) { const o = own(UNITS[k]); P.push(...o.P); M.push(...o.M); } return { P, M }; };
  let nU6 = 0, nW6 = 0, b6c = 0, seenU = new Set();
  if (process.env.DBG6) console.log("DBG", JSON.stringify((globalThis.CMP5 || []).filter((x) => /ghorgon/.test(x.id)).map((x) => [x.id, x.r])));
  const RJS = fs.readFileSync(new URL('../../../app/js/rules.js', import.meta.url), 'utf8');
  for (const { id, u, r, viaBase, noRow } of globalThis.CMP6 || []) {
    if (!r || seenU.has(id + r.f + r.l)) continue; seenU.add(id + r.f + r.l);
    const L = (LINES[r.f] ||= fs.readFileSync(R + r.f, 'utf8').split('\n')); const blk = []; let tt6 = 0; for (let k = r.l; k < Math.min(L.length, r.l + 90); k++) { if (/Troop Type:/.test(L[k] || '') && ++tt6 > 1) break; if ((!noRow || tt6 >= 1) && k > r.l + 1 && isRow(L[k] || '')) break; if (/^\s*(Vampire Counts\s*)?Magic Items\s*$|MAGIC ITEMS\s*$|^\s*Magic Weapons\s*$|^\s*Representing This Unit/i.test(L[k] || '')) break; blk.push(L[k] || ''); }
    // Armas EXCLUYENTES («May take one of the following»): cada arma debe existir en alguna variante de la familia de la unidad base (las variantes se generan una por combinación)
    const EXC6 = /^we_shadowdancer/.test(id) ? 'we_shadowdancer' : id;
    const F = fam(EXC6, viaBase); let any = false;
    for (const ln of blk) {
      for (const t of [ln.slice(0, 140), ln]) {
        let m = RP.exec(t.replace(/^\s{0,70}(?=[A-Z])/, ''));
        if (m && !/^(Move|Unit|Troop|Base|Bomb)/i.test(m[1])) { const sN = /^\d+$/.test(m[3]) ? +m[3] : null, ap = m[4] === '-' || m[4] === '–' ? 0 : -m[4]; let sv = sN; if (ERR6[m[1].trim()]) sv = ERR6[m[1].trim()]; nW6++; any = true; if (process.env.MUT === 'U') sv = sv === null ? null : sv + 1;
          const ok = F.P.some((p) => p.range === +m[2] && (sv === null || p.s === sv || p.s === 'user') && Math.abs(p.ap || 0) === Math.abs(ap)); if (!ok && !Object.values(DATA.ITEMS).some((i) => i.arquebus && m[1].startsWith('Von Trick'))) { b6c++; bad4(`6c ARMA ${id} «${u.name}» (${r.f}:${r.l}) «${m[1].trim()}» ${m[2]}" F${m[3]} PA${ap || '-'}: no está en el perfil de esta unidad`); } break; }
        m = RC.exec(t.replace(/^\s{0,70}(?=[A-Z])/, ''));
        if (m) { const bonus = m[2] === 'S' ? 0 : /^S[+-]\d$/.test(m[2]) ? +m[2].slice(1) : null, ap = m[3] === '-' || m[3] === '–' ? 0 : -m[3], ab = (/armour bane \((\d)\)/i.exec(m[4]) || [])[1]; nW6++; any = true;
          const ok = F.M.some((x) => { const okS = bonus === null ? x.S === +m[2] : (x.sb !== undefined ? x.sb === bonus : (x.S === undefined ? bonus === 0 : x.S === bonus || (typeof x.S === 'number' && bonus > 0 && u.S + bonus === x.S) || (x.S === 'user' && bonus === 0) || (bonus === 0 && typeof x.S === 'number' && x.S > 0))); return okS && Math.abs(x.ap || 0) === Math.abs(ap) && (ab === undefined || (x.ab || 0) === +ab || (x.abGE && (x.ab || 0) >= +ab)); });
          const itemOnly = /Requires Two Hands|Magical Attacks/.test(m[4]) && false;
          if (!ok && EX6C.some(([ri, rn, chk]) => ri.test(id) && rn.test(m[1].trim()) && chk())) { continue; }
          if (ok || !EX6C.some(([ri, rn, chk]) => ri.test(id) && rn.test(m[1].trim()) && chk())) { // 6e: reglas especiales del arma (Golpe letal, Matamonstruos, Flamígero, Mágico, Veneno, Heridas múltiples, A dos manos, Golpea el último)
            const fj = F.J ||= JSON.stringify([EXC6, ...Object.keys(UNITS).filter((k) => k.startsWith(EXC6 + '_'))].map((k) => { const o = { ...UNITS[k] }; delete o.blurb; return o; }));
            const mXA = /Extra Attacks \((\d+)\)/.exec(m[4]); if (mXA && !new RegExp('champXA":' + mXA[1] + '|"extra":(true|' + mXA[1] + ')|xFix":' + mXA[1]).test(fj)) { b6c++; bad4(`6e REGLA DE ARMA ${id} «${u.name}» (${r.f}:${r.l}) «${m[1].trim()}»: Extra Attacks (${mXA[1]}) no está en la unidad`); }
            const TOK = [[/Killing Blow/i, /killingBlow|"kb":true|"kb":1|"kbBase"/], [/Monster Slayer/i, /monsterSlayer|"msb"/], [/Flaming Attacks/i, /flaming|"fire"|flam/i], [/Magical Attacks/i, /magical/], [/Poisoned Attacks/i, /poison|"tail":true/i], [/Multiple Wounds/i, /mw|multiple|xD3/i], [/Requires Two Hands/i, /twoHands/], [/Strike Last/i, /"last"|strikeLast/i], [/Cleaving Blow/i, /cleav|"cb"/i], [/Armour Bane/i, /"ab"|abX|"spearAb"/]];
            for (const [re, ev] of TOK) { if (!re.test(m[4])) continue; let has = ev.test(fj); if (process.env.MUT === 'W' && re.source.startsWith('Monster')) has = false; if (!has) { b6c++; bad4(`6e REGLA DE ARMA ${id} «${u.name}» (${r.f}:${r.l}) «${m[1].trim()}» [${m[4].slice(0, 60).trim()}]: la unidad no lleva ${re.source}`); } }
          }
          if (!ok) { b6c++; bad4(`6c COMBATE ${id} «${u.name}» (${r.f}:${r.l}) «${m[1].trim()}» S${m[2] === 'S' ? '' : m[2].slice(1)} PA${ap || '-'}${ab ? ' AB' + ab : ''} [${m[4].slice(0, 40)}]: no está en el perfil de esta unidad`); } break; }
      }
    }
    if (any) nU6++; else if (noRow) (globalThis.SF6 ||= []).push(id + '@' + r.f + ':' + r.l);
  }
  if (process.env.LIST6) console.log('SINFILAS', (globalThis.SF6 || []).join(' '));
  if (process.env.LIST6) { const got = new Set((globalThis.CMP6 || []).map((x) => x.id)); const miss = Object.entries(UNITS).filter(([k, u]) => u.faction && !u.hidden && !u.legacy && u.list !== "_none" && !got.has(k) && (u.melee || u.mountAtk || u.ranged || u.slots)).map(([k]) => k); console.log("SIN6C", miss.length, miss.join(" ")); }
  console.log(`Oráculo 6c (armas unidad a unidad): ${nU6} unidades con tabla de armas · ${nW6} filas · ${b6c} fuera del perfil de su unidad`);
}

// ───── 6d · Oráculo 6, MONTURAS Y DOTACIONES declaradas a mano (fila del libro de la montura → unidades del motor que la llevan): TODAS las armas de la tabla de la montura deben estar en el perfil de cada unidad montada ─────
{
  const MOUNTS6 = [
    ['Gran Águila', 'fof.txt', 5521, /^(we_lord_eagle|he_noble_eagle|he_mage_eagle|he_garrison_eagle)$/],
    ['Dragón Forestal', 'fof.txt', 5475, /^we_lord_dragon$/],
    ['Grifo (Altos Elfos)', 'fof.txt', 6852, /^(he_prince_griffon|he_noble_griffon|he_garrison_griffon)$/],
    ['Hipogrifo', 'fof.txt', 4028, /^br_(duke|baron)_hippo$/],
    ['Grifo Imperial/Grifo', 'fof.txt', 2862, /^emp_general_(i)?griffon$/],
    ['Dragón Negro', 'new/leg_darkelves.txt', 755, /^de_(dreadlord|supreme)_dragon$/],
    ['Dragón Zombi', 'new/leg_vampires.txt', 854, /^(vc_count_dragon|vc_necro_dragon)$/],
    ['Dragón de Hueso Necrolito', 'rh.txt', 6092, /^(tk_king_dragon|tk_hpriest_dragon)$/],
    ['Dragón del Caos', 'rh.txt', 3148, /^(woc_lord_dragon|woc_exalted_dragon|woc_champion_ruin_dragon)$/],
  ];
  let nM6 = 0, nW6m = 0, bM6 = 0;
  for (const [nm, f, l, rx] of MOUNTS6) {
    const ws = []; { const L = (LINES[f] ||= fs.readFileSync(R + f, 'utf8').split('\n')); let tt = 0; for (let k = l; k < Math.min(L.length, l + 60); k++) { if (/Troop Type:/.test(L[k] || '') && ++tt > 1) break; if (k > l + 1 && isRow(L[k] || '')) break; ws.push(L[k] || ''); } }
    const RPm = /([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}(\d{1,2})["”]\s+(\d{1,2}|S(?:[+-]\d)?)\s+(-\d|-)\s+(\S.*)$/, RCm = /([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}Combat\s+(S(?:[+-]\d)?|\d)\s+(-\d|-|–)\s+(\S.*)$/;
    const W = []; for (const ln of ws) for (const t of [ln.slice(0, 120), ln]) { const tt2 = t.replace(/^\s{0,70}(?=[A-Z])/, ''); const m = RCm.exec(tt2); if (m && !/^(Forest|Great|Zombie)/.test(m[1])) { W.push({ name: m[1].trim(), bonus: m[2] === 'S' ? 0 : +m[2].slice(1), ap: m[3] === '-' ? 0 : -m[3], ab: +((/armour bane \((\d)\)/i.exec(m[4]) || [])[1] || 0), mw: /multiple wounds \((\d)\)/i.exec(m[4])?.[1] }); break; } }
    if (!W.length) { bM6++; bad4(`6d MONTURA ${nm} (${f}:${l}): no se leyó ninguna arma de combate de la tabla`); continue; }
    for (const [id, u] of Object.entries(UNITS)) {
      if (!rx.test(id) || !u.mountAtk) continue; nM6++;
      const sl = u.slots || []; const S0 = u.mountAtk.S;
      for (const w of W) { nW6m++;
        let ok = false;
        if (w.ab || w.mw) ok = sl.some((x) => (x.abX || x.ab || 0) === w.ab && (!w.mw || String(x.mw) === String(w.mw)) && (x.S === undefined || x.S === S0 + w.bonus)) && sl.some((x) => x.maw);
        else ok = (sl.length ? sl.some((x) => (x.apA || 0) === -w.ap * -1 && (x.S === undefined || x.S === S0 + w.bonus) && !x.maw) : false) || (u.mountAtk.ap === Math.abs(w.ap) && !sl.length);
        if (process.env.MUT === 'V' && w.ab) ok = false;
        if (!ok) { bM6++; bad4(`6d MONTURA ${id} «${u.name}» ${nm} (${f}:${l}) «${w.name}» S${w.bonus ? '+' + w.bonus : ''} PA${w.ap || '-'}${w.ab ? ' AB' + w.ab : ''}${w.mw ? ' MW(' + w.mw + ')' : ''}: no está en el perfil de la unidad`); }
      }
    }
  }
  console.log(`Oráculo 6d (armas de monturas): ${MOUNTS6.length} monturas · ${nM6} unidades montadas · ${nW6m} armas · ${bM6} discrepancias`);
}

// ───── 6d (máquinas de guerra): el arma de cada máquina se busca POR NOMBRE en todos los libros (fila R/F/Penetración) y debe estar en el perfil de ESA máquina (ranged / ranged2 / multi) ─────
{
  const WMN = { dw_cannon: /^Cannon$/, great_cannon: /^Great cannon$/, dw_organ: /^Organ gun$/, dw_bolt: /^Bolt thrower$/, he_boltthrower: /^Bolt thrower$/, bolt_throwa: /^Bolt thrower$/, mortar: /^Mortar$/, helblaster: /^Helblaster$/, helstorm: /^Helstorm$/, sk_ratlinggun: /^Ratling Gun$/, sk_windmortar: /^Poisoned Wind$/, ok_scraplauncher: /^Scraplauncher$/, dw_flame: /^Fire thrower$/, dw_grudge: /^Stone thrower$/, sk_warpfire: /^Warpfire Thrower$/ };
  const RPw = /([A-Z][A-Za-z’'\- &]{2,38}?)\s{2,}(\d{1,2}(?:-\d{2})?["”]|N\/A)\s+(\d{1,2}(?: \(\d+\))?|User|\*|S(?:[+-]\d)?)\s+(-\d(?: \(-\d\))?|-|–)(?:\s+(\S.*))?$/;
  const filesW = fs.readdirSync(R).filter((f) => f.endsWith('.txt')).map((f) => f).concat(fs.readdirSync(R + 'new').filter((f) => f.endsWith('.txt')).map((f) => 'new/' + f));
  const rowsByName = {};
  for (const f of filesW) { const L = (LINES[f] ||= fs.readFileSync(R + f, 'utf8').split('\n')); L.forEach((ln, i) => { for (const t of [ln.slice(0, 110), ln.replace(/^\s{0,70}(?=[A-Z])/, '').slice(0, 110)]) { const m = RPw.exec(t.replace(/^\s{0,70}(?=[A-Z])/, '')); if (m) { const nm = m[1].trim(); (rowsByName[nm] ||= []).push({ f, l: i + 1, rng: m[2], s: m[3], ap: m[4] }); break; } } }); }
  let nW = 0, bW = 0, sinfila = [];
  for (const [id, rx] of Object.entries(WMN)) {
    const u = UNITS[id]; if (!u) { bW++; bad4(`6d MÁQUINA ${id}: no existe`); continue; }
    const rows = Object.entries(rowsByName).filter(([n]) => rx.test(n)).flatMap(([, v]) => v);
    if (!rows.length) { sinfila.push(id); continue; }
    nW++;
    const o = globalThis.OWN6(u), prof = o.P;
    const okAny = rows.some((r) => { const ap = r.ap === '-' || r.ap === '–' ? 0 : Math.abs(parseInt(r.ap, 10)); const sN = /^\d+/.test(r.s) ? parseInt(r.s, 10) : null; const rgs = /^\d/.test(r.rng) ? r.rng.replace(/["”]/g, '').split('-').map(Number) : null, rg = rgs ? rgs[0] : null; return prof.some((p) => (rg === null || rgs.includes(p.range) || (p.range && p.minRange !== undefined)) && (sN === null || p.s === sN || p.s === 'user' || p.s === '*') && Math.abs(p.ap || 0) === ap); });
    // FAQ/erratas web que cambian el perfil del arma (mandan sobre el libro): se lee el texto de la errata, no se asume
    const ERRW = { helstorm: [/Helstorm Rocket Batteries: Change the weapon.s Strength characteristic to .4. and its Armour Piercing characteristic to .-2./, 4, 2] };
    let ok = okAny; if (!ok && ERRW[id] && ERRW[id][0].test(fs.readFileSync(R + 'new/web_v907.txt', 'utf8'))) ok = prof.some((p) => p.s === ERRW[id][1] && Math.abs(p.ap || 0) === ERRW[id][2]);
    if (process.env.MUT === 'X' && id === 'dw_cannon') ok = false;
    if (!ok) { bW++; bad4(`6d MÁQUINA ${id} «${u.name}»: ninguna fila «${[...new Set(rows.map((r) => r.f + ':' + r.l + ' ' + r.rng + ' F' + r.s + ' PA' + r.ap))].slice(0, 3).join(' | ')}» coincide con su perfil de proyectil`); }
  }
  console.log(`Oráculo 6d (máquinas por nombre): ${nW} máquinas con fila en el libro · ${bW} discrepancias · sin fila localizable: ${sinfila.join(', ') || 'ninguna'}`);
}

// ───── 7 · REGLAS ESPECIALES DE UNIDAD, segunda auditoría independiente (otro método que el bloque C de perfiles.mjs, que usa un glosario APRENDIDO): (a) PARÁMETROS «(X)» del libro frente a los campos del motor y (b) sentido inverso: reglas que el motor da a una unidad y su bloque del libro NO nombra ─────
{
  const R7 = { regen: /^Regeneration$/, stomp: /^Stomp Attacks$/, impact: /^Impact Hits$/, indom: /^Indomitable$/, magres: /^Magic Resistance$/ };
  // id del motor → nombre inglés del libro (tabla CERRADA, escrita a mano; los ids dudosos no entran)
  const INV7 = { closeOrder: 'Close Order', fear: 'Fear', terror: 'Terror', stubborn: 'Stubborn', frenzy: 'Frenzy', skirmish: 'Skirmishers', swiftstride: 'Swiftstride', immunePsy: 'Immune to Psychology', ambush: 'Ambushers', vanguard: 'Vanguard', large: 'Large Target', killingBlow: 'Killing Blow', poisoned: 'Poisoned Attacks', unbreakable: 'Unbreakable', loner: 'Loner', evasive: 'Evasive', scouts: 'Scouts', fly: 'Fly', flammable: 'Flammable', hatred: 'Hatred', furiousCharge: 'Furious Charge', strikeFirst: 'Strike First', strikeLast: 'Strike Last', resolute: 'Resolute', fireborn: 'Fireborn', firstCharge: 'First Charge', thunderousCharge: 'Thunderous Charge', unstable: 'Unstable', undead: 'Undead', veteran: 'Veteran', rally: 'Rallying Cry', primalFury: 'Primal Fury', warband: 'Warband', coldBlooded: 'Cold Blooded', reserveMove: 'Reserve Move', moveThroughCover: 'Move Through Cover', mtCover: 'Move Through Cover', stomp: 'Stomp Attacks', impact: 'Impact Hits', regen: 'Regeneration' };
  const norm7 = (x) => x.toLowerCase().replace(/[^a-z0-9+]/g, '');
  // Reglas que un libro agrupa bajo otra («Nehekharan Undead» incluye Miedo, Inmune a la psicología, Inquebrantable e Inestable…): se comprueba que el libro dé el nombre PADRE
  const PAR7 = { fear: ['Nehekharan Undead', 'Necromantic Undead', 'Undead', 'Daemonic', 'Tree Spirit', 'Terror'], immunePsy: ['Nehekharan Undead', 'Necromantic Undead', 'Undead', 'Daemonic', 'Tree Spirit', 'Unbreakable'], unbreakable: ['Nehekharan Undead', 'Necromantic Undead', 'Undead', 'Daemonic', 'Swarm'], unstable: ['Nehekharan Undead', 'Necromantic Undead', 'Undead', 'Daemonic'], closeOrder: [], loner: ['Swarm'], large: ['Behemoth', 'Monstrous Creature'] };
  // Reglas añadidas por las ERRATAS («Add ‘X’ to the list of special rules»): se leen de los textos de erratas, no se asumen
  const ERRTXT = ['new/web_v907.txt', 'new/web_v910.txt', 'new/web_v911.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_core.txt'].filter((f) => fs.existsSync(R + f)).map((f) => fs.readFileSync(R + f, 'utf8')).join('\n').replace(/[\u2018\u2019]/g, "'");
  const errAdds = (en) => new RegExp("Add[^.]{0,60}'" + en.replace(/[()]/g, '\\$&') + "[^']{0,12}'[^.]{0,80}special rules", 'i').test(ERRTXT);
  let nC7 = 0, nP = 0, bP = 0, nInv = 0, bInv = 0, nU7 = 0, nErr = 0; const seen7 = new Set();
  const EX7 = { /* [id:regla]: motivo documentado */ };
  // Bloques que el emparejamiento automático de 6c situó en otra unidad (se fija la fila de perfil REAL de la unidad en el libro)
  const O7 = { squig_hoppers: ['rh.txt', 1308], tk_chariot: ['rh.txt', 6039], de_corsairs: ['new/leg_darkelves.txt', 372], dm_screamers: ['new/leg_daemons.txt', 857] };
  // Reglas que concede una OPCIÓN o un VOTO del propio libro (no figuran en «Special Rules:» de la unidad)
  const GRANT7 = { stubborn: ['Questing Vow', 'Grail Vow', 'Exile’s Vow', 'Blessed Triptych'], immunePsy: ['Grail Vow'], veteran: ['Exile’s Vow', 'Knight’s Vow'] };
  const OPT7 = (id, sid) => (sid === 'ambush' && /_(amb|snk|famb)(_|$)/.test(id)); // «Emboscadores» viene de una opción/linaje/doctrina de ejército, no del perfil
  for (const { id, u, r: r0 } of globalThis.CMP6 || []) {
    const r = O7[id] ? { f: O7[id][0], l: O7[id][1] } : r0;
    if (!r || seen7.has(id) || u.variantOf) continue; seen7.add(id);
    const L = (LINES[r.f] ||= fs.readFileSync(R + r.f, 'utf8').split('\n')); const blk = []; let tt = 0;
    for (let k = r.l; k < Math.min(L.length, r.l + 70); k++) { if (/Troop Type:/.test(L[k] || '') && ++tt > 1) break; if (/^\s*(Vampire Counts\s*)?Magic Items\s*$|MAGIC ITEMS\s*$|^\s*Representing This Unit/i.test(L[k] || '')) break; if (tt >= 1 && k > r.l + 1 && isRow(L[k] || '')) break; blk.push(L[k] || ''); }
    const left = blk.map((l) => l.slice(0, 105)); let txt = '';
    for (let k = 0; k < left.length; k++) { const m = /Special Rules:\s*(.*)$/.exec(left[k]); if (m) { txt = m[1].replace(/\s{3,}\S.*$/, ''); for (let j = k + 1; j < Math.min(left.length, k + 5); j++) { const c = left[j].replace(/\s{3,}\S.*$/, '').trim(); if (!c || /^[A-Z][A-Za-z ]+:/.test(c) || /^[•"]/.test(c) || /^\*/.test(c)) break; if (/^[A-Z][a-z]+( [A-Za-z]+)*$/.test(c) && !/,$/.test(txt.trim()) && !/^\s*$/.test(c) && j > k + 1) break; txt += ' ' + c; } break; } }
    if (!txt) continue; nU7++;
    // partir por comas a profundidad 0
    const items = []; { let d = 0, cur = ''; for (const ch of txt) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { items.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) items.push(cur.trim()); }
    const rules = items.map((it) => { const m = /^([A-Za-z’' \-&]+?)\s*(?:\(([^)]*)\))?\s*\*?\.?$/.exec(it.replace(/\s+/g, ' ')); return m ? { name: m[1].trim(), par: (m[2] || '').trim() } : null; }).filter(Boolean);
    const ALLTXT = norm7(blk.join(' '));
    const fam7 = [id, ...Object.keys(UNITS).filter((k) => k.startsWith(id + '_') && !UNITS[k].hidden)].map((k) => UNITS[k]);
    // (a) parámetros
    if (!u.mount) for (const rl of rules) {
      let ok = null, what = '';
      const par = rl.par.replace(/^(.*?)(?:,.*)$/, '$1');
      if (R7.regen.test(rl.name) && /^\d\+$/.test(par)) { ok = fam7.some((x) => x.regen === parseInt(par, 10)); what = `regen=${par}`; }
      else if (R7.stomp.test(rl.name) && /^(D\d(\+\d)?|\d)$/.test(par)) { ok = fam7.some((x) => String(x.stompN) === par); what = `stompN=${par}`; }
      else if (R7.impact.test(rl.name) && /^(D\d(\+\d)?|\d)$/.test(par)) { ok = fam7.some((x) => x.impact && String(x.impact.n) === par); what = `impact.n=${par}`; }
      else if (R7.indom.test(rl.name) && /^\d$/.test(par)) { ok = fam7.some((x) => (x.sr || []).includes('indom' + par) || (x.sr || []).includes('indom')); what = `indom${par}`; }
      else if (R7.magres.test(rl.name) && /^-\d$/.test(par)) { ok = fam7.some((x) => (x.sr || []).some((q) => /^magRes/.test(q))); what = 'magRes'; }
      if (ok === null) continue; nP++; if (process.env.MUT === 'Y' && R7.regen.test(rl.name)) ok = false;
      if (!ok && !EX7[id + ':' + rl.name]) { bP++; bad4(`7a PARÁMETRO ${id} «${u.name}» (${r.f}:${r.l}): el libro da «${rl.name} (${rl.par})» y el motor no lo tiene (${what})`); }
    }
    // (c) directo: cada regla con identificador propio que nombra el «Special Rules:» del libro debe estar en la unidad (o en su familia de opciones/variantes)
    if (!u.mount && process.env.C7) for (const rl of rules) { const sid = Object.keys(INV7).find((k) => norm7(INV7[k]) === norm7(rl.name)) || (process.env.C7 === '2' ? (globalThis.__DEFS ||= (() => { const m = new Map(); for (const f of ['/tmp/defs12.json', '/tmp/defs14.json']) { try { for (const x of JSON.parse(fs.readFileSync(f, 'utf8'))) if (x.ids?.length) m.set(norm7(x.en.replace(/ \(.*$/, '')), x.ids); } catch (e) { /* sin volcado */ } } return m; })()).get(norm7(rl.name))?.[0] : null); if (!sid) continue; nC7++; const inOpt = (x) => (x.opts || []).some((o) => (o.patch?.addSr || []).includes(sid)); const AL7 = { fly: ['flyer'], moveThroughCover: ['mtCover'], impact: ['impactHits'] }, okSid = (q) => q === sid || (AL7[sid] || []).includes(q) || (sid === 'hatred' && /^hatred/.test(q)); if (fam7.some((x) => (x.sr || []).some(okSid) || (sid === 'impact' && x.impact) || (sid === 'closeOrder' && /infantry|cavalry|chariot|monster|swarm|behemoth|war beasts/i.test(x.tt || '')) || (x.opts || []).some((o) => (o.patch?.addSr || []).some(okSid)))) continue; console.log(`7c FALTA ${id} «${u.name}» (${r.f}:${r.l}): el libro nombra «${rl.name}» y el motor no tiene «${sid}»`); }
    // (b) inverso
    const bookNames = new Set(rules.map((x) => norm7(x.name)));
    for (const [sid, en] of Object.entries(INV7)) {
      if (u.mount || !(u.sr || []).includes(sid)) continue; nInv++; let has = bookNames.has(norm7(en)) || ALLTXT.includes(norm7(en));
      if (!has && (PAR7[sid] || []).some((pn) => bookNames.has(norm7(pn)) || ALLTXT.includes(norm7(pn)))) has = true;
      if (!has && /^(closeOrder)$/.test(sid)) has = /Troop Type:[^\n]*(infantry|cavalry|chariot|monster|swarm|behemoth|war beasts)/i.test(blk.join('\n')) ; // Orden cerrado es de formación por tipo de tropa
      if (!has && (GRANT7[sid] || []).some((pn) => ALLTXT.includes(norm7(pn)))) has = true;
      if (!has && OPT7(id, sid)) has = true;
      if (!has && errAdds(en)) { has = true; nErr++; }
      if (process.env.MUT === 'Z' && sid === 'closeOrder') has = false;
      if (!has && !EX7[id + ':' + sid]) { bInv++; bad4(`7b SOBRA ${id} «${u.name}» (${r.f}:${r.l}): el motor le da «${sid}» (${en}) y su bloque del libro no la nombra`); }
    }
  }
  console.log(`Oráculo 7 (reglas especiales, 2ª auditoría): ${nU7} unidades con «Special Rules» leídas · (a) ${nP} parámetros (X) comparados, ${bP} discrepancias · (b) ${nInv} reglas del motor buscadas en el libro (${nErr} respaldadas por una errata «Add … to the list of special rules»), ${bInv} no nombradas`);
}

if (process.env.LISTA5) console.log('SIN FILA', NOROW.join(' '), '\nAMBIGUAS', AMBL.join(' '));
if (process.env.DUMP5) fs.writeFileSync('/tmp/dump5.json', JSON.stringify(globalThis.DUMP || []));
console.log(`Oráculo 5 (opciones): ${nU} unidades comparadas (${nLeg} antiguas verificadas contra su base · ${nHid} ocultas · ${nSkip} sin bloque propio) · ${nKW} opciones de arma/armadura comparadas · ${nOk} unidades sin discrepancias · ${fallos} discrepancias`);
process.exitCode = fallos ? 1 : 0;
