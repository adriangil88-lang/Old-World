#!/usr/bin/env python3
# v911 Fase H6: verificación de reversión. Aplica cada mutación Mnn (copia/restaura + cmp) y exige que falle alguna fila HU- etiquetada con ese Mnn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
R_ = 'rules.js'; D_ = 'data.js'
MUT = {
 'M01': [(D_, 'Mejora en 1 la Habilidad de Armas del modelo (máximo 10).', 'Mejora en 1 la Habilidad de Armas del modelo (máximo 9).')],
 'M02': [(D_, 'export const rewardRolls = (opts) => 3 +', 'export const rewardRolls = (opts) => 2 +')],
 'M03': [(R_, "[tbList('Tabla de Recompensas del Caos (AJ La Marcha del Caos)', '2D6', rewardRows(), peek - 2,", "[tbList('Tabla de Recompensas del Caos (AJ La Marcha del Caos)', '2D6', rewardRows(), peek - 1,")],
 'M04': [(R_, "if ((r === 4 || r === 8) && got.has(r)) {", "if (false && got.has(r)) {")],
 'M05': [(R_, "else { gz.stupid = true; txt += ': pasa a estar sujeto a Estupidez'; }", "else { gz.stupid = false; txt += ': pasa a estar sujeto a Estupidez'; }")],
 'M06': [(R_, "gz.addSr = [...(gz.addSr || []), 'impetuous']; txt += ': gana Impetuoso';", "gz.addSr = [...(gz.addSr || []), 'impetuousX']; txt += ': gana Impetuoso';")],
 'M07': [(R_, "gz.W = (gz.W || 0) + 1; u.wounds += 1;", "gz.W = (gz.W || 0) + 1; u.wounds += 0;")],
 'M08': [(R_, "const v = Math.min(1, cap('WS', 10));", "const v = Math.min(0, cap('WS', 10));")],
 'M09': [(R_, "const v = Math.min(1, cap('I', 10));", "const v = Math.min(0, cap('I', 10));")],
 'M10': [(R_, "gz.addSr = [...(gz.addSr || []), 'hatred'];", "gz.addSr = [...(gz.addSr || []), 'hatredX'];")],
 'M11': [(R_, "const v = Math.min(1, cap('T', 7));", "const v = Math.min(0, cap('T', 7));")],
 'M12': [(R_, "const v = Math.min(1, cap('S', 10));", "const v = Math.min(0, cap('S', 10));")],
 'M13': [(R_, "gz.regen = Math.max(2, (gz.regen ?? 5) - 1);", "gz.regen = Math.max(2, (gz.regen ?? 5) - 0);")],
 'M14': [(R_, "const v = Math.min(r3(s), cap('A', 7));", "const v = Math.min(0, cap('A', 7));")],
 'M15': [(R_, "if (u.gz?.dp) ap += u.gz.dp;", "if (u.gz?.dp) ap += 0;")],
 'M16': [(R_, "const v = Math.min(1, cap('T', 7));", "const v = Math.min(1, cap('T', 9));")],
 'M17': [(R_, "const impLd = (u, ld) => Math.max(2, ld - (u.gz?.impLd || 0));", "const impLd = (u, ld) => Math.max(2, ld);")],
 'M18': [(D_, "for (const id of RUIN_IDS) if (UNITS[id]) UNITS[id].general = true;", "for (const id of RUIN_IDS) if (UNITS[id]) UNITS[id].general = false;")],
 'M19': [(D_, "((it.gift || it.mut) && RUIN_IDS.has(d.id)", "((it.gift || it.mut) && RUIN_IDS.has(d.idX)")],
 'M20': [(D_, "cambio de Marca +10; Dones y Mutaciones del Caos hasta 50 pts en total; tira 3 veces", "cambio de Marca +10; Dones y Mutaciones del Caos hasta 50 pts en total; tira 2 veces")],
 'M21': [(D_, "name: 'Leva Campesina (lanzas largas)', tt: 'regInf', comp: 'core', ppm: 4,", "name: 'Leva Campesina (lanzas largas)', tt: 'regInf', comp: 'core', ppm: 5,")],
 'M22': [(D_, "name: 'Leva Campesina (arcos de guerra)', tt: 'regInf', comp: 'core', ppm: 4,", "name: 'Leva Campesina (arcos de guerra)', tt: 'regInf', comp: 'core', ppm: 5,")],
 'M23': [(D_, "sr: ['closeOrder', 'extraRank', 'horde', 'strikeFirst', 'warband']", "sr: ['closeOrder', 'extraRank', 'horde', 'warband']")],
 'M24': [(D_, "{ id: 'sk', label: 'Escaramuzadores en vez de Orden cerrado (gratis)', cost: 0,", "{ id: 'sk', label: 'Escaramuzadores en vez de Orden cerrado (gratis)', cost: 1,")],
 'M25': [(D_, "name: 'Equipos de Artilleros Grulla', tt: 'regInf', comp: 'special', ppm: 16,", "name: 'Equipos de Artilleros Grulla', tt: 'regInf', comp: 'special', ppm: 15,")],
 'M26': [(D_, "label: 'Movimiento de reserva (+2 pts por modelo; 0-1 unidad por 1.000 pts)', cost: 2,", "label: 'Movimiento de reserva (+2 pts por modelo; 0-1 unidad por 1.000 pts)', cost: 3,")],
 'M27': [(R_, "return !a || sideOfS(def, a) === 'front' ? -2 : 1; };", "return !a || sideOfS(def, a) === 'front' ? -2 : 0; };")],
 'M28': [(D_, "name: 'Fusileros Granizo de Hierro', tt: 'regInf', comp: 'special', ppm: 12,", "name: 'Fusileros Granizo de Hierro', tt: 'regInf', comp: 'special', ppm: 13,")],
 'M29': [(D_, "label: 'Bombas de pólvora (+2 pts por modelo, toda la unidad)', cost: 2,", "label: 'Bombas de pólvora (+2 pts por modelo, toda la unidad)', cost: 3,")],
 'M30': [(D_, "name: 'Astromante nivel 1', cat: 'char', tt: 'char', ttc: 'regInf', comp: 'char', ppm: 65,", "name: 'Astromante nivel 1', cat: 'char', tt: 'char', ttc: 'regInf', comp: 'char', ppm: 66,")],
 'M31': [(D_, "name: 'Astromante Supremo nivel 2', cat: 'char', tt: 'char', ttc: 'regInf', comp: 'char', ppm: 125,", "name: 'Astromante Supremo nivel 2', cat: 'char', tt: 'char', ttc: 'regInf', comp: 'char', ppm: 126,")],
 'M32': [(D_, "UNITS.ct_supreme.opts = CTA([[4, 60]]);", "UNITS.ct_supreme.opts = CTA([[4, 61]]);")],
 'M33': [(R_, "if (d.ctYY) u.yy", "if (false) u.yy")],
 'M34': [(D_, "'ct_magistrate_lantern', 'ct_supreme', 'ct_supreme_horse'].includes(t)) > per)", "'ct_magistrate_lantern'].includes(t)) > per)")],
 'M35': [(R_, "if (has(gone, 'darkPawns')) return;", "if (false) return;"), (R_, "(!!src && has(src, 'darkPawns'))", "(!!src && has(src, 'darkPawnsX'))")],
 'M36': [(R_, "(!!src && has(src, 'darkPawns'))", "(!!src && has(src, 'darkPawnsX'))")],
 'M37': [(R_, "const through = has(u, 'darkPawns') ? [] :", "const through = false ? [] :")],
 'M38': [(R_, "if (cd.sr.includes('thralls') && !hd.sr.includes('darkPawns')) return", "if (false && !hd.sr.includes('darkPawns')) return")],
 'M39': [(R_, "const unionHit = (s, u) => D(u).cat !== 'char' && unionAid(s, u) === 'woc';", "const unionHit = (s, u) => D(u).cat !== 'char' && unionAid(s, u) === 'bmX';")],
 'M40': [(R_, "&& cd.faction !== hd.faction) return 'Aliados desconfiados", "&& cd.faction !== hd.faction && false) return 'Aliados desconfiados")],
 'M41': [(D_, "if (c !== t) out.push(`Hordas del", "if (false) out.push(`Hordas del")],
 'M42': [(D_, "mkVariant('bm_wargor', 'bm_chieftain_ruin', { name: 'Jefe de la Ruina', list: 'hordes', ppm: 70,", "mkVariant('bm_wargor', 'bm_chieftain_ruin', { name: 'Jefe de la Ruina', list: 'hordes', ppm: 71,")],
 'M43': [(R_, 'return dm.ranks > dm.files && dm.files >= (d.minRank || 5); };', 'return dm.files >= 1; };')],
}
def run(out):
    env = dict(os.environ, M_OUT=out, M_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/m_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, edits in MUT.items():
    if ONLY and tag not in ONLY: continue
    files = sorted({f for f, _, _ in edits}); baks = {}
    ok = True
    for f in files:
        baks[f] = '/tmp/m_mut_' + f.replace('/', '_'); shutil.copy(J + f, baks[f])
    try:
        for f, old, new in edits:
            t = open(J + f).read()
            if t.count(old) != 1:
                print(tag, 'PATRON NO UNICO/ENCONTRADO', t.count(old), old[:60]); res[tag] = 'NOPAT'; ok = False; break
            open(J + f, 'w').write(t.replace(old, new, 1))
        if ok:
            rows = run('/tmp/m_scratch_out.tsv')
    finally:
        for f in files:
            shutil.copy(baks[f], J + f)
            assert subprocess.run(['cmp', baks[f], J + f]).returncode == 0
    if not ok: continue
    fails = [r for r in rows if r[5] in ('DEFECTO_ABIERTO',) and ('(' + tag + ')') in r[6]]
    res[tag] = len(fails)
    print(tag, 'filas que fallan:', len(fails), [r[0] for r in fails])
bad = [t for t, n in res.items() if n in (0, 'NOPAT')]
print('SIN DETECTAR:', bad)
sys.exit(1 if bad else 0)
