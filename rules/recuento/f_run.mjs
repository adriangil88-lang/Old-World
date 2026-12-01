// v904 — Fase F: ejecutor. Salida propia F_OUT. Uso: F_RESET=1 node f_run.mjs [--strict]
const L = await import('./f_lib.mjs'); L.begin();
const mods = ['f1_attacks', 'f2_charges', 'f3_steam', 'f4_misc', 'f5_forest', 'f6_khaine', 'f7_ui', 'f8_src'];
for (const f of mods) { let m; try { m = await import('./' + f + '.mjs'); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e)) && !String(e).includes('f_lib')) { console.log('NO EXISTE', f); continue; } console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } if (m.run) m.run(); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 160));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || r.veredicto === 'DEFECTO_ABIERTO')) process.exit(1);
