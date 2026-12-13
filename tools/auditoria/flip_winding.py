# Invierte el sentido de los triángulos (normales hacia fuera) de una figura en xp, xh y xu.  Uso: python3 -I flip_winding.py <ejército> <uid> ...
# Se usa cuando el volumen con signo de la malla es negativo (audit_meshes.py lo avisa como NORMALES_INVERTIDAS) y la figura se ve con partes negras.
import sys, os, json, base64, types
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'v843k'))
for _m in ('get', 'src', 'ex7', 'abx'): sys.modules.setdefault(_m, types.ModuleType(_m))
os.makedirs('/tmp/lst', exist_ok=True); open('/tmp/lst/index.txt', 'a').close()
import figkit
H = figkit.H
def flip(pack, uid):
    p = H + 'xp_%s.json' % pack; d = json.load(open(p))
    for pt in d['m'][uid]['parts']:
        i = np.frombuffer(base64.b64decode(pt['i']), '<u2').reshape(-1, 3)[:, ::-1].copy().reshape(-1)
        pt['i'] = base64.b64encode(i.astype('<u2').tobytes()).decode()
    json.dump(d, open(p, 'w'), separators=(',', ':'))
    for kind in ('xh', 'xu'):
        f = H + '%s_%s.dat.wasm' % (kind, pack); D = figkit.read_bin(f)
        D[uid]['parts'] = [(P, U, I.reshape(-1, 3)[:, ::-1].copy().reshape(-1)) for P, U, I in D[uid]['parts']]
        figkit.write_bin(f, D)
    print('invertido', pack, uid)
if __name__ == '__main__':
    pack = sys.argv[1]
    for u in sys.argv[2:]: flip(pack, u)
