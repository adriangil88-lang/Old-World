#!/usr/bin/env python3
# v908 Fase H3: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas HR- etiquetadas con ese Jnn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'J01': [('rules.js', "Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) <= span + rr * 1.5 + 0.01 && polyDist(R[i], R[j]) <= span + 1e-6", "true")],
 'J02': [('rules.js', "sr.includes('dispersedFormation') ? 3 : 1; }; // v907", "sr.includes('dispersedFormation') ? 2 : 1; }; // v907")],
 'J03': [('rules.js', "if (G.length > 1) { why(`Pierde la coherencia", "if (false && G.length > 1) { why(`Pierde la coherencia")],
 'J04': [('rules.js', "if (len > limit + 1e-6) bad.push(i)", "if (len > limit + 100) bad.push(i)")],
 'J05': [('rules.js', "skSetPts(u, a.mp)", "void 0")],
 'J06': [('rules.js', "for (const t of s.terrain) if (t.kind === 'ruin' || t.kind === 'building' || t.imp || (t.kind === 'wall' && t.high)) out.push(terrainPoly(t));", "for (const t of s.terrain) if (false) out.push(terrainPoly(t));"), ('rules.js', "else if (hitsRuin(s, P)) why('Un modelo queda sobre terreno impasable', i)", "else if (false) why('Un modelo queda sobre terreno impasable', i)")],
 'J07': [('rules.js', "if (en && enemyGap > 0 && dd < enemyGap)", "if (false && en && enemyGap > 0 && dd < enemyGap)")],
 'J08': [('rules.js', "if (o.models > 0 && o.id !== u.id && !(o.hostId === u.id)) out.push(corners(o));", "if (false) out.push(corners(o));")],
 'J09': [('rules.js', "if (rest.length > 1 && !skCoherent(u, rest)) { skipped++; continue; }", "if (false) { skipped++; continue; }")],
 'J10': [('rules.js', "if (out.length && out.length < h.models) { h.skForce = out;", "if (false && out.length && out.length < h.models) { h.skForce = out;")],
 'J11': [('rules.js', "const o = dims(u); u.sp = 0; delete u.mp; delete u.skCh; const n = dims(u);", "const o = dims(u); delete u.mp; delete u.skCh; const n = dims(u);")],
 'J12': [('rules.js', "skFormGreedy(A0, B0, total, t).lost : skirmUnformed", "0 : skirmUnformed")],
 'J13': [('rules.js', "for (const front of [true, false])", "for (const front of [false, true])")],
 'J14': [('rules.js', "alts[0];\n      if (q.plain) { u.sp = 0.25; return; }", "alts[0];\n      if (q.plain) { u.sp = u.spPref; return; }")],
 'J15': [('rules.js', "isColumn(u) || has(u, 'skirmish')) return 0;", "isColumn(u)) return 0;")],
 'J16': [('rules.js', "const l = (i - (n - 1) / 2) * (bw + g);", "const l = (i - (n - 1) / 2) * (bw + g + 3);")],
 'J17': [('rules.js', "const wide360 = (u) => (has(u, 'skirmish') || isLone(u)) && !arc90(u);", "const wide360 = (u) => (isLone(u)) && !arc90(u);")],
 'J18': [('rules.js', "const mpSig = (u) => (u.mp && u.sp > 0 ?", "const mpSig = (u) => (false ?")],
 'J19': [('rules.js', "if (cd.mount && hd.cat !== 'cav') return 'Un personaje a caballo", "if (false && cd.mount && hd.cat !== 'cav') return 'Un personaje a caballo")],
 'J20': [('rules.js', "for (const r of [Math.max(bw, bd) + 0.05, Math.max(bw, bd) * 1.5])", "for (const r of [30, 40])")],
 'J21': [('rules.js', "return march ? mvOf(u) * 2 : mvOf(u); } finally { CUR = o; } };", "return mvOf(u); } finally { CUR = o; } };")],
 'J22': [('main.js', "dispatch({ t: 'move', id: m.id, x: 0, y: 0, face: byId(G.s, m.id).face, mp: sk.pts", "dispatch({ t: 'move', id: m.id, x: 0, y: 0, face: byId(G.s, m.id).face, mpX: sk.pts")],
 'J23': [('rules.js', "return u ? skShapeCheck(s, u, pts, o) : { reason: 'Unidad inválida', bad: [] };", "return u ? null : { reason: 'Unidad inválida', bad: [] };")],
 'J24': [('rules.js', "for (const nm of fr === 1 ? ['line', 'arc', 'wedge', 'compact', 'stagger'] : ['line'])", "for (const nm of ['line'])")],
 'J26': [('rules.js', "let lost = sk ? skFormGreedy(before, after, lim, from).lost : skirmUnformed", "let lost = sk ? 0 : skirmUnformed")],
 'J27': [('rules.js', "const sh = skA ? ext(o) - ext(n) :", "const sh = skA ? Math.max(o.d - n.d, o.w - n.w, 0) / 2 :")],
 'J28': [('rules.js', "return b || { x: t.x, y: t.y }; }", "return { x: t.x, y: t.y }; }")],
 'J29': [('rules.js', "&& has(t, 'skirmish') && !arc90(t) ? 'front'", "&& has(t, 'skirmish') && false ? 'front'")],
 'J25': [('rules.js', "[dflt, ...vals.filter((v) => v !== dflt)], fn);", "[dflt, ...vals.filter((v) => v !== dflt)], undefined);")],
}
def run(out):
    env = dict(os.environ, J_OUT=out, J_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/j_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, edits in MUT.items():
    if ONLY and tag not in ONLY: continue
    files = sorted({f for f, _, _ in edits}); baks = {}
    ok = True
    for f in files:
        baks[f] = '/tmp/j_mut_' + f; shutil.copy(J + f, baks[f])
    try:
        for f, old, new in edits:
            t = open(J + f).read()
            if t.count(old) != 1:
                print(tag, 'PATRON NO UNICO/ENCONTRADO', t.count(old), old[:60]); res[tag] = 'NOPAT'; ok = False; break
            open(J + f, 'w').write(t.replace(old, new, 1))
        if ok:
            rows = run('/tmp/j_scratch_out.tsv')
    finally:
        for f in files:
            shutil.copy(baks[f], J + f)
            assert subprocess.run(['cmp', baks[f], J + f]).returncode == 0
    if not ok: continue
    fails = [r for r in rows if r[5] == 'DEFECTO_ABIERTO' and ('(' + tag + ')') in r[6]]
    res[tag] = len(fails)
    print(tag, 'filas que fallan:', len(fails), [r[0] for r in fails])
bad = [t for t, n in res.items() if n in (0, 'NOPAT')]
print('SIN DETECTAR:', bad)
sys.exit(1 if bad else 0)
