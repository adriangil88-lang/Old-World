// Fase G (v905) — recuento final integrado. Autónomo: lee TODOS los TSV de veredictos (B2, B3, B4, B4b, B4c, C1-C8, D, E/E2, F, H),
// valida cabeceras, ids únicos por fichero y veredictos válidos, resuelve el estado final por fila y cuenta por bloque, por libro y total.
// Uso:  node rules/recuento/g_count.mjs            -> informe por consola
//       node rules/recuento/g_count.mjs --write    -> reescribe rules/RECUENTO_FINAL.md (todo número sale de aquí)
//       node rules/recuento/g_count.mjs --json     -> resultado en JSON
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..');              // rules/
export const REPO = path.resolve(ROOT, '..');              // raíz del proyecto
const R1 = HERE;                                           // rules/recuento
const R2 = path.join(ROOT, 'recuento2');

export const VALID = ['OK', 'DEFECTO', 'PARCIAL', 'AUSENTE', 'NA', 'SIN_FUENTE'];
const INTERMEDIATE = ['OK_GREP', 'SIN_VERIFICAR'];         // solo válidos como veredicto intermedio de B3 (se resuelven en tramos posteriores)

// ---------------------------------------------------------------------------------------------------- lectura
function readTsv(file) {
  const txt = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.length);
  const hdr = txt[0].split('\t');
  const rows = txt.slice(1).map((l, i) => { const c = l.split('\t'); const o = { _n: i + 2, _cols: c.length }; hdr.forEach((k, j) => { o[k] = c[j]; }); return o; });
  return { hdr, rows };
}

// Especificación de cada TSV de veredictos: cabecera exacta, columna de id y de veredicto
const SPEC = {
  'b2_core.tsv': { fase: 'B2', hdr: 'id,fuente,resumen,estado,codigo,nota', v: 'estado' },
  'b3_t5_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,discrepancia', v: 'mi_veredicto' },
  'b3_t6_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,discrepancia', v: 'mi_veredicto' },
  'b3_t7_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,discrepancia,nota', v: 'mi_veredicto' },
  'b3_t8_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,discrepancia', v: 'mi_veredicto' },
  'b3_t9_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,nota', v: 'mi_veredicto' },
  'b3_t10_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,nota', v: 'mi_veredicto' },
  'b3_t11_veredictos.tsv': { fase: 'B3', hdr: 'id,mi_veredicto,evidencia,nota', v: 'mi_veredicto' },
  'b3_t12_veredictos.tsv': { fase: 'B3', hdr: 'id,veredicto,evidencia,nota', v: 'veredicto', dupOk: ['R10'] }, // R10 aparece dos veces (hallazgo + cierre); gana la última
  'b4_veredictos.tsv': { fase: 'B4', hdr: 'id,fichero,clase,evidencia,nota', v: 'clase', fich: 'fichero' },
  'b4b_veredictos.tsv': { fase: 'B4', hdr: 'id,fichero,clase,evidencia,nota,origen', v: 'clase', fich: 'fichero' },
  'b4c_veredictos.tsv': { fase: 'B4', hdr: 'fichero,id,clase,file:line,nota', v: 'clase', fich: 'fichero' },
  'c1_veredictos.tsv': { fase: 'C1', hdr: 'id,libro,pagina_seccion,clausula,clase,evidencia,nota', v: 'clase' },
  'c2_veredictos.tsv': { fase: 'C2', hdr: 'libro,id,clase,file:line,nota', v: 'clase' },
  'c2b_veredictos.tsv': { fase: 'C2b', hdr: 'libro,id,clase,file:line,nota', v: 'clase' },
  'c3_veredictos.tsv': { fase: 'C3', hdr: 'libro,id,clase,metodo,file:line,nota', v: 'clase' },
  'c3b_veredictos.tsv': { fase: 'C3b', hdr: 'libro,id,clase,metodo,file:line,nota', v: 'clase' },
  'c3c_veredictos.tsv': { fase: 'C3c', hdr: 'libro,id,clase,metodo,file:line,nota', v: 'clase' },
  'c4_veredictos.tsv': { fase: 'C4', hdr: 'libro,id,clase,metodo,file:line,nota', v: 'clase' },
  'c5_veredictos.tsv': { fase: 'C5', hdr: 'id,libro,pagina_linea,clausula,veredicto,file:line,metodo,nota', v: 'veredicto' },
  'c6_veredictos.tsv': { fase: 'C6', hdr: 'id,libro,pagina_linea,clausula,veredicto,file:line,metodo,nota', v: 'veredicto' },
  'c6b_veredictos.tsv': { fase: 'C6b', hdr: 'id,libro,fuente,clausula,veredicto,file:line,metodo,nota', v: 'veredicto' },
  'c7_veredictos.tsv': { fase: 'C7', hdr: 'id,libro,fuente,clausula,veredicto,file:line,metodo,nota', v: 'veredicto' },
  'c8_veredictos.tsv': { fase: 'C8', hdr: 'id,libro,fuente,clausula,veredicto,file:line,metodo,nota', v: 'veredicto' },
  'd_veredictos.tsv': { fase: 'D', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'e_veredictos.tsv': { fase: 'E', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'f_veredictos.tsv': { fase: 'F', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'h_veredictos.tsv': { fase: 'H', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'i_veredictos.tsv': { fase: 'I', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'j_veredictos.tsv': { fase: 'J', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'l_veredictos.tsv': { fase: 'L', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'm_veredictos.tsv': { fase: 'M', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
  'k_veredictos.tsv': { fase: 'K', hdr: 'id,categoria,entrada,fuente_file_line,motor_file_line,veredicto,metodo,nota', v: 'veredicto' },
};
export const SPEC_FILES = Object.keys(SPEC);

// Inventario heredado de Core + FAQ (universo de B3/B4): cada fila tiene un veredicto heredado de los implementadores
const INH = ['core_1', 'core_2', 'core_3', 'core_4', 'core_5', 'core_6', 'core_7', 'core_8', 'faq_core_1', 'faq_core_2', 'faq_core_3', 'faq_core_4', 'faq_libros'];
// Capa heredada v732 de libros (solo referencia: la sustituyen las fases C)
const OLD2 = ['aj_beasts2', 'aj_bretonnia', 'aj_chaos2', 'aj_dwarfs2', 'aj_empire2', 'aj_highelves', 'aj_orcs2', 'aj_tk2', 'aj_wood2', 'battlemarch_quickref', 'cathay', 'dawn_renegade_sc', 'leg_chaosdwarfs', 'leg_daemons', 'leg_darkelves', 'leg_lizardmen', 'leg_ogres', 'leg_skaven', 'leg_vampires'];

// Filas sustituidas: no se cuentan (la fila que las sustituye sí)
export const SUPERSEDED = {
  // la Fase E convirtió los 5 PARCIAL de cotas de mapa de la Fase D en SIN_FUENTE razonada (MP-0246…0250)
  'd|DA-897': 'e|MP-0246', 'd|DA-903': 'e|MP-0247', 'd|DA-905': 'e|MP-0248', 'd|DA-908': 'e|MP-0249', 'd|DA-909': 'e|MP-0250',
  // los 4 PARCIAL de C2b (estado por modelo, Mirada pétrea) se cerraron como DEFECTO corregido en C3/C3b (C2B-001, C2c-001, C2c-003, C2c-004)
  // v906 H: filas PARCIAL/SIN_FUENTE de fases anteriores resueltas por la fuente más reciente, la lectura visual del PDF o una sonda propia (h_veredictos.tsv)
  'c7|AW-377': 'h|HP-0025', 'c7|AW-381': 'h|HP-0051', 'c7|AL-060': 'h|HP-0049', 'c7|AL-298': 'h|HP-0050', 'c7|AL-352': 'h|HP-0021', 'c7|AL-355': 'h|HP-0022', 'c7|AL-359': 'h|HP-0023',
  'c2b|DEm-046': 'h|HP-0010', 'c2b|DEm-047': 'h|HP-0017',
  'e|MP-0246': 'h|HP-0038', 'e|MP-0247': 'h|HP-0039', 'e|MP-0248': 'h|HP-0040', 'e|MP-0249': 'h|HP-0042', 'e|MP-0250': 'h|HP-0041', 'e|MP-0347': 'h|HP-0035', 'e|MP-0349': 'h|HP-0037', 'e|MP-0350': 'h|HP-0028',
  'e|MP-0682': 'h|HP-0043', 'e|MP-0683': 'h|HP-0044', 'e|MP-0821': 'h|HP-0045', 'e|MP-0822': 'h|HP-0046', 'e|MP-0823': 'h|HP-0047', 'e|MP-0824': 'h|HP-0048',
  // v907 H2: filas resueltas por las fuentes más recientes o por sondas propias (i_veredictos.tsv, ids HQ-)
  'h|HP-0042': 'i|HQ-0099', 'b2_core|b2-011': 'i|HQ-0150', 'f|FL-0076': 'j|HR-0004', 'f|FL-0077': 'j|HR-0013',
  // v908 H3: la Escaramuza modelo a modelo se cierra con sondas ejecutadas (j_veredictos.tsv, ids HR-); lo que queda abierto está en PENDING
  'i|HQ-0143': 'j|HR-0005', 'i|HQ-0144': 'j|HR-0013', 'i|HQ-0145': 'j|HR-0002',
  // v910 H5: Settra (monturas y pergaminos), Marcha del Caos, Cathay, Falange, Seize the Tower, torneos por equipos y HS-0024 se cierran con sondas ejecutadas (l_veredictos.tsv, ids HT-)
  'k|HS-0024': 'l|HT-0001', 'i|HQ-0075': 'l|HT-0002', 'i|HQ-0084': 'l|HT-0023', 'i|HQ-0088': 'l|HT-0048', 'i|HQ-0095': 'l|HT-0011', 'i|HQ-0096': 'l|HT-0012', 'i|HQ-0097': 'l|HT-0054', 'i|HQ-0098': 'l|HT-0013',
  // v911 H6: Tablas del Caos, Cathay (Leva, Artilleros Grulla, Fusileros Granizo, Astromantes) y Peones oscuros se cierran con sondas ejecutadas (m_veredictos.tsv, ids HU-); sustituyen a HT-0014 / HT-0052 (SIN_FUENTE de v910, erróneo: las páginas existen) y a HQ-0094 (PARCIAL)
  'l|HT-0014': 'm|HU-0001', 'l|HT-0052': 'm|HU-0022', 'i|HQ-0094': 'm|HU-0035',
  'i|HQ-0103': 'l|HT-0015', 'i|HQ-0104': 'l|HT-0016', 'i|HQ-0106': 'l|HT-0017', 'i|HQ-0109': 'l|HT-0018', 'i|HQ-0139': 'l|HT-0031', 'i|HQ-0140': 'l|HT-0036', 'i|HQ-0141': 'l|HT-0032',
  'c2b|DDm-416': 'c3b|C2c-001', 'c2b|DEm-038': 'c3|C2B-001', 'c2b|DEm-367': 'c3|C2B-001', 'c2b|DEm-435': 'c3b|C2c-004',
};
// v907 H2: las filas NA de fases anteriores que la Fase I volvió a revisar (categoría na_revision; la entrada empieza por el id original) las sustituye la fila nueva
(function () {
  const ip = path.join(R1, 'i_veredictos.tsv'); if (!fs.existsSync(ip)) return;
  const I = readTsv(ip).rows.filter((r) => r.categoria === 'na_revision'); const tok = new Map(I.map((r) => [String(r.entrada).split(' ')[0], r.id]));
  for (const [f, sp] of Object.entries(SPEC)) { if (sp.fase === 'I' || sp.fase === 'B2' || sp.fase === 'B3' || sp.fase === 'B4') continue; const fp = path.join(R1, f); if (!fs.existsSync(fp)) continue; for (const r of readTsv(fp).rows) if (tok.has(r.id) && String(r.veredicto ?? '') === 'NA') SUPERSEDED[sp.fase.toLowerCase() + '|' + r.id] = 'i|' + tok.get(r.id); }
})();
// DEFECTO cuyo texto no lo dice con la palabra «corregido» pero lo está (con la prueba que lo demuestra)
export const CORR_OVERRIDE = {
  'c2b|DDm-581': 'Icono de Hechicería restringido a Horrores Rosas (data.js onlyT + armyIssues, v892); probado en test 260 (DATA.ITEMS.dml_sorcery.onlyT)',
  'c3|C2B-002': 'cierre en C3b (Herida extra del campeón H3 por modelo, test 249 / rules.js:2647); la fila es el registro del cierre',
  'c3|C2B-003': 'cierre en C3b (−1 R solo al modelo herido, test 249 / rules.js:2897); la fila es el registro del cierre',
  'b3_t11|core6-109': 'botón y tabla de Batalla campal D6 (main.js #sScnP, Core p.287) añadidos en v884; probado en test 260 (main.js contiene el botón y la tabla)',
};
const CORR_RX = /CORREGIDO|corregid|corrijo|corrig[ei]|ya (?:sale|se |no )|ahora |cerrado en|arregl|implementad/i;

// ---------------------------------------------------------------------------------------------------- bloques
const LEG = { leg_chaosdwarfs: 'Enanos del Caos (Legacy)', leg_daemons: 'Daemons del Caos (Legacy)', leg_darkelves: 'Elfos Oscuros (Legacy)', leg_lizardmen: 'Hombres Lagarto (Legacy)', leg_ogres: 'Reinos Ogros (Legacy)', leg_skaven: 'Skaven (Legacy)', leg_vampires: 'Condes Vampiro (Legacy)' };
const AJ = { aj_beasts2: 'AJ Hombres Bestia', aj_bretonnia: 'AJ Bretonia', aj_chaos2: 'AJ Guerreros del Caos', aj_dwarfs2: 'AJ Enanos', aj_empire2: 'AJ Imperio', aj_highelves: 'AJ Altos Elfos', aj_orcs2: 'AJ Orcos y Goblins', aj_tk2: 'AJ Reyes Funerarios', aj_wood2: 'AJ Elfos Silvanos' };
export const BOOKS = {
  ...LEG, ...AJ,
  battlemarch: 'Battle March (Battlemarch Quickref)', cathay: 'Cathay (Arcane Journal + notas)', dawn_renegade_sc: 'Dawn + Renegade + escenarios Dawn (dawn_renegade_sc)',
};
export const BOOK19 = Object.keys(BOOKS);                  // los 19 libros
const WESTERLAND = 'aj_westerland';

export const BLOCKS = [
  ['core', 'Core (Rulebook)'],
  ['faq_core', 'FAQ del Core'],
  ['faq_libros', 'FAQ de libros (FoF, Ravening Hordes)'],
  ['legacy', 'Legacy (7 libros)'],
  ['aj', 'Arcane Journals (9 libros + Westerland)'],
  ['cathay', 'Cathay'],
  ['battlemarch', 'Battle March'],
  ['dawn', 'Dawn (Cathay Dawn + escenarios Dawn)'],
  ['renegade', 'Renegade (web)'],
  ['nuevas', 'Actualizaciones oficiales recientes (FAQ 1.5.3, Cathay 1.5.2, Marcha del Caos, Seize the Tower, terreno alterno; v907)'],
  ['matched', 'Juego igualado (Matched Play Guide)'],
  ['core_comp', 'Composición de ejércitos del Core (E2)'],
  ['faq_exec', 'FAQ ejecutada por inventario (E2)'],
  ['objetos', 'Objetos mágicos (D)'],
  ['hechizos', 'Hechizos y Saberes (D)'],
  ['escenarios', 'Escenarios y reglas de escenario (D)'],
  ['motor', 'Límites de motor (F)'],
];

function bookOfC(fase, r) {
  const L = r.libro;
  if (fase === 'C1') return 'leg_chaosdwarfs';
  if (L === 'cierre_c2b') return /^C2B-002$/.test(r.id) ? 'leg_daemons' : 'leg_darkelves';
  if (fase === 'C8') { if (r.id.startsWith('BM-')) return 'battlemarch'; if (r.id.startsWith('CT-')) return 'cathay'; return 'dawn_renegade_sc'; }
  if (L === 'aj_westerland_ocr300') return WESTERLAND;
  if (L === 'core_rulebook') return 'CORE0';
  if (L === 'fof') return 'FAQ0';
  return L;
}
function blockOfBook(bk, r, fase) {
  if (bk === 'CORE0') return 'core';
  if (bk === 'FAQ0') return 'faq_libros';
  if (LEG[bk]) return 'legacy';
  if (AJ[bk] || bk === WESTERLAND) return 'aj';
  if (bk === 'cathay') return 'cathay';
  if (bk === 'battlemarch') return 'battlemarch';
  if (bk === 'dawn_renegade_sc') return r.libro === 'renegade' ? 'renegade' : 'dawn';
  throw new Error('libro sin bloque: ' + bk + ' ' + fase + ' ' + r.id);
}
function blockOfDEF(fase, r) {
  if (fase === 'D') return { objeto: 'objetos', hechizo: 'hechizos', saber: 'hechizos', escenario: 'escenarios', regla: 'escenarios' }[r.categoria];
  if (fase === 'F') return 'motor';
  if (fase === 'I' || fase === 'J' || fase === 'K' || fase === 'L' || fase === 'M') return 'nuevas';
  if (/^core_/.test(r.categoria)) return 'core_comp';
  if (/^faq_/.test(r.categoria)) return 'faq_exec';
  return 'matched';
}

// ---------------------------------------------------------------------------------------------------- carga + validación
export function load() {
  const problems = [];            // errores de validación (lista vacía = todo bien)
  const files = {};               // por fichero: filas, cabecera, ids, conteo bruto
  const raw = [];                 // filas normalizadas (sin resolver estado final)
  for (const [f, sp] of Object.entries(SPEC)) {
    const t = readTsv(path.join(R1, f));
    const want = sp.hdr.split(',');
    if (t.hdr.join(',') !== sp.hdr) problems.push(`${f}: cabecera ${t.hdr.join(',')} ≠ ${sp.hdr}`);
    const ids = new Map(); const cnt = {};
    for (const r of t.rows) {
      if (r._cols !== want.length) problems.push(`${f}:${r._n}: ${r._cols} columnas (esperadas ${want.length})`);
      const v = r[sp.v];
      if (!VALID.includes(v) && !INTERMEDIATE.includes(v)) problems.push(`${f}:${r._n} ${r.id}: veredicto no válido «${v}»`);
      cnt[v] = (cnt[v] || 0) + 1;
      const k = (sp.fich ? r[sp.fich] + '|' : '') + r.id;
      if (ids.has(k) && !(sp.dupOk || []).includes(r.id)) problems.push(`${f}:${r._n}: id repetido ${k}`);
      ids.set(k, (ids.get(k) || 0) + 1);
      raw.push({ file: f, fase: sp.fase, r, v, id: r.id, nota: [r.nota, r.evidencia].filter(Boolean).join(' | ') });
    }
    files[f] = { fase: sp.fase, n: t.rows.length, ids: ids.size, cnt };
  }
  return { problems, files, raw };
}

const cellsOf = (r) => Object.entries(r).filter(([k]) => !k.startsWith('_')).map(([, v]) => v || '').join(' ');
const isCorr = (x) => CORR_OVERRIDE[x.fkey] || CORR_RX.test(cellsOf(x.r));
const ref = (x) => x.file.replace(/(_veredictos)?\.tsv$/, '').replace(/^(c\d)b$/, '$1b') + '|' + x.id;
const phaseTag = (f) => f.replace(/(_veredictos)?\.tsv$/, '');

export function resolve() {
  const { problems, files, raw } = load();
  const rows = [];
  const info = { excluidasTotales: 0, supersedidas: [], b: {}, extras: [] };

  // ---- Core + FAQ: universo heredado + estado final (último veredicto: b4c > b4b > b4 > b3 > b2)
  const U = new Map(); const byId = new Map();
  for (const f of INH) {
    for (const x of readTsv(path.join(R1, f + '.tsv')).rows) {
      if (!x.estado || /^TOTAL/.test(x.id)) continue;
      U.set(f + '|' + x.id, { f, id: x.id, est: x.estado }); byId.set(x.id, f);
    }
  }
  const keyOfB3 = (id) => {
    let m;
    if ((m = id.match(/^(faq_core_\d|faq_libros):(.+)$/))) return m[1] + '|' + m[2];
    if (U.has('faq_libros|' + id)) return 'faq_libros|' + id;
    if (byId.has(id)) return byId.get(id) + '|' + id;
    if ((m = id.match(/^core(\d)-(\d+)$/))) return 'core_' + m[1] + '|' + id;
    return null;
  };
  const final = new Map();       // key -> {x, phase}
  const order = ['b3', 'b4', 'b4b', 'b4c'];
  for (const x of raw.filter((x) => x.fase === 'B3')) {
    const k = keyOfB3(x.id);
    if (!k) { info.extras.push('B3 ' + x.id); final.set('extra|b3|' + x.id, { x, w: 'B3' }); continue; }
    final.set(k, { x, w: 'B3' });
  }
  for (const x of raw.filter((x) => x.fase === 'B4')) {
    if (/^TOTAL /.test(x.id)) { info.excluidasTotales++; continue; }       // filas de resumen del TSV heredado: «no se cuenta»
    const k = x.r.fichero + '|' + x.id;
    if (!U.has(k)) { info.extras.push('B4 ' + k); final.set('extra|b4|' + k, { x, w: 'B4' }); continue; }
    final.set(k, { x, w: 'B4' });
  }
  for (const x of raw.filter((x) => x.fase === 'B2')) final.set('b2|' + x.id, { x, w: 'B2' });
  let sinCiego = 0;
  for (const k of U.keys()) if (!final.has(k)) sinCiego++;
  info.b = { universo: U.size, sinCiego };
  for (const [k, { x, w }] of final) {
    const file = x.r.fichero || (k.startsWith('b2|') ? 'core_6' : k.split('|')[0]);
    const f = (k.startsWith('extra|') ? (x.r.fichero || 'core_5') : k.startsWith('b2|') ? 'core_6' : k.split('|')[0]);
    const block = /^faq_core/.test(f) ? 'faq_core' : f === 'faq_libros' ? 'faq_libros' : /^core/.test(f) ? 'core' : x.id.startsWith('P1-') ? 'faq_libros' : 'core';
    if (SUPERSEDED[phaseTag(x.file) + '|' + x.id]) { info.supersedidas.push(phaseTag(x.file) + '|' + x.id + ' → ' + SUPERSEDED[phaseTag(x.file) + '|' + x.id]); continue; }
    rows.push({ fase: w, key: k, id: x.id, fkey: phaseTag(x.file) + '|' + x.id, block, book: null, v: x.v === 'OK_GREP' ? 'OK' : x.v, grep: x.v === 'OK_GREP', x, r: x.r, nota: x.nota });
  }

  // ---- resto de fases: una fila = un veredicto (menos las sustituidas)
  const present = new Set(raw.map((x) => phaseTag(x.file) + '|' + x.id));
  for (const k of Object.values(SUPERSEDED)) if (!present.has(k)) problems.push('fila sustituyente inexistente ' + k);
  for (const x of raw) {
    if (['B2', 'B3', 'B4'].includes(x.fase)) continue;
    const fkey = phaseTag(x.file) + '|' + x.id;
    if (SUPERSEDED[fkey]) { info.supersedidas.push(fkey + ' → ' + SUPERSEDED[fkey]); continue; }
    let block, book = null;
    if (/^c\d/.test(phaseTag(x.file))) {
      book = bookOfC(x.fase, x.r); block = blockOfBook(book, x.r, x.fase);
    } else { block = blockOfDEF(x.fase, x.r); }
    rows.push({ fase: x.fase, key: fkey, id: x.id, fkey, block, book, v: x.v, grep: false, x, r: x.r, nota: x.nota });
  }
  // DEFECTO: corregido o abierto
  for (const w of rows) { w.fkey = w.fkey || w.key; w.corr = w.v === 'DEFECTO' ? !!isCorr({ fkey: w.fkey, r: w.r }) : null; w.vk = w.v === 'DEFECTO' ? (w.corr ? 'DEF_C' : 'DEF_A') : w.v; }
  for (const w of rows) {
    if (INTERMEDIATE.includes(w.v) && w.v !== 'OK_GREP') problems.push(`estado final sin resolver: ${w.key} ${w.v}`);
  }
  return { problems, files, rows, info, U, sinCiego };
}

// ---------------------------------------------------------------------------------------------------- recuento
const KEYS = ['OK', 'DEF_C', 'DEF_A', 'PARCIAL', 'AUSENTE', 'SIN_FUENTE', 'NA'];
const zero = () => ({ n: 0, OK: 0, DEF_C: 0, DEF_A: 0, PARCIAL: 0, AUSENTE: 0, SIN_FUENTE: 0, NA: 0 });
function tally(rs) { const c = zero(); for (const w of rs) { c.n++; c[w.vk]++; } return c; }
export function pct(c) {
  const ev = c.n - c.NA, conf = c.OK + c.DEF_C;
  const sf = ev - c.SIN_FUENTE;
  return { ev, conf, exacto: ev ? conf / ev : null, pond: ev ? (conf + 0.5 * c.PARCIAL) / ev : null, conFuente: sf ? conf / sf : null, primera: ev ? c.OK / ev : null };
}
export function compute() {
  const S = resolve();
  const { rows } = S;
  const by = (fn) => { const m = new Map(); for (const w of rows) { const k = fn(w); if (k == null) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(w); } return m; };
  const blocks = {}; for (const [k, name] of BLOCKS) blocks[k] = { name, c: tally(rows.filter((w) => w.block === k)) };
  const books = {}; for (const b of [...BOOK19, WESTERLAND]) books[b] = { name: BOOKS[b] || 'AJ Westerland (OCR 300 dpi)', c: tally(rows.filter((w) => w.book === b)) };
  // Dawn/Renegade separados dentro de dawn_renegade_sc
  const dr = { dawn: tally(rows.filter((w) => w.book === 'dawn_renegade_sc' && w.block === 'dawn')), renegade: tally(rows.filter((w) => w.book === 'dawn_renegade_sc' && w.block === 'renegade')) };
  const phases = {}; for (const [k, v] of by((w) => w.fase)) phases[k] = tally(v);
  const cats = {}; for (const f of ['D', 'E', 'F']) for (const [k, v] of by((w) => (w.fase === f ? w.r.categoria : null))) cats[f + '|' + k] = tally(v);
  const total = tally(rows);
  const total19 = tally(rows.filter((w) => BOOK19.includes(w.book)));
  return { S, blocks, books, dr, phases, cats, total, total19 };
}

// ---------------------------------------------------------------------------------------------------- pendientes (con qué falta)
// Cada fila PARCIAL / SIN_FUENTE / AUSENTE / DEFECTO abierto del estado final debe estar en un grupo (si no, g_count falla).
export const PENDING = [
  { g: 'Escaramuza: carga fallida, choques entre modelos sin texto', ids: ['j|HR-0028'], motivo: 'v909 H4 cerró el campeón apuntado (ranura propia y sustitución por la FAQ), la separación tras el combate, el hueco de la resurrección (popups con vista previa y decisor de la IA), el reparto por modelo de la IA con cobertura por modelo (A/B sin empeorar) y la carga fallida (cada modelo avanza la tirada hacia el objetivo; los Escaramuzadores solo forman al contacto). El libro no dice qué pasa si dos modelos chocan, si uno queda a menos de 1\" del enemigo ni cómo se conserva la coherencia durante el avance fallido (Core p.121, p.184-187, FAQ, AJ y rules/new revisados).', falta: 'FUENTE: texto del libro sobre choques y coherencia en la carga fallida de Escaramuzadores (hoy avance proporcional que conserva forma y coherencia).' },
  { g: 'Colocación alterna de terreno: solo falta la prueba automática del DOM', ids: ['i|HQ-0152'], motivo: 'El flujo de interfaz existe (ventana por pieza, tirada enfrentada, deshacer, turno de la IA con el decisor aprendido) y se comprobó en el navegador con capturas 393x852 @2x en shots/v904; el motor está cubierto por filas ejecutadas. No hay sonda del DOM en la batería.', falta: 'TRABAJO: una prueba de interfaz automática del editor alterno (Playwright en la batería).' },
  { g: 'FAQ RH 1.5.3: Fanático como blanco de disparo y reglas sin sonda', ids: ['i|HQ-0078', 'i|HQ-0080', 'i|HQ-0081', 'i|HQ-0083'], motivo: 'Un Fanático puede ser blanco de disparos enemigos como personaje solitario (los Fanáticos son marcadores, no unidades: falta el objetivo de disparo). Heraldo Real, Capataz eterno y Alzar a los Muertos están aplicados pero sin sonda de comportamiento ejecutable.', falta: 'TRABAJO: objetivo de disparo para el Fanático y sondas de esas tres reglas.' },
  { g: 'AJ La Marcha del Caos (2026): sin decisión de IA en las Recompensas y Amenaza invisible sin sonda propia', ids: ['m|HU-0021', 'm|HU-0044'], motivo: 'v911 H6 implementó y sondeó con texto literal la Tabla de Recompensas (ventana con el número resaltado ANTES de tirar, repetición de 4/8, máximos), Dones/Mutaciones y General para el Campeón y el Jefe de la Ruina, y Peones oscuros (pánico por destrucción/huida/atravesado; sin inmunidad propia). Quedan: (1) el libro no da ninguna decisión en la tabla, así que la IA solo tira (no hay nada que aprender) y su constructor compra Recompensas extra sin tratarlas de forma especial; (2) Amenaza invisible (±1 a la llegada y 4") se sondeó en la Fase H5 (HT-0027/0028) y no se duplica.', falta: 'DECISIÓN DE DISEÑO: si el constructor de la IA debe comprar Recompensas extra (+25 pts) y con qué criterio; el texto no lo dice (no se inventa).' },
];
export function pendingRows(rows) {
  return rows.filter((w) => ['PARCIAL', 'AUSENTE', 'SIN_FUENTE'].includes(w.v) || w.vk === 'DEF_A');
}
const phaseKey = (w) => w.fkey;

// ---------------------------------------------------------------------------------------------------- citas file:line
export const SRC_DIRS = [path.join(REPO, 'app/js'), ROOT, path.join(ROOT, 'new'), path.join(ROOT, 'recuento'), path.join(ROOT, 'verif/auto/behavior/tests'), path.join(ROOT, 'verif/auto/behavior'), path.join(REPO, 'app'), REPO];
const FILE_CACHE = new Map();
export function fileLines(p) { if (!FILE_CACHE.has(p)) FILE_CACHE.set(p, fs.readFileSync(p, 'utf8').split('\n').length); return FILE_CACHE.get(p); }
export function resolveFile(name) {
  const n = name.replace(/^\.?\//, '');
  const cands = [n, n.replace(/^app\//, ''), n.replace(/^js\//, ''), n.replace(/^rules\//, ''), n.replace(/^new\//, '')];
  for (const c of cands) for (const d of SRC_DIRS) { const p = path.join(d, c); if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; }
  const base = path.basename(n);
  for (const d of SRC_DIRS) { const p = path.join(d, base); if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; }
  return null;
}
const CITE_RX = /([A-Za-z0-9_./-]+\.(?:js|mjs|txt|md))\s*:\s*(\d+)(?:\s*[-–]\s*(\d+))?((?:\s*[,/y]\s*\d+(?:\s*[-–]\s*\d+)?)*)/g;
// devuelve [{file, line}] con todas las líneas citadas (extremos de rango y listas)
export function citations(text) {
  const out = []; let m; CITE_RX.lastIndex = 0;
  while ((m = CITE_RX.exec(text || ''))) {
    const lines = [+m[2]]; if (m[3]) lines.push(+m[3]);
    for (const t of (m[4] || '').match(/\d+/g) || []) lines.push(+t);
    for (const l of lines) out.push({ file: m[1], line: l });
  }
  return out;
}
// citas «txt:N» sin nombre de archivo: el archivo es el [corchete] de la misma celda o el .txt del libro (rules/new)
const LIBRO_TXT = { renegade: 'renegade_web.txt', shores: 'sc_shores.txt', tower: 'sc_tower.txt', waystones: 'sc_waystones.txt', core_rulebook: 'core_rulebook.txt', fof: 'faq_fof.txt', aj_westerland_ocr300: 'aj_westerland_ocr300.txt', battlemarch: 'battlemarch.txt', cathay: 'cathay_dawn.txt' };
export function bareTxtCites(w) {
  const cell = w.r.pagina_linea || w.r.fuente || ''; const out = [];
  const br = /\[([A-Za-z0-9_.-]+\.(?:txt|md))\]/.exec(cell);
  const libro = w.r.libro; const file = br ? br[1] : (LIBRO_TXT[libro] || (libro ? libro + '.txt' : null));
  if (!file) return out;
  const m = /(?:^|[ ,(;])txt:(\d+)(?:\s*[-–]\s*(\d+))?/.exec(cell);
  if (m) { out.push({ file, line: +m[1] }); if (m[2]) out.push({ file, line: +m[2] }); }
  return out;
}
export function citeColumns(w) {
  const r = w.r;
  return [r['file:line'], r.evidencia, r.motor_file_line, r.fuente_file_line, r.codigo, r.referencia_codigo, r.pagina_linea, r.fuente].filter(Boolean).join(' ; ');
}

// ---------------------------------------------------------------------------------------------------- informe
const f1 = (x) => (x == null ? '—' : (x * 100).toFixed(1).replace('.', ',') + ' %');
const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function rowMd(name, c) {
  const p = pct(c);
  return `| ${name} | ${n(c.n)} | ${n(c.OK)} | ${n(c.DEF_C)} | ${n(c.DEF_A)} | ${n(c.PARCIAL)} | ${n(c.AUSENTE)} | ${n(c.SIN_FUENTE)} | ${n(c.NA)} | ${f1(p.exacto)} | ${f1(p.pond)} | ${f1(p.conFuente)} |`;
}
const HEAD = '| {X} | Filas | OK | DEFECTO corregido | DEFECTO abierto | PARCIAL | AUSENTE | SIN_FUENTE | NA | % exacto | % ponderado | % exacto con fuente |\n|---|---|---|---|---|---|---|---|---|---|---|---|';
const short = (s, k = 220) => { s = (s || '').replace(/\s+/g, ' ').trim(); return s.length > k ? s.slice(0, k - 1) + '…' : s; };

export function report(C = compute()) {
  const { S, blocks, books, dr, phases, cats, total, total19 } = C;
  const { rows, files, info, problems } = S;
  const L = [];
  const tp = pct(total);
  const old = oldLayer();
  L.push('# Recuento final integrado (Fase H2, v907)');
  L.push('');
  L.push('> Este archivo lo genera `rules/recuento/g_count.mjs --write`; todo número sale de ese script (que lee los TSV de veredictos). El test 260 vuelve a generarlo y exige que coincida byte a byte.');
  L.push('');
  L.push('## 1. Cómo se cuenta');
  L.push('');
  L.push('- Una **fila** es un veredicto individual de una fase (B2, B3, B4/B4b/B4c, C1-C8, D, E/E2, F, H). El estado de una fila es el **último veredicto** que recibió: en Core + FAQ la cadena es B4c > B4b > B4 > B3 > B2; las filas de libros/Dawn/Renegade son las de C1-C8; D es la auditoría inversa motor → fuente (objetos, hechizos, escenarios); E/E2 el juego igualado; F los límites de motor.');
  L.push('- Clases: **OK** (coincide con la fuente), **DEFECTO corregido** (la fila halló un fallo del motor y se corrigió; la nota lo dice con «CORREGIDO…» o cita el cierre; las pruebas 223-259 re-ejecutan la sonda sobre el motor actual), **DEFECTO abierto** (sin corrección), **PARCIAL**, **AUSENTE**, **SIN_FUENTE** (la fuente no existe o no es legible: no se inventa), **NA** (ambientación, mesa física, organización de torneo; excluido del porcentaje).');
  L.push('- **% exacto** = (OK + DEFECTO corregido) / (filas − NA). **% ponderado** = (OK + DEFECTO corregido + ½·PARCIAL) / (filas − NA). **% exacto con fuente** = igual que el exacto pero quitando también las SIN_FUENTE del denominador.');
  L.push('- Las filas se suman tal cual: una misma cláusula puede tener filas en fases distintas (p. ej. D es la auditoría inversa de lo que C y E ya leyeron hacia delante; F repite la lista de mercenarios de C). Por eso el total es de **filas de veredicto**, no de cláusulas únicas del corpus. Las filas sustituidas (' + info.supersedidas.length + ') no se cuentan; las ' + info.excluidasTotales + ' filas «TOTAL …» que B4 copió del TSV heredado («no se cuenta») tampoco.');
  L.push('');
  L.push('## 2. Total');
  L.push('');
  L.push(HEAD.replace('{X}', 'Ámbito'));
  L.push(rowMd('**TOTAL (todas las fases)**', total));
  L.push(rowMd('de ellas: los 19 libros de ejército', total19));
  L.push('');
  L.push(`Resultado: ${n(total.OK + total.DEF_C)} de ${n(tp.ev)} filas evaluables conformes (${f1(tp.exacto)}); ${n(total.OK)} lo eran desde el principio (${f1(tp.primera)}) y ${n(total.DEF_C)} eran defectos que se corrigieron. Abiertos: ${n(total.DEF_A)} DEFECTO, ${n(total.PARCIAL)} PARCIAL, ${n(total.AUSENTE)} AUSENTE, ${n(total.SIN_FUENTE)} SIN_FUENTE.`);
  L.push('');
  L.push('## 3. Por bloque');
  L.push('');
  L.push(HEAD.replace('{X}', 'Bloque'));
  for (const [k] of BLOCKS) L.push(rowMd(blocks[k].name, blocks[k].c));
  L.push('');
  L.push('Notas: «Arcane Journals» suma los 9 AJ de los 19 libros más Westerland (fuera de los 19). «Dawn» incluye cathay_dawn y los escenarios Dawn (shores, tower, waystones); «Cathay» es cathay_aj + cathay_notes. El Core y las FAQ incluyen las filas de Parte 0 de C6b/C7 (correcciones del núcleo halladas al auditar libros).');
  L.push('');
  L.push('### 3.1 Los 19 libros de ejército, uno a uno');
  L.push('');
  L.push(HEAD.replace('{X}', 'Libro'));
  for (const b of BOOK19) L.push(rowMd(books[b].name, books[b].c));
  L.push(rowMd('**Subtotal 19 libros**', total19));
  L.push(rowMd('(fuera de los 19) AJ Westerland (OCR 300 dpi)', books[WESTERLAND].c));
  L.push('');
  L.push('Desglose de `dawn_renegade_sc`:');
  L.push('');
  L.push(HEAD.replace('{X}', 'Parte'));
  L.push(rowMd('Dawn (cathay_dawn + escenarios Dawn)', dr.dawn));
  L.push(rowMd('Renegade (web)', dr.renegade));
  L.push('');
  L.push('### 3.2 Por categoría (D, E y F)');
  L.push('');
  L.push(HEAD.replace('{X}', 'Fase | categoría'));
  for (const k of Object.keys(cats).sort()) L.push(rowMd(k.replace('|', ' · '), cats[k]));
  L.push('');
  L.push('### 3.3 Por fase');
  L.push('');
  L.push(HEAD.replace('{X}', 'Fase (último veredicto)'));
  for (const k of ['B2', 'B3', 'B4', 'C1', 'C2', 'C2b', 'C3', 'C3b', 'C3c', 'C4', 'C5', 'C6', 'C6b', 'C7', 'C8', 'D', 'E', 'F', 'H', 'I', 'J', 'K', 'L', 'M']) if (phases[k]) L.push(rowMd(k, phases[k]));
  L.push('');
  L.push(`Core + FAQ: universo heredado de ${n(info.b.universo)} filas (core_1…8, faq_core_1…4, faq_libros); filas sin veredicto ciego de B3/B4 (se quedarían con el «OK» del implementador): ${n(info.b.sinCiego)}.`);
  L.push('');
  L.push('## 4. Defectos');
  L.push('');
  L.push('| Fase | DEFECTO corregido | DEFECTO abierto |');
  L.push('|---|---|---|');
  for (const k of Object.keys(phases)) { const c = phases[k]; if (c.DEF_C || c.DEF_A) L.push(`| ${k} | ${n(c.DEF_C)} | ${n(c.DEF_A)} |`); }
  L.push(`| **Total** | **${n(total.DEF_C)}** | **${n(total.DEF_A)}** |`);
  L.push('');
  const corrOv = rows.filter((w) => CORR_OVERRIDE[w.fkey]);
  L.push(`Los ${n(total.DEF_C)} DEFECTO se clasifican como corregidos porque su nota lo dice (palabras «CORREGIDO», «corregido», «cierre», «cerrado en»…); ${corrOv.length} filas no lo dicen con esas palabras y se aceptan con una justificación explícita comprobada en el test 260: ${corrOv.map((w) => w.fkey).join(', ')}.`);
  L.push('');
  L.push('## 5. Pendientes: PARCIAL, SIN_FUENTE y lo que haría falta');
  L.push('');
  const pend = pendingRows(rows);
  const byKey = new Map(rows.map((w) => [w.fkey, w]));
  const assigned = new Set();
  L.push(`Filas pendientes (PARCIAL + AUSENTE + SIN_FUENTE + DEFECTO abierto): ${n(pend.length)}, agrupadas en ${PENDING.length} asuntos distintos (una misma carencia puede aparecer en varias fases: p. ej. los mercenarios están en C3, C3c, C4 y F).`);
  L.push('');
  let gi = 0;
  for (const p of PENDING) {
    gi++;
    const rs = p.ids.map((i) => byKey.get(i));
    const cc = {}; for (const w of rs) if (w) cc[w.v] = (cc[w.v] || 0) + 1;
    L.push(`${gi}. **${p.g}** — filas: ${p.ids.map((i) => '`' + i.replace('|', ' ') + '`').join(', ')} (${Object.entries(cc).map(([a, b]) => b + ' ' + a).join(', ')}).`);
    L.push(`   - Motivo: ${p.motivo}`);
    L.push(`   - Hace falta: ${p.falta}`);
    for (const i of p.ids) assigned.add(i);
  }
  const loose = pend.filter((w) => !assigned.has(w.fkey));
  if (loose.length) L.push('', '**SIN AGRUPAR (error):** ' + loose.map((w) => w.fkey).join(', '));
  L.push('');
  L.push('### 5.1 NA relevantes (no cuentan en el porcentaje)');
  L.push('');
  const naRows = rows.filter((w) => w.v === 'NA' && !['B2', 'B3', 'B4'].includes(w.fase));
  const naB = rows.filter((w) => w.v === 'NA' && ['B2', 'B3', 'B4'].includes(w.fase)).length;
  L.push(`- Core + FAQ: ${n(naB)} filas NA (ambientación, reconstrucciones históricas, reglas de mesa física).`);
  const naG = new Map();
  for (const w of naRows) { let t = short(w.r.nota || w.nota, 150); if (/variante generada por mkVariant/.test(t)) t = 'Variante generada por mkVariant (perfil heredado de la base): sin cláusula propia'; const k = w.block + '|' + t; if (!naG.has(k)) naG.set(k, []); naG.get(k).push(w); }
  for (const [k, ws] of naG) L.push(`- ${ws.length > 1 ? ws.length + ' filas' : '1 fila'} (${ws[0].block}) \`${ws[0].fkey.replace('|', ' ')}\`${ws.length > 1 ? ' … \`' + ws[ws.length - 1].fkey.replace('|', ' ') + '\`' : ''}: ${k.split('|').slice(1).join('|')}`);
  L.push('');
  L.push('## 6. Capa heredada v732 (solo referencia, NO entra en los totales)');
  L.push('');
  L.push('Los TSV `rules/recuento2/*.tsv` (19 libros) y `rules/recuento/core_*.tsv`, `faq_*.tsv` conservan los estados marcados por los implementadores en v732-v737. Sus PARCIAL/AUSENTE están obsoletos: cada libro fue releído cláusula a cláusula en C1-C8 y Core/FAQ en B3/B4. Se listan para que se vea que el recuento actual no los usa:');
  L.push('');
  L.push('| Capa | Filas | OK | PARCIAL | AUSENTE | NA |');
  L.push('|---|---|---|---|---|---|');
  for (const [name, c] of Object.entries(old)) L.push(`| ${name} | ${n(c.n)} | ${n(c.OK)} | ${n(c.PARCIAL)} | ${n(c.AUSENTE)} | ${n(c.NA)} |`);
  L.push('');
  L.push('## 7. Método y validaciones');
  L.push('');
  L.push(`- Ficheros leídos: ${SPEC_FILES.length} TSV de veredictos; ${n(Object.values(files).reduce((a, f) => a + f.n, 0))} filas brutas → ${n(total.n)} filas contadas.`);
  L.push(`- Validación: cabecera exacta por fichero, número de columnas por fila, veredicto ∈ {${VALID.join(', ')}} (B3 admite OK_GREP/SIN_VERIFICAR solo como paso intermedio, ninguno sobrevive al estado final), id único por fichero y por fase (B3: último veredicto por id entre tramos; B4: reverificaciones de b4b/b4c sustituyen a b4). Errores de validación: ${problems.length}.`);
  L.push(`- Core + FAQ: ${n(info.b.universo)} ids heredados + ${info.extras.length} filas extra (${info.extras.join(', ')}), estado final por id.`);
  L.push('- Citas: el test 260 comprueba que toda cita archivo:línea de las filas OK (motor y fuente) apunta a un archivo existente de `app/js`, `rules` o `rules/new` y a una línea ≤ longitud del archivo.');
  L.push('- Límites: (1) las filas OK que ninguna fase muestreó siguen sin relectura independiente (B4c midió 2,0 % de fallo sobre 100 filas; IC 95 % 0,55-7,0 %); (2) las filas de E2 «FAQ ejecutada» ejecutan las pruebas existentes que cubren cada entrada, no sondas ciegas nuevas; (3) los mapas que son imagen no se contrastan cota a cota (SIN_FUENTE); (4) el total suma filas de varias fases y no equivale a cláusulas únicas.');
  L.push('');
  return L.join('\n') + '\n';
}

function oldLayer() {
  const out = {};
  const add = (name, files, dir) => {
    const c = { n: 0, OK: 0, PARCIAL: 0, AUSENTE: 0, NA: 0 };
    for (const f of files) for (const x of readTsv(path.join(dir, f + '.tsv')).rows) { if (!x.estado || /^TOTAL/.test(x.id)) continue; c.n++; if (c[x.estado] != null) c[x.estado]++; }
    out[name] = c;
  };
  add('Core (core_1…8)', INH.filter((f) => /^core/.test(f)), R1);
  add('FAQ (faq_core_1…4 + faq_libros)', INH.filter((f) => /^faq/.test(f)), R1);
  add('19 libros (recuento2)', OLD2, R2);
  return out;
}

// ---------------------------------------------------------------------------------------------------- CLI
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const C = compute();
  if (C.S.problems.length) { console.error('PROBLEMAS DE VALIDACIÓN:\n' + C.S.problems.join('\n')); process.exitCode = 1; }
  const md = report(C);
  if (process.argv.includes('--json')) console.log(JSON.stringify({ total: C.total, blocks: C.blocks, books: C.books, phases: C.phases }, null, 1));
  else if (process.argv.includes('--write')) { fs.writeFileSync(path.join(ROOT, 'RECUENTO_FINAL.md'), md); console.log('escrito rules/RECUENTO_FINAL.md (' + md.length + ' bytes)'); }
  else console.log(md);
}
