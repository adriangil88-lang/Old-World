# Extractor mínimo de .7z (LZMA / LZMA2 / Copy), sin dependencias. Uso: un7z.py archivo.7z destino [filtro_regex]  |  un7z.py -l archivo.7z
import struct, sys, os, re, lzma, zlib
def rn(b, p):
    f = b[p]; p += 1; m = 0x80; v = 0
    for i in range(8):
        if f & m == 0:
            hi = f & (m - 1); return v | (hi << (8 * i)), p
        v |= b[p] << (8 * i); p += 1; m >>= 1
    return v, p
class R:
    def __init__(s, b): s.b = b; s.p = 0
    def byte(s): v = s.b[s.p]; s.p += 1; return v
    def num(s): v, s.p = rn(s.b, s.p); return v
    def bytes(s, n): v = s.b[s.p:s.p + n]; s.p += n; return v
def bitvec(r, n):
    out = []; m = 0; cur = 0
    for i in range(n):
        if m == 0: cur = r.byte(); m = 0x80
        out.append(bool(cur & m)); m >>= 1
    return out
def optvec(r, n):
    if r.byte(): return [True] * n
    return bitvec(r, n)
def streams_info(r):
    pack_pos = 0; pack_sizes = []; folders = []; unpack = []; subn = None; subsizes = None
    while True:
        t = r.byte()
        if t == 0: break
        if t == 6:
            pack_pos = r.num(); n = r.num()
            while True:
                t2 = r.byte()
                if t2 == 0: break
                if t2 == 9: pack_sizes = [r.num() for _ in range(n)]
                elif t2 == 10:
                    d = optvec(r, n); [r.bytes(4) for x in d if x]
        elif t == 7:
            assert r.byte() == 11; nf = r.num(); assert r.byte() == 0
            for _ in range(nf):
                nc = r.num(); coders = []; nin = 0; nout = 0
                for _ in range(nc):
                    fl = r.byte(); idl = fl & 15; cid = bytes(r.bytes(idl)); ni = no = 1
                    if fl & 16: ni = r.num(); no = r.num()
                    props = bytes(r.bytes(r.num())) if fl & 32 else b''
                    assert not fl & 128
                    coders.append((cid, ni, no, props)); nin += ni; nout += no
                bp = []
                for _ in range(nout - 1): bp.append((r.num(), r.num()))
                npk = nin - len(bp); pk = []
                if npk > 1: pk = [r.num() for _ in range(npk)]
                folders.append({'coders': coders, 'bind': bp, 'nout': nout, 'nin': nin})
            assert r.byte() == 12
            for f in folders: f['unp'] = [r.num() for _ in range(f['nout'])]
            while True:
                t2 = r.byte()
                if t2 == 0: break
                if t2 == 10:
                    d = optvec(r, len(folders)); [r.bytes(4) for x in d if x]
        elif t == 8:
            subn = [1] * len(folders)
            t2 = r.byte()
            if t2 == 13: subn = [r.num() for _ in folders]; t2 = r.byte()
            subsizes = []
            for i, f in enumerate(folders):
                tot = f['unp'][-1] if f['nout'] > 1 and False else main_unp(f)
                n = subn[i]
                if n == 0: continue
                acc = 0
                if t2 == 9:
                    for _ in range(n - 1): v = r.num(); subsizes.append(v); acc += v
                subsizes.append(tot - acc)
            if t2 == 9: t2 = r.byte()
            while t2 != 0:
                if t2 == 10:
                    nd = sum(subn[i] if subn[i] != 1 else 1 for i in range(len(folders)))
                    d = optvec(r, nd); [r.bytes(4) for x in d if x]
                t2 = r.byte()
    return pack_pos, pack_sizes, folders, subn, subsizes
def main_unp(f):
    bound_out = {b[1] for b in f['bind']}
    for i in range(f['nout']):
        if i not in bound_out: return f['unp'][i]
def decode_folder(f, packs):
    assert len(f['coders']) == 1 or all(c[0] in (b'\x21', b'\x03\x01\x01') or True for c in f['coders'])
    data = packs[0]
    for cid, ni, no, props in f['coders']:
        if cid == b'\x00': pass
        elif cid == b'\x03\x01\x01':
            d = lzma.LZMADecompressor(lzma.FORMAT_RAW, None, [{'id': lzma.FILTER_LZMA1, 'dict_size': struct.unpack('<I', props[1:5])[0], 'lc': props[0] % 9, 'lp': (props[0] // 9) % 5, 'pb': props[0] // 45}])
            data = d.decompress(data)
        elif cid == b'\x21':
            ds = props[0]; dict_size = 0xFFFFFFFF if ds == 40 else (2 | (ds & 1)) << (ds // 2 + 11)
            d = lzma.LZMADecompressor(lzma.FORMAT_RAW, None, [{'id': lzma.FILTER_LZMA2, 'dict_size': dict_size}]); data = d.decompress(data)
        elif cid == b'\x04':  # x86 BCJ
            d = lzma.LZMADecompressor(lzma.FORMAT_RAW, None, [{'id': lzma.FILTER_X86}]); data = d.decompress(data)
        else: raise Exception('codec no soportado ' + cid.hex())
    return data
def parse(path):
    fh = open(path, 'rb'); h = fh.read(32); off, ln, _ = struct.unpack('<QQI', h[12:32])
    fh.seek(32 + off); nh = fh.read(ln)
    r = R(nh)
    while r.b[0] == 0x17:
        r = R(nh); r.byte(); pp, ps, fo, _, _ = streams_info(r)
        fh.seek(32 + pp); packs = fh.read(ps[0]); nh = decode_folder(fo[0], [packs]); r = R(nh)
    assert r.byte() == 1
    files = []; si = None; names = []; empty = None
    while True:
        t = r.byte()
        if t == 0: break
        if t == 2: raise Exception('adicional')
        if t == 4: si = streams_info(r)
        elif t == 5:
            n = r.num(); empty = [False] * n; emptyfile = None; anti = None
            while True:
                t2 = r.byte()
                if t2 == 0: break
                sz = r.num(); sub = R(r.bytes(sz))
                if t2 == 25: pass
                elif t2 == 14: empty = bitvec(sub, n)
                elif t2 == 15: ne = sum(empty); emptyfile = bitvec(sub, ne)
                elif t2 == 17:
                    assert sub.byte() == 0; s = bytes(sub.b[sub.p:]).decode('utf-16-le'); names = s.split('\0')[:n]
            files = [{'name': names[i], 'dir': empty[i] and not (emptyfile and emptyfile[sum(empty[:i])]), 'empty': empty[i]} for i in range(n)]
    return fh, si, files
def extract(path, dest, pat=None):
    fh, si, files = parse(path); pp, ps, folders, subn, subsizes = si
    fi = [f for f in files if not f['empty']]; k = 0; po = 0
    rx = re.compile(pat) if pat else None
    for i, f in enumerate(folders):
        n = subn[i]
        if n == 0: po += 1; continue
        names = [x['name'] for x in fi[k:k + n]]
        if rx is None or any(rx.search(x) for x in names):
            fh.seek(32 + pp + sum(ps[:po])); data = decode_folder(f, [fh.read(ps[po])]); o = 0
            for j, x in enumerate(fi[k:k + n]):
                sz = subsizes[k + j]
                if rx is None or rx.search(x['name']):
                    p = os.path.join(dest, x['name']); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(data[o:o + sz])
                o += sz
        k += n; po += 1
    for x in files:
        if x['empty'] and not x['dir'] and (rx is None or rx.search(x['name'])):
            p = os.path.join(dest, x['name']); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').close()
if __name__ == '__main__':
    if sys.argv[1] == '-l':
        fh, si, files = parse(sys.argv[2]); sz = si[4]; fi = [f for f in files if not f['empty']]
        for j, x in enumerate(fi): print(sz[j], x['name'])
    else: extract(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
