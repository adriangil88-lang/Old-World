// v904 — Fase F (límites de motor): reparto de ataques (guarnición/Lanza/Variopinto), cargas, vapor, apoyo de caballería, Golpear primero, huella en terreno, Mano de Khaine, popups de Enanos del Caos, fuentes faltantes. Una prueba por fila de rules/recuento/f_veredictos.tsv + agregados.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, R, DATA } from '../lib3.mjs';
process.env.F_OUT = path.join(os.tmpdir(), 'f_259.tsv');
process.env.F_RESET = '1';
process.env.F_NOPW = process.env.F_NOPW ?? '';
const L = await import('../../../../recuento/f_lib.mjs');
await import('../../../../recuento/f_run.mjs');
const rows = L.rows;
const cat = (c) => rows.filter((r) => r.categoria === c);
T('v904-f-sin-defectos-abiertos', 'rules/recuento/f_veredictos.tsv', 'Ninguna fila de la Fase F queda como DEFECTO_ABIERTO; todo OK/DEFECTO es ejecutado y cita archivo:línea de fuente y de motor.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota && r.nota.length > 20 || /SIN_FUENTE|PARCIAL/.test(r.metodo + r.nota)), 'SIN_FUENTE/PARCIAL explicadas');
  const q = rows.filter((r) => /:\?/.test(r.motor) || /:\?/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v904-f-filas-por-categoria', 'rules/recuento/f_veredictos.tsv', 'Mínimo de filas por categoría y total.', () => {
  for (const [c, n] of [['reparto_edificio', 26], ['reparto_lanza', 9], ['reparto_variopinto', 27], ['cargas_especiales', 19], ['carga_vapor', 27], ['apoyo_caballeria', 70], ['golpear_primero', 60], ['carro_personaje', 43], ['carga_terreno', 28], ['mano_khaine', 3], ['ui_navegador', 18], ['fuentes_faltantes', 8]]) ok(cat(c).length >= n, `${c}: ${cat(c).length} (mínimo ${n})`);
  ok(rows.length >= 340, 'total ' + rows.length);
});
T('v904-f-defectos-corregidos', 'rules/recuento/f_veredictos.tsv', 'Cada defecto corregido lleva CORREGIDO v904 y sonda ejecutada.', () => {
  const d = rows.filter((r) => r.veredicto === 'DEFECTO'); ok(d.length >= 80, d.length + ' defectos corregidos');
  ok(d.every((r) => /CORREGIDO v90[46]/.test(r.nota) && /^ejecutado/.test(r.metodo)), 'todo DEFECTO lleva CORREGIDO y método ejecutado');
});
T('v904-f-mano-khaine', 'new/faq_fof.txt:130', 'Mano de Khaine: CV 7+ (FAQ FoF p.186 manda sobre el 8+ del libro).', () => { ok(DATA.SPELLS.hand_khaine.cv === 7, 'cv ' + DATA.SPELLS.hand_khaine.cv); });
T('v904-f-ogros-imperiales', 'aj_empire.txt:1265 / new/renegade_web.txt:241', 'Ogros Imperiales: web 2026-07-10 (29) más reciente que el AJ impreso (31): v906 H aplica 29.', () => { ok(DATA.UNITS.imp_ogres.ppm === 29, 'ppm ' + DATA.UNITS.imp_ogres.ppm); const r = rows.find((x) => /Ogros Imperiales: la web/.test(x.entrada)); ok(r && r.veredicto === 'DEFECTO' && /29/.test(r.nota), 'fila resuelta'); });
T('v904-f-blast3-eliminado', 'rules/RECUENTO_CIEGO.md', 'Las ramas muertas blast3 del ternario de hechizos ya no existen; blast3 solo vive en tplPlan.', () => { const src = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../../app/js/rules.js'), 'utf8'); const ls = src.split('\n').filter((l) => /\bblast3s?\b/.test(l.replace(/\/\/.*$/, ''))); ok(ls.length === 2, 'blast3 solo en tplPlan: ' + ls.length); ok(!/applySpell0:1[678]/.test(src), 'sin fichas huérfanas'); });
let k = 0;
for (const r of rows) T(`v904-f-fila-${String(++k).padStart(3, '0')}`, `${r.fuente} | ${r.motor}`, `${r.id} ${r.categoria}: ${r.entrada}`.slice(0, 300), () => {
  ok(r.veredicto !== 'DEFECTO_ABIERTO', `${r.id} ${r.veredicto}: ${r.nota}`);
  ok(/:\d+/.test(r.fuente) && /:\d+/.test(r.motor), 'citas archivo:línea');
  if (['OK', 'DEFECTO'].includes(r.veredicto)) ok(/^ejecutado/.test(r.metodo), 'método ejecutado');
});
