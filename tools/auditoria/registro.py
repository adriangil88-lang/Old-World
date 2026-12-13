# v935: registro de figuras verificadas. Uso:
#   python3 -I tools/auditoria/registro.py --actualizar   (tras revisar visualmente: fija hash de malla + yaw + textura)
#   python3 -I tools/auditoria/registro.py                (prueba: falla si una malla/yaw/textura cambió sin re-verificar, si un aviso no está justificado, o si una textura < 4096 px no está declarada como límite de la fuente)
import sys, os, json, re, hashlib, csv
sys.path.insert(0, '/home/claude/tow/tools/v843k')
import figkit
R = '/home/claude/tow'; H = R + '/app/hd/'; REG = R + '/rules/REGISTRO_MALLAS.json'
hm = open(R + '/app/js/hdmap.js').read(); XM = json.loads(hm.split('export const XMODELS = ')[1].split(';\n')[0])
rs = open(R + '/app/js/render.js').read()
FT = {m.group(1): m.group(2) for m in re.finditer(r"^\s*'?(\w+)'?:\s*\[\s*(-?[\d.]+)\s*,", rs, re.M)}  # yaw por id (FRONT_TABLE)
def hashes():
    out = {}
    for pk in sorted(set(XM.values())):
        for kind in ('xh', 'xu'):
            p = H + f'{kind}_{pk}.dat.wasm'
            if not os.path.exists(p): continue
            for uid, m in figkit.read_bin(p).items():
                h = hashlib.sha1()
                for q in m['parts']: h.update(q[0].tobytes()); h.update(q[2].tobytes())
                out.setdefault(uid, {})[kind] = h.hexdigest()[:16]
    import glob
    for f in glob.glob(H + 'm_*.json'):
        uid = os.path.basename(f)[2:-5]
        if re.match(r'^(s_|t_)', uid): continue
        out.setdefault(uid, {})['m'] = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:16]
    return out
tex = {}
for r in csv.DictReader(open(R + '/rules/AUDITORIA_TEXTURAS.tsv'), delimiter='\t'): tex[r['uid']] = int(r.get('max_px') or 0)
mal = {r['uid']: r for r in csv.DictReader(open(R + '/rules/AUDITORIA_MALLAS.tsv'), delimiter='\t')}
cur = hashes()
if '--actualizar' in sys.argv:
    old = json.load(open(REG)) if os.path.exists(REG) else {}
    reg = {}
    for uid, h in sorted(cur.items()):
        o = old.get(uid, {})
        reg[uid] = dict(hash=h, yaw=FT.get(uid), tex=tex.get(uid, 0), avisos=mal.get(uid, {}).get('flags', ''), motivo=o.get('motivo', ''))
    json.dump(reg, open(REG, 'w'), indent=0, sort_keys=True); print('registrado', len(reg)); sys.exit(0)
reg = json.load(open(REG)); bad = []
for uid, h in cur.items():
    o = reg.get(uid)
    if not o: bad.append(f'{uid}: figura nueva sin verificar'); continue
    if o['hash'] != h: bad.append(f'{uid}: malla cambiada sin re-verificar')
    if o['yaw'] != FT.get(uid): bad.append(f'{uid}: orientación (yaw) cambiada sin re-verificar')
    t = tex.get(uid, 0)
    if o['avisos'] and not o['motivo']: bad.append(f'{uid}: aviso {o["avisos"]} sin motivo documentado')
    if 0 < t < 4096 and not o['motivo'] and 'TEX' not in o.get('motivo', ''): bad.append(f'{uid}: textura {t}px < 4096 sin declarar límite de la fuente')
print('FALLOS' if bad else 'MALLAS OK', len(bad)); [print(' ', b) for b in bad[:60]]
sys.exit(1 if bad else 0)
