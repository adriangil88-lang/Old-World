# render rápido por muestreo de puntos sobre triángulos (z-buffer) para hojas de contacto de orientación
import sys, json, base64, os
sys.path.insert(0, '/home/claude/tow/tools/v843k')
import numpy as np, figkit
from PIL import Image, ImageDraw
H = '/home/claude/tow/app/hd/'
_cache = {}
def load_pack(kind, pk):
    k = (kind, pk)
    if k not in _cache: _cache[k] = figkit.read_bin(H + f'{kind}_{pk}.dat.wasm') if os.path.exists(H + f'{kind}_{pk}.dat.wasm') else {}
    return _cache[k]
def world_mesh(uid, XM):
    pk = XM.get(uid); m = None
    if pk:
        for kind in ('xu', 'xh'):
            D = load_pack(kind, pk)
            if uid in D: m = D[uid]; break
    if m is not None:
        mn = np.array(m['min']); mx = np.array(m['max'])
        P = np.vstack([mn + q[0] / 65535.0 * (mx - mn) for q in m['parts']]); off = np.cumsum([0] + [len(q[0]) for q in m['parts']])
        T = np.vstack([q[2].reshape(-1, 3).astype(np.int64) + o for q, o in zip(m['parts'], off)]); return P, T
    f = H + f'm_{uid}.json'
    if not os.path.exists(f): return None
    j = json.load(open(f)); mn = np.array(j['min']); mx = np.array(j['max']); Ps = []; Ts = []; off = 0
    for pt in j['parts']:
        P = np.frombuffer(base64.b64decode(pt['p']), np.uint16).reshape(-1, 3); I = np.frombuffer(base64.b64decode(pt['i']), np.uint16).reshape(-1, 3).astype(np.int64)
        Ps.append(mn + P / 65535.0 * (mx - mn)); Ts.append(I + off); off += len(P)
    return np.vstack(Ps), np.vstack(Ts)
def splat(P, T, view, size, spt=6):
    """view: matriz 3x3 que lleva modelo->pantalla (x derecha, y arriba, z hacia la cámara)."""
    Q = P @ view.T; a, b, c = Q[T[:, 0]], Q[T[:, 1]], Q[T[:, 2]]; n = np.cross(b - a, c - a); ln = np.linalg.norm(n, axis=1) + 1e-12; n = n / ln[:, None]
    ext = max(Q[:, 0].max() - Q[:, 0].min(), Q[:, 1].max() - Q[:, 1].min(), 1e-6); sc = size * 0.9 / ext
    cx = (Q[:, 0].max() + Q[:, 0].min()) / 2; cy = (Q[:, 1].max() + Q[:, 1].min()) / 2
    rng = np.random.default_rng(1); N = len(T); k = max(2, int(2.5e6 / max(N, 1) / 4)); k = min(k, 40)
    r1 = rng.random((N, k)); r2 = rng.random((N, k)); s = np.sqrt(r1); u = 1 - s; v = s * (1 - r2); w = s * r2
    pts = a[:, None] * u[..., None] + b[:, None] * v[..., None] + c[:, None] * w[..., None]
    sh = np.clip(n[:, 2] * 0.6 + n[:, 1] * 0.35 + 0.25, 0.1, 1.0); sh = np.repeat(sh[:, None], k, 1)
    X = ((pts[..., 0] - cx) * sc + size / 2).astype(int).ravel(); Y = (size / 2 - (pts[..., 1] - cy) * sc).astype(int).ravel(); Z = pts[..., 2].ravel(); S = sh.ravel()
    ok = (X >= 0) & (X < size) & (Y >= 0) & (Y < size); X, Y, Z, S = X[ok], Y[ok], Z[ok], S[ok]
    o = np.argsort(Z); X, Y, Z, S = X[o], Y[o], Z[o], S[o]  # el último (más cercano) gana
    img = np.full((size, size), 0.0); img[Y, X] = S; msk = np.zeros((size, size), bool); msk[Y, X] = True
    out = np.full((size, size, 3), 34, np.uint8); g = (img * 235).astype(np.uint8); out[msk] = np.stack([g, g, g], -1)[msk]; return out
def rotY(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def sheet(items, path, cols=5, size=300):
    rows = (len(items) + cols - 1) // cols; im = Image.new('RGB', (cols * size, rows * (size + 14)), (20, 20, 20)); d = ImageDraw.Draw(im)
    for i, (lab, arr) in enumerate(items):
        x, y = (i % cols) * size, (i // cols) * (size + 14); im.paste(Image.fromarray(arr), (x, y + 14)); d.text((x + 3, y + 2), lab, fill=(255, 255, 0))
    im.save(path)
