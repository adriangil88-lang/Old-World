// v903 — Fase E: parser ciego de bloques «composition list» de las fuentes (porcentajes por categoría), por columnas.
// Devuelve bloques {file, line (primera línea del bloque), titulo, cats:{chars,core,special,rare,merc,allies:{pct,kind,line}}}
import fs from 'node:fs';
export const ROOT = new URL('../../', import.meta.url).pathname;
const HEAD = /\b(Characters|Core|Special|Rare|Mercenaries|Allies)\b/;
export function parseBlocks(file) {
  const L = fs.readFileSync(ROOT + 'rules/' + file, 'utf8').split('\n'); const blocks = []; let cur = null;
  for (let i = 0; i < L.length; i++) {
    const ln = L[i]; const rx = /(Up to|At least)\s+(\d+)\s*%/gi; let m;
    while ((m = rx.exec(ln))) {
      const col = m.index; let cat = null;
      for (let j = i - 1; j >= Math.max(0, i - 4) && !cat; j--) { const hm = [...L[j].matchAll(new RegExp(HEAD, 'g'))].filter((x) => Math.abs(x.index - col) <= 14); if (hm.length) cat = hm[hm.length - 1][1]; }
      const kind = /Up to/i.test(m[1]) ? 'max' : 'min'; const rest = ln.slice(m.index, m.index + 130) + ' ' + (L[i + 1] || '').slice(Math.max(0, col), col + 90);
      if (!cat) cat = /merc/i.test(rest) ? 'Mercenaries' : /allied/i.test(rest) ? 'Allies' : '?';
      if (cat === 'Characters' && cur && cur.cats.chars) cur = null;
      if (cat === 'Characters' || !cur) { cur = { file, line: i + 1, cats: {} }; blocks.push(cur); }
      const key = { Characters: 'chars', Core: 'core', Special: 'special', Rare: 'rare', Mercenaries: 'merc', Allies: 'allies' }[cat] || '?';
      cur.cats[key] = { pct: +m[2], kind, line: i + 1, txt: rest.slice(0, 100) };
    }
  }
  // título del bloque: última línea con «composition list» / «Army of Infamy» en las 40 líneas previas
  for (const b of blocks) { let t = ''; for (let j = b.line - 1; j >= Math.max(0, b.line - 45); j--) { if (/Composition\s+List|Army of Infamy|Grand\s+Army/i.test(L[j])) { t = L[j].trim().replace(/\s+/g, ' ').slice(0, 90); break; } } b.titulo = t; }
  return blocks;
}

// Entradas (viñetas) de un bloque de lista de composición, por columna. Devuelve [{cat, text, line, sub:[...]}]
export function parseEntries(file, b) {
  const L = fs.readFileSync(ROOT + 'rules/' + file, 'utf8').split('\n');
  const cols = Object.values(b.cats).map((c) => { const t = L[c.line - 1]; const m = [...t.matchAll(/(Up to|At least)\s+\d+\s*%/gi)].map((x) => x.index); return m; }).flat();
  const right = cols.filter((c) => c >= 55); const split = right.length ? Math.min(...right) - 3 : 1e9;
  const start = Math.max(0, b.line - 4); let end = start;
  for (let i = b.line; i < Math.min(L.length, b.line + 60); i++) { end = i; if (/Battle Standard Bearer|Troop Type|Unit Size|^\s*M\s+WS\s+BS/.test(L[i]) && i > b.line + 3) break; }
  const out = [];
  for (const [side, from, to] of [['L', 0, split], ['R', split, 1e9]]) {
    let cat = null, cur = null;
    for (let i = start; i < end; i++) {
      const t = (side === 'L' ? L[i].slice(0, split) : L[i].slice(split)).replace(/\s+$/, ''); if (!t.trim()) { continue; }
      const tt = t.trim(); const hm = /^(Characters|Core|Special|Rare|Mercenaries|Allies)\b\s*$/.exec(tt);
      if (hm) { cat = hm[1]; cur = null; continue; }
      if (/^(Up to|At least) \d+%|^on mercenaries|^allied contingent|^points value|^composition list|^of your army|^[(]|drawn from|^(Any|One of the following)/i.test(tt) && !/^[•-]/.test(tt)) { cur = null; if (!cat) continue; continue; }
      if (/^[•*+]/.test(tt)) { cur = { cat, text: tt.replace(/^[•*+]\s*/, ''), line: i + 1, sub: [], side }; out.push(cur); }
      else if (/^-/.test(tt) && cur) { cur.sub.push(tt.replace(/^-\s*/, '')); }
      else if (cur && cat) { if (cur.sub.length) cur.sub[cur.sub.length - 1] += ' ' + tt; else cur.text += ' ' + tt; }
    }
  }
  return out;
}

// Texto por categoría de un bloque (columnas separadas) con mapa carácter→línea. Devuelve {cat:{text, lines:[{from,line}]}}
export function blockText(file, b) {
  const L = fs.readFileSync(ROOT + 'rules/' + file, 'utf8').split('\n');
  const cols = Object.values(b.cats).map((c) => [...L[c.line - 1].matchAll(/(Up to|At least)\s+\d+\s*%/gi)].map((x) => x.index)).flat();
  const right = cols.filter((c) => c >= 55); const split = right.length ? Math.min(...right) - 3 : 1e9;
  const start = Math.max(0, b.line - 4); let end = start;
  for (let i = b.line; i < Math.min(L.length, b.line + 70); i++) { end = i; if (/Battle Standard Bearer|Troop Type|Unit Size|^\s*M\s+WS\s+BS|Magic Items\s*$|Special Rules\s*$/.test(L[i]) && i > b.line + 3) break; }
  const out = {};
  for (const side of ['L', 'R']) {
    let cat = null;
    for (let i = start; i < end; i++) {
      const t = (side === 'L' ? L[i].slice(0, split) : L[i].slice(split)).trim(); if (!t) continue;
      const hm = /^(Characters|Core|Special|Rare|Mercenaries|Allies)\s*$/.exec(t); if (hm) { cat = hm[1]; out[cat] ||= { text: '', lines: [] }; continue; }
      if (!cat || /^(Up to|At least) \d+\s*%|^(on mercenaries|points value may|allied contingent|of your army)/i.test(t) && !/^[•*]/.test(t)) { if (!cat || /^(Up to|At least)/i.test(t)) continue; }
      const o = out[cat]; o.lines.push({ from: o.text.length, line: i + 1 }); o.text += (o.text ? ' ' : '') + t.replace(/^[•*]\s*/, '');
    }
  }
  return out;
}
export const lineAt = (o, pos) => { let ln = o.lines[0]?.line; for (const l of o.lines) if (l.from <= pos) ln = l.line; return ln; };
