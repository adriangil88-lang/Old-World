#!/usr/bin/env python3
# v909 Fase H4: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas HS- etiquetadas con ese Knn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'K01': [('rules.js', "if (d < bd - 1e-9) { bd = d; b = i; } }); return b;", "if (false) { bd = d; b = i; } }); return b;")],
 'K02': [('rules.js', "u.models > 1 && skSetPts(u, a.mp); if (Number.isInteger(a.ch)", "u.models > 1 && skSetPts(u, a.mp); if (false && Number.isInteger(a.ch)")],
 'K03': [('rules.js', "const rest = pts.filter((_, j) => j !== chI); let rem = chI;", "const rest = pts.filter((_, j) => j !== chI); let rem = pts.length - 1;")],
 'K04': [('rules.js', "if (rest.length > 1 && !skCoherent(u, rest)) { // sin él", "if (false && rest.length > 1 && !skCoherent(u, rest)) { // sin él")],
 'K05': [('rules.js', "ord2 = champ >= 0 ? [...ord.filter((i) => i !== champ), champ] : ord;", "ord2 = champ >= 0 ? [champ, ...ord.filter((i) => i !== champ)] : ord;")],
 'K06': [('rules.js', "target._tgtCh = true;", "void 0;")],
 'K07': [('rules.js', "for (const [k, lab] of SK_SEP.slice(1)) {", "for (const [k, lab] of SK_SEP.slice(1, 2)) {")],
 'K08': [('rules.js', "      if (alts.length > 1) {", "      if (false) {")],
 'K09': [('rules.js', "if (isEngaged(s, u)) { formUpSk(u, null); return; }", "if (false) { formUpSk(u, null); return; }")],
 'K10': [('rules.js', "for (const c of raw) if (uniq.every((o) => Math.hypot(o.x - c.q.x, o.y - c.q.y) >= 1)) uniq.push(c.q);", "for (const c of raw) uniq.push(c.q);"), ('rules.js', "if (uniq.length <= 8) return uniq;", "return uniq.slice(0, 8);")],
 'K11': [('rules.js', "    if (holes.length > 1) {\n      const v = askH(", "    if (false) {\n      const v = askH(")],
 'K12': [('rules.js', "if (!colFail) skFailedMove(s, u, t, t.fleeing ? total : roll);", "if (false) skFailedMove(s, u, t, t.fleeing ? total : roll);")],
 'K13': [('rules.js', "if (skSnapT && !t.fleeing && t.x === skTFormed.x", "if (false && skSnapT && !t.fleeing && t.x === skTFormed.x")],
 'K14': [('ai.js', "const P = u.mp && u.sp > 0 && u.models > 1 ? modelPts(u) : null;", "const P = null;")],
 'K16': [('rules.js', "if (skTLoss > 0 && t.models > 0 && !t.fleeing) announce(", "if (false && skTLoss > 0 && t.models > 0 && !t.fleeing) announce(")],
 'K17': [('rules.js', "if (skSnapU) Object.assign(u, skSnapU, {", "if (false) Object.assign(u, skSnapU, {")],
}
def run(out):
    env = dict(os.environ, K_OUT=out, K_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/k_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, edits in MUT.items():
    if ONLY and tag not in ONLY: continue
    files = sorted({f for f, _, _ in edits}); baks = {}
    ok = True
    for f in files:
        baks[f] = '/tmp/k_mut_' + f; shutil.copy(J + f, baks[f])
    try:
        for f, old, new in edits:
            t = open(J + f).read()
            if t.count(old) != 1:
                print(tag, 'PATRON NO UNICO/ENCONTRADO', t.count(old), old[:60]); res[tag] = 'NOPAT'; ok = False; break
            open(J + f, 'w').write(t.replace(old, new, 1))
        if ok:
            rows = run('/tmp/k_scratch_out.tsv')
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
