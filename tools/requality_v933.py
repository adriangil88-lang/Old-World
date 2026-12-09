# v933: sustituye la geometría recortada de unidades por la malla COMPLETA del mod (originales/mallas), conservando las texturas y el reparto de partes.
#   python3 -I tools/requality_v933.py [--apply] uid ...
import sys, os, json, base64, math
import numpy as np
sys.path.insert(0, '/home/claude/tow/tools/v843k')
APPLY = '--apply' in sys.argv; UIDS = [a for a in sys.argv[1:] if not a.startswith('--')]
src = open('/home/claude/tow/tools/export_models.py').read()
pre = src[:src.index('out = {}; texcache')]
pre = pre.replace("MODELS = S + '/models/Models'", "MODELS = '/home/claude/old-world-hd/originales/mallas'").replace("ROOT + '/ws/Workshop/3477087013.json'", "'/home/claude/work/ws/3477087013.json'")
sys.argv = ['x']
g = {}; exec(pre, g)
MAP, objs, clean, FB, part_mesh = g['MAP'], g['objs'], g['clean'], g['FB'], g['part_mesh']
import figkit
H = figkit.H
hm = open('/home/claude/tow/app/js/hdmap.js').read()
XM = json.loads(hm.split('export const XMODELS = ')[1].split(';\n')[0])
def full_parts(uid):
    nick = MAP[uid]
    if not (objs.get(nick) and objs[nick][1] > 0):
        for alt in FB.get(uid, []):
            if objs.get(alt) and objs[alt][1] > 0: nick = alt; break
    o = objs[nick][0]; ps = [o['Transform']['scaleX'], o['Transform']['scaleY'], o['Transform']['scaleZ']]
    kids = [c for c in o.get('ChildObjects', []) if c.get('CustomMesh')]
    main = [c for c in kids if not clean(c.get('Nickname'))] or kids
    if not kids and o['CustomMesh'].get('MeshURL'): main = [dict(o, Transform=dict(posX=0, posY=0, posZ=0, rotX=0, rotY=0, rotZ=0, scaleX=1, scaleY=1, scaleZ=1))]; ps = [o['Transform']['scaleX']] * 3
    allp = [r for r in (part_mesh(c, ps) for c in main) if r is not None]
    return allp
def extent(parts):
    a = np.vstack([p[0] for p in parts]); return a.min(0), a.max(0)
rep = []
for uid in UIDS:
    allp = full_parts(uid); tot = sum(len(p[2]) for p in allp)
    mn, mx = extent(allp); mn = np.round(mn - 1e-4, 4); mx = np.round(mx + 1e-4, 4)
    pk = XM.get(uid)
    if pk:
        D = figkit.read_bin(H + 'xh_%s.dat.wasm' % pk); old = D[uid]; omn, omx = np.array(old['min']), np.array(old['max']); nold = len(old['parts'])
    else:
        mj = json.load(open(H + 'm_%s.json' % uid)) if os.path.exists(H + 'm_%s.json' % uid) else None
        mm = json.loads(open('/home/claude/tow/app/js/models.js').read().split('export const MODELS = ')[1].rsplit(';', 1)[0])[uid]
        omn, omx = np.array(mm['min']), np.array(mm['max']); nold = len(mm['parts'])
    de = np.abs((mx - mn) - (omx - omn)).max() / max(np.abs(omx - omn).max(), 1e-6)
    ok = (nold == len(allp)) and de < 0.03
    print(f'{uid:22s} pk={pk} tri_orig={tot} partes {nold}->{len(allp)} desvío bbox {de:.3f} {"OK" if ok else "NO ENCAJA"}', flush=True)
    if not (ok and APPLY): continue
    tk = [None] * len(allp)
    if pk:
        xhp = figkit.prepare(allp, 52000 if tot <= 52000 else 40000)
        xup = figkit.prepare(allp, 120000)
        for kind, pp in (('xh', xhp), ('xu', xup)):
            pth = H + '%s_%s.dat.wasm' % (kind, pk)
            if kind == 'xu' and not os.path.exists(pth): continue
            DD = figkit.read_bin(pth) if os.path.exists(pth) else {}
            if kind == 'xu' and uid not in DD and tot <= 52000: continue
            DD[uid] = {'min': [float(x) for x in mn], 'max': [float(x) for x in mx], 'parts': figkit.quant(pp, mn, mx)}
            figkit.write_bin(pth, DD)
        print('   escrito xh', sum(len(p[2]) for p in xhp), 'xu', sum(len(p[2]) for p in xup))
    else:
        pp = figkit.prepare(allp, 52000)
        q = figkit.quant(pp, mn, mx)
        ts = [p.get('t') for p in mm['parts']]
        js = {'min': mn.round(4).tolist(), 'max': mx.round(4).tolist(), 'parts': [{'p': base64.b64encode(a.tobytes()).decode(), 'u': base64.b64encode(b.tobytes()).decode(), 'i': base64.b64encode(c.tobytes()).decode(), 'n': int(len(a)), 't': ts[i]} for i, (a, b, c) in enumerate(q)]}
        open(H + 'm_%s.json' % uid, 'w').write(json.dumps(js, separators=(',', ':')))
        print('   escrito m_', sum(len(p[2]) for p in pp))
