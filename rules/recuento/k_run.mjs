// v909 — Fase H4: ejecutor. Salida propia K_OUT. Uso: K_RESET=1 node k_run.mjs [--strict]
const L = await import('./k_lib.mjs'); L.begin();
export const MODS = ['k1_champ', 'k2_sep_res', 'k3_charge', 'k4_ia'];
for (const f of MODS) { let m; try { m = await import('./' + f + '.mjs'); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e)) && !String(e).includes('k_lib') && !String(e).includes('k_h')) { console.log('NO EXISTE', f); continue; } console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } if (m.run) m.run(); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 200));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente) || r.veredicto === 'DEFECTO_ABIERTO')) process.exit(1);
