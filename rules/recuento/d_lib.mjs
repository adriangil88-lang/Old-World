// v902 — Fase D (auditoría inversa motor → fuente). Infraestructura PROPIA: salida D_OUT (por omisión rules/recuento/d_veredictos.tsv).
// Cada fila se AÑADE al TSV en cuanto se emite (appendFileSync). begin() escribe la cabecera si no existe el fichero o con D_RESET=1.
// GUARDA: D_OUT nunca puede apuntar a otro c*_veredictos.tsv ni a ficheros aj_/core_/faq_/b*.tsv.
import fs from 'node:fs';
export const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.D_OUT || new URL('./d_veredictos.tsv', import.meta.url).pathname;
if (/\/c[0-9][0-9a-z]*_veredictos\.tsv$/.test(OUT) || /\/(aj_|core_|faq_|b[0-9])[^/]*\.tsv$/.test(OUT)) throw new Error('D: la salida apunta a otro TSV: ' + OUT);
if (!/\/d_[^/]*\.tsv$/.test(OUT) && !OUT.startsWith('/tmp') && !OUT.includes('/scratchpad/')) throw new Error('D: salida inesperada ' + OUT);
export const DATA = await import(ROOT + 'app/js/data.js');
export const R = await import(ROOT + 'app/js/rules.js');
const HEAD = 'id\tcategoria\tentrada\tfuente_file_line\tmotor_file_line\tveredicto\tmetodo\tnota\n';
export const rows = []; let n = 0;
export const begin = () => { if (process.env.D_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; n = 0; };
const esc = (s) => String(s ?? '').replace(/[\t\n\r]+/g, ' ');
export function emit(categoria, entrada, fuente, motor, veredicto, metodo, nota = '') {
  const r = { id: 'DA-' + String(++n).padStart(3, '0'), categoria, entrada, fuente, motor, veredicto, metodo, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.id, r.categoria, r.entrada, r.fuente, r.motor, r.veredicto, r.metodo, r.nota].map(esc).join('\t') + '\n'); return r;
}
// ---- lectura de fuentes y del motor (siempre texto real del fichero, por regex de línea)
const cache = {};
export const src = (f) => (cache[f] ||= fs.readFileSync(ROOT + 'rules/' + f, 'utf8').split('\n'));
export const eng = (f) => (cache['E' + f] ||= fs.readFileSync(ROOT + 'app/js/' + f, 'utf8').split('\n'));
export const engLine = (f, rx) => { const L = eng(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `app/js/${f}:${i + 1}`; return `app/js/${f}:?`; };
export const itemLine = (k) => engLine('data.js', new RegExp(`^\\s*${k.replace(/[$]/g, '\\$')}: \\{.*\\bcost:`));
export const SRC_FILES = ['new/sc_reclaim.txt', 'new/core_rulebook.txt', 'fof.txt', 'rh.txt', 'new/aj_beasts2.txt', 'new/aj_bretonnia.txt', 'new/aj_chaos2.txt', 'new/aj_dwarfs2.txt', 'new/aj_empire2.txt', 'new/aj_highelves.txt', 'new/aj_orcs2.txt', 'new/aj_tk2.txt', 'new/aj_wood2.txt', 'new/aj_westerland_ocr300.txt', 'new/battlemarch.txt', 'new/cathay_aj.txt', 'new/cathay_dawn.txt', 'new/leg_chaosdwarfs.txt', 'new/leg_daemons.txt', 'new/leg_darkelves.txt', 'new/leg_lizardmen.txt', 'new/leg_ogres.txt', 'new/leg_skaven.txt', 'new/leg_vampires.txt', 'new/renegade_web.txt', 'new/sc_shores.txt', 'new/sc_tower.txt', 'new/sc_waystones.txt', 'new/quickref.txt', 'new/faq_core.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_cathay.txt', 'new/cathay_notes.md', 'matched.txt'];
// Sección de data.js → ficheros preferentes (la fuente de cada bloque de ITEMS según su comentario)
export const SECT = [[2547, ['new/battlemarch.txt']], [2568, ['new/cathay_aj.txt', 'new/cathay_dawn.txt']], [2586, ['new/core_rulebook.txt', 'fof.txt', 'rh.txt']], [2646, ['fof.txt', 'rh.txt', 'new/aj_westerland_ocr300.txt']], [2717, ['fof.txt']], [2774, ['fof.txt']], [2800, ['rh.txt']], [2817, ['rh.txt']], [2841, ['rh.txt']], [2854, ['new/aj_tk2.txt']], [2872, ['new/aj_chaos2.txt']], [2891, ['new/aj_beasts2.txt']], [2911, ['new/aj_empire2.txt']], [2930, ['new/aj_bretonnia.txt']], [2946, ['new/aj_highelves.txt']], [2965, ['new/aj_dwarfs2.txt']], [2984, ['new/leg_chaosdwarfs.txt']], [3003, ['new/leg_daemons.txt']], [3043, ['new/leg_darkelves.txt']], [3062, ['new/leg_lizardmen.txt']], [3088, ['new/leg_ogres.txt']], [3107, ['new/leg_skaven.txt']], [3125, ['new/leg_vampires.txt']], [3149, ['new/aj_orcs2.txt']], [3168, ['fof.txt']], [3169, ['new/aj_wood2.txt']], [3201, ['new/aj_westerland_ocr300.txt']], [3223, ['fof.txt']], [3231, ['new/aj_wood2.txt', 'fof.txt', 'rh.txt', 'new/core_rulebook.txt']]];
export const prefFiles = (ln) => { let r = []; for (const [a, b] of SECT) if (ln >= a) r = b; return r; };
// Primera línea de las fuentes que contiene el nombre (regex) y de la que sale una cifra de puntos; preferencia: ficheros de la sección.
export const COST_RX = /(?:^|[^\d+\-])(\d{1,3})\s*(?:points?|pts)\b/gi;
export function costFrom(L, i, col, len = 0) {
  // cifra «NN points» en la misma línea tras el nombre (entre medias solo basura de puntos/OCR, hasta 140 caracteres sin cifras)
  const t = L[i].slice(col + len); const m = /^.{0,140}?(?<![\d])(\d{1,3})\s*(?:points?|pts)\b/i.exec(t);
  if (m) return +m[1];
  if (/^.{0,140}?\.{3,}\s*Free\b/i.test(t)) return 0;
  const n = /^[^\d(]{0,16}?(\d{1,3})\s*[(,|]/.exec(t); return n && /cathay_notes/.test(FILE_NOW) ? +n[1] : null; // notas de Cathay (leídas de imagen): «Nombre NN (reglas)»
}
let FILE_NOW = '';
// el OCR a veces separa la cabecera y la cifra: línea siguiente formada solo por puntos + «NN Points»
export const lookahead = (L, i) => { for (let j = i + 1; j <= i + 4 && j < L.length; j++) { const m = /^[\s.‘’'~"_-]{0,8}\.{0,}\s*\+?(\d{1,3})\s*Points?\s*$/i.exec(L[j]); if (m && /^[\s.‘’'~"_-]*\.|^\s*\.?\d/.test(L[j])) return +m[1]; } return null; };
export function locate(rxs, files, want = null) {
  const rx = new RegExp(rxs, 'i'); let first = null;
  for (const f of files) { FILE_NOW = f; const L = src(f); for (let i = 0; i < L.length; i++) { const m = rx.exec(L[i]); if (!m) continue; const c = costFrom(L, i, m.index, m[0].length) ?? lookahead(L, i); const hit = { f, line: i + 1, cost: c, text: L[i], idx: m.index }; if (!first) first = hit; if (c != null && (want == null || c === want)) return hit; } }
  // sin coste coincidente: devuelve el primer acierto con coste legible, o el primero a secas
  for (const f of files) { FILE_NOW = f; const L = src(f); for (let i = 0; i < L.length; i++) { const m = rx.exec(L[i]); if (!m) continue; const c = costFrom(L, i, m.index, m[0].length) ?? lookahead(L, i); if (c != null) return { f, line: i + 1, cost: c, text: L[i], idx: m.index }; } }
  return first;
}
export const ref = (h) => (h ? `${h.f}:${h.line}` : 'sin_fuente');
// bloque de texto de una entrada: desde su línea hasta la siguiente cabecera «....NN points» o 16 líneas
export function block(f, line, max = 18, idx = 0) {
  // texto de la entrada en SU columna: ventana de 74 caracteres desde la columna de la cabecera (los PDF son de dos columnas); termina en la siguiente cabecera «....NN points/Free» de la misma columna
  const Ls = src(f); const out = []; const c0 = Math.max(0, idx - 2);
  for (let i = line - 1; i < Math.min(Ls.length, line - 1 + max); i++) { const t = Ls[i].slice(c0, idx < 8 ? 76 : c0 + 76 + 60); if (i > line - 1 && /\S.{0,60}\.{3,}\s*(\+?\d+\s*points?|Free)/i.test(t.slice(0, 90))) break; out.push(i === line - 1 ? Ls[i].slice(Math.max(0, idx)) : t); }
  return out.join('\n');
}
