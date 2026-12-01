// v907 — Fase H2: ejecutor. Salida propia I_OUT. Uso: I_RESET=1 node h_run.mjs [--strict]
const L = await import('./i_lib.mjs'); L.begin();
const mods = ['i1_faq_core', 'i2_faq_fof', 'i3_faq_rh', 'i4_cathay', 'i5_moc', 'i6_sc', 'i7_na', 'i8_skirm', 'i9_terrain'];
for (const f of mods) { let m; try { m = await import('./' + f + '.mjs'); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e)) && !String(e).includes('i_lib')) { console.log('NO EXISTE', f); continue; } console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } if (m.run) m.run(); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 160));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || r.veredicto === 'DEFECTO_ABIERTO')) process.exit(1);
