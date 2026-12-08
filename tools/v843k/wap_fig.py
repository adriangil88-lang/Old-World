# Figuras de los paquetes Unity del mod «Warhammer Armies Project» (JSON binario de TTS 2959034011): descarga hecha en /home/claude/work/wap (ab/*.unity3d, tex/*)
import sys, os, re, json, types, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
for _m in ('get', 'src', 'ex7'): sys.modules[_m] = types.ModuleType(_m)
os.makedirs('/tmp/lst', exist_ok=True); open('/tmp/lst/index.txt', 'a').close()
import fig, abx, rast
from PIL import Image
W = '/home/claude/work/wap/'
D = json.load(open(W + '2959034011.json'))

import export_scenery as X
_SEC = {}
def load_bundle2(path):
    B = X.open_bundle(path); cab = [k for k in B if not k.endswith('.resS')][0]; resS = next((v for k, v in B.items() if k.endswith('.resS')), b'')
    sf = B[cab]; d = X.usf.parse(sf); O = {}
    for pid, off, sz, t in d['objs']:
        if t['nodes'] and t['cid'] in (1, 4, 21, 23, 28, 33, 43, 137):
            try: O[pid] = (t['cid'], X.usf.read_tree(t['nodes'], sf, off, 0)[0])
            except Exception as e: pass
    return O, resS

FS = {0: 4, 1: 2, 2: 1, 3: 1, 4: 2, 5: 2, 6: 1, 7: 1, 8: 2, 9: 2, 10: 4, 11: 4}
DT = {0: '<f4', 1: '<f2', 2: 'u1', 3: 'i1', 4: '<u2', 5: '<i2', 6: 'u1', 7: 'i1', 8: '<u2', 9: '<i2', 10: '<u4', 11: '<i4'}
def read_raw(m, resS, ci):
    """canal ci del mesh como matriz (n,dim) con los valores sin normalizar (None si no existe)"""
    vd = m['m_VertexData']; n = vd['m_VertexCount']; chs = vd['m_Channels']; buf = vd['m_DataSize']; sd = m.get('m_StreamData') or {}
    if (not buf or len(buf) == 0) and sd.get('size'): buf = resS[sd['offset']:sd['offset'] + sd['size']]
    streams = {}
    for c in chs:
        if c['dimension'] & 0xF: streams[c['stream']] = streams.get(c['stream'], 0) + (c['dimension'] & 0xF) * FS[c['format']]
    soff = {}; o = 0
    for s_ in sorted(streams): soff[s_] = o; o += n * streams[s_]; o = (o + 15) & ~15
    ch = chs[ci] if ci < len(chs) else None
    if not ch or not (ch['dimension'] & 0xF): return None
    dim = ch['dimension'] & 0xF; sz = FS[ch['format']]; raw = np.frombuffer(bytes(buf), dtype=np.uint8); out = np.zeros((n, dim))
    for k in range(dim):
        o2 = soff[ch['stream']] + ch['offset'] + k * sz
        out[:, k] = np.lib.stride_tricks.as_strided(raw[o2:], shape=(n, sz), strides=(streams[ch['stream']], 1)).copy().view(DT[ch['format']]).reshape(n)
    return out
def skin_positions(O, resS, mf, mesh, pos):
    """pose de reposo: v' = sum w * (M_hueso * bindpose) * v (espacio de Unity, antes de invertir X)"""
    m = mesh[1]; bp = m['m_BindPose']; bones = mf['m_Bones']
    wts = read_raw(m, resS, 12); idx = read_raw(m, resS, 13)
    if wts is None or idx is None or not bp: return None
    go2tr = {v['m_GameObject']['m_PathID']: pid for pid, (c, v) in O.items() if c == 4}
    BM = []
    for i, b in enumerate(bones):
        pid = b['m_PathID']; Wb = X.world(O, pid) if pid in O else np.eye(4)
        P = np.array([[bp[i]['e%d%d' % (r, c)] for c in range(4)] for r in range(4)]); BM.append(Wb @ P)
    BM = np.array(BM); P4 = np.c_[pos, np.ones(len(pos))]; out = np.zeros((len(pos), 3)); tw = np.zeros(len(pos))
    for k in range(wts.shape[1]):
        bi = idx[:, k].astype(int); ww = wts[:, k]; ok = ww > 0
        out[ok] += ww[ok, None] * np.einsum('nij,nj->ni', BM[np.clip(bi[ok], 0, len(BM) - 1)], P4[ok])[:, :3]; tw[ok] += ww[ok]
    ok = tw > 0; out[ok] /= tw[ok, None]; out[~ok] = pos[~ok]; return out
def active(O, go, go2tr):
    cur = go; g = 0
    while cur and g < 40:
        o = O.get(cur)
        if o and o[0] == 1 and not o[1].get('m_IsActive', 1): return False
        tr = go2tr.get(cur); t = O.get(tr)
        if not t: return True
        fa = t[1]['m_Father']['m_PathID']; cur = O[fa][1]['m_GameObject']['m_PathID'] if fa in O else 0; g += 1
    return True
def extract2(path, secpath):
    """como export_scenery.extract, pero las texturas se buscan también en el paquete secundario (AssetbundleSecondaryURL)"""
    O, resS = load_bundle2(path)
    if secpath not in _SEC: _SEC.clear(); _SEC[secpath] = load_bundle2(secpath)
    O2, resS2 = _SEC[secpath]
    go2tr = {v['m_GameObject']['m_PathID']: pid for pid, (c, v) in O.items() if c == 4}; parts = []
    for pid, (c, mf) in O.items():
        if c not in (33, 137): continue
        go = mf['m_GameObject']['m_PathID']; mesh = O.get(mf['m_Mesh']['m_PathID'])
        if not mesh or not active(O, go, go2tr): continue
        rend = mf if c == 137 else next((v for q, (cc, v) in O.items() if cc == 23 and v['m_GameObject']['m_PathID'] == go), None)
        ma = X.mesh_arrays(mesh[1], resS)
        if ma is None: continue
        pos, uv, subs = ma; sp = skin_positions(O, resS, mf, mesh, pos) if c == 137 else None
        if sp is not None: wp = sp
        else: Wm = X.world(O, go2tr.get(go)); wp = (np.c_[pos, np.ones(len(pos))] @ Wm.T)[:, :3]
        wp = wp.copy(); wp[:, 0] *= -1
        mats = [m['m_PathID'] for m in (rend['m_Materials'] if rend else [])]
        for si, tri in enumerate(subs):
            img = None
            if si < len(mats) and (mats[si] in O or mats[si] in O2):
                mat = (O.get(mats[si]) or O2.get(mats[si]))[1]
                try:
                    for e in mat['m_SavedProperties']['m_TexEnvs']:
                        if e['first'] in ('_MainTex', '_BaseMap', '_BaseColorMap'):
                            tp = e['second']['m_Texture']['m_PathID']
                            if tp in O and O[tp][0] == 28: img = X.tex_image(O[tp][1], resS)
                            elif tp in O2 and O2[tp][0] == 28: img = X.tex_image(O2[tp][1], resS2)
                except Exception as ex: print('tex', repr(ex)[:80])
            parts.append((wp, uv if uv is not None else np.zeros((len(pos), 2)), np.asarray(tri), img))
    return parts
def find_parent(nick_regex):
    res = []
    def w(o):
        if isinstance(o, dict):
            n = fig.clean(o.get('Nickname'))
            if re.fullmatch(nick_regex, n) and (o.get('CustomAssetbundle') or o.get('ChildObjects')): res.append(o)
            for v in o.values(): w(v)
        elif isinstance(o, list):
            for v in o: w(v)
    w(D['ObjectStates']); return res
def tex_of(name):
    b = W + 'tex/' + re.sub(r'\W', '_', name)
    for e in ('.png', '.jpg'):
        if os.path.exists(b + e): return Image.open(b + e).convert('RGB')
def figure(nick_regex, idx=0, keep=None):
    """-> [(pos,uv,tri,PIL)] en el espacio de la figura (como xp: sin recentrar). keep: lista de índices de parte a conservar"""
    o = find_parent(nick_regex)[idx]; out = []
    for p in fig.parts_of(o):
        if p['kind'] != 'ab': continue
        nm = [k for k in (o.get('ChildObjects') or []) if fig.key((k.get('CustomAssetbundle') or {}).get('AssetbundleURL')) == p['key']]
        name = fig.clean(nm[0].get('Nickname')) if nm else fig.clean(o.get('Nickname'))
        f = W + 'ab/' + re.sub(r'\W', '_', name) + '.unity3d'; tx = None
        for i, (pos, uv, tri, btex) in enumerate(extract2(f, W + 'tex/' + re.sub(r'\W', '_', name) + '.jpg')):
            if keep is not None and i not in keep: continue
            Wp = pos @ p['M'][:3, :3].T + p['M'][:3, 3]; out.append((Wp, uv, tri, btex.convert('RGB') if btex is not None else tx))
    return out
def sheet(parts, path, size=420):
    pl = [(p[0], p[1], p[2], np.asarray((p[3] or Image.new('RGB', (4, 4), (160, 160, 160))).resize((512, 512)))) for p in parts]
    allp = np.vstack([p[0] for p in pl]); mn, mx = allp.min(0), allp.max(0); E = float(max(mx - mn)) * 1.5; cx = (mn + mx) / 2
    pl = [(p[0] - np.array([cx[0], mn[1], cx[2]]), p[1], p[2], p[3]) for p in pl]
    imgs = [rast.raster(pl, size, E, az=a, pitch=0.35, base=None) for a in (0.0, 1.57, 3.14, 4.7)]
    Wd = Image.new('RGB', (size * 4, size)); [Wd.paste(im, (i * size, 0)) for i, im in enumerate(imgs)]; Wd.save(path)
if __name__ == '__main__':
    for nick in sys.argv[1:]:
        ps = figure(nick); print(nick, len(ps), [(len(p[2]), p[3].size if p[3] else None, (p[0].min(0).round(1).tolist(), p[0].max(0).round(1).tolist())) for p in ps][:9])
        sheet(ps, W + 'sheet_' + re.sub(r'\W', '_', nick) + '.png')
