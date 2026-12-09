# v933: texturas de máxima calidad para las unidades de nivel «m_» (modelos del mod 1 figura): hasta 4096 px desde los originales (antes 1536 o sin textura HD)
import sys, os, json, re, hashlib
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src = open('/home/claude/tow/tools/export_models.py').read()
pre = src[:src.index('out = {}; texcache')]
pre = pre.replace("MODELS = S + '/models/Models'", "MODELS = '/home/claude/old-world-hd/originales/mallas'").replace("ROOT + '/ws/Workshop/3477087013.json'", "'/home/claude/work/ws/3477087013.json'")
g = {}; sys.argv = ['x']; exec(pre, g)
MAP, objs, clean, FB, key = g['MAP'], g['objs'], g['clean'], g['FB'], g['key']
TD = '/home/claude/old-world-hd/originales/texturas'; tf = {os.path.splitext(f)[0]: f for f in os.listdir(TD)}
A = '/home/claude/tow/app/'
s = open(A + 'js/hdmap.js').read()
m = re.search(r'export const HDMAP = (\{.*?\});\n', s, re.S); H = json.loads(m.group(1))
XM = json.loads(s.split('export const XMODELS = ')[1].split(';\n')[0])
def ofile(url):
    k = key(url); f = tf.get(k) or next((v for kk, v in tf.items() if kk.endswith(k) or k.endswith(kk)), None)
    return TD + '/' + f if f else None
cache = {}; changed = 0
for uid, nick in MAP.items():
    if uid in XM: continue
    if not (objs.get(nick) and objs[nick][1] > 0):
        for alt in FB.get(uid, []):
            if objs.get(alt) and objs[alt][1] > 0: nick = alt; break
    o = objs.get(nick)
    if not o: continue
    o = o[0]; kids = [c for c in o.get('ChildObjects', []) if c.get('CustomMesh')]
    main = [c for c in kids if not clean(c.get('Nickname'))] or kids
    if not kids and o['CustomMesh'].get('MeshURL'): main = [o]
    for i, c in enumerate(main):
        of = ofile(c['CustomMesh'].get('DiffuseURL', ''))
        if not of: continue
        im = Image.open(of); od = max(im.size); tgt = min(od, 4096)
        cur = H.get(f'{uid}:{i}'); cd = 0
        if cur:
            try: cd = max(Image.open(A + cur).size)
            except Exception: cd = 0
        if cd >= tgt: continue
        if of in cache: H[f'{uid}:{i}'] = cache[of]; changed += 1; print(uid, i, 'reutiliza', cache[of], flush=True); continue
        im.load(); alpha = im.mode in ('RGBA', 'LA', 'P') and 'A' in im.convert('RGBA').getbands() and np.array(im.convert('RGBA'))[..., 3].min() < 250
        im = im.convert('RGBA' if alpha else 'RGB')
        if max(im.size) > tgt: im = im.resize((tgt, tgt) if im.size[0] == im.size[1] else (tgt, max(1, round(tgt * im.size[1] / im.size[0]))), Image.LANCZOS)
        name = 'hd/' + hashlib.sha1((of + str(tgt)).encode()).hexdigest()[:10] + '.avif'
        im.save(A + name, 'AVIF', quality=60, speed=6)
        cache[of] = name; H[f'{uid}:{i}'] = name; changed += 1
        print(uid, i, od, '->', im.size, cd, 'previo', os.path.getsize(A + name) // 1024, 'KB', flush=True)
s = s[:m.start(1)] + json.dumps(H, separators=(',', ':')) + s[m.end(1):]
open(A + 'js/hdmap.js', 'w').write(s); print('cambiados', changed)
