// v903 — Fase E2: filas de FAQ (faq_core, faq_fof, faq_rh, faq_cathay). Una fila por entrada del inventario (out/qa_inventory.json); la sonda
// EJECUTA las pruebas del arnés de comportamiento que cubren esa entrada (mismo motor real). Entradas sin prueba → NA/SIN_FUENTE razonado.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { row, ROOT } from './e_lib.mjs';
const BH = ROOT + 'rules/verif/auto/behavior/', INV = JSON.parse(fs.readFileSync(ROOT + 'rules/verif/auto/out/qa_inventory.json', 'utf8'));
globalThis.OPT_FAST = 1;
const L = await import(pathToFileURL(BH + 'lib.mjs').href);
const NOFAQ = process.env.E_NOFAQ === '1';
const before = L.TESTS.length;
const tfile = {}; // id → archivo:línea de la prueba
const ids = INV.map((x) => `T('${x.id}`), tfiles = fs.readdirSync(BH + 'tests').sort().filter((f) => f.endsWith('.mjs'));
for (const f of tfiles) {
  const txt = fs.readFileSync(BH + 'tests/' + f, 'utf8'); if (/recuento|e_run|e_lib/.test(txt)) continue;
  txt.split('\n').forEach((ln, i) => { const m = ln.match(/^T\('([^']+)'/); if (m && !(m[1] in tfile)) tfile[m[1]] = `rules/verif/auto/behavior/tests/${f}:${i + 1}`; });
  if (!NOFAQ && ids.some((i) => txt.includes(i))) await import(pathToFileURL(BH + 'tests/' + f).href);
}
const TXT = Object.fromEntries(tfiles.map((f) => [f, fs.readFileSync(BH + 'tests/' + f, 'utf8').split('\n')]));
const locate = (id) => { if (tfile[id]) return tfile[id]; const pre = id.replace(/-?\d+(:.*)?$/, ''), pre2 = id.split(':')[0].replace(/\d+$/, '');
  for (const f of tfiles) { if (/recuento|e_run|e_lib/.test(TXT[f].join('\n'))) continue; const i = TXT[f].findIndex((x) => /^T\(/.test(x) && (x.includes(pre) || x.includes(pre2)) && x.includes('${')); if (i >= 0) return `rules/verif/auto/behavior/tests/${f}:${i + 1}`; }
  for (const f of tfiles) { if (/recuento|e_run|e_lib/.test(TXT[f].join('\n'))) continue; const i = TXT[f].findIndex((x) => /T\(`/.test(x) && x.includes(pre.split('-')[0])); if (i >= 0) return `rules/verif/auto/behavior/tests/${f}:${i + 1}`; }
  return null; };
const tests = new Map(); for (const t of L.TESTS) { const k = t.id.split(':')[0]; if (!tests.has(k)) tests.set(k, []); tests.get(k).push(t); }
const NA = new Map(L.NA.map((n) => [n.id, n]));
const JS = ['rules.js', 'data.js', 'main.js', 'ai.js', 'render.js'].map((f) => [f, fs.readFileSync(ROOT + 'app/js/' + f, 'utf8').split('\n')]);
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const engOf = (it) => { // primera línea de código del motor que nombra la regla (nombre o términos afectados), preferentemente con «FAQ»
  const keys = [it.name, ...(it.affects || [])].filter((k) => k && k.length > 3 && !/^Page \d/.test(k));
  for (const k of keys) { const rx = new RegExp(esc(k), 'i'); for (const [f, L2] of JS) for (let i = 0; i < L2.length; i++) if (rx.test(L2[i]) && /FAQ|errata/i.test(L2[i])) return `app/js/${f}:${i + 1}`; }
  for (const k of keys) { const rx = new RegExp(esc(k), 'i'); for (const [f, L2] of JS) for (let i = 0; i < L2.length; i++) if (rx.test(L2[i])) return `app/js/${f}:${i + 1}`; }
  return null;
};
export function faq() {
  if (process.env.E_NOFAQ === '1') return; // dentro del arnés (run.mjs) las pruebas FAQ ya se ejecutan por su cuenta; sus filas se leen del TSV
  for (const it of INV) {
    const cat = 'faq_' + (it.src.match(/faq_([a-z]+)/) || [, 'x'])[1];
    const ts = tests.get(it.id) || [];
    const eng = engOf(it) || (ts.map((x) => locate(x.id)).find(Boolean) || `rules/verif/auto/behavior/tests/${tfiles.find((f) => /^2\d_|^3\d_/.test(f))}:1`);
    const ent = `${it.kind === 'qa' ? 'Q&A' : it.kind === 'note' ? 'Nota' : 'Errata'} ${it.name ? it.name + ': ' : ''}${it.text.replace(/\s+/g, ' ').slice(0, 150)}`;
    if (!ts.length) { const na = NA.get(it.id); row(cat, ent, it.src, eng, () => true, { v: na ? 'NA' : 'SIN_FUENTE', nota: na ? `No automatizable: ${na.why || na.reason || na.motivo || JSON.stringify(na).slice(0, 200)}` : 'Sin prueba en el arnés para esta entrada.' }); continue; }
    row(cat, ent, it.src, eng, () => { for (const t of ts) { L.resetDice(); L.AC.n = 0; const r = t.fn(L); if (r && typeof r.then === 'function') throw new Error('prueba asíncrona'); } L.resetDice(); return { ok: true, note: `${ts.length} prueba(s): ${ts.map((t) => t.id).join(', ')}` }; }, { desc: `prueba(s) del arnés (${ts.map((t) => locate(t.id)).join('; ')})`, nota: 'Veredicto = resultado de la prueba escrita contra el texto de la entrada.' });
  }
}
