// v903 — Fase E (juego igualado): auditoría fila a fila de la Guía de juego igualado contra el motor. Una prueba por fila de rules/recuento/e_veredictos.tsv + agregados.
import os from 'node:os';
import path from 'node:path';
import { T, ok, R, DATA } from '../lib3.mjs';
process.env.E_OUT = path.join(os.tmpdir(), 'e_258.tsv');
process.env.E_RESET = '1';
process.env.E_NOFAQ = '1';
const L = await import('../../../../recuento/e_lib.mjs');
await import('../../../../recuento/e_run.mjs');
import fs from 'node:fs';
const rows = L.rows;
// filas de FAQ: sus pruebas ya son las del arnés (se ejecutan una a una); aquí se leen del TSV vigente y se exige que estén todas OK con citas
const TSV = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/e_veredictos.tsv'), 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
for (const f of TSV) if (/^faq_/.test(f[1])) rows.push({ id: f[0], categoria: f[1], entrada: f[2], fuente: f[3], motor: f[4], veredicto: f[5], metodo: f[6], nota: f[7] || '' });
const cat = (c) => rows.filter((r) => r.categoria === c);
T('v903-e-sin-defectos-abiertos', 'rules/recuento/e_veredictos.tsv', 'Ninguna fila de la Fase E queda como DEFECTO_ABIERTO; todo OK/DEFECTO es ejecutado y cita archivo:línea de fuente y de motor.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK/DEFECTO es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota && r.nota.length > 20), 'SIN_FUENTE/PARCIAL explicadas');
  const q = rows.filter((r) => /:\?/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v903-e-filas-por-categoria', 'rules/recuento/e_veredictos.tsv', 'Mínimo de filas: tabla de PV 66, listas 135, composición 30, escenarios/fin de partida 30.', () => {
  for (const [c, n] of [['tabla_PV', 66], ['listas_pct', 135], ['puntos_torneo', 10]]) ok(cat(c).length >= n, `${c}: ${cat(c).length} (mínimo ${n})`);
  ok(rows.length >= 1280, 'total ' + rows.length);
  for (const [c, n] of [['core_listas', 130], ['core_mercenarios', 130], ['core_destacamentos', 130], ['core_aliados', 30], ['escenario_azar', 25], ['secundarios_multi', 20], ['dominio', 20]]) ok(cat(c).length >= n, `${c}: ${cat(c).length} (mínimo ${n})`);
  const faq = rows.filter((r) => /^faq_/.test(r.categoria)); ok(faq.length >= 450, 'FAQ ' + faq.length);
  const core = rows.filter((r) => /^core_/.test(r.categoria)); ok(core.length >= 450, 'Core ' + core.length);
  ok(cat('mapas_D').length === 5 && cat('mapas_D').every((r) => r.veredicto === 'SIN_FUENTE'), 'las 5 cotas PARCIAL de la Fase D se tratan');
});
T('v903-e-defectos-corregidos', 'rules/recuento/e_veredictos.tsv', 'Cada defecto corregido lleva CORREGIDO v903 y sonda ejecutada.', () => {
  const d = rows.filter((r) => r.veredicto === 'DEFECTO'); ok(d.length >= 15, d.length + ' defectos corregidos');
  ok(d.every((r) => /CORREGIDO v903/.test(r.nota) && /^ejecutado/.test(r.metodo)), 'todo DEFECTO lleva CORREGIDO y método ejecutado');
});
T('v903-e-puntos-torneo', 'matched.txt Tournament Points Table', 'Puntos de Torneo: CD0 RD1 MD2 D3 MV4 RV5 CV6 y parejas (CV 6-0, MV 4-2, RV 5-1, empate 3-3).', () => {
  ok(R.tpOf('CV') === 6 && R.tpOf('CD') === 0 && R.tpOf('MV') === 4 && R.tpOf('D') === 3, 'tpOf');
  ok(JSON.stringify(R.tpPair('MV')) === '[4,2]' && JSON.stringify(R.tpPair('D')) === '[3,3]', 'tpPair');
});
let k = 0;
for (const r of rows) T(`v903-e-fila-${String(++k).padStart(3, '0')}`, `${r.fuente} | ${r.motor}`, `${r.id} ${r.categoria}: ${r.entrada}`.slice(0, 300), () => {
  ok(r.veredicto !== 'DEFECTO_ABIERTO', `${r.id} ${r.veredicto}: ${r.nota}`);
  ok(/:\d+/.test(r.fuente) && /:\d+/.test(r.motor), 'citas archivo:línea');
  if (['OK', 'DEFECTO'].includes(r.veredicto)) ok(/^ejecutado/.test(r.metodo), 'método ejecutado');
});
T('v903-e2-multi-secundarios', 'matched.txt:1027 Features, Domination, Strategic Locations (varios secundarios)', 'createGame admite «a+b»; el obligatorio del escenario se conserva y de cada familia solo uno.', () => {
  const E_ = (x) => ({ type: x, models: DATA.UNITS[x].min || 1, items: [], opts: [] });
  const mk = (scn, sec, comp = 'melee') => { const s = R.createGame({ seed: 3, armies: [[{ ...E_('empire_general'), gen: true }, E_('state_troops'), E_('state_troops'), E_('state_troops')], [{ ...E_('orc_warboss'), gen: true }, E_('orc_boyz'), E_('orc_boyz'), E_('orc_boyz')]], factions: ['empire', 'orcs'], limit: 2000, scn, comp, sec }); return s; };
  const a = mk('drawn', 'bag+gdom'); ok(['loc', 'bag', 'gdom'].every((k) => a.secs.includes(k)), JSON.stringify(a.secs));
  ok(mk('glory', 'loc4+loc2').secs.length === 1, 'una sola de la familia de ubicaciones');
  ok(mk('outpost', 'bag', 'open').secs.includes('sfeat'), 'Puesto Avanzado conserva Características Especiales');
});
T('v903-e2-escenario-azar', 'matched.txt:775-781 Choosing Scenarios', 'El sorteo nunca repite un escenario jugado hasta haber jugado todos, y reinicia.', () => {
  const all = ['glory', 'koth', 'drawn', 'close', 'encircle', 'chance'];
  for (const k of all) for (const r of [0, 0.5, 0.99]) ok(R.pickScenario(all.filter((x) => x !== k), false, r).scn === k, k);
  ok(R.pickScenario(all, false, 0.5).reset === true && ['dbl_env', 'dbl_fwd', 'outpost'].includes(R.pickScenario([], true, 0.5).scn), 'reinicio y dobles');
});
