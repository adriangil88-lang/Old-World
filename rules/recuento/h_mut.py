#!/usr/bin/env python3
# v906 Fase H: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas HP- etiquetadas con ese Hnn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'H01': ('data.js', "ppm: 29, /* v906 H", "ppm: 31, /* v906 H"),
 'H02': ('data.js', "[...new Set([...((MERCS[f] || {}).grand || []), 'orc_ogre_bulls'])]", "[...((MERCS[f] || {}).grand || [])]"),
 'H03': ('data.js', "ct_beichai: { fac: 'ct', name: 'Armadura de Jade de Beichai', cat: 'a', cost: 40", "ct_beichai: { fac: 'ct', name: 'Armadura de Jade de Beichai', cat: 'a', cost: 45"),
 'H04': ('data.js', "de_dreadlord: u({ id: 'de_dreadlord', faction: 'de', name: 'Señor Oscuro', cat: 'char', tt: 'char', comp: 'char', ppm: 130", "de_dreadlord: u({ id: 'de_dreadlord', faction: 'de', name: 'Señor Oscuro', cat: 'char', tt: 'char', comp: 'char', ppm: 131"),
 'H05': ('rules.js', "gate: { ...R_(24, 0, 48, 12), cx: 36, cy: 0, r: 12 }", "gate: { ...R_(24, 0, 48, 12), cx: 36, cy: 0, r: 9 }"),
 'H06': ('rules.js', "poly: [{ x: 0, y: 30 }, { x: 36, y: 42 }", "poly: [{ x: 0, y: 30 }, { x: 36, y: 36 }"),
 'H07': ('rules.js', "z: [R_(0, 0, 72, 9), R_(12, 18, 60, 30)]", "z: [R_(0, 0, 72, 9), R_(18, 18, 54, 30)]"),
 'H08': ('rules.js', "id: 'tf', kind: 'ruin', x: 36, y: 6", "id: 'tf', kind: 'ruin', x: 36, y: 16"),
 'H09': ('data.js', "limitSide: [2500, 3500]", "limitSide: [2500, 2500]"),
 'H10': ('rules.js', "z: [R_(24, 0, 36, 48), R_(36, 0, 48, 48)], f: [0, Math.PI]", "z: [R_(0, 0, 12, 48), R_(60, 0, 72, 48)], f: [0, Math.PI]"),
 'H11': ('rules.js', "{ x: 18, y: 30 }, { x: 18, y: 36 }", "{ x: 18, y: 30 }, { x: 18, y: 30 }"),
 'H12': ('data.js', "aj_quietude: { name: 'Bastón de Quietud', cat: 'x', cost: 35", "aj_quietude: { name: 'Bastón de Quietud', cat: 'x', cost: 30"),
 'H13': ('rules.js', "if (SC.dblRes) for (const u of s.units.slice())", "if (false) for (const u of s.units.slice())"),
 'H14': ('rules.js', "if (s.turn < 2 && !s.stir && !u.dblRes) return fail", "if (s.turn < 2 && !s.stir) return fail"),
 'H15': ('rules.js', "if (a.edge && a.edge !== e) return fail(", "if (false) return fail("),
 'H16': ('rules.js', "s.reserves = s.reserves.filter((x) => x !== u); u.dblRes = false; u.dblWM = true;", "u.dblWM = true; return fail('x');"),
 'H17': ('rules.js', "dbl_env: { gend: 'fixed',", "dbl_env: { gend: 'random',"),
 'H19': ('rules.js', "(has(gone, 'levies') || (uneasyAlly(gone) && !f.ally))", "(has(gone, 'levies'))"),
 'H20': ('rules.js', "ld = Math.max(2, ld - 1); mk('Aliado Sospechoso (Core p.281)')", "mk('Aliado Sospechoso (Core p.281)')"),
 'H21': ('rules.js', "if (sm === 'none') continue;\n      g.suppK", "continue;\n      g.suppK"),
 'H22': ('rules.js', "&& x.suppK !== s.turn + ':' + s.active)) {\n      const sm = askH", "&& true)) {\n      const sm = askH"),
 'H23': ('rules.js', "u.detOf = par.id; u.std = false; u.mus = false; u.champ = false; u.banner = null;", "u.detOf = par.id; u.std = par.std; u.champ = par.champ;"),
 'H18': ('rules.js', "export const DBL_SCN = ['dbl_env', 'dbl_fwd', 'outpost'];", "export const DBL_SCN = ['outpost'];"),
}
def run(out):
    env = dict(os.environ, H_OUT=out, H_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/h_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, ent in MUT.items():
    f, old, new = ent
    if ONLY and tag not in ONLY: continue
    src = J + f; bak = '/tmp/h_mut_' + f
    shutil.copy(src, bak); t = open(src).read()
    if t.count(old) < 1:
        print(tag, 'PATRON NO ENCONTRADO'); res[tag] = 'NOPAT'; continue
    open(src, 'w').write(t.replace(old, new, 1))
    try:
        rows = run('/tmp/h_scratch_out.tsv')
    finally:
        shutil.copy(bak, src)
    assert subprocess.run(['cmp', bak, src]).returncode == 0
    fails = [r for r in rows if r[5] == 'DEFECTO_ABIERTO' and ('(' + tag + ')') in r[6]]
    res[tag] = len(fails)
    print(tag, 'filas que fallan:', len(fails))
bad = [t for t, n in res.items() if n in (0, 'NOPAT')]
print('SIN DETECTAR:', bad)
sys.exit(1 if bad else 0)
