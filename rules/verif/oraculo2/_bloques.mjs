// Lector común de bloques «Casting Value» (libros/FAQ) para los oráculos 10 y 11.
import fs from 'node:fs';
const R0 = new URL('../../', import.meta.url).pathname;
const files = [...fs.readdirSync(R0).filter((f) => f.endsWith('.txt')), ...fs.readdirSync(R0 + 'new').filter((f) => f.endsWith('.txt') && !/^faq_|ocr300/.test(f)).map((f) => 'new/' + f)];
const blocks = [];
for (const f of files) { const L = fs.readFileSync(R0 + f, 'utf8').replace(/\f/g, '').split('\n');
  L.forEach((ln, i) => { for (const m of ln.matchAll(/Casting Value:\s*(\d+)\+(?:\s*\/\s*(\d+)\+)?/g)) { const c = m.index; const seg = []; for (let k = i - 3; k <= i + 14 && k < L.length; k++) { let s = (L[k] || '').slice(Math.max(0, c - 2)); { const g = /\s{5,}/.exec(s.slice(14)); if (g) s = s.slice(0, 14 + g.index); const q = s.slice(14).search(/(Type:|Casting Value:|Range:|Effect:)/); if (q >= 0) s = s.slice(0, 14 + q); } s = s.slice(0, 130); if (k > i + 1 && /Casting Value:/.test(s)) break; if (k < i && /Casting Value:/.test(s)) { seg.length = 0; continue; } seg.push(s); }
    const t = seg.join(' ').replace(/\s+/g, ' ');
    const rg = /Range:\s*(Combat|Self|Unlimited|\d*D\d+["”]?|\d+["”]?)/i.exec(t), ty = [...t.slice(0, t.search(/Casting Value:/)).matchAll(/Type:\s*([A-Za-z ]+?)\s*(?:Casting|Range|Type|$)/gi)].pop() || /Type:\s*([A-Za-z ]+?)\s*(?:Casting|Range|$)/i.exec(t);
    const h0 = /(\d*D\d+(?:\+\d+)?|\d+|an?\s+single|a single|a)\s+Strength\s+(\d+)\s+hits?(?:[^.]*?AP\s+of\s+-?\s*(\d*))?/i.exec(t), h = h0 && [h0[0], /^an?/i.test(h0[1]) ? '1' : h0[1], h0[2], h0[3] || '0'];
    blocks.push({ f, l: i + 1, cv: [+m[1], m[2] ? +m[2] : null].filter(Boolean), range: rg ? (/^\d*D\d/i.test(rg[1]) ? (+(/^(\d*)D(\d+)/i.exec(rg[1])[1] || 1)) * (+/D(\d+)/i.exec(rg[1])[1]) : /^\d/.test(rg[1]) ? +rg[1].replace(/\D/g, '') : rg[1].toLowerCase()) : null, rangeDice: rg && /^\d*D\d/i.test(rg[1]) ? rg[1] : null, type: ty ? ty[1].trim().toLowerCase() : null, hits: h ? h[1].toUpperCase() : null, S: h ? +h[2] : null, ap: h ? +h[3] : null, t }); } }); }

export { blocks };
