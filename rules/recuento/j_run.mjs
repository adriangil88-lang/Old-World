// v908 — Fase H3: ejecutor. Salida propia J_OUT. Uso: J_RESET=1 node j_run.mjs [--strict]
const L = await import('./j_lib.mjs'); L.begin();
export const MODS = ['j1_modelo', 'j2_combate', 'j3_ui_ia'];
for (const f of MODS) { let m; try { m = await import('./' + f + '.mjs'); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e)) && !String(e).includes('j_lib')) { console.log('NO EXISTE', f); continue; } console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } if (m.run) m.run(); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 160));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente) || r.veredicto === 'DEFECTO_ABIERTO')) process.exit(1);
