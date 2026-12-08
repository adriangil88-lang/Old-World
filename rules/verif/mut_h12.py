#!/usr/bin/env python3
# Prueba de mutación de la fase H7–H12 (v914): cada mutación rompe una regla del motor y la prueba correspondiente DEBE fallar; se restaura siempre el archivo.
import subprocess, sys, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); R = ROOT + '/app/js/rules.js'; BEH = ROOT + '/rules/verif/auto/behavior'
MUT = [  # (id, archivo, original, mutado, filtro de prueba)
 ('M1 alzar >1"', R, "enemyGap: 1 + WITHIN_EPS })) continue;", "enemyGap: 1 })) continue;", 'v914-alzar'),
 ('M2 alzar manual >1"', R, "r.gap + (r.kind === 'raise' ? WITHIN_EPS : 0)", "r.gap", 'v914-alzar'),
 ('M3 Fanático objetivo', R, "[...alive(s, 1 - u.owner), ...fanTargets(s, u)]", "[...alive(s, 1 - u.owner)]", 'v913-fanatico'),
 ('M4 Fanático sin baja', R, "if (target.models <= 0) fanSlain(s, target, ev, u); return; }", "return; }", 'v913-fanatico'),
]
bad = 0
for name, f, a, b, flt in MUT:
    t = open(f).read()
    if a not in t: print('NO APLICA', name); bad += 1; continue
    open(f, 'w').write(t.replace(a, b, 1))
    try:
        o = subprocess.run(['node', 'run.mjs', flt], cwd=BEH, capture_output=True, text=True).stdout
    finally: open(f, 'w').write(t)
    killed = 'fallan 0 ' not in o.splitlines()[-1] if o.strip() else False
    print(('MATADA ' if killed else 'SOBREVIVE ') + name); bad += 0 if killed else 1
sys.exit(1 if bad else 0)
