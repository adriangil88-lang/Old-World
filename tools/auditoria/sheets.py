# hojas de contacto: frente declarado (FRONT_TABLE) hacia ARRIBA (vista cenital) o hacia la DERECHA (vista lateral, figuras altas)
import json, re, sys, os
sys.path.insert(0, '/home/claude/tow/tools/auditoria')
from fastrast import *
R = open('/home/claude/tow/app/js/render.js').read()
i = R.index('const FRONT_TABLE'); j = R.index('\n};', i)
FT = {m[0]: (float(m[1]), m[2]) for m in re.findall(r"^  (\w+): \[(-?[\d.]+), '(\w)'", R[i:j], re.M)}
hm = open('/home/claude/tow/app/js/hdmap.js').read(); XM = json.loads(hm.split('export const XMODELS = ')[1].split(';\n')[0])
# unidad -> malla (REALM/figuras): id de figura por tipo de unidad
REALM = {}
for m in re.finditer(r"(\w+): \{ id: '(\w+)'", R): REALM.setdefault(m.group(1), m.group(2))
uids = sorted(set(list(XM.keys()) + [os.path.basename(f)[2:-5] for f in __import__('glob').glob(H + 'm_*.json')]))
uids = [u for u in uids if not re.match(r'^(s_|t_)', u)]
items = []
for u in uids:
    r = world_mesh(u, XM)
    if r is None: continue
    P, T = r
    yaw = FT.get(u, (0.0, '?'))[0]; th = -yaw
    f = np.array([np.sin(th), np.cos(th)])  # dirección (x,z) del frente nativo declarado
    right = np.array([-f[1], f[0]])
    ext = P.max(0) - P.min(0); tall = ext[1] > 1.3 * max(ext[0], ext[2])
    if tall:
        r1 = np.array([right[0] * -1, 0, right[1] * -1]) if False else np.array([f[0], 0, f[1]]); r2 = np.array([0, 1, 0]); r3 = np.cross(r1, r2); V = np.stack([r1, r2, r3])
        tag = 'lado'
    else:
        r1 = np.array([right[0], 0, right[1]]); r2 = np.array([f[0], 0, f[1]]); r3 = np.array([0, 1, 0]); V = np.stack([r1, r2, r3]); tag = 'arriba'
    img = splat(P, T, V, 200, spt=4)
    items.append((f'{u} {tag} y={yaw:.2f}{FT.get(u,(0,"?"))[1]}', img))
per = 48
for k in range(0, len(items), per):
    sheet(items[k:k + per], f'/tmp/hoja_{k // per:02d}.png', cols=8, size=200)
print(len(items), 'figuras', (len(items) + per - 1) // per, 'hojas')
