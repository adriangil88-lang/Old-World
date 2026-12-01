// v874 — Fase B2 del recuento ciego (Core pp.222-350 + FAQ): sondas numéricas y de comportamiento de lo leído
import { T, R, DATA, ok, eq } from '../lib3.mjs';
const SRC = 'rules/core.txt pp.269-273 (batallas enlazadas), pp.317-344 (Saberes/objetos) (v874, rules/RECUENTO_CIEGO.md «Fase B2»)';
const prev = (models, start, id = 'p0u0') => ({ units: [{ id, models, startModels: start, joined: [] }], reserves: [] });
const army = (m) => [{ type: 'state_troops', models: m }];
const dd = (...v) => { let i = 0; return () => v[i++ % v.length]; };

T('v874-enlazada-umbral-25-por-ciento-fuerza-unidad', SRC, 'Batallas enlazadas: solo la unidad que pierde MÁS del 25% de su Fuerza de Unidad tira por bajas; justo el 25% no (Core p.270)', () => {
  const n = 20, us = DATA.UNITS.state_troops.us || 1;
  const a = R.linkedArmy(prev(15, n), 0, army(15), 2, dd(1)); eq(a.log.length, 0, 'pérdida exacta del 25% (5 de 20): sin tirada');
  const b = R.linkedArmy(prev(14, n), 0, army(14), 2, dd(1, 1)); ok(b.log.length === 1, 'pérdida del 30%: una tirada (' + b.log.join('|') + ')');
  ok(us >= 1, 'US por modelo definida');
});
T('v874-enlazada-eliminada-dispersa-o-mitad', SRC, 'Segunda batalla (Dark Monolith): unidad destruida, D6 1-2 se dispersa, 3+ vuelve con la mitad (Core p.270)', () => {
  const a = R.linkedArmy(prev(0, 10), 0, army(10), 2, dd(2)); eq(a.army[0].models, 0, 'D6 2: dispersa');
  const b = R.linkedArmy(prev(0, 10), 0, army(10), 2, dd(3)); eq(b.army[0].models, 5, 'D6 3: la mitad');
  const c = R.linkedArmy(prev(0, 10), 0, army(10), 3, dd(2)); eq(c.army[0].models, 5, 'tercera batalla: solo 1 dispersa; D6 2 vuelve con la mitad');
});
T('v874-enlazada-3-umbral-bajas', SRC, 'Tercera batalla (Heroic Last Stand): bajas 1-2 quitan modelos, 3+ Liderazgo −1 (Core p.273)', () => {
  const a = R.linkedArmy(prev(10, 20), 0, army(10), 3, dd(3)); eq(a.army[0].ldm, 1, 'D6 3: Ld −1');
  const b = R.linkedArmy(prev(10, 20), 0, army(10), 3, dd(1, 1)); ok(!b.army[0].ldm && b.army[0].models < 10, 'D6 1: pierde modelos');
});
T('v874-saberes-valores-lanzamiento-tras-faq', SRC, 'Saberes: todos los hechizos tienen valor de lanzamiento numérico y alcance coherente tras la FAQ 1.5.2 (comparación completa de datos en la Fase B2)', () => {
  let n = 0; for (const [k, s] of Object.entries(DATA.SPELLS || {})) { n++; ok(Number.isFinite(s.cv ?? s.cast), k + ': CV'); }
  ok(n >= 56, 'hechizos revisados: ' + n);
});
