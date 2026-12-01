// v896 C4 — lector ciego de rules/new/leg_vampires.txt: extrae filas de perfil, tipo de tropa, peana, tamaño, equipo y reglas especiales directamente del texto de la fuente.
import fs from 'node:fs';
const ROOT = new URL('../../', import.meta.url).pathname;
const raw = fs.readFileSync(ROOT + 'rules/new/leg_vampires.txt', 'utf8').split('\n').map((l) => l.replace(/\f/g, ''));
const L = raw.map((l, i) => ({ n: i + 1, t: l }));
const left = (t) => t.split(/ {2,}/).filter(Boolean);
const PROF = /^(\S.*?)\s{2,}([\d-]+|D\d|\dD\d)\s+([\d-]+)\s+([\d-]+)\s+([\d-]+)\s+([\d-]+)\s+([\d-]+)\s+([\d-]+)\s+(\d?D?\d*|-|\d\+?D?\d*)\s+([\d-]+)(?:\s+(\+?\d+|-))?/;
const num = (x) => (x === '-' ? null : /^\d+$/.test(x) ? +x : x);
export function parse() {
  const out = []; let cur = null;
  for (let i = 0; i < L.length; i++) {
    const t = L[i].t;
    if (/^\s*M\s+WS\s+BS\s+S\s+T\s+W\s+I\s+A\s+Ld\s+Points/.test(t)) { cur = { hdr: L[i].n, rows: [], f: {} }; out.push(cur); continue; }
    if (!cur) continue;
    const m = PROF.exec(t.replace(/^\s+/, ''));
    if (m && !cur.f.tt && cur.rows.length < 6) { const p = t.trim().split(/\s{2,}/); const name = p[0]; const nums = p[1] ? [] : []; const mm = /^(.*?)\s{2}(.*)$/.exec(t.trim()); const toks = mm[2].trim().split(/\s+/); const st = toks.slice(0, 9).map(num); const pts = toks[9]; if (st.length === 9) cur.rows.push({ name: mm[1].trim(), line: L[i].n, st, pts: pts === undefined ? null : /^\+/.test(pts) ? pts : pts === '-' ? null : +pts }); continue; }
    const f = /^(Troop Type|Base Size|Unit Size|Armour Value|Equipment):\s+(.*?)(\s{2,}.*)?$/.exec(t.trim() ? t : '');
    if (f && !cur.f[f[1]]) { cur.f[f[1]] = f[2].trim(); cur.f['ln_' + f[1]] = L[i].n; if (f[1] === 'Troop Type') cur.f.tt = f[2].trim(); continue; }
    if (/^Special Rules:/.test(t.trim()) && !cur.f.rules) {
      const seg = (s) => left(s)[0] || ''; let acc = seg(t.trim().replace(/^Special Rules:\s*/, '')); let j = i;
      while ((acc.trim() === '' || /[,:]$/.test(acc.trim())) && j + 1 < L.length) { j++; const nx = L[j].t; if (/^\S/.test(nx) && !/^•/.test(nx)) break; const sg = seg(nx.trim()); if (!sg) break; acc += ' ' + sg; }
      cur.f.rules = acc.replace(/\s+/g, ' ').trim(); cur.f.ln_rules = L[i].n; continue;
    }
  }
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('c4_vpparse.mjs')) for (const b of parse()) console.log(b.hdr, b.rows.map((r) => `${r.name}[${r.line}] ${r.st.join(' ')} pts=${r.pts}`).join(' || '), '|', b.f['Troop Type'], '|', b.f['Base Size'], '|', b.f['Unit Size'], '|', b.f['Armour Value'], '|', b.f.rules);
