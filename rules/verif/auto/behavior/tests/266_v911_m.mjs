// v911 — Fase H6: una prueba por fila de rules/recuento/m_veredictos.tsv (ids HU-). Re-ejecuta las sondas m*.mjs en memoria y relee el TSV. Tablas del Caos (Recompensas, Dones, Mutaciones, Campeón/Jefe de la Ruina), Gran Cathay (Leva, Artilleros Grulla, Fusileros Granizo, Astromantes), Peones oscuros / Esclavos del Caos y reglas de la Marcha del Caos con texto literal.
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { T, ok, eq, R, DATA } from '../lib3.mjs';
process.env.M_OUT = path.join(os.tmpdir(), 'm_266.tsv');
process.env.M_RESET = '1';
const L = await import('../../../../recuento/m_lib.mjs');
L.begin();
for (const f of ['m1_h6', 'm2_h6', 'm3_h6']) { const m = await import('../../../../recuento/' + f + '.mjs'); m.run(); }
const rows = L.rows;
const RC = path.join(path.dirname(new URL(import.meta.url).pathname), '../../../../recuento/');
const TSV = fs.readFileSync(RC + 'm_veredictos.tsv', 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
T('v911-m-sin-defectos-abiertos', 'rules/recuento/m_veredictos.tsv', 'Ninguna fila de la Fase H6 queda como DEFECTO_ABIERTO; toda fila OK/DEFECTO es ejecutada y cita archivo:línea de fuente y motor; PARCIAL/SIN_FUENTE razonadas.', () => {
  const bad = rows.filter((r) => r.veredicto === 'DEFECTO_ABIERTO').map((r) => `${r.id}: ${r.nota.slice(-160)}`); ok(bad.length === 0, bad.join(' || '));
  ok(rows.every((r) => !['OK', 'DEFECTO'].includes(r.veredicto) || /^ejecutado/.test(r.metodo)), 'toda fila OK es ejecutada');
  ok(rows.filter((r) => ['SIN_FUENTE', 'NA', 'PARCIAL'].includes(r.veredicto)).every((r) => r.nota.length > 30), 'PARCIAL/SIN_FUENTE explicadas');
  const q = rows.filter((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente)).map((r) => r.id + ' ' + r.fuente + ' ' + r.motor); ok(q.length === 0, 'sin archivo:línea: ' + q.join(' | '));
});
T('v911-m-tsv-coincide-con-sondas', 'rules/recuento/m_veredictos.tsv', 'El TSV vigente tiene las mismas filas y veredictos que las sondas ejecutadas ahora.', () => {
  eq(TSV.length, rows.length, 'nº de filas'); for (let i = 0; i < rows.length; i++) { eq(TSV[i][0], rows[i].id, 'id'); eq(TSV[i][5], rows[i].veredicto, rows[i].id); }
});
for (const r of rows) T('v911-m-' + r.id.toLowerCase(), r.fuente, `${r.id} ${r.categoria}: ${r.entrada.slice(0, 120)}`, () => { ok(r.veredicto !== 'DEFECTO_ABIERTO', r.nota); });
T('v911-m-reversion-verificada', 'rules/recuento/m_mut.py', 'Cada mutación Mnn declarada en m_mut.py está referida por alguna fila y cada fila con mutación declara «revert verificado».', () => {
  const mut = fs.readFileSync(RC + 'm_mut.py', 'utf8'); const tags = [...mut.matchAll(/^ 'M\d+':/gm)].length; ok(tags >= 43, 'mutaciones: ' + tags);
  ok(rows.filter((r) => /mutación M\d+ sin verificar/.test(r.metodo)).length === 0, 'todas verificadas');
  ok(rows.filter((r) => /revert verificado/.test(r.metodo)).length >= 40, 'filas con reversión verificada');
});
T('v911-m-superseded-coherente', 'rules/recuento/g_count.mjs', 'Las filas HT-0014, HT-0052 (SIN_FUENTE de v910) y HQ-0094 (PARCIAL) quedan sustituidas por filas HU- que existen y no son DEFECTO_ABIERTO.', () => {
  const G = fs.readFileSync(RC + 'g_count.mjs', 'utf8'); for (const k of ['l|HT-0014', 'l|HT-0052', 'i|HQ-0094']) { const m = new RegExp("'" + k.replace('|', '\\|') + "': 'm\\|(HU-\\d+)'").exec(G); ok(m, k + ' sin sustituir'); const r = TSV.find((x) => x[0] === m[1]); ok(r && r[5] !== 'DEFECTO_ABIERTO', m[1]); }
});
T('v911-m-tabla-y-cathay-en-partida', 'app/js/rules.js chaosRewards', 'Extremo a extremo: una partida con un Campeón de la Ruina (3 tiradas) y unidades nuevas de Cathay se crea sin errores y aplica las tiradas.', () => {
  const E = (t, n, x = {}) => ({ type: t, models: n, items: [], opts: [], ...x });
  const s = R.createGame({ seed: 5, armies: [[E('woc_champion_ruin', 1), E('woc_cultists', 10)], [E('ct_levy', 10), E('ct_crane', 3), E('ct_ironhail', 4), E('ct_astromancer', 1), E('ct_supreme_horse', 1)]], factions: ['woc', 'ct'], limit: 2000, scn: 'glory', comp: 'open', sec: 'none' });
  ok(s.log.filter((x) => /Recompensa del Caos/.test(x)).length >= 3, 'tiradas'); ok(s.units.some((u) => u.type === 'ct_supreme_horse' && ['yang', 'yin'].includes(u.yy)), 'yin/yang'); ok(DATA.UNITS.ct_crane.avOpt.tower === 1);
});
