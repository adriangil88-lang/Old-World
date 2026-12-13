import sys, json, numpy as np
sys.path.insert(0,'/home/claude/tow/tools/v843k')
src=open('/home/claude/tow/tools/export_models.py').read(); pre=src[:src.index('out = {}; texcache')]
pre=pre.replace("MODELS = S + '/models/Models'","MODELS = '/home/claude/old-world-hd/originales/mallas'").replace("ROOT + '/ws/Workshop/3477087013.json'","'/home/claude/work/ws/3477087013.json'")
sys.argv=['x']; g={}; exec(pre,g)
MAP,objs,clean,FB,part_mesh=g['MAP'],g['objs'],g['clean'],g['FB'],g['part_mesh']
def parts(uid):
    nick=MAP[uid]
    if not (objs.get(nick) and objs[nick][1]>0):
        for alt in FB.get(uid,[]):
            if objs.get(alt) and objs[alt][1]>0: nick=alt;break
    o=objs[nick][0]; ps=[o['Transform']['scaleX'],o['Transform']['scaleY'],o['Transform']['scaleZ']]
    kids=[c for c in o.get('ChildObjects',[]) if c.get('CustomMesh')]; main=[c for c in kids if not clean(c.get('Nickname'))] or kids
    if not kids and o['CustomMesh'].get('MeshURL'): main=[dict(o,Transform=dict(posX=0,posY=0,posZ=0,rotX=0,rotY=0,rotZ=0,scaleX=1,scaleY=1,scaleZ=1))]; ps=[o['Transform']['scaleX']]*3
    return [r for r in (part_mesh(c,ps) for c in main) if r is not None]
for u in sys.argv[1:] if False else json.load(open('/tmp/lowtex.json')):
    try:
        P=parts(u); print(u,[ (p[3].size if hasattr(p[3],'size') else None) for p in P])
    except Exception as e: print(u,'ERR',str(e)[:60])
