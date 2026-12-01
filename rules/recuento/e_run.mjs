// v903 — Fase E: ejecutor. Salida propia E_OUT (por omisión e_veredictos.tsv). Uso: E_RESET=1 node e_run.mjs [--strict]
const L = await import('./e_lib.mjs'); L.begin();
const mods = [['./e_mpg1.mjs', ['tabla', 'vp']], ['./e_lists.mjs', ['listas', 'renegados']], ['./e_scen.mjs', ['koth', 'fin', 'sec', 'mapas']], ['./e_comp.mjs', ['comp']], ['./e2_feat.mjs', ['feat']], ['./e2_core.mjs', ['coreMuster', 'coreMerc', 'coreAllies', 'coreReg']], ['./e2_faq.mjs', ['faq']]];
for (const [f, fs] of mods) { let m; try { m = await import(f); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e)) && !String(e).includes('e_lib')) { console.log('NO EXISTE', f); continue; } console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } for (const fn of fs) if (m[fn]) m[fn](); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 160));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || r.veredicto === 'DEFECTO_ABIERTO')) { console.log('STRICT: filas con motor:? o DEFECTO_ABIERTO'); process.exit(1); }
