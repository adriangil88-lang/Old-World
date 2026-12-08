// v914 — coherencia de rules/recuento/n_veredictos.tsv (fase H7–H12 reconstruida): cabecera, columnas, veredicto válido, ids únicos y que toda cita de motor/fuente de una fila OK/DEFECTO apunta a un archivo y línea existentes.
import fs from 'node:fs';
import { T, ok, eq } from '../lib2.mjs';
const P = new URL('../../../../recuento/n_veredictos.tsv', import.meta.url).pathname, ROOT = new URL('../../../../../', import.meta.url).pathname;
const rows = () => fs.readFileSync(P, 'utf8').trim().split('\n').map((l) => l.split('\t'));
T('v914-n-veredictos-forma', 'rules/recuento/n_veredictos.tsv', 'Cabecera correcta, 8 columnas por fila, veredicto OK/DEFECTO/SIN_FUENTE e ids únicos', () => {
  const [h, ...r] = rows(); eq(h.join(','), 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', 'cabecera'); ok(r.length >= 8, 'filas: ' + r.length);
  const ids = new Set(); for (const x of r) { eq(x.length, 8, 'columnas de ' + x[0]); ok(['OK', 'DEFECTO', 'SIN_FUENTE'].includes(x[5]), 'veredicto de ' + x[0] + ': ' + x[5]); ok(!ids.has(x[0]), 'id repetido ' + x[0]); ids.add(x[0]); }
});
T('v914-n-veredictos-citas', 'rules/recuento/n_veredictos.tsv', 'Las citas archivo:línea de las filas OK/DEFECTO existen (el archivo y la línea ≤ longitud)', () => {
  const [, ...r] = rows(); let n = 0;
  for (const x of r) { if (x[5] === 'SIN_FUENTE') continue; for (const c of [x[3], x[4]]) { const m = /^(.+?):(\d+)$/.exec(c); if (!m) continue; const cand = [ROOT + 'rules/' + m[1], ROOT + m[1]].find((p) => fs.existsSync(p)); ok(!!cand, x[0] + ': no existe ' + m[1]); if (cand) { ok(fs.readFileSync(cand, 'utf8').split('\n').length >= +m[2], x[0] + ': línea fuera de rango ' + c); n++; } } }
  ok(n >= 6, 'citas comprobadas: ' + n);
});
