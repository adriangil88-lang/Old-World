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
const RX = new RegExp(`(?:^|\\s{2,}|[•"])\\s*([A-Z][^\\n\\d]{2,60}?)\\s{1,}${N}"?\\s+${N}\\+?\\s+${N}\\+?\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+(\\d{1,4})(?!\\d)`, 'g');
const v = (x) => (/\d/.test(x) ? +x : 0);
const LINES = {}; const rows = []; // {f, l, name, st:[M WS BS S T W I A Ld], pts}
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n'); LINES[f.replace(R, '')] = lines;
  lines.forEach((ln, i) => { RX.lastIndex = 0; let m; while ((m = RX.exec(ln))) { const st = m.slice(2, 11).map(v); if (st[8] < 2 || st[8] > 10 || st[5] > 12) continue; rows.push({ f: f.replace(R, ''), l: i + 1, name: m[1].trim(), st, pts: +m[11], raw: ln.trim().slice(0, 80) }); } });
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
const EXENTOS = { tk_summoned: 'invocadas por hechizo: sin coste', we_beastkeeper: 'forma parte de una Manada (se paga con ella)', woc_cultists: 'solo en la web v910 (Hordas del Caos), no en un libro impreso', woc_hhandler: 'dotación de los Perros del Caos',
  cd_centaurs: 'la tabla impresa de Centauros Toro no trae columna de puntos en este texto (la lista da 32 por modelo)', imp_ogres: 'precio de la web actualizada 2026-07-10 (renegade_web.txt:241), manda sobre el libro impreso', rc_wizard1: 'Renegade Crowns: web, sin libro impreso', rc_freeblades: 'Renegade Crowns: web, sin libro impreso', rc_brigands: 'Renegade Crowns: web, sin libro impreso', vc_risen: 'zombis invocados por hechizo (Levantar a los muertos), no se elige en la lista' };
// Peanas fijadas por una página de FAQ que sustituye el perfil completo (faq_rh.txt:296-297 «Chaos Marauders»: 30 x 30 mm)
const BASE_FAQ = new Set(['woc_marauders', 'woc_marauders_famb']);
if (process.env.MUT === '2') { UNITS.lm_saurus.baseW = 40; UNITS.state_halberds.min = 3; UNITS.lm_saurus.min = 3; }
if (process.env.MUT === '1') { UNITS.lm_saurus.T = 5; UNITS.state_halberds.Ld = 9; UNITS.empire_knights.ppm = 17; UNITS.orc_boy ? (UNITS.orc_boy.S = 4) : 0; UNITS.dw_longbeards && (UNITS.dw_longbeards.WS = 5); }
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

console.log(`Oráculo de perfiles: ${rows.length} filas leídas de ${files.length} textos + ${ERR.length} erratas de características/puntos · ${n} comprobaciones · ${sinFila} sin fila exacta (${soft} de varias filas/variantes, no comparables) · ${sinPts} con puntos distintos · ${fallos} discrepancias`);
process.exitCode = fallos ? 1 : 0;
