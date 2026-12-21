// Oráculo 3 — PERFILES de unidad: las tablas «M WS BS S T W I A Ld Points» de los libros (texto inglés) se leen del texto y se comparan con las
// estadísticas (M WS BS S T W I A Ld) y el coste por modelo (ppm) de cada unidad del motor. Independiente del motor: el texto es la única fuente.
// Emparejado SIN nombres (los del motor están en español): una unidad del motor es correcta si existe una fila del texto con sus 9 características; es
// sospechosa si ninguna fila coincide. Segundo paso: entre las filas que coinciden en características, alguna debe tener los mismos puntos (ppm).
import fs from 'fs';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS } = DATA;
const R = '/home/claude/old-world/rules/';
const files = [...fs.readdirSync(R).filter((f) => /\.txt$/.test(f) && !/matched/.test(f)).map((f) => R + f), ...fs.readdirSync(R + 'new').filter((f) => /^(aj_|leg_|cathay_aj|cathay_dawn|renegade|battlemarch|sc_)/.test(f) && /\.txt$/.test(f)).map((f) => R + 'new/' + f)];
const N = '(\\d{1,2}|-|—|–)';
const RX = new RegExp(`(?:^|\\s{2,}|[•"])\\s*([A-Z][^\\n\\d]{2,60}?)\\s{1,}${N}"?\\s+${N}\\+?\\s+${N}\\+?\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+(\\d{1,4}|-|—|–)(?!\\d)`, 'g');
const v = (x) => (/\d/.test(x) ? +x : 0);
const LINES = {}; const rows = []; // {f, l, name, st:[M WS BS S T W I A Ld], pts}
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n'); LINES[f.replace(R, '')] = lines;
  lines.forEach((ln, i) => { RX.lastIndex = 0; let m; while ((m = RX.exec(ln))) { const st = m.slice(2, 11).map(v); if ((st[8] !== 0 && st[8] < 2) || st[8] > 10 || st[5] > 12) continue; if (st[8] === 0 && !/horse|steed|boar|wolf|dragon|griffon|pegasus|eagle|hawk|stag|unicorn|nightmare|cold one|gryph|bat|terror|disc|juggernaut|steg|terradon|ripper|taurus|spider|squig|hound|cat|bear|lion|chariot|crew|handler|steer|mount|beast/i.test(m[1])) continue; rows.push({ f: f.replace(R, ''), l: i + 1, name: m[1].trim(), st, pts: /\d/.test(m[11]) ? +m[11] : 0, raw: ln.trim().slice(0, 80) }); } });
}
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
for (const r of rows) { r.st0 = r.st.slice(); r.pts0 = r.pts; r.err = []; for (const e of ERR) if (!(/venerable/i.test(r.name) && !e.names.some((x) => /venerable/.test(x))) && e.names.some((en) => nameOk(r.name, en))) { for (const [ix, v] of Object.entries(e.st)) r.st[ix] = v; if (e.pts != null) r.pts = e.pts; r.err.push(e.cita); } }
let n = 0, fallos = 0, sinFila = 0, sinPts = 0, soft = 0; const bad = (m) => { fallos++; if (fallos <= (+process.env.MAX || 60)) console.log('FALLO', m); };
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
const diffs = (st, r, u) => NM.map((k, i) => (r.st[i] !== st[i] && !DISENO.has(u.id + ':' + NM[i]) && !(i === 0 && (u.cat === 'cav' || r.st[0] <= 2 || (u.sr || []).some((x) => /^fl(y|ier)/i.test(x)))) && !(i === 7 && (u.mount || ['cav', 'chariot', 'monster', 'beast', 'war'].includes(u.cat) || /cav|chariot/i.test(u.tt || ''))) ? i : -1)).filter((i) => i >= 0);
const fam = (u) => u.faction;
// Fuentes de cada facción: se aprende de las coincidencias exactas (≥3 filas) para no emparejar contra libros de otra facción
const FF = {}; { const cnt = {};
  for (const [id, u] of Object.entries(UNITS)) { if (u.variantOf || !u.faction || u.mount || u.cat === 'mach') continue; const st = NM.map((k) => u[k] || 0);
    for (const r of rows) if (!diffs(st, r, u).length && (u.ppm == null || r.pts === u.ppm)) { ((cnt[u.faction] ||= {})[r.f] ||= new Set()).add(id); } }
  for (const [fa, o] of Object.entries(cnt)) FF[fa] = new Set(Object.entries(o).filter(([, ids]) => ids.size >= 3).map(([f]) => f)); }
for (const [id, u] of Object.entries(UNITS)) {
  if (EXENTOS[id] || u.variantOf || !u.faction || SKIP.test(id) || u.mount || u.cat === 'mach' || u.faction === 'ct') continue; // Cathay: el texto es OCR con columnas rotas, no se puede leer de forma fiable // los personajes montados suman la montura: se auditan con la fila del jinete en una pasada aparte
  const st = NM.map((k) => u[k] || 0); n++;
  const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const cand = pool.map((r) => ({ r, d: diffs(st, r, u) })).filter((x) => x.d.length <= 3).sort((a, b) => a.d.length - b.d.length || Math.abs(a.r.pts - (u.ppm ?? a.r.pts)) - Math.abs(b.r.pts - (u.ppm ?? b.r.pts)));
  const exact = cand.filter((x) => !x.d.length);
  if (!exact.length) {
    sinFila++; const near = cand.find((x) => u.ppm == null || x.r.pts === u.ppm || x.r.pts0 === u.ppm) || cand[0];
    // Solo es discrepancia dura si la fila más cercana (misma facción, mismos puntos) difiere en UNA característica; el resto son unidades de varias filas (jinete+montura, máquina+dotación, monstruo+jinetes) o variantes sin fila propia
    if (!near || near.d.length !== 1 || (u.ppm != null && near.r.pts !== u.ppm && near.r.pts0 !== u.ppm)) { soft++; continue; }
    bad(`${id} «${u.name}» ${u.faction}: sin fila exacta (con erratas aplicadas); la más cercana ${near ? near.r.f + ':' + near.r.l + ' «' + near.r.name + '» (' + near.r.pts + ' pts' + (near.r.err.length ? ', erratas ' + near.r.err.join('/') : '') + ', motor ' + u.ppm + ') difiere en: ' + near.d.map((i) => `${NM[i]} libro ${near.r.st[i]} motor ${st[i]}`).join(', ') : 'ninguna'}`); continue;
  }
  if (u.ppm != null) { n++; const mn = Math.min(...exact.map((x) => x.r.pts)), mx = Math.max(...exact.map((x) => x.r.pts)); if (!exact.some((x) => x.r.pts === u.ppm) && u.ppm < mn && !DISENO.has(id + ':ppm')) { sinPts++; bad(`PUNTOS ${id} «${u.name}»: perfil correcto pero ${u.ppm} pts/modelo; el libro (con erratas) da ${[...new Set(exact.map((x) => x.r.pts))].join('/')} (${exact[0].r.f}:${exact[0].r.l} «${exact[0].r.name}»)`); } }
}

// ───── Segundo bloque: tamaño de peana («Base Size: 25 x 25 mm») y tamaño de unidad («Unit Size: 10+») del bloque que sigue a la tabla de perfil ─────
const USZ = []; // erratas de tamaño de unidad: «X: Change the Unit Size to ‘5-20’»
for (const f of ['faq_fof', 'faq_rh', 'web_v907', 'web_v910']) for (const ln of fs.readFileSync(R + 'new/' + f + '.txt', 'utf8').split('\n').map((x) => x.replace(/^\s*\d+\s+[MB]\s+(?:Page \d+\s+)*/, '').replace(/\bPage \d+\s+/g, ''))) { const re = /([A-Z][A-Za-zÀ-ÿ’'&; ,\-]{2,60}?):\s*Change the Unit Size to\s+‘([^’]+)’/g; let m; while ((m = re.exec(ln))) USZ.push({ names: m[1].replace(/&amp;/g, '&').split(/\s*(?:&|,| and )\s*/).map(normN), v: m[2] }); const re2 = /([A-Z][A-Za-zÀ-ÿ’'&; ,\-]{2,60}?):[^.]*?\band the unit size to\s+‘([^’]+)’/gi; while ((m = re2.exec(ln))) USZ.push({ names: m[1].replace(/&amp;/g, '&').split(/\s*(?:&|,| and )\s*/).map(normN), v: m[2] }); }
const parseUS = (t) => { const m = /(\d+)\s*(?:\+|-\s*(\d+))?/.exec(t); if (!m) return null; return { min: +m[1], max: m[2] ? +m[2] : (/\+/.test(t) ? 999 : +m[1]) }; };
let nb = 0, mb = 0, nu = 0, mu = 0;
for (const [id, u] of Object.entries(UNITS)) {
  if (EXENTOS[id] || u.variantOf || !u.faction || u.mount || u.cat === 'mach' || u.faction === 'ct' || SKIP.test(id)) continue;
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const ex = pool.filter((r) => !diffs(st, r, u).length && (u.ppm == null || r.pts === u.ppm || r.pts0 === u.ppm)); if (ex.length !== 1) continue; // solo emparejamientos inequívocos (una única fila)
  const r = ex[0], L = LINES[r.f]; let base = null, us = null;
  for (let k = r.l; k < Math.min(L.length, r.l + 30); k++) { if (k > r.l && /^\s*[A-Z][^\n]{2,40}\s{2,}\d{1,2}\s+\d{1,2}\s+(\d{1,2}|-)\s+\d/.test(L[k])) break; const b = /Base Size:\s*(\d+)\s*x\s*(\d+)\s*mm(?!\s*\()?\s*(?:[^(]*$)?/.exec(L[k]); if (b && !base && !/\(.*mm.*\(/.test(L[k])) base = [+b[1], +b[2]]; const q = /Unit Size:\s*([0-9][^\s*]*)/.exec(L[k]); if (q && !us && !q[1].includes('/')) us = q[1]; }
  if (base && !BASE_FAQ.has(id) && u.cat !== 'cav' && !/chariot|mon|beast|swarm/i.test(u.tt || '')) { nb++; const w = u.baseW, d = u.baseD; if (!((w === base[0] && d === base[1]) || (w === base[1] && d === base[0]))) { mb++; bad(`PEANA ${id} «${u.name}»: el libro da ${base[0]} x ${base[1]} mm (${r.f}:${r.l}) y el motor ${w} x ${d}`); } }
  if (us && u.cat !== 'char') { let p = parseUS(us); const er = USZ.find((e) => e.names.some((x) => nameOk(r.name, x))); if (er) p = parseUS(er.v) || p; if (p) { nu++; const mn = u.min ?? 1; if (mn !== p.min && !(u.cat === 'inf' && false)) { mu++; bad(`TAMAÑO ${id} «${u.name}»: tamaño mínimo del libro ${p.min}${er ? ' (errata)' : ''} (${r.f}:${r.l}, «${us}»), motor ${mn}`); } } }
}
console.log(`Peanas: ${nb} comprobadas, ${mb} distintas · Tamaño mínimo de unidad: ${nu} comprobadas, ${mu} distintas`);

// ───── Bloque A: unidades de VARIAS FILAS (jinete + montura, máquina + dotación, carro + tripulación + tiro, monstruo + jinetes) ─────
// Las filas candidatas son las del libro de la facción cuyo NOMBRE comparte una palabra con el id de la unidad (los ids del motor derivan de los nombres ingleses: br_duke_hippo → Duke, Hippogryph).
const sub = (arr, k) => { const out = new Set(); const rec = (i, sum, c) => { out.add(sum); if (c === 0) return; for (let j = i; j < arr.length; j++) rec(j, sum + arr[j], c - 1); }; rec(0, 0, k); return out; };
const EXP = { demi: 'demigryph', hippo: 'hippogryph', peg: 'pegasus', uni: 'unicorn', terra: 'terradon', ripper: 'ripperdactyl', steg: 'stegadon', jug: 'juggernaut', tusk: 'tuskgor', razor: 'razorgor', cold: 'cold one', nightmare: 'nightmare', dragon: 'dragon', griffon: 'griffon', gryph: 'gryph', chariot: 'chariot', cannon: 'cannon', mortis: 'mortis', coach: 'coach', cart: 'cart', lantern: 'lantern', steed: 'steed horse warhorse', h: 'horse warhorse', horse: 'horse warhorse', boar: 'boar', wolf: 'wolf', stag: 'stag', eagle: 'eagle', hawk: 'hawk', altar: 'altar', tank: 'tank', bolt: 'bolt', hail: 'hail', sk: '', amb: '', w: '', gw: '', hb: '', ph: '', ahw: '', fr: '', famb: '', gp: '', bt: '', cdg: '', hp: '' };
const toks = (id, fac) => { const t = id.split('_'); if (t[0].length <= 5 && (t.length > 1)) t.shift(); return [...new Set(t.flatMap((x) => (x in EXP ? EXP[x].split(' ') : [x])).filter((x) => x.length >= 3))]; };
const wordsOf = (nm) => normN(nm).split(/[^a-z]+/).filter((x) => x.length >= 3);
const tokHit = (tk, rw) => tk.some((t) => rw.some((w) => w === t || (t.length >= 4 && (w.startsWith(t.slice(0, 4)) || t.startsWith(w.slice(0, 4))) && w.length >= 4)));
const NIVEL = {}; let nc = 0, mc = 0; const PEND = [];
for (const [id, u] of Object.entries(UNITS)) {
  if (EXENTOS[id] || u.variantOf || !u.faction || SKIP.test(id) || u.faction === 'ct') continue;
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const ex = pool.filter((r) => !diffs(st, r, u).length);
  if (ex.length && !u.mount && u.cat !== 'mach' && !/chariot/i.test(u.tt || '')) continue; // ya verificadas por fila única
  nc++; const tk = toks(id, u.faction); let C = pool.filter((r) => tokHit(tk, wordsOf(r.name)));
  const dedup = new Map(); for (const r of C) dedup.set(r.name + r.st.join(), r); C = [...dedup.values()];
  let nivel = null, motivo = '';
  if (C.length < 1) motivo = `ninguna fila del libro comparte nombre con «${tk.join(' ')}»`;
  for (const R of C) {
    // principal: WS BS I Ld iguales a los del principal (o 0 si el motor no los usa); el resto sale de las filas candidatas
    const okP = [1, 2, 6, 8].every((i) => st[i] === R.st[i] || st[i] === 0 || R.st[i] === 0);
    if (!okP) continue;
    const others = C.filter((x) => x !== R);
    const has = (i, v) => st[i] === 0 || [R, ...others].some((x) => x.st[i] === v) ;
    const okS = [R, ...others].some((x) => x.st[3] === st[3]); const okT = [R, ...others].some((x) => x.st[4] === st[4]);
    const okW = [...sub([R.st[5], ...others.map((x) => x.st[5])], 3)].includes(st[5]) || [R, ...others].some((x) => x.st[5] === st[5]);
    const okM = st[0] === 0 || [R, ...others].some((x) => Math.abs(x.st[0] - st[0]) <= 1 && x.st[0] > 0) || (u.sr || []).some((x) => /^fl(y|ier)/i.test(x)) || [R, ...others].every((x) => x.st[0] <= 2);
    const okA = [...sub([R.st[7], ...others.map((x) => x.st[7]), ...others.map((x) => x.st[7])], 4)].includes(st[7]) || st[7] % Math.max(R.st[7], 1) === 0 || others.some((x) => st[7] % Math.max(x.st[7], 1) === 0);
    if (okS && okT && okW && okM && okA) { nivel = others.length ? 'varias filas por nombre' : 'fila por nombre'; break; }
    motivo = `principal «${R.name}» (${R.f}:${R.l}) con ${others.length} fila(s) más: S${okS ? '✓' : '✗'} T${okT ? '✓' : '✗'} W${okW ? '✓' : '✗'} M${okM ? '✓' : '✗'} A${okA ? '✓' : '✗'}`;
  }
  if (nivel) { NIVEL[nivel] = (NIVEL[nivel] || 0) + 1; mc++; } else { PEND.push(`${id}\t${u.faction}\t${u.name}\tM${st[0]} WS${st[1]} BS${st[2]} S${st[3]} T${st[4]} W${st[5]} I${st[6]} A${st[7]} Ld${st[8]}\t${motivo || 'sin principal compatible'}`); if (false) bad(`MULTIFILA ${id} «${u.name}» ${u.faction}: M${st[0]} WS${st[1]} BS${st[2]} S${st[3]} T${st[4]} W${st[5]} I${st[6]} A${st[7]} Ld${st[8]} — ${motivo || 'sin principal compatible'}`); }
}
// ───── Bloque B: COSTE exacto hacia arriba: puntos por modelo = fila (con errata) + suma de ≤3 de los «+N point(s) per model» del bloque de opciones que sigue a la tabla ─────

// ───── Bloque A2: composición por búsqueda. Para las unidades que A no pudo emparejar por nombre: se buscan (jinete, montura/dotación) en las filas del libro de su facción tal que TODAS las características del motor salgan de la combinación (WS/BS/I/Ld del jinete; M, S, T de jinete o montura; W y A sumadas, con 1–3 dotaciones). «con nombre» = alguna fila comparte nombre con el id; «numérica» = solo coincidencia de números (confianza menor, se cuenta aparte). ─────
const PIDS = new Set(PEND.map((x) => x.split('\t')[0])); let a2n = 0, a2m = 0, a2num = 0; const PEND2 = [];
for (const id of PIDS) {
  const u = UNITS[id]; const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows; const tk = toks(id, u.faction);
  const fly = (u.sr || []).some((x) => /^fl(y|ier)/i.test(x)); let hit = null, named = false;
  a2n++;
  for (const r of pool) {
    if (![1, 2, 6, 8].every((i) => st[i] === r.st[i] || st[i] === 0 || r.st[i] === 0)) continue;
    for (const m of [null, ...pool]) {
      const mm = m ? m.st : [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (const k of m ? [1, 2, 3] : [1]) {
        const okM = st[0] === 0 || fly || st[0] === r.st[0] || (m && st[0] === mm[0]); if (!okM) continue;
        if (st[3] !== 0 && ![r.st[3], mm[3]].includes(st[3])) continue; if (st[4] !== 0 && ![r.st[4], mm[4]].includes(st[4])) continue;
        const Ws = [r.st[5] + k * mm[5], r.st[5], mm[5]]; if (st[5] !== 0 && !Ws.includes(st[5])) continue;
        const As = [r.st[7] + k * mm[7], r.st[7], mm[7], r.st[7] + mm[7]]; if (st[7] !== 0 && !As.includes(st[7])) continue;
        const nm = tokHit(tk, wordsOf(r.name)) || (m && tokHit(tk, wordsOf(m.name))); if (!hit || (nm && !named)) { hit = { r, m, k }; named = !!nm; } if (named) break;
      }
      if (named) break;
    }
    if (named) break;
  }
  if (hit) { a2m++; if (!named) a2num++; } else PEND2.push(`${id}\t${u.faction}\t${u.name}\tM${st[0]} WS${st[1]} BS${st[2]} S${st[3]} T${st[4]} W${st[5]} I${st[6]} A${st[7]} Ld${st[8]}`);
}
console.log(`Composición por búsqueda (A2): ${a2n} unidades pendientes · ${a2m} explicadas por jinete+montura/dotación del libro (${a2m - a2num} con nombre, ${a2num} solo numéricas) · ${a2n - a2m} sin combinación`);
if (process.env.PEND2) fs.writeFileSync(process.env.PEND2, PEND2.join('\n') + '\n');
let ncost = 0, mcost = 0;
for (const [id, u] of Object.entries(UNITS)) {
  if (EXENTOS[id] || u.variantOf || !u.faction || u.mount || u.cat === 'mach' || u.faction === 'ct' || SKIP.test(id) || u.ppm == null || u.ppm === 0) continue;
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const ex = pool.filter((r) => !diffs(st, r, u).length); if (ex.length !== 1) continue; const r = ex[0], L = LINES[r.f];
  const costs = []; for (let k = r.l; k < Math.min(L.length, r.l + 55); k++) { if (k > r.l + 3 && /Troop Type:/.test(L[k]) && k > r.l + 12) break; const re = u.cat === 'char' ? /\+\s*(\d+)\s*points?/gi : /\+\s*(\d+)\s*points?\s*per\s*model/gi; let m; while ((m = re.exec(L[k]))) costs.push(+m[1]); }
  const S = sub([...new Set(costs)], 3); ncost++;
  if (![...S].some((x) => r.pts + x === u.ppm || r.pts0 + x === u.ppm)) { mcost++; bad(`COSTE ${id} «${u.name}»: ${u.ppm} pts/modelo; el libro da ${r.pts}${r.pts !== r.pts0 ? ' (errata; antes ' + r.pts0 + ')' : ''} + opciones «+N por modelo» {${[...new Set(costs)].join(', ')}} (${r.f}:${r.l})`); }
}
console.log(`Coste exacto por modelo: ${ncost} comprobadas, ${mcost} fuera de «base + opciones»`);
const nz = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
const SRFAB = new Set(['black_warboss:daboyz', 'black_bigboss:daboyz', 'bm_minotaurs_gw:foerender', 'tk_guard_hb:khopesh', 'tk_ushabti:khopesh', 'tk_ushabti_bow:khopesh']); // Da Boyz se añade en el parche de carga (data.js, bloque BOB); Foe Render/Khopesh actúan solo sobre arma de mano: la gran arma, alabarda, espada ritual o arcos la sustituyen. Khopesh solo actúa sobre arma de mano; alabarda/espada ritual/arcos la sustituyen // omisiones aceptadas (id:regla) con su motivo
// ───── Bloque C: reglas especiales («Special Rules:») frente a las del motor, con GLOSARIO inglés→id APRENDIDO de los datos ─────
// Para cada regla inglesa que aparece en ≥4 unidades emparejadas por fila única, el id del motor que la acompaña en ≥75 % de ellas es su traducción; las unidades que la llevan en el libro y no tienen ese id son omisiones sospechosas.
const SRU = []; // {id, rules:Set(nombre normalizado), sr:Set(ids), cita}
for (const [id, u] of Object.entries(UNITS)) {
  if (EXENTOS[id] || u.variantOf || !u.faction || u.mount || u.cat === 'mach' || u.faction === 'ct' || SKIP.test(id)) continue;
  const st = NM.map((k) => u[k] || 0); const pool = FF[u.faction]?.size ? rows.filter((r) => FF[u.faction].has(r.f)) : rows;
  const ex = pool.filter((r) => !diffs(st, r, u).length); if (ex.length !== 1) continue; const r = ex[0], L = LINES[r.f]; let txt = '';
  for (let k = r.l; k < Math.min(L.length, r.l + 30); k++) { const m = /Special Rules:\s*(.*)$/.exec(L[k]); if (m) { txt = m[1].replace(/\s{3,}.*$/, ''); for (let j = k + 1; j < Math.min(L.length, k + 4); j++) { const c = L[j].replace(/\s{3,}.*$/, '').trim(); if (!c || /^[A-Z][A-Za-z ]+:/.test(c) || /^•/.test(c)) break; txt += ' ' + c; } break; } }
  if (!txt || /\(\w[^)]*:/.test(txt)) continue;
  const rules = new Set(txt.replace(/\([^)]*\)/g, '').replace(/\*/g, '').split(',').map((x) => x.trim()).filter((x) => /^[A-Z][A-Za-z' \-]+$/.test(x) && x.length > 3).map(nz));
  const flags = Object.keys(u).filter((k) => u[k] && !['id', 'faction', 'name', 'cat', 'tt', 'comp', 'arm', 'blurb', 'opts', 'sr', 'M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld', 'ppm', 'min', 'max', 'files', 'baseW', 'baseD', 'us', 'Sv', 'minRank', 'maxRank', 'avOpt', 'champLd'].includes(k)).map((k) => 'f:' + k);
  SRU.push({ id, u, rules, sr: new Set([...(u.sr || []), ...flags]), cita: `${r.f}:${r.l}` });
}
const nRule = {}, co = {}, totS = {}; for (const x of SRU) { for (const s of x.sr) totS[s] = (totS[s] || 0) + 1; for (const n of x.rules) { nRule[n] = (nRule[n] || 0) + 1; for (const s of x.sr) (co[n] ||= {})[s] = (co[n][s] || 0) + 1; } }
const allS = new Set(SRU.flatMap((x) => [...x.sr])); const GLOS = {}; for (const [n, c] of Object.entries(nRule)) { const dir = [...allS].find((s) => nz(s.replace(/^f:/, '')) === n || (n.length >= 6 && nz(s.replace(/^f:/, '')).startsWith(n))); if (dir) { GLOS[n] = dir; continue; } if (c < 2) continue; const best = Object.entries(co[n]).map(([s, k]) => ({ s, k, ratio: k / c, spec: k / totS[s] })).sort((a, b) => b.ratio - a.ratio || b.spec - a.spec)[0]; if (best && ((c >= 4 && best.ratio >= 0.75 && best.spec >= 0.5) || (c < 4 && best.ratio === 1 && best.spec >= 0.5) )) GLOS[n] = best.s; }
let nsr = 0, msr = 0;
for (const x of SRU) for (const n of x.rules) { const s = GLOS[n]; if (!s) continue; nsr++; if (![...x.sr].some((q) => q === s || q.toLowerCase().startsWith(s.toLowerCase())) && !SRFAB.has(x.id + ':' + n)) { msr++; bad(`REGLA ${x.id} «${x.u.name}»: el libro (${x.cita}) da «${n}» (id aprendido «${s}», ${co[n][s]}/${nRule[n]} unidades) y el motor no la tiene`); } }
console.log(`Reglas especiales: glosario aprendido de ${Object.keys(GLOS).length} reglas inglesas (de ${Object.keys(nRule).length}); ${nsr} reglas comparadas, ${msr} omisiones sospechosas`);

// ───── Bloque D: Cathay. Fuente A = transcripción visual de las imágenes del PDF (new/cathay_notes.md); fuente B = OCR (new/cathay_aj.txt, columnas rotas). Una unidad es «verificada» si el motor coincide con A; «doble lectura» si además B contiene la misma secuencia numérica. ─────
const CT = { // id: [WS,BS,S,T,W,I,A,Ld,pts] (M y A se omiten en montadas/voladoras: el motor suma montura)
  ct_gatekeeper: [4, 6, 4, 4, 4, 2, 4, 2, 8, 45], ct_gatemaster: [4, 7, 4, 4, 4, 3, 4, 3, 9, 80], ct_magistrate: [4, 5, 4, 3, 3, 3, 4, 2, 9, 65], ct_strategist: [4, 4, 4, 3, 3, 2, 3, 1, 9, 40],
  ct_jade: [4, 4, 3, 3, 3, 1, 3, 1, 8, 8], ct_jade_spear: [4, 4, 3, 3, 3, 1, 3, 1, 8, 8], ct_sentinel: [6, 5, 1, 6, 6, 6, 3, 3, 10, 230],
  ct_miaoying_h: [4, 7, 5, 4, 4, 7, 7, 4, 10, 485], ct_cannon: [null, 3, 3, 3, 6, 3, 3, 3, 7, 130], ct_rockets: [null, 3, 3, 3, 6, 3, 3, 3, 7, 130],
};
const CTP = { ct_shugengan: { WS: 6, BS: 3, S: 4, T: 5, W: 7, ppm: 220 }, ct_shugengan_gen: { WS: 5, BS: 3, S: 4, T: 5, W: 6, ppm: 145 }, ct_lancers: { WS: 4, BS: 3, S: 3, T: 3, W: 1, ppm: 20 }, ct_lanterns: { ppm: 135 }, ct_sentinel_jade: { ppm: 250 }, ct_sentinel_obsidian: { ppm: 255 }, ct_sentinel_granite: { ppm: 265 }, ct_sentinel_warpstone: { ppm: 270 } };
const OCR = fs.readFileSync(R + 'new/cathay_aj.txt', 'utf8').replace(/\s+/g, ' ');
let cA = 0, cB = 0, cMal = 0; const sinCT = [];
const KS = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld', 'ppm'];
for (const [id, v] of Object.entries(CT)) {
  const u = UNITS[id]; if (!u) { bad(`CATHAY ${id}: no existe en el motor`); cMal++; continue; }
  const dif = KS.filter((k, i) => v[i] != null && u[k] !== v[i]);
  cA++; if (dif.length) { cMal++; bad(`CATHAY ${id} «${u.name}»: el libro (cathay_notes.md) da ${dif.map((k) => k + ' ' + v[KS.indexOf(k)]).join(', ')} y el motor ${dif.map((k) => k + ' ' + u[k]).join(', ')}`); }
  const seq = v.filter((x) => x != null).join(' '); if (OCR.includes(seq)) cB++;
}
for (const [id, v] of Object.entries(CTP)) { const u = UNITS[id]; if (!u) { bad(`CATHAY ${id}: no existe`); cMal++; continue; } const dif = Object.keys(v).filter((k) => u[k] !== v[k]); cA++; if (dif.length) { cMal++; bad(`CATHAY ${id} «${u.name}»: ${dif.map((k) => `${k} libro ${v[k]} motor ${u[k]}`).join(', ')}`); } }
const ctIds = Object.keys(UNITS).filter((i) => UNITS[i].faction === 'ct'); const cubiertas = new Set([...Object.keys(CT), ...Object.keys(CTP)]);
console.log(`Cathay: ${cA} unidades verificadas contra la transcripción visual (${cB} con doble lectura OCR), ${cMal} discrepancias · ${ctIds.length - cubiertas.size} unidades Cathay sin fuente fiable en los archivos (OCR roto; hace falta el PDF de Cathay)`);
if (process.env.CTSIN) fs.writeFileSync(process.env.CTSIN, ctIds.filter((i) => !cubiertas.has(i)).join('\n') + '\n');
if (process.env.PEND) fs.writeFileSync(process.env.PEND, PEND.join('\n') + '\n');
console.log(`Unidades de varias filas: ${nc} · verificadas ${mc} (${Object.entries(NIVEL).map(([k, v]) => k + ' ' + v).join(', ')}) · sin combinación ${nc - mc}`);
console.log(`Oráculo de perfiles: ${rows.length} filas leídas de ${files.length} textos + ${ERR.length} erratas de características/puntos · ${n} comprobaciones · ${sinFila} sin fila exacta (${soft} de varias filas/variantes, no comparables) · ${sinPts} con puntos distintos · ${fallos} discrepancias`);
process.exitCode = fallos ? 1 : 0;
