# v935: auditoría automática de mallas y texturas de todas las figuras. Uso: python3 -I tools/auditoria/audit_meshes.py  -> rules/AUDITORIA_MALLAS.tsv
import sys, os, json, glob, re, base64
sys.path.insert(0, '/home/claude/tow/tools/v843k')
import numpy as np, figkit
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
H = '/home/claude/tow/app/hd/'
hm = open('/home/claude/tow/app/js/hdmap.js').read()
XM = json.loads(hm.split('export const XMODELS = ')[1].split(';\n')[0])
def metrics(pos, tri, mn, mx):
    mn = np.array(mn); mx = np.array(mx); P = mn + (pos / 65535.0) * (mx - mn)
    tri = tri.reshape(-1, 3).astype(np.int64); tri = tri[(tri < len(P)).all(1)]
    a, b, c = P[tri[:, 0]], P[tri[:, 1]], P[tri[:, 2]]; n = np.cross(b - a, c - a); ar = np.linalg.norm(n, axis=1) / 2
    ext = mx - mn; tot = ar.sum() + 1e-12
    degen = float((ar < 1e-9).mean())
    # componentes por posición soldada
    key = np.round(pos / 24).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    t2 = inv[tri]; N = inv.max() + 1
    g = coo_matrix((np.ones(len(t2) * 3), (np.r_[t2[:, 0], t2[:, 1], t2[:, 2]], np.r_[t2[:, 1], t2[:, 2], t2[:, 0]])), shape=(N, N))
    nc, lab = connected_components(g, directed=False); tl = lab[t2[:, 0]]
    share = np.bincount(tl, weights=ar, minlength=nc) / tot; big = int((share > 0.02).sum()); mainshare = float(share.max())
    # normales hacia fuera: producto con (centroide del triángulo - centro de masa)
    cen = (a + b + c) / 3; com = (cen * ar[:, None]).sum(0) / tot; outw = float(((n * (cen - com)).sum(1) > 0).mean())
    # nitidez: razón de aristas largas (malla "rota")
    el = np.linalg.norm(b - a, axis=1); longr = float((el > 0.35 * ext.max()).mean())
    return dict(tris=len(tri), ext=ext.round(2).tolist(), degen=round(degen, 4), comps=big, main=round(mainshare, 3), out=round(outw, 3), long=round(longr, 4))
rows = []
for pk in sorted(set(XM.values())):
    for kind in ('xh', 'xu'):
        p = H + f'{kind}_{pk}.dat.wasm'
        if not os.path.exists(p): continue
        D = figkit.read_bin(p)
        for uid, m in D.items():
            pos = np.vstack([q[0] for q in m['parts']]); off = np.cumsum([0] + [len(q[0]) for q in m['parts']])
            tri = np.vstack([q[2].reshape(-1, 3).astype(np.int64) + o for q, o in zip(m['parts'], off)])
            r = metrics(pos, tri, m['min'], m['max']); r.update(uid=uid, src=kind, pack=pk, parts=len(m['parts'])); rows.append(r)
# mallas m_ (HDMESH)
for f in sorted(glob.glob(H + 'm_*.json')):
    uid = os.path.basename(f)[2:-5]
    if re.match(r'^(s_|t_)', uid): continue
    j = json.load(open(f)); ps = []; off = 0; pos = []; tri = []
    for pt in j['parts']:
        P = np.frombuffer(base64.b64decode(pt['p']), np.uint16).reshape(-1, 3); I = np.frombuffer(base64.b64decode(pt['i']), np.uint16 if len(base64.b64decode(pt['i'])) < 0 else np.uint16).reshape(-1, 3).astype(np.int64)
        pos.append(P); tri.append(I + off); off += len(P)
    r = metrics(np.vstack(pos), np.vstack(tri), j['min'], j['max']); r.update(uid=uid, src='m', pack='-', parts=len(j['parts'])); rows.append(r)
# mejor fuente por figura
best = {}
for r in rows:
    k = r['uid']; rank = {'m': 0, 'xh': 1, 'xu': 2}[r['src']]
    if k not in best or rank > best[k][0]: best[k] = (rank, r)
import statistics, hashlib
med = statistics.median(r['tris'] for _, r in best.values())
out = []
for uid, (_, r) in sorted(best.items()):
    flags = []
    if r['tris'] < 3500: flags.append('POCOS_TRIANGULOS')
    if 3500 <= r['tris'] < 0.30 * med: flags.append('BAJA_VS_PARES')  # caso Duque: 4318 tris frente a la mediana
    if r['degen'] > 0.03: flags.append('DEGENERADOS')
    if r['comps'] > 12: flags.append('MUY_FRAGMENTADA')
    if r['main'] < 0.35 and r['tris'] > 0: flags.append('SIN_CUERPO_PRINCIPAL')
    if r['out'] < 0.30 or r['out'] > 0.97 and False: flags.append('NORMALES_INVERTIDAS')
    if r['long'] > 0.02: flags.append('ARISTAS_LARGAS')
    e = r['ext']; hz = e[1] / max(e[0], e[2], 1e-6)
    if hz > 6 or hz < 0.05: flags.append('PROPORCION_RARA')
    r['flags'] = ','.join(flags); out.append(r)
os.makedirs('/home/claude/tow/rules', exist_ok=True)
with open('/home/claude/tow/rules/AUDITORIA_MALLAS.tsv', 'w') as f:
    f.write('uid\tfuente\tpack\tpartes\ttris\tdegen\tcomps\tcuerpo\tnormales_ext\taristas_largas\text\tflags\n')
    for r in out: f.write('\t'.join(str(x) for x in (r['uid'], r['src'], r['pack'], r['parts'], r['tris'], r['degen'], r['comps'], r['main'], r['out'], r['long'], r['ext'], r['flags'])) + '\n')
fl = [r for r in out if r['flags']]
print('mediana tris', med)
print(len(out), 'figuras;', len(fl), 'con avisos')
from collections import Counter
print(Counter(x for r in fl for x in r['flags'].split(',')))
