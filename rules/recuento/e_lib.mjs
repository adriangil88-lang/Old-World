// v903 — Fase E (matched play). Infraestructura PROPIA: salida E_OUT (por omisión rules/recuento/e_veredictos.tsv).
// Cada fila se AÑADE al TSV en cuanto se emite (appendFileSync). begin() escribe la cabecera si no existe el fichero o con E_RESET=1.
// GUARDA: E_OUT nunca puede apuntar a otro c*_veredictos.tsv, ni a d_veredictos.tsv ni a ficheros aj_/core_/faq_/b*.tsv.
import fs from 'node:fs';
export const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.E_OUT || new URL('./e_veredictos.tsv', import.meta.url).pathname;
if (/\/[cd][0-9]*[a-z0-9]*_veredictos\.tsv$/.test(OUT) || /\/(aj_|core_|faq_|b[0-9])[^/]*\.tsv$/.test(OUT)) throw new Error('E: la salida apunta a otro TSV: ' + OUT);
if (!/\/e_[^/]*\.tsv$/.test(OUT) && !OUT.startsWith('/tmp') && !OUT.includes('/scratchpad/')) throw new Error('E: salida inesperada ' + OUT);
const ENG = await import(ROOT + 'rules/verif/auto/behavior/engine.mjs'); // motor REAL regenerado desde app/js (con internos exportados)
export const DATA = ENG.DATA;
export const R = ENG.R;
export const HEAD = 'id\tcategoria\tentrada\tfuente_file_line\tmotor_file_line\tveredicto\tmetodo\tnota\n';
export const rows = []; let n = 0;
export const begin = () => { if (process.env.E_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; n = 0; };
const esc = (s) => String(s ?? '').replace(/[\t\n\r]+/g, ' ');
export function emit(categoria, entrada, fuente, motor, veredicto, metodo, nota = '') {
  const r = { id: 'MP-' + String(++n).padStart(4, '0'), categoria, entrada, fuente, motor, veredicto, metodo, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.id, r.categoria, r.entrada, r.fuente, r.motor, r.veredicto, r.metodo, r.nota].map(esc).join('\t') + '\n'); return r;
}
const cache = {};
export const src = (f) => (cache[f] ||= fs.readFileSync(ROOT + 'rules/' + f, 'utf8').split('\n'));
export const eng = (f) => (cache['E' + f] ||= fs.readFileSync(ROOT + 'app/js/' + f, 'utf8').split('\n'));
export const engLine = (f, rx) => { const L = eng(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `app/js/${f}:${i + 1}`; return `app/js/${f}:?`; };
// primera línea de fichero fuente que cumple rx (una sola línea)
export const srcLine = (f, rx) => { const L = src(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `${f}:${i + 1}`; return `${f}:?`; };

// ---- fila con sonda ejecutada. fn() devuelve true | {ok, note}. opt: {fix:true (defecto corregido en v903), v:'NA'|'SIN_FUENTE'|'PARCIAL'|'AUSENTE' (sin sonda), mut:'Mnn' (mutación que la rompe), nota}
const VERIFIED = new Set([...fs.readFileSync(new URL('./e_mut.py', import.meta.url).pathname, 'utf8').matchAll(/^ '(M\d+)':/gm)].map((m) => m[1]));
export function row(cat, entrada, fuente, motor, fn, opt = {}) {
  if (opt.v) return emit(cat, entrada, fuente, motor, opt.v, opt.metodo || 'razonado (sin sonda ejecutable)', opt.nota || '');
  let ok = false, note = '';
  try { const r = fn(); ok = r === true || !!(r && r.ok); note = (r && r.note) || ''; } catch (e) { ok = false; note = 'ERROR ' + String(e.message || e).slice(0, 200); }
  const v = ok ? (opt.fix ? 'DEFECTO' : 'OK') : 'DEFECTO_ABIERTO';
  const metodo = 'ejecutado: ' + (opt.desc || 'sonda sobre el motor real') + (opt.mut ? (VERIFIED.has(opt.mut) ? `; revert verificado (${opt.mut})` : `; mutación ${opt.mut} sin verificar en e_mut.py`) : '');
  return emit(cat, entrada, fuente, motor, v, metodo, (opt.fix ? 'CORREGIDO v903. ' : '') + (opt.nota || '') + (note ? ' ' + note : ''));
}
export const E = (t, n, x = {}) => ({ type: t, models: n ?? (DATA.UNITS[t].min || 1), items: [], opts: [], ...x });
export const A = E;
export const mkGame = (a, b, o = {}) => { const s = R.createGame({ seed: o.seed || 3, armies: [a, b], factions: o.f || ['empire', 'orcs'], limit: o.limit || 2000, scn: o.scn || 'glory', comp: o.comp || 'open', sec: o.sec || 'none', gend: o.gend ?? null, ...(o.cg || {}) }); R.__setCUR(s); if (s.tw) R.setTable(s.tw, s.th); return s; };
export const ENGX = ENG;
