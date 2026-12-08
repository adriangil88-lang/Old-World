// v914: interruptor «Ultra móvil» (menú Gráficos) en iPhone 14 Pro: botón visible, pide confirmación, guarda tow_ultra y el modo pasa a «Alta (Ultra móvil)»; segundo toque lo desactiva. En escritorio el botón no existe.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HTML = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../dist/viejo-mundo-single.html');
let bad = 0; const ck = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };
async function open(ctxOpts) { const b = await chromium.launch(); const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.addInitScript(() => { window.__TOW_NOACK = true; }); await p.goto(pathToFileURL(HTML).href); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 }); return { b, p }; }
{ const { b, p } = await open({ ...devices['iPhone 14 Pro'] });
  await p.evaluate(() => { try { localStorage.setItem('tow_gfx', 'alta'); localStorage.removeItem('tow_ultra'); } catch {} }); await p.reload(); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame);
  await p.evaluate(() => document.getElementById('btnMenu').click()); await p.waitForSelector('#mGfx'); const btn = p.locator('#mUltra'); const vis = (await btn.count()) > 0;
  ck(vis, 'iPhone: el botón «Ultra móvil» existe en el menú');
  if (vis) { let msg = ''; p.once('dialog', async (d) => { msg = d.message(); await d.accept(); });
    await Promise.all([p.waitForEvent('load'), btn.evaluate((e) => e.click())]); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame); await p.evaluate(() => document.getElementById('btnMenu').click()); await p.waitForSelector('#mGfx');
    ck(/memoria/.test(msg), 'pide confirmación con aviso de memoria');
    ck(await p.evaluate(() => localStorage.getItem('tow_ultra') === '1'), 'guarda tow_ultra=1');
    ck(/Ultra móvil/.test(await p.locator('#mGfx').innerText()), 'el modo gráfico pasa a «Alta (Ultra móvil)»');
    await Promise.all([p.waitForEvent('load'), p.locator('#mUltra').evaluate((e) => e.click())]); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame);
    ck(await p.evaluate(() => localStorage.getItem('tow_ultra') === null), 'segundo toque lo desactiva sin pedir confirmación'); }
  ck(p.errs.length === 0, 'sin errores de página ' + p.errs.join('|')); await b.close(); }
{ const { b, p } = await open({ viewport: { width: 1400, height: 900 } }); await p.evaluate(() => document.getElementById('btnMenu').click()); await p.waitForSelector('#mGfx'); ck((await p.locator('#mUltra').count()) === 0, 'escritorio: no aparece (ya usa Ultra PC)'); await b.close(); }
process.exit(bad ? 1 : 0);
