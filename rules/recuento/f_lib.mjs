// v904 — Fase F (límites de motor). Biblioteca PROPIA, autónoma: salida F_OUT (por omisión rules/recuento/f_veredictos.tsv).
// Cada fila se AÑADE al TSV en cuanto se emite (appendFileSync); begin() escribe la cabecera si no existe o con F_RESET=1.
// GUARDA: F_OUT debe ser f_*_veredictos.tsv / f_veredictos.tsv (o /tmp, scratchpad); falla si apunta a cualquier otro *_veredictos.tsv.
import fs from 'node:fs';
export const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.F_OUT || new URL('./f_veredictos.tsv', import.meta.url).pathname;
const base = OUT.split('/').pop();
if (/_veredictos\.tsv$/.test(base) && !/^f[0-9a-z]*_veredictos\.tsv$/.test(base) && !/^f_/.test(base)) throw new Error('F: la salida apunta a otro *_veredictos.tsv: ' + OUT);
if (/\/(aj_|core_|faq_|b[0-9]|[a-eg-z][0-9]*[a-z0-9]*_veredictos)[^/]*\.tsv$/.test(OUT)) throw new Error('F: la salida apunta a otro TSV: ' + OUT);
if (!/\/f[0-9a-z_]*\.tsv$/.test(OUT) && !OUT.startsWith('/tmp') && !OUT.includes('/scratchpad/')) throw new Error('F: salida inesperada ' + OUT);
const ENG = await import(ROOT + 'rules/verif/auto/behavior/engine.mjs'); // motor REAL regenerado desde app/js
export const DATA = ENG.DATA;
export const R = ENG.R;
export const ENGX = ENG;
export const HEAD = 'id\tcategoria\tentrada\tfuente_file_line\tmotor_file_line\tveredicto\tmetodo\tnota\n';
export const rows = []; let n = 0;
export const begin = () => { if (process.env.F_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; n = 0; };
const esc = (s) => String(s ?? '').replace(/[\t\n\r]+/g, ' ');
export function emit(categoria, entrada, fuente, motor, veredicto, metodo, nota = '') {
  const r = { id: 'FL-' + String(++n).padStart(4, '0'), categoria, entrada, fuente, motor, veredicto, metodo, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.id, r.categoria, r.entrada, r.fuente, r.motor, r.veredicto, r.metodo, r.nota].map(esc).join('\t') + '\n'); return r;
}
const cache = {};
export const src = (f) => (cache[f] ||= fs.readFileSync(ROOT + 'rules/' + f, 'utf8').split('\n'));
export const eng = (f) => (cache['E' + f] ||= fs.readFileSync(ROOT + 'app/js/' + f, 'utf8').split('\n'));
export const engLine = (f, rx) => { const L = eng(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `app/js/${f}:${i + 1}`; return `app/js/${f}:?`; };
export const srcLine = (f, rx) => { const L = src(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `${f}:${i + 1}`; return `${f}:?`; };
const VERIFIED = new Set(fs.existsSync(new URL('./f_mut.py', import.meta.url).pathname) ? [...fs.readFileSync(new URL('./f_mut.py', import.meta.url).pathname, 'utf8').matchAll(/^ '(F\d+)':/gm)].map((m) => m[1]) : []);
// fila con sonda ejecutada. fn() => true | {ok,note}. opt: {fix, v:'NA'|'SIN_FUENTE'|'PARCIAL'|'AUSENTE', mut:'Fnn', desc, nota}
export function row(cat, entrada, fuente, motor, fn, opt = {}) {
  if (opt.v) return emit(cat, entrada, fuente, motor, opt.v, opt.metodo || 'razonado (sin sonda ejecutable)', opt.nota || '');
  let ok = false, note = '';
  try { const r = fn(); ok = r === true || !!(r && r.ok); note = (r && r.note) || ''; } catch (e) { ok = false; note = 'ERROR ' + String(e.message || e).slice(0, 200); }
  const v = ok ? (opt.fix ? 'DEFECTO' : 'OK') : 'DEFECTO_ABIERTO';
  const metodo = 'ejecutado: ' + (opt.desc || 'sonda sobre el motor real') + (opt.mut ? (VERIFIED.has(opt.mut) ? `; revert verificado (${opt.mut})` : `; mutación ${opt.mut} sin verificar en f_mut.py`) : '');
  return emit(cat, entrada, fuente, motor, v, metodo, (opt.fix ? 'CORREGIDO v904. ' : '') + (opt.nota || '') + (note ? ' ' + note : ''));
}
export const E = (t, n, x = {}) => ({ type: t, models: n ?? (DATA.UNITS[t].min || 1), items: [], opts: [], ...x });
export const mkGame = (a, b, o = {}) => { const s = R.createGame({ seed: o.seed || 3, armies: [a, b], factions: o.f || ['empire', 'orcs'], limit: o.limit || 2000, scn: o.scn || 'glory', comp: o.comp || 'open', sec: o.sec || 'none', gend: o.gend ?? null, ...(o.cg || {}) }); R.__setCUR(s); if (s.tw) R.setTable(s.tw, s.th); return s; };
