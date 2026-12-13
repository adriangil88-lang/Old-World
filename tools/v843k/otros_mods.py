# Añade a los paquetes xp/xh/xu las figuras halladas en OTROS mods de TTS: descarga malla y textura desde la CDN de Steam (UGC) y llama a figkit.add_figure
# Uso: python3 otros_mods.py uid ...   (ver T). Requiere los JSON de Workshop en WS y salida a steamusercontent.
import sys, os, re, json, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import types
for _m in ('get', 'src', 'ex7', 'abx'): sys.modules[_m] = types.ModuleType(_m)  # esos módulos leen cachés de sesiones antiguas: aquí no hacen falta
sys.path.insert(0, HERE)
import fig, view, compose, figkit
from PIL import Image
WS = '/home/claude/work/ws/'; DEST = '/home/claude/work/cand2'
# uid -> (paquete, JSON, apodo (regex), nº de instancia con malla real, tope de triángulos xp)
T = {
 'arachnarok': ('orcs', '2428746683', r'Skitterstrand Arachnarok', 0, 4500),
 'vc_blackcoach': ('vc', '3477087013', r'^Black Coach', 0, 4500),
 'woc_spawn': ('woc', '3477087013', r'^Chaos Spawn$', 0, 4500),
 'dm_bloodletters': ('dm', '2059967700', r'^Bloodletter$', 0, 3000),
 'squig_hoppers': ('orcs', '3352713596', r'^Squig Hopper$', 0, 3000),
 'de_dreadlord_manticore': ('de', '2283042079', r'^Dreadlord on Manticore w/', 0, 4500),
 'de_beastmaster_manticore': ('de', '2283042079', r'^High Beastmaster on Manticore w/', 0, 4500),
 'de_dreadlord_chariot': ('de', '3720855820', r'^Dreadlord on Chariot$', 0, 4500),
 'de_master_chariot': ('de', '3720855820', r'^Master on Chariot$', 0, 4500),
 'de_deathhag_cauldron': ('de', '2283042079', r'^Death Hag on Cauldron of Blood w/', 0, 4500),
 'vc_fellbat_test': ('vc', '2283042079', r'^Fell Bat$', 0, 3000),
 'dm_herald_khorne_throne': ('dm', '2430383879', r'^Herald on Bloodthrone', 0, 4500),
 'dm_bloodletters_b': ('dm', '2059967700', r'^Bloodletter$', 0, 3000),
 'dm_bloodletters_c': ('dm', '2854655090', r'^Bloodletter$', 0, 3000),
 'spider_riders': ('orcs', '2283042079', r'^Forest Goblin Spider Rider w/ Shield and Spear', 0, 4500),
 'he_merwyrm': ('he', '3690182205', r'^Merwyrm$', 0, 4500),
 'de_sorceress_pegasus': ('de', '3419883259', r'^Sorceress on Black Pegasus', 0, 4500),
 'de_supreme_pegasus': ('de', '3419883259', r'^Supreme Sorceress on Dark Pegasus', 0, 4500),
 'de_beastmaster_chariot': ('de', '3720855820', r'^High Beastmaster on Chariot$', 0, 4500),
 'sk_greyseer': ('sk', '3720855820', r'^Grey Seer$', 0, 4500),
 'vc_thrall': ('vc', '3419883259', r'^Vampire Thrall\s*$', 0, 4500),
 'dm_herald_slaanesh_exalted': ('dm', '2058825613', r'^7/7 Herald of Slaanesh on Seeker Chariot', 0, 4500),
 'dw_sapper': ('dw', '2283042079', r'^Miner$', 0, 4500),
 'he_stormweaver': ('he', '2283042079', r'^Lvl 1 Mistweaver w/ Hand Weapon', 0, 4500),
 'vc_vargheists': ('vc', '3352713596', r'^Vargheist$', 0, 4500),
 'ex_a': ('dm', '2058825613', r'^7/7 Herald of Slaanesh on Seeker Chariot', 0, 4500),
 'ex_b': ('dm', '2761260584', r'^7/7 Herald of Slaanesh on Seeker Chariot', 0, 4500),
 'ex_c': ('dm', '2058825613', r'^6/6 Seeker Chariot', 0, 4500),
 'gs_a': ('sk', '1665103884', r'^Grey Seer$', 0, 4500),
 'gs_b': ('sk', '1703264561', r'^Grey Seer$', 0, 4500),
 'gs_c': ('sk', '1165725242', r'^Grey Seer$', 1, 4500),
 'vl_a': ('vc', '2493410605', r'^Vampire Lord$', 0, 4500),
 'vl_b': ('vc', '3352713596', r'^Vampire Lord$', 0, 4500),
 'dw_cart': ('dw', '3690182205', r"Bugman's Cart", 0, 4500),
 'he_ishaya': ('he', '3843250251', r'^Ishaya Vess', 0, 4500),
 'br_elisse': ('bret', '3843248970', r'^Lady .lisse Duchaard\s*$', 0, 4500),
 'bm_harpies': ('bm', '2944179483', r'^Harp$', 0, 3000),
  'bm_razorgors': ('bm', '3141810581', r'^Razorgor Herds', 0, 4500),
 'br_baron': ('bret', '3477087013', r'^Baron on Bretonnian Warhorse$', 0, 4500),
 'woc_chariot': ('woc', '3352713596', r'^Chaos Chariot$', 0, 4500),
}
def urls(o, out):
    if isinstance(o, dict):
        for k in ('MeshURL', 'DiffuseURL'):
            if isinstance(o.get(k), str) and o[k]: out[fig.key(o[k])] = o[k]
        for v in o.values(): urls(v, out)
    elif isinstance(o, list):
        for v in o: urls(v, out)
def fetch(k, u):
    for f in os.listdir(DEST):
        if os.path.splitext(f)[0] == k: return
    d = None
    for uu in ([u] + (['https://steamusercontent-a.akamaihd.net/ugc/' + u.split('/ugc/')[1], 'https://cdn.steamusercontent.com/ugc/' + u.split('/ugc/')[1]] if '/ugc/' in u else [])):
        try: d = urllib.request.urlopen(urllib.request.Request(uu, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read(); break
        except Exception: pass
    if d is None: raise RuntimeError('no se pudo descargar ' + u)
    ext = '.obj' if d[:1] in (b'#', b'v', b'o', b'm', b'g') or b'\nv ' in d[:4000] else '.png' if d[:4] == b'\x89PNG' else '.jpg'
    open(os.path.join(DEST, k + ext), 'wb').write(d)
def find(o, pat, res):
    if isinstance(o, dict):
        if re.search(pat, fig.clean(o.get('Nickname')), re.I) and (o.get('CustomMesh') or o.get('ChildObjects')): res.append(o)
        for v in o.values(): find(v, pat, res)
    elif isinstance(o, list):
        for v in o: find(v, pat, res)
for uid in sys.argv[1:]:
    pack, j, pat, idx, cap = T[uid]; d = json.load(open(WS + j + '.json' if os.path.exists(WS + j + '.json') else '/home/claude/work/wap/' + j + '.json')); res = []; find(d, pat, res)
    cands = [o for o in res if [p for p in fig.parts_of(o) if not p['key'].endswith(compose.PLACEHOLDER) and p['kind'] == 'mesh']]
    if not cands: print('SIN MALLA', uid); continue
    o = cands[idx]; ps = [p for p in fig.parts_of(o) if not p['key'].endswith(compose.PLACEHOLDER) and p['kind'] == 'mesh']
    U = {}; urls(o, U)
    for p in ps:
        for k in (p['key'], p['tex']):
            if k and k in U: fetch(k, U[k])
    g = view.parts_geom(ps, DEST)
    if not g: print('SIN GEOMETRÍA', uid); continue
    parts = [(x[0], x[1], x[2], x[5]) for x in g]
    view.sheet([x[:4] for x in g], '/home/claude/work/cand2/%s.png' % uid)
    figkit.add_figure(uid, pack, compose.split_big(compose.merge_by_tex(parts)), xp_cap=cap, xh_exact=60000)
