#!/usr/bin/env python3
# v910 Fase H5: verificación de reversión. Aplica cada mutación (copia/restaura + cmp) y exige que fallen las filas HS- etiquetadas con ese Knn.
import os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
J = ROOT + '/app/js/'
MUT = {
 'L01': [('rules.js', 'const lam = k / 32, dest', 'const lam = k / 40, dest')],
 'L02': [('rules.js', 'return dm.ranks > dm.files && dm.files >= (d.minRank || 5); };', 'return dm.files >= 1; };')],
 'L03': [('data.js', 'ppm: B.ppm + 12, M: 8, mount: true', 'ppm: B.ppm + 11, M: 8, mount: true')],
 'L05': [('data.js', "list: 'hordes', ppm: 6, min: 1", "list: 'hordes', ppm: 7, min: 1")],
 'L06': [('data.js', "'woc_magister', { name: 'Magister Cultista (nivel 1)', list: 'hordes', ppm: 55", "'woc_magister', { name: 'Magister Cultista (nivel 1)', list: 'hordes', ppm: 60")],
 'L07': [('data.js', "'woc_champion_ruin', { name: 'Campeón de la Ruina', list: 'hordes', ppm: 90", "'woc_champion_ruin', { name: 'Campeón de la Ruina', list: 'hordes', ppm: 95")],
 'L08': [('ai.js', "unseenThreat') ? 4 : 8", "unseenThreat') ? 8 : 8")],
 'L09': [('rules.js', "grubB + sacB +", "grubB +")],
 'L10': [('rules.js', "seize: [0, 1]", "seize: [0, 0]")],
 'L11': [('rules.js', "'dbl_fwd', 'seize']);", "'dbl_fwd']);")],
 'L12': [('rules.js', "vp += (smallVP(s) ? 25 : 50) * stdsCaptured(s, forPlayer);", "vp += 0 * stdsCaptured(s, forPlayer);")],
 'L13': [('data.js', "if (cat === 'core' && c > limit * 0.35)", "if (cat === 'core' && c > limit * 0.95)")],
 'L14': [('data.js', "if (cat === 'char' && c > limit * 0.25)", "if (cat === 'char' && c > limit * 0.95)")],
 'L15': [('data.js', "if (nm2 < 2) out.push('Mínimo 2 unidades que no sean personajes');", "if (nm2 < 0) out.push('Mínimo 2 unidades que no sean personajes');")],
 'L16': [('data.js', "['smiting', 'Pergamino del Golpe Justiciero', 10]", "['smiting', 'Pergamino del Golpe Justiciero', 11]")],
 'L17': [('data.js', "lore: 'item', type: 'missile', cv: 9, range: 27, hitsFn: 'blast3'", "lore: 'item', type: 'missile', cv: 9, range: 24, hitsFn: 'blast3'")],
 'L18': [('rules.js', "if (!okLd) { logE(ev, `${u.name} falla el chequeo", "if (false) { logE(ev, `${u.name} falla el chequeo")],
 'L19': [('rules.js', "u.items = u.items.filter((k) => k !== inc); u.boundPh", "u.boundPh")],
 'L20': [('data.js', "hitsFn: 'blast3', s: 4, ap: 2, incant: true", "hitsFn: 'blast3', s: 1, ap: 0, incant: true")],
 'L21': [('rules.js', "t.wounds = Math.min(cap * W, t.wounds + n); t.models = Math.ceil(t.wounds / W); if (t.models > t.startModels) t.startModels = t.models; add(t, { k: 'ssReg' });", "t.wounds = Math.min(cap * W, t.wounds + 0); add(t, { k: 'ssReg' });")],
 'L22': [('data.js', "type: 'conveyance', cv: 7, range: 21, effect: 'haste', incant: true", "type: 'conveyance', cv: 7, range: 21, effect: 'none', incant: true")],
 'L23': [('rules.js', "effect === 'smiting') { u.fx", "effect === 'smitingX') { u.fx")],
 'L24': [('data.js', "if (sc.length > cap) out.push", "if (sc.length > 99) out.push")],
 'L25': [('data.js', "if (seenC[key]) out.push(", "if (false) out.push(")],
 'L26': [('team.js', "if (seen.has(k)) out.push(", "if (false) out.push(")],
 'L27': [('team.js', "if (named.has(key) && named.get(key) !== i) out.push(", "if (false) out.push(")],
 'L28': [('team.js', "const out = [{ a: vA, b: pickA,", "const out = [{ a: vA, b: bB[0],")],
 'L29': [('team.js', "tpA: vpA >= vpB ? w : l, tpB: vpA >= vpB ? l : w", "tpA: w, tpB: l")],
 'L30': [('team.js', "b.vpDiff - a.vpDiff || ", "")],
 'L31': [('team.js', "export function aiVanguard(mine, theirs, limit, w) { return argmax(mine.map((_, i) => i), (i) =>", "export function aiVanguard(mine, theirs, limit, w) { return argmax(mine.map((_, i) => i), (i) => -")],
 'L32': [('main.js', "await teamOk('Paso 4: emparejamiento automático'", "await (async () => 0)('Paso 4: emparejamiento automático'")],
 'L33': [('ai.js', "<= 1.5) c = Math.max(c, 0.5); continue;", "<= -1) c = Math.max(c, 0.5); continue;")],
 'L34': [('data.js', "if (n((t) => ['ct_shugengan', 'ct_gatemaster', 'ct_gatemaster_horse', 'ct_magistrate', 'ct_magistrate_lantern'].includes(t)) > per)", "if (n((t) => ['ct_shugengan', 'ct_gatemaster', 'ct_gatemaster_horse', 'ct_magistrate', 'ct_magistrate_lantern'].includes(t)) > 99 * per)")],
 'L35': [('data.js', "> 2 * per) out.push(`Catay: máximo ${2 * per} máquinas de guerra (Cañones y Baterías de Cohetes, 0-2", "> 3 * per) out.push(`Catay: máximo ${2 * per} máquinas de guerra (Cañones y Baterías de Cohetes, 0-2")],
 'L36': [('data.js', "if (/^ct_(gatemaster|gatekeeper)/.test(gt)) move(['ct_lancers'", "if (/^ct_(gatemasterX|gatekeeperX)/.test(gt)) move(['ct_lancers'")],
 'L37': [('rules.js', "if (host.type === 'woc_cultists' && ch.type !== 'woc_magister') return", "if (false) return")],
 'L38': [('data.js', "if (by.core < limit * cm) out.push(", "if (by.core < limit * cm * 0) out.push(")],
 'L04': [('rules.js', 'for (const L of (s.locs || []).filter((q) => !q.gone).sort', 'for (const L of ([]).filter((q) => !q.gone).sort')],
}
def run(out):
    env = dict(os.environ, L_OUT=out, L_RESET='1')
    subprocess.run(['node', ROOT + '/rules/recuento/l_run.mjs'], env=env, capture_output=True, text=True, cwd=ROOT + '/rules/recuento')
    return [l.split('\t') for l in open(out).read().split('\n')[1:] if l.strip()]
res = {}
ONLY = sys.argv[1:]
for tag, edits in MUT.items():
    if ONLY and tag not in ONLY: continue
    files = sorted({f for f, _, _ in edits}); baks = {}
    ok = True
    for f in files:
        baks[f] = '/tmp/l_mut_' + f.replace('/', '_'); shutil.copy(J + f, baks[f])
    try:
        for f, old, new in edits:
            t = open(J + f).read()
            if t.count(old) != 1:
                print(tag, 'PATRON NO UNICO/ENCONTRADO', t.count(old), old[:60]); res[tag] = 'NOPAT'; ok = False; break
            open(J + f, 'w').write(t.replace(old, new, 1))
        if ok:
            rows = run('/tmp/l_scratch_out.tsv')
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
