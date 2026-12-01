// v910 — Fase H5: ejecutor. Salida propia L_OUT. Uso: L_RESET=1 node l_run.mjs [--strict]
const L = await import('./l_lib.mjs'); L.begin();
export const MODS = ['l1_h5', 'l2_h5', 'l3_h5', 'l4_h5', 'l5_h5', 'l6_h5', 'l7_h5'];
for (const f of MODS) { let m; try { m = await import('./' + f + '.mjs'); } catch (e) { console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } if (m.run) m.run(); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 200));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente) || r.veredicto === 'DEFECTO_ABIERTO')) process.exit(1);
