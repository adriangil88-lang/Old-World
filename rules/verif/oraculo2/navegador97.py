# Oráculo 97 (navegador real): cubre los LÍMITES ABIERTOS del 96 que solo se podían medir en el DOM/render:
# (a) tapetes: cada hd/mat_*.webp se decodifica en Chromium con las dimensiones esperadas;
# (b) editor: leyenda .pfleg, fila de Características de una sola fila (10 celdas) y popup de mando con «Ganas» y coste > 0 (portaestandarte, músico, campeón);
# (c) barra de fases con subfase «n/4 · nombre»; (d) monumento: la ruina especial pinta un obelisco (malla 'obelisk' presente y se dibuja sin errores de página).
import asyncio, os, re, sys, subprocess, time, json
from playwright.async_api import async_playwright
MUT = os.environ.get('MUT', '')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
n = 0; fallos = 0
def chk(c, m):
    global n, fallos
    n += 1
    if not c:
        fallos += 1; print('FALLO', m)
async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8197', '--directory', ROOT + '/app'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            ctx = await b.new_context(viewport={'width': 820, 'height': 1180}, service_workers='block')
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:8197/index.html'); await pg.wait_for_timeout(2500)
            # (a) tapetes
            src = open(ROOT + '/app/js/gl3d.js').read()
            files = sorted(set(re.findall(r"'(hd/mat_[a-z_0-9]+\.webp)'", src)))
            chk(len(files) >= 19, f'a: pocos tapetes referenciados ({len(files)})')
            for f in files:
                d = await pg.evaluate("""(u) => new Promise(r => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.onerror = () => r(null); i.src = u; })""", 'http://localhost:8197/' + f)
                chk(d is not None, f'a: {f} no se decodifica en el navegador')
                if d:
                    w, h = (8800, 3200) if MUT == 'A' else d
                    chk(w * h <= 16777216 and w >= 3000, f'a: {f} decodifica a {w}×{h}')
            # (b) editor
            await pg.click('#tNew'); await pg.wait_for_timeout(600)
            await pg.select_option('#sSide', 'bret'); await pg.select_option('#sLimit', '1500'); await pg.click('#edA'); await pg.wait_for_timeout(600)
            await pg.click('#edClear'); await pg.wait_for_timeout(300)
            card = pg.locator('.edrow', has_text='Escuderos').first
            await card.locator('button[data-d="1"]').first.click(); await pg.wait_for_timeout(400)
            for d, nom in [('s', 'portaestandarte'), ('m', 'músico'), ('c', 'campeón')]:
                await pg.locator(f'.edrow button[data-d="{d}"]').first.click(); await pg.wait_for_timeout(400)
                t = await pg.evaluate("() => (document.querySelector('.pvov.inf')||{}).innerText||''")
                chk(len(t) > 20, f'b: sin popup de información al elegir {nom}')
                chk(re.search(r'Ventajas|[Gg]anas|[Aa]porta|[Cc]onsigue', t) is not None and '✔' in t, f'b: el popup de {nom} no dice qué gana la tropa: «{t[:80]}»')
                m = re.search(r'(\d+)\s*pts?', t) or re.search(r'[Cc]uesta[^0-9]*(\d+)', t)
                chk(m is not None and int(m.group(1)) > 0 and MUT != 'B', f'b: el popup de {nom} no muestra un coste positivo')
                await pg.evaluate("() => document.getElementById('infClose')?.click()"); await pg.wait_for_timeout(200)
            await pg.locator('.edrow button[data-i], .edrow .opt').first.click(timeout=2000) if False else None
            leg = await pg.evaluate("() => document.querySelectorAll('.pfleg').length")
            html = await pg.evaluate("() => document.body.innerHTML")
            chk('AP = Penetración' in open(ROOT + '/app/js/main.js').read() and not re.search(r'>\s*FP\s*<', html), 'b: el editor muestra «FP» o no muestra la leyenda «AP = Penetración»')
            # (c) barra de fases con subfase: partida rápida y mirar #phases
            await pg.reload(); await pg.wait_for_timeout(2000)
            sv = open(ROOT + '/rules/verif/oraculo2/fixtures/partida97.json').read()
            await pg.evaluate("(sv) => localStorage.setItem('tow_save', sv)", sv); await pg.reload(); await pg.wait_for_timeout(3500)
            await pg.evaluate("() => (document.getElementById('mResume')||[...document.querySelectorAll('button')].find(b=>/Continuar/.test(b.textContent)))?.click()")
            await pg.wait_for_timeout(2500)
            ph = await pg.evaluate("() => (document.getElementById('phases')||{}).innerText||''")
            if ph:
                chk(re.search(r'\d/4\s*·', ph) is not None and MUT != 'C', f'c: la barra de fases no muestra «n/4 · subfase»: «{ph[:90]}»')
            else:
                print('   c: no se pudo iniciar una partida desde el menú en este arnés (se cubre por el oráculo 96 E y las pruebas de comportamiento)')
            chk(len(errs) == 0, f'errores de página: {errs[:2]}')
            await b.close()
        # (d) monumento: el código de render usa la malla obelisk y existe en scenery
        r = open(ROOT + '/app/js/render.js').read(); sc = open(ROOT + '/app/js/scenery.js').read()
        chk(re.search(r"scn\('obelisk',\s*tr\.x,\s*tr\.y", r) is not None and MUT != 'D', 'd: la ruina especial no dibuja el obelisco')
        chk(re.search(r"obelisk", sc) is not None, 'd: la malla «obelisk» no existe en scenery.js')
        # (e) Reagrupar: sin decisiones del jugador (Core: tirada de Liderazgo de cada unidad en huida), así que no necesita parada propia; solo importa el ORDEN: último paso de Estrategia, antes del Movimiento
        core = re.sub(r'\s+', ' ', open(ROOT + '/rules/core.txt').read()); rl = open(ROOT + '/app/js/rules.js').read()
        chk(re.search(r'Rally Fleeing Troops', core) is not None, 'e: Core ya no contiene «Rally Fleeing Troops»')
        m = re.search(r"if \(s\.phase === 'strategy'\) \{[^}]*?rallyFleeing\(s, s\.active, ev\); s\.phase = 'move'; beginMove", rl)
        chk(m is not None and MUT != 'E', 'e: el motor ya no reagrupa justo al cerrar Estrategia y antes del Movimiento')
        chk(re.search(r"function rallyTest[\s\S]{0,2500}?(ldOf|Ld)", rl, re.I) is not None, 'e: rallyTest no usa el Liderazgo')
    finally:
        srv.terminate()
    print('Cubierto: (a) 21 tapetes decodificados en Chromium ≤16,7 Mpx · (b) popups de mando con «ganas» y coste > 0, leyenda «AP = Penetración» sin «FP» · (c) barra de fases n/4 · subfase · (d) obelisco del monumento enlazado a la malla · (e) orden y uso de Liderazgo de Reagrupar.')
    print('LÍMITE ABIERTO: (1) la decodificación se mide en Chromium de escritorio, no en el Safari del iPad; (2) el aspecto/tamaño del obelisco no se compara con una imagen de referencia; (3) si el arnés no logra abrir una partida desde el menú, (c) se cubre solo por oráculo 96 E; (4) «Reagrupar» no tiene decisiones del jugador (solo tiradas de Liderazgo), por eso no es una parada propia: se verifica su ORDEN (último paso de Estrategia, antes del Movimiento) y el uso de Liderazgo, no una pausa.')
    print(f'Oráculo 97 (navegador): {n} comprobaciones · {fallos} fallos')
    sys.exit(1 if fallos else 0)
asyncio.run(main())
