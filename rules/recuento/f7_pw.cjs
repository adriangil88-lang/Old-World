// v904 Fase F: popups de Enanos del Caos en navegador (393x852 @2x). Salida: JSON por stdout; capturas en shots/v902.
const { chromium } = require('playwright'); const path = require('path');
const OUT = path.resolve(__dirname, '../../shots/v902'), DIST = 'file://' + path.resolve(__dirname, '../../dist/artifact.html');
(async () => {
  const res = { errors: [], steps: {} };
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => res.errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') res.errors.push(m.text()); });
  await p.addInitScript(() => { window.__TOW_AUTOACK = false; setInterval(() => { const d = document.getElementById('diceOk'); if (d) d.click(); }, 350); }); // v943: los dados rodando sobre el campo piden OK
  await p.goto(DIST); await p.waitForTimeout(2500);
  const pop = () => p.evaluate(() => { const e = document.getElementById('reactPop'); return e && !e.hidden && e.innerText ? e.innerText : ''; });
  const shot = (n) => p.screenshot({ path: OUT + '/f_' + n + '.png' });
  const clickOk = async () => { await p.evaluate(() => { const d = document.getElementById('diceOk'); if (d) d.click(); const ok = document.getElementById('ackOk'); if (ok) ok.click(); }); await p.waitForTimeout(900); };
  try {
    // 1) Arma Darkforged: tabla del libro antes de tirar (y resultado tras el OK)
    await p.evaluate(() => { const T = window.__TOW; Object.assign(T.setup, { scn: 'glory', comp: 'melee' }); T.newGame({ mode: 'hot', level: 'easy', side: 'cd', opp: 'empire', limit: 3000, armiesBy: [[{ type: 'cd_castellan', models: 1, opts: ['dk'] }, { type: 'cd_ironDaemon', models: 1 }, { type: 'cd_magma', models: 1, opts: ['sc'] }, { type: 'cd_ironsworn', models: 20 }], [{ type: 'state_troops', models: 20 }, { type: 'empire_general', models: 1 }]] }); });
    await p.waitForTimeout(2500);
    let t1 = await pop(); res.steps.darkforgedTexto = t1.slice(0, 400); await shot('darkforged_antes');
    res.steps.darkforgedTabla = /Darkforged/i.test(t1) && /Hoja infernal/.test(t1) && /Malignidad/.test(t1);
    for (let k = 0; k < 20; k++) { if (await p.evaluate(() => { const s = window.__TOW.G && window.__TOW.G.s; return s && [...s.units, ...(s.pend || [])].some((x) => x.type === 'cd_castellan'); })) break; if (await pop()) await clickOk(); else await p.waitForTimeout(600); } // v943: tras cada aviso pueden salir los dados rodando (se aceptan solos)
    try { await p.waitForFunction(() => { const s = window.__TOW.G && window.__TOW.G.s; return s && [...s.units, ...(s.pend || [])].some((x) => x.type === 'cd_castellan'); }, null, { timeout: 20000 }); } catch (e) { /* se informa abajo */ } // v943: la partida se crea tras aceptar los dados de la preparación
    res.steps.partidaCreada = await p.evaluate(() => !!(window.__TOW.G && window.__TOW.G.s)); res.steps.tipos = await p.evaluate(() => { const s = window.__TOW.G.s; return [s.units.map((x) => x.type + ':' + x.owner).join(), (s.pend || []).map((x) => x.type).join(), (s.reserves || []).map((x) => x.type).join()]; });
    res.steps.darkforgedAtributo = await p.evaluate(() => { const s = window.__TOW.G.s; const u = s.units.find((x) => x.type === 'cd_castellan'); return u ? (u.opts || []).filter((o) => /^dk\d$/.test(o)) : null; });
    // 2) Carriage Hauler: popup al mover el Demonio de Hierro con una máquina con Carro de Vapor en el arco trasero
    const r = await p.evaluate(() => { const T = window.__TOW, s = T.G.s; if ((s.pend || []).length) { s.units.push(...s.pend); s.pend = []; } s.phase = 'move'; s.active = 0; s.ready = [true, true]; s.preDone = true; s.turn = 2; s.round = 2; s.terrain = [];
      const d = s.units.find((x) => x.type === 'cd_ironDaemon'), m = s.units.find((x) => x.type === 'cd_magma'); let k = 0; for (const u of s.units) { u.x = 4 + (k % 8) * 9; u.y = k < 8 ? 4 : 44; u.face = k < 8 ? Math.PI / 2 : -Math.PI / 2; u.moved = false; k++; }
      d.x = 36; d.y = 36; d.face = -Math.PI / 2; m.x = 36; m.y = 36 + 5; m.face = -Math.PI / 2; window.__hy0 = m.y; window.__ids = { d: d.id, m: m.id };
      document.getElementById('modal').hidden = true; return { d: d.id, m: m.id, my: m.y }; });
    await p.evaluate(() => { const T = window.__TOW, ids = window.__ids; T.dispatch({ t: 'move', id: ids.d, x: 36, y: 32, face: -Math.PI / 2 }); });
    await p.waitForTimeout(800);
    const modalTxt = () => p.evaluate(() => { const a = document.getElementById('reactPop'), m = document.getElementById('modal'); return ((a && !a.hidden ? a.innerText : '') + ' ' + (m && !m.hidden ? m.innerText : '')).trim(); });
    const click = (rx) => p.evaluate((src) => { const r = new RegExp(src, 'i'); const btns = [...document.querySelectorAll('#reactPop button, #modal button')]; const y = btns.find((x) => r.test(x.textContent.trim())); if (y) { y.click(); return true; } return false; }, rx);
    res.steps.haulerFlujo = [];
    for (let k = 0; k < 8; k++) { const t = await modalTxt(); if (!t) break; res.steps.haulerFlujo.push(t.slice(0, 60)); if (/Carriage Hauler/.test(t)) { res.steps.haulerPopup = true; res.steps.haulerTexto = t.slice(0, 300); await shot('hauler_popup'); await click('^S[ií]'); await p.waitForTimeout(700); continue; } if (/Destrucci/.test(t)) { res.steps.lumberPopup = true; await shot('lumbering_popup'); await click('^No'); await p.waitForTimeout(700); continue; } if (!(await click('^(OK|Aceptar)'))) await click('.'); await p.waitForTimeout(500); }
    res.steps.haulerRemolcada = await p.evaluate(() => { const s = window.__TOW.G.s, m = s.units.find((x) => x.id === window.__ids.m); return { y0: window.__hy0, y1: m.y, moved: !!m.moved }; });
    await shot('hauler_tras');
  } catch (e) { res.errors.push('script: ' + e.message); }
  console.log(JSON.stringify(res)); await b.close();
})();
