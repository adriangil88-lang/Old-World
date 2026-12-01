// v905 — Fase G (recuento final integrado): coherencia de TODOS los TSV de veredictos (B2, B3, B4, C1-C8, D, E/E2, F),
// citas archivo:línea de las filas OK y coincidencia exacta de rules/RECUENTO_FINAL.md con lo que cuenta rules/recuento/g_count.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { T, ok, eq, DATA, R } from '../lib3.mjs';
const G = await import('../../../../recuento/g_count.mjs');
const C = G.compute();
const { rows, problems, files, info } = C.S;
const FINAL = path.join(G.ROOT, 'RECUENTO_FINAL.md');

T('v905-g-cabeceras-y-veredictos', 'rules/recuento/*_veredictos.tsv (g_count.mjs load)', 'Los 33 TSV de veredictos tienen la cabecera esperada, el nº de columnas de cada fila, veredicto válido, id único por fichero (y por fase) y ningún estado intermedio sin resolver.', () => {
  eq(problems, [], 'problemas de validación: ' + problems.join(' | '));
  eq(Object.keys(files).length, 33, 'ficheros de veredictos');
  for (const [f, x] of Object.entries(files)) ok(x.n > 0 && (x.ids === x.n || f === 'b3_t12_veredictos.tsv'), `${f}: ${x.n} filas / ${x.ids} ids`);
  ok(rows.every((w) => G.VALID.includes(w.v) || w.v === 'OK_GREP'), 'veredicto final fuera de los seis válidos');
  ok(!rows.some((w) => w.v === 'SIN_VERIFICAR'), 'queda un SIN_VERIFICAR');
});

T('v905-g-ids-unicos-por-fase', 'rules/recuento/*_veredictos.tsv', 'Dentro de cada fase (C2/C2b/C3/C3b/C3c… cada una con su prefijo, B3 y B4 por clave fichero+id) no hay id repetido entre sus ficheros salvo las reverificaciones declaradas (B3 entre tramos, B4 b4b/b4c).', () => {
  const ph = new Map();
  for (const w of rows) { if (['B3', 'B4', 'B2'].includes(w.fase)) continue; const k = w.fase + '|' + w.id; ok(!ph.has(k), 'id repetido en la fase ' + k); ph.set(k, 1); }
  const all = new Map();
  for (const w of rows) { const k = w.fkey; ok(!all.has(k), 'fila repetida ' + k); all.set(k, 1); }
  ok(ph.size > 12000, 'filas de fases C-F: ' + ph.size);
});

T('v905-g-sin-defectos-abiertos', 'rules/recuento/g_count.mjs', 'Ningún DEFECTO queda abierto: todos llevan «corregido/cierre» en la nota o una justificación explícita comprobada aquí; todo AUSENTE/PARCIAL/SIN_FUENTE pertenece a un asunto pendiente documentado.', () => {
  eq(C.total.DEF_A, 0, 'DEFECTO abierto: ' + rows.filter((w) => w.vk === 'DEF_A').map((w) => w.fkey).join(','));
  // v907 H2: un AUSENTE es válido solo si está documentado como asunto pendiente (el control siguiente exige que cada uno pertenezca a PENDING)
  const pend = G.pendingRows(rows); const cover = new Set(G.PENDING.flatMap((p) => p.ids));
  const loose = pend.filter((w) => !cover.has(w.fkey)).map((w) => w.fkey); eq(loose, [], 'pendientes sin asunto: ' + loose.join(','));
  const known = new Set(rows.map((w) => w.fkey)); const ghost = [...cover].filter((k) => !known.has(k)); eq(ghost, [], 'ids de PENDING inexistentes: ' + ghost.join(','));
  for (const p of G.PENDING) ok(p.motivo.length > 40 && /FUENTE|DECISI|TRABAJO/.test(p.falta), 'asunto sin motivo o sin lo que falta: ' + p.g);
});

T('v905-g-defectos-justificados', 'rules/recuento/g_count.mjs CORR_OVERRIDE', 'Las tres justificaciones manuales de DEFECTO corregido (Icono de Hechicería onlyT, cierres C2B-002/003, botón D6 de Batalla campal) se comprueban contra el motor/interfaz actual.', () => {
  const it = DATA.ITEMS.dml_sorcery; ok(it && it.onlyT && it.onlyT.includes('dm_pinkhorrors') && it.onlyT.length === 1, 'Icono de Hechicería solo Horrores Rosas');
  const main = fs.readFileSync(path.join(G.REPO, 'app/js/main.js'), 'utf8'); ok(/sScnP/.test(main) && /Batalla campal/i.test(main), 'botón sScnP de Batalla campal en main.js');
  const rules = fs.readFileSync(path.join(G.REPO, 'app/js/rules.js'), 'utf8'); ok(/contactModels/.test(rules), 'Mirada pétrea por modelo en contacto (C2B-001)');
  for (const k of Object.keys(G.CORR_OVERRIDE)) { const w = rows.find((x) => x.fkey === k); ok(w && w.v === 'DEFECTO' && w.corr === true, 'override sin fila DEFECTO: ' + k); }
  const noOv = rows.filter((w) => w.v === 'DEFECTO' && !G.CORR_OVERRIDE[w.fkey]); ok(noOv.every((w) => w.corr === true), 'DEFECTO sin marca de corrección');
});

T('v905-g-citas-existen', 'rules/recuento/g_count.mjs citations()', 'Las citas archivo:línea de TODAS las filas OK (motor, fuente y txt:N del libro) apuntan a un archivo existente de app/js, rules, rules/new o la batería y a una línea ≤ longitud del archivo; ninguna cita sin resolver; ≤ 1 % de líneas de motor en blanco (deriva por ediciones).', () => {
  let nOk = 0, withCite = 0, tot = 0, blank = 0; const bad = [], unres = []; const cache = new Map();
  for (const w of rows.filter((x) => x.v === 'OK')) {
    nOk++;
    const cs = [...G.citations(G.citeColumns(w)), ...G.bareTxtCites(w)];
    if (cs.length) withCite++;
    for (const c of cs) {
      const p = G.resolveFile(c.file); if (!p) { unres.push(w.fkey + ' ' + c.file); continue; }
      const lines = G.fileLines(p); tot++;
      if (c.line < 1 || c.line > lines) bad.push(`${w.fkey} ${c.file}:${c.line} (archivo de ${lines} líneas)`);
      else if (/\.js$/.test(p)) { if (!cache.has(p)) cache.set(p, fs.readFileSync(p, 'utf8').split('\n')); if (!cache.get(p)[c.line - 1].trim()) blank++; }
    }
  }
  eq(bad, [], 'citas fuera de rango: ' + bad.slice(0, 10).join(' | '));
  eq(unres, [], 'citas con archivo no resuelto: ' + unres.slice(0, 10).join(' | '));
  ok(withCite / nOk > 0.98, `filas OK con cita: ${withCite}/${nOk}`);
  ok(tot > 20000, 'citas verificadas: ' + tot);
  ok(blank / tot < 0.01, `citas de motor a línea en blanco: ${blank}/${tot}`);
});

T('v905-g-informe-coincide-con-tsv', 'rules/RECUENTO_FINAL.md', 'rules/RECUENTO_FINAL.md es exactamente lo que genera g_count.mjs desde los TSV (todo conteo y porcentaje del informe sale del script).', () => {
  ok(fs.existsSync(FINAL), 'falta rules/RECUENTO_FINAL.md');
  const have = fs.readFileSync(FINAL, 'utf8'); const want = G.report(C);
  ok(have === want, 'RECUENTO_FINAL.md desactualizado: ejecuta «node rules/recuento/g_count.mjs --write»');
  const t = C.total; const m = new RegExp('\\| \\*\\*TOTAL \\(todas las fases\\)\\*\\*' + ' \\| ([\\d.]+)'.repeat(8)).exec(have);
  ok(m, 'fila TOTAL no encontrada');
  const num = (s) => +s.replace(/\./g, '');
  eq([num(m[1]), num(m[2]), num(m[3]), num(m[4]), num(m[5]), num(m[6]), num(m[7]), num(m[8])], [t.n, t.OK, t.DEF_C, t.DEF_A, t.PARCIAL, t.AUSENTE, t.SIN_FUENTE, t.NA], 'totales del informe');
  eq(t.n, t.OK + t.DEF_C + t.DEF_A + t.PARCIAL + t.AUSENTE + t.SIN_FUENTE + t.NA, 'los totales suman');
  let s = 0; for (const [k] of G.BLOCKS) s += C.blocks[k].c.n; eq(s, t.n, 'los bloques suman el total');
  let b = 0; for (const k of G.BOOK19) b += C.books[k].c.n; eq(b, C.total19.n, 'los 19 libros suman su subtotal');
  eq(Object.keys(C.books).length, 20, '19 libros + Westerland');
  let p = 0; for (const k of Object.keys(C.phases)) p += C.phases[k].n; eq(p, t.n, 'las fases suman el total');
});

T('v905-g-conteos-por-fase', 'rules/recuento/*_veredictos.tsv', 'Los conteos del TSV de cada fase C-F coinciden con los que cita COLA_AUDITORIA.md y no se han perdido filas (el recuento no cambia silenciosamente).', () => {
  const f = (k) => files[k + '_veredictos.tsv'].n;
  for (const [k, n] of [['c1', 141], ['c2', 100], ['c2b', 1037], ['c3', 1039], ['c3b', 130], ['c3c', 100], ['c4', 1116], ['c5', 1536], ['c6', 1335], ['c6b', 50], ['c7', 1800], ['c8', 1279], ['d', 942], ['e', 1283], ['f', 349], ['h', 51], ['i', 152], ['j', 36], ['k', 28], ['l', 54]]) eq(f(k), n, k);
  eq(info.supersedidas.length, 73, 'filas sustituidas');
  eq(info.excluidasTotales, 13, 'filas TOTAL de B4 excluidas');
  eq(info.b.sinCiego, 0, 'filas heredadas de Core+FAQ sin veredicto de B3/B4');
  eq(info.b.universo, 1437, 'universo heredado de Core + FAQ');
});

T('v905-g-pendientes-contra-el-motor', 'rules/RECUENTO_FINAL.md §5', 'Los pendientes que el informe declara se corresponden con el motor actual (v906 H): Ogros Imperiales 29 (web 2026-07-10), mercenarios Ogre Bulls en Legacy, costes de Cathay, Dobles 1 y 2 implementados, escaramuza y cotas de seize pendientes.', () => {
  eq(DATA.UNITS.imp_ogres.ppm, 29, 'Ogros Imperiales 29 pts/modelo (web 2026-07-10 manda sobre el AJ impreso)');
  for (const k of ['lm', 'ok', 'sk']) eq(DATA.mercsFor(k), ['orc_ogre_bulls'], 'mercenarios de ' + k);
  eq([DATA.ITEMS.ct_beichai.cost, DATA.ITEMS.ct_mantle.cost, DATA.ITEMS.ct_ringjet.cost], [40, 20, 30], 'costes ct_*');
  ok(R.SCENARIOS.dbl_env && R.SCENARIOS.dbl_fwd, 'Dobles 1 y 2 implementados');
  const esc = rows.filter((w) => ['j|HR-0012', 'j|HR-0029', 'j|HR-0030', 'j|HR-0036'].includes(w.fkey)); eq(esc.map((w) => w.v), ['OK', 'OK', 'OK', 'OK'], 'escaramuza: lo abierto de H3 queda OK en H4 (v909)'); const cf = rows.find((w) => w.fkey === 'j|HR-0028'); ok(cf && cf.v === 'SIN_FUENTE', 'carga fallida: residuo sin texto (HR-0028)'); const esm = rows.filter((w) => ['j|HR-0004', 'j|HR-0013'].includes(w.fkey)); ok(esm.length === 2 && esm.every((w) => w.v === 'OK'), 'escaramuza por modelo: movimiento y formación al cargar OK (H3)');
  const sz = rows.find((w) => w.fkey === 'i|HQ-0099'); ok(sz && sz.v === 'OK', 'seize: mesa de 44x30 verificada en H2 con el PDF');
  const eq4 = rows.filter((w) => ['l|HT-0031', 'l|HT-0032', 'l|HT-0036'].includes(w.fkey)); eq(eq4.length, 3, 'equipos'); ok(eq4.every((w) => w.v === 'OK' || w.v === 'DEFECTO'), 'torneos por equipos: implementados y probados en v910 H5 (HT-0031…0040)');
  const h6 = rows.filter((w) => w.fkey.startsWith('m|')); ok(h6.length >= 49 && h6.every((w) => ['OK', 'DEFECTO', 'PARCIAL'].includes(w.v)), 'Fase H6 (v911): filas HU- ejecutadas, sin DEFECTO abierto'); ok(!rows.some((w) => ['l|HT-0014', 'l|HT-0052', 'i|HQ-0094'].includes(w.fkey)), 'HT-0014, HT-0052 y HQ-0094 sustituidas por HU- (v911 H6)');
});
