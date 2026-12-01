#!/usr/bin/env python3
# v903 Fase E: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas etiquetadas con ese Mnn.
import os, re, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'M03': ('rules.js', "export const TP_TABLE = { CD: 0,", "export const TP_TABLE = { CD: 9,"),
 'M09': ('rules.js', "if (secs.includes('sfeat') && !s.terrain", "if (secs.includes('sfeatX') && !s.terrain"),
 'M29': ('rules.js', "if (s.scn === 'koth') return; //", "if (s.scn === 'kothX') return; //"),
 'M33': ('rules.js', "s.broken?.[1 - forPlayer]) vp += 500;", "s.broken?.[1 - forPlayer]) vp += 0;"),
 'M34': ('rules.js', "{ CV: 'MV', RV: 'MV', CD: 'MD', RD: 'MD' }[cat]", "{ CV: 'CV', RV: 'CV', CD: 'CD', RD: 'CD' }[cat]"),
 'M35': ('rules.js', "s.vp[1 - s.conceded] = s.limit;", "s.vp[1 - s.conceded] = 1;"),
 'M37': ('rules.js', "SC.sec === 'feat' && MATCHED_COMP.has(comp) ? 'sfeat' : SC.sec", "SC.sec === 'feat' && MATCHED_COMP.has(comp) ? 'feat' : SC.sec"),
 'M41': ('data.js', "for (const e of army) if (e.models && !UNITS[e.type].unique) { const c = unitCost", "for (const e of army) if (e.models) { const c = unitCost"),
 'M45': ('data.js', "merc: 2 + extra }", "merc: 99 }"),
 'M10': ('data.js', "if (by.char > limit * 0.5)", "if (by.char > limit * 0.6)"),
 'M11': ('data.js', "list === 'trollh' || list === 'crusade' ? 0.33 : 0.25; if (by.core", "list === 'trollh' || list === 'crusade' ? 0.33 : 0.26; if (by.core"),
 'M13': ('data.js', "['nomad', 'trollh', 'exiles', 'crusade', 'wolves', 'heralds', 'royal', 'expedition', 'nuln'].includes(list) ? 0.25 : 0.2;", "['nomad', 'trollh', 'exiles', 'crusade', 'wolves', 'heralds', 'royal', 'expedition', 'nuln'].includes(list) ? 0.25 : 0.21;"),
 'M14': ('data.js', "export const ALLY_MAX = 0.25", "export const ALLY_MAX = 0.3"),
 'M21': ('rules.js', "(core && d0.comp !== 'core')) continue;", "(false)) continue;"),
 'M28': ('rules.js', "if (c !== null) { s.objVP[c] += s.obj.vp; logE(ev, `${facName(s, c)} controla el centro", "if (c !== null) { s.objVP[c] += 0; logE(ev, `${facName(s, c)} controla el centro"),
 'M01': ('rules.js', "[450, 'RV', 'MV', 'MV', 'D', 'D']", "[450, 'MV', 'MV', 'MV', 'D', 'D']"),
 'M02': ('rules.js', "const RES_COLS = [1000, 1500,", "const RES_COLS = [999, 1500,"),
 'M05': ('rules.js', "else if (u.fleeing) { vp = Math.ceil(pts / 2); st = 'huyendo (mitad)'; }", "else if (u.fleeing) { vp = pts; st = 'huyendo (mitad)'; }"),
 'M06': ('rules.js', "else if (quarterLeft(u)) { vp = Math.ceil(pts / 2);", "else if (quarterLeft(u)) { vp = 0;"),
 'M07': ('rules.js', "const genVP = (s, c) => (smallVP(s) ? 50 : forceSec(s, c) ? 50 : 100);", "const genVP = (s, c) => 0;"),
 'M08': ('rules.js', "const stdsCaptured = (s, p) => s.units.filter((u) => u.owner !== p && u.trophy).reduce((t, u) => t + u.trophy, 0);", "const stdsCaptured = (s, p) => 0;"),
 'M12': ('data.js', "['talsyn', 'exiles', 'crusade'].includes(list) ? 0.33 : 0.25; if (by.rare", "['talsyn', 'exiles', 'crusade'].includes(list) ? 0.33 : 0.26; if (by.rare"),
 'M20': ('rules.js', "feat: { id: 'tf', kind: 'hill', x: 36, y: 24, w: 18, h: 12 }", "feat: { id: 'tf', kind: 'hill', x: 36, y: 24, w: 30, h: 12 }"),
 'M22': ('rules.js', "d0.cat === 'mach' || usOf(u) < 10 ||", "d0.cat === 'mach' || usOf(u) < 3 ||"),
 'M23': ('rules.js', "if (u.fleeing || u.stupid || d0.cat === 'char' || d0.cat === 'mach'", "if (d0.cat === 'char' || d0.cat === 'mach'"),
 'M24': ('rules.js', "if (dd > rad) continue;", "if (dd > rad * 9) continue;"),
 'M30': ('rules.js', "MAX_TURNS = 6;", "MAX_TURNS = 7;"),
 'M32': ('rules.js', "cur < Math.floor((s.initUs?.[pl] ?? 0) / 4)", "cur < Math.floor((s.initUs?.[pl] ?? 0) / 3)"),
 'M40': ('data.js', "if (c > limit * 0.25) out.push(`Gran Refriega", "if (c > limit * 0.3) out.push(`Gran Refriega"),
 'M42': ('data.js', "if (lv(3) > Math.floor(limit / 1000))", "if (lv(3) > Math.floor(limit / 500))"),
 'M44': ('data.js', "char: 3 + extra,", "char: 9 + extra,"),
 'M46': ('data.js', "Math.max(0, Math.floor((limit - 2000) / 1000))", "Math.max(0, Math.floor((limit - 2000) / 500))"),
 'M47': ('data.js', "return e.reg || d.unique || ownRestricted(e.type, list); };", "return false; };"),
 'M48': ('data.js', "out.push('Mínimo 3 unidades de tropa')", "out.push('Mínimo 4 unidades de tropa')"),
 'M49': ('data.js', "if (by.special > limit * 0.5)", "if (by.special > limit * 0.6)"),
 'M04': ('rules.js', "if (u.models <= 0) { vp = pts; st = 'destruida'; }", "if (u.models <= 0) { vp = 0; st = 'destruida'; }"),
 'M25': ('rules.js', "if (dd > rad) continue;\n    if (dd < bd - 1e-6 || (best", "if (dd > rad) continue;\n    if ((best"),
 'M26': ('rules.js', [("if (dd > 6) continue;\n    if (dd < bd - 1e-6 || (best && Math.abs(dd - bd) <= 1e-6 && usOf(u) > usOf(best)))", "if (dd > 6) continue;\n    if (dd < bd - 1e-6 || (best && Math.abs(dd - bd) <= 1e-6 && usOf(u) < usOf(best)))"), ("if (dd > rad) continue;\n    if (dd < bd - 1e-6 || (best && Math.abs(dd - bd) <= 1e-6 && usOf(u) > usOf(best)))", "if (dd > rad) continue;\n    if (dd < bd - 1e-6 || (best && Math.abs(dd - bd) <= 1e-6 && usOf(u) < usOf(best)))")]),
 'M27': ('rules.js', "if (dd > rad) continue;\n    if (dd < bd - 1e-6 || (best && Math.abs(dd - bd) <= 1e-6 && usOf(u) > usOf(best))) { best = u; bd = dd; tie = false; }\n    else if (best && Math.abs(dd - bd) <= 1e-6 && u.owner !== best.owner && usOf(u) === usOf(best)) tie = true;", "if (dd > rad) continue;\n    if (dd < bd - 1e-6 || (best && Math.abs(dd - bd) <= 1e-6 && usOf(u) > usOf(best))) { best = u; bd = dd; tie = false; }\n    else if (best && Math.abs(dd - bd) <= 1e-6 && u.owner !== best.owner && usOf(u) === usOf(best) + 99) tie = true;"),
 'M31': ('rules.js', "s.rndSum = SC.rndSum || 10", "s.rndSum = SC.rndSum || 11"),
 'M36': ('rules.js', [("sec: 'loc4' },", "sec: 'none' },"), ("sec: 'loc' },", "sec: 'none' },"), ("sec: 'loc2' },", "sec: 'none' },")]),
 'M38': ('rules.js', "s.objVP[c.owner] += 200; logE(ev, `${facName(s, c.owner)} controla el elemento especial", "s.objVP[c.owner] += 0; logE(ev, `${facName(s, c.owner)} controla el elemento especial"),
 'M43': ('data.js', "if (Object.values(MERCS).some((m) => (m[list || 'grand'] || []).includes(type))) return true;", "if (Object.values(MERCS).some((m) => (m[list || 'grand'] || []).includes(type))) return false;"),
 'M50': ('data.js', "const per1k = (l) => Math.max(ALLY_ZERO ? 0 : 1, Math.floor(l / 1000));", "const per1k = (l) => Math.max(ALLY_ZERO ? 0 : 1, Math.round(l / 1000));"),
 'M51': ('data.js', "if (isOnePlus(type, list)) return (_ownR[k] = true);", "if (false) return (_ownR[k] = true);"),
 'M52': ('rules.js', "let free = all.filter((k) => !pl.includes(k)), reset = false;", "let free = all.slice(), reset = false;"),
 'M53': ('rules.js', "if (!free.length) { free = all.slice(); reset = true; }", "if (!free.length) { free = ['glory']; reset = true; }"),
 'M54': ('rules.js', "const cand = doubles && free.includes('outpost') ? ['outpost'] : free;", "const cand = free;"),
 'M55': ('rules.js', "String(sec || 'none').split('+')", "String(sec || 'none').split('#')"),
 'M56': ('rules.js', "(!secs.length || MATCHED_COMP.has(comp) || SC.mustSec)", "(!secs.length)"),
 'M57': ('rules.js', " && !SEC_GROUPS.some((g) => g.includes(k) && secs.findIndex((x) => g.includes(x)) !== i)", ""),
 'M58': ('rules.js', "(us[1 - w] === 0 ? 100 : 0)", "(us[1 - w] === 0 ? 0 : 0)"),
 'M59': ('rules.js', "us[w] > 2 * us[1 - w] ? 50 : 0", "us[w] >= 2 * us[1 - w] ? 50 : 0"),
 'M60': ('rules.js', "if (u.fleeing) continue; us[u.owner] += usWithin", "us[u.owner] += usWithin"),
 'M61': ('rules.js', "]].every(([a, c]) => inFn(", "]].some(([a, c]) => inFn("),
 'M62': ('rules.js', "s.objVP[w] += q.vp; s.domVP", "s.objVP[w] += 0; s.domVP"),
 'M63': ('rules.js', "|| MATCHED_COMP.has(comp) || SC.mustSec)", "|| MATCHED_COMP.has(comp))"),
}
def run(out):
    env = dict(os.environ, E_OUT=out, E_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/e_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    rows = [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
    return rows
res = {}
ONLY = sys.argv[1:]
for tag, ent in MUT.items():
    f, old, new = ent if len(ent) == 3 else (ent[0], ent[1], None)
    if ONLY and tag not in ONLY: continue
    src = J + f; bak = '/tmp/e_mut_' + f
    shutil.copy(src, bak); t = open(src).read()
    pairs = old if isinstance(old, list) else [(old, new)]
    if any(t.count(o) < 1 for o, n in pairs):
        print(tag, 'PATRON NO ENCONTRADO'); res[tag] = 'NOPAT'; continue
    for o, n in pairs: t = t.replace(o, n, 1)
    open(src, 'w').write(t)
    try:
        rows = run('/tmp/e_mut_out.tsv')
    finally:
        shutil.copy(bak, src)
    assert subprocess.run(['cmp', bak, src]).returncode == 0
    fails = [r for r in rows if r[5] == 'DEFECTO_ABIERTO' and ('(' + tag + ')') in r[6]]
    res[tag] = len(fails)
    print(tag, 'filas que fallan:', len(fails))
bad = [t for t, n in res.items() if n in (0, 'NOPAT')]
print('SIN DETECTAR:', bad)
sys.exit(1 if bad else 0)
