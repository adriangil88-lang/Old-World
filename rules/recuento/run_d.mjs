// v902 — Fase D: ejecutor. Salida propia D_OUT (por omisión d_veredictos.tsv). Uso: D_RESET=1 node run_d.mjs [--strict]
const L = await import('./d_lib.mjs'); L.begin();
const mods = [['./d_items.mjs', ['items']], ['./d_spells.mjs', ['spells', 'lores']], ['./d_scen.mjs', ['scen', 'reglas']]];
for (const [f, fs] of mods) { let m; try { m = await import(f); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e)) && !String(e).includes('d_lib')) { console.log('NO EXISTE', f); continue; } console.log('NO CARGA', f, String(e).slice(0, 300)); continue; } for (const fn of fs) if (m[fn]) m[fn](); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || r.veredicto === 'DEFECTO_ABIERTO')) { console.log('STRICT: filas con motor:? o DEFECTO_ABIERTO'); process.exit(1); }
