// v910 — Fase H5 (cierre de pendientes del recuento final). Biblioteca PROPIA, autónoma: salida L_OUT (por omisión rules/recuento/l_veredictos.tsv, ids HT-).
// Cada fila se AÑADE al TSV en cuanto se emite (appendFileSync); begin() escribe la cabecera si no existe o con L_RESET=1.
// GUARDA: L_OUT debe ser l_*veredictos.tsv (o /tmp, scratchpad); falla si apunta a cualquier otro *_veredictos.tsv.
import fs from 'node:fs';
export const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.L_OUT || new URL('./l_veredictos.tsv', import.meta.url).pathname;
const base = OUT.split('/').pop();
if (/_veredictos\.tsv$/.test(base) && !/^l[0-9a-z]*_veredictos\.tsv$/.test(base)) throw new Error('L: la salida apunta a otro *_veredictos.tsv: ' + OUT);
if (!/\/l[0-9a-z_]*\.tsv$/.test(OUT) && !OUT.startsWith('/tmp') && !OUT.includes('/scratchpad/')) throw new Error('L: salida inesperada ' + OUT);
const ENG = await import(ROOT + 'rules/verif/auto/behavior/engine.mjs'); // motor REAL regenerado desde app/js
export const DATA = ENG.DATA;
export const R = ENG.R;
export const ENGX = ENG;
export const HEAD = 'id\tcategoria\tentrada\tfuente_file_line\tmotor_file_line\tveredicto\tmetodo\tnota\n';
export const rows = []; let n = 0;
export const begin = () => { if (process.env.L_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; n = 0; };
const esc = (s) => String(s ?? '').replace(/[\t\n\r]+/g, ' ');
export function emit(categoria, entrada, fuente, motor, veredicto, metodo, nota = '') {
  const r = { id: 'HT-' + String(++n).padStart(4, '0'), categoria, entrada, fuente, motor, veredicto, metodo, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.id, r.categoria, r.entrada, r.fuente, r.motor, r.veredicto, r.metodo, r.nota].map(esc).join('\t') + '\n'); return r;
}
const cache = {};
export const src = (f) => (cache[f] ||= fs.readFileSync(ROOT + 'rules/' + f, 'utf8').split('\n'));
export const eng = (f) => (cache['E' + f] ||= fs.readFileSync(ROOT + 'app/js/' + f, 'utf8').split('\n'));
export const engLine = (f, rx) => { const L = eng(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `app/js/${f}:${i + 1}`; return `app/js/${f}:?`; };
export const srcLine = (f, rx) => { const L = src(f); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return `${f}:${i + 1}`; return `${f}:?`; };
const MUTF = new URL('./l_mut.py', import.meta.url).pathname;
const VERIFIED = new Set(fs.existsSync(MUTF) ? [...fs.readFileSync(MUTF, 'utf8').matchAll(/^ '(L\d+)':/gm)].map((m) => m[1]) : []);
// fila con sonda ejecutada. fn() => true | {ok,note}. opt: {fix, v:'NA'|'SIN_FUENTE'|'PARCIAL'|'AUSENTE', mut:'Hnn', desc, nota, metodo}
export function row(cat, entrada, fuente, motor, fn, opt = {}) {
  if (opt.v) return emit(cat, entrada, fuente, motor, opt.v, opt.metodo || 'razonado (sin sonda ejecutable)', opt.nota || '');
  let ok = false, note = '';
  try { const r = fn(); ok = r === true || !!(r && r.ok); note = (r && r.note) || ''; } catch (e) { ok = false; note = 'ERROR ' + String(e.message || e).slice(0, 200); }
  const v = ok ? (opt.fix ? 'DEFECTO' : 'OK') : 'DEFECTO_ABIERTO';
  const metodo = 'ejecutado: ' + (opt.desc || 'sonda sobre el motor real') + (opt.mut ? (VERIFIED.has(opt.mut) ? `; revert verificado (${opt.mut})` : `; mutación ${opt.mut} sin verificar en l_mut.py`) : '');
  return emit(cat, entrada, fuente, motor, v, metodo, (opt.fix ? 'CORREGIDO v910. ' : '') + (opt.nota || '') + (note ? ' ' + note : ''));
}
export const E = (t, n, x = {}) => ({ type: t, models: n ?? (DATA.UNITS[t].min || 1), items: [], opts: [], ...x });
export const mkGame = (a, b, o = {}) => { const s = R.createGame({ seed: o.seed || 3, armies: [a, b], factions: o.f || ['empire', 'orcs'], limit: o.limit || 2000, scn: o.scn || 'glory', comp: o.comp || 'open', sec: o.sec || 'none', gend: o.gend ?? null, ...(o.cg || {}) }); R.__setCUR(s); if (s.tw) R.setTable(s.tw, s.th); return s; };
