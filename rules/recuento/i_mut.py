#!/usr/bin/env python3
# v907 Fase H2: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas HQ- etiquetadas con ese Inn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'I01': ('data.js', "dp(['he_lionguard'], -1); dp(['he_merwyrm'], -25);", "dp(['he_lionguard'], -1); dp(['he_merwyrm'], -20);"),
 'I02': ('rules.js', "(has(u, 'martial') && !u.fought ? 1 : 0)", "(0)"),
 'I03': ('data.js', "hits: '5D6', s: 1, ap: 2, text: 'El objetivo sufre", "hits: '5D6', s: 1, ap: 0, text: 'El objetivo sufre"),
 'I04': ('rules.js', "rerollOnes: sp.type === 'missile' && (u.items", "rerollOnes: false && sp.type === 'missile' && (u.items"),
 'I05': ('rules.js', "&& !u.charged && u.moved && bannersOf(u).some((b) => b.rakaph)", "&& false && bannersOf(u).some((b) => b.rakaph)"),
 'I06': ('rules.js', "if (o) termK = { k, other: o }; else if", "if (false) termK = { k, other: o }; else if"),
 'I07': ('data.js', "dp(ids(/^dw_cannon(_|$)/), -5);", "dp(ids(/^dw_cannon(_|$)/), -4);"),
 'I08': ('rules.js', "sr.includes('dispersedFormation') ? 3 : 1", "sr.includes('dispersedFormation') ? 2 : 1"),
 'I10': ('rules.js', "t.entrenched && sideAtDeclare === 'front'", "t.entrenched && true"),
 'I11': ('rules.js', "u.type === 'outriders' && (u.opts || []).includes('vo'))", "u.type === 'outriders' && true)"),
 'I12': ('rules.js', "still = wr <= 2, yang = wr <= 4", "still = wr <= 0, yang = wr <= 3"),
 'I13': ('data.js', "ppm: d.ppm + 2, WS: d.WS + 1, Ld: d.Ld + 1, ward: 6, cdg: true", "ppm: d.ppm + 1, WS: d.WS + 1, Ld: d.Ld + 1, ward: 6, cdg: true"),
 'I14': ('rules.js', "const genVP = (s, c) => (smallVP(s) ? 50 :", "const genVP = (s, c) => (smallVP(s) ? 40 :"),
 'I15': ('rules.js', "const bsbVP = (s, c) => (smallVP(s) ? 25 :", "const bsbVP = (s, c) => (smallVP(s) ? 50 :"),
 'I16': ('rules.js', "obj: { at: 'end', vp: 100, rad: 6, tower: true } },", "obj: { at: 'end', vp: 90, rad: 6, tower: true } },"),
 'I17': ('rules.js', "return m > 12 ? 3 : m > 8 ? 2 : 1; },", "return m > 12 ? 2 : m > 8 ? 2 : 1; },"),
 'I18': ('rules.js', "if (g < 12) return `No puede estar a menos de 12\" de un elemento puesto por el rival", "if (g < 4) return `No puede estar a menos de 12\" de un elemento puesto por el rival"),
 'I19': ('rules.js', "if (cands.length === 1) return cands[0];", "if (cands.length >= 1) return cands[0];"),
 'I20': ('data.js', "mkVariant('woc_marauders', 'woc_cultists', { name: 'Cultistas del Caos', list: 'hordes', ppm: 6,", "mkVariant('woc_marauders', 'woc_cultists', { name: 'Cultistas del Caos', list: 'hordes', ppm: 7,"),
 'I21': ('rules.js', "if (cd.sr.includes('thralls') && !hd.sr.includes('darkPawns'))", "if (false && cd.sr.includes('thralls') && !hd.sr.includes('darkPawns'))"),
 'I09': ('data.js', "each(ids(/^bm_jabberslythe(_|$)/), (u) => { u.WS = 5;", "each(ids(/^bm_jabberslythe(_|$)/), (u) => { u.WS = 4;"),
}
def run(out):
    env = dict(os.environ, I_OUT=out, I_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/i_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, ent in MUT.items():
    f, old, new = ent
    if ONLY and tag not in ONLY: continue
    src = J + f; bak = '/tmp/i_mut_' + f
    shutil.copy(src, bak); t = open(src).read()
    if t.count(old) < 1:
        print(tag, 'PATRON NO ENCONTRADO'); res[tag] = 'NOPAT'; continue
    open(src, 'w').write(t.replace(old, new, 1))
    try:
        rows = run('/tmp/i_scratch_out.tsv')
    finally:
        shutil.copy(bak, src)
    assert subprocess.run(['cmp', bak, src]).returncode == 0
    fails = [r for r in rows if r[5] == 'DEFECTO_ABIERTO' and ('(' + tag + ')') in r[6]]
    res[tag] = len(fails)
    print(tag, 'filas que fallan:', len(fails))
bad = [t for t, n in res.items() if n in (0, 'NOPAT')]
print('SIN DETECTAR:', bad)
sys.exit(1 if bad else 0)
