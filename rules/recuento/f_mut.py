#!/usr/bin/env python3
# v904 Fase F: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas etiquetadas con ese Fnn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'F01': ('rules.js', "if (R.coarse || dims(u).lance) {\n    if (!f0", "if (R.coarse || dims(u).lance) {\n    if (R.coarse) return null;\n    if (!f0"),
 'F02': ('rules.js', "if (R.coarse || dims(u).lance) {\n    if (!f0", "if (R.coarse || dims(u).lance) {\n    if (dims(u).lance) return null;\n    if (!f0"),
 'F03': ('rules.js', "if (profs.some((p) => p.fs?.mgC) && !mgT) return null;", "if (profs.some((p) => p.fs?.mgC)) return null;"),
 'F05': ('rules.js', "lerpFace(u.face, p.face, f) }, poly = corners(q);", "lerpFace(u.face, p.face, f) }, poly = [{ x: q.x - 0.05, y: q.y - 0.05 }, { x: q.x + 0.05, y: q.y - 0.05 }, { x: q.x + 0.05, y: q.y + 0.05 }, { x: q.x - 0.05, y: q.y + 0.05 }];"),
 'F06': ('rules.js', "if (stm && (a === 1 || b === 1) && (a === b || u.wounds <= 1)) continue;", "if (false) continue;"),
 'F07': ('rules.js', "(d.spear && !u.chargeOK)", "(d.spear)"),
 'F08': ('rules.js', "(!e || sideOfS(e, u) === 'front') /* Errata p.145", "(true) /* Errata p.145"),
 'F09': ('rules.js', "if (first && !last) i = 10;", "if (false) i = 10;"),
 'F10': ('rules.js', "else if (u.armPick !== 'own') sv = Math.min(sv, D(u).mountSv);", "else if (u.armPick !== 'own') sv = sv;"),
 'F11': ('rules.js', "jointCharges(s, gens.map((x) => ({ cu: x.cu, ct: x.ct })));", ""),
 'F12': ('rules.js', "n++; Object.assign(m, np);", "n++;"),
 'F13': ('data.js', "const out = [];\n  (armies || []).forEach", "const out = [];\n  if (0) (armies || []).forEach"),
 'F04': ('rules.js', "const ov = u._mgOv?.find((x) => x.id === e.id)?.W;", "const ov = null;"),
}
def run(out):
    env = dict(os.environ, F_OUT=out, F_RESET='1', F_NOPW='1')
    subprocess.run(['node', ROOT + '/rules/recuento/f_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, ent in MUT.items():
    f, old, new = ent
    if ONLY and tag not in ONLY: continue
    src = J + f; bak = '/tmp/f_mut_' + f
    shutil.copy(src, bak); t = open(src).read()
    pairs = old if isinstance(old, list) else [(old, new)]
    if any(t.count(o) < 1 for o, n in pairs):
        print(tag, 'PATRON NO ENCONTRADO'); res[tag] = 'NOPAT'; continue
    for o, n in pairs: t = t.replace(o, n, 1)
    open(src, 'w').write(t)
    try:
        rows = run('/tmp/f_mut_out.tsv')
    finally:
        shutil.copy(bak, src)
    assert subprocess.run(['cmp', bak, src]).returncode == 0
    fails = [r for r in rows if r[5] == 'DEFECTO_ABIERTO' and ('(' + tag + ')') in r[6]]
    res[tag] = len(fails)
    print(tag, 'filas que fallan:', len(fails))
bad = [t for t, n in res.items() if n in (0, 'NOPAT')]
print('SIN DETECTAR:', bad)
sys.exit(1 if bad else 0)
