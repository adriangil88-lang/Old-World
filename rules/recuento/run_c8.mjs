// v901 — Fase C8: ejecutor. Salida propia C8_OUT (por omisión c8_veredictos.tsv); cada fila se vuelca al TSV en cuanto se emite.
// Uso: C8_RESET=1 node run_c8.mjs [--strict]
const L = await import('./c8_lib.mjs'); L.begin();
const mods = [['./c8_bm1.mjs', ['general']], ['./c8_bm2.mjs', ['quickref']], ['./c8_ct1.mjs', ['units']], ['./c8_ct2.mjs', ['options', 'items']], ['./c8_ct3.mjs', ['rules']], ['./c8_dr1.mjs', ['terrain']], ['./c8_dr2.mjs', ['buildings']], ['./c8_dr3.mjs', ['movement']], ['./c8_dr4.mjs', ['linked']], ['./c8_dr5.mjs', ['jade', 'treasures']], ['./c8_dr6.mjs', ['units', 'options', 'rules', 'origins']], ['./c8_dr7.mjs', ['shores', 'tower', 'waystones']]];
for (const [f, fs] of mods) { let m; try { m = await import(f); } catch (e) { console.log('NO CARGA', f, String(e).slice(0, 200)); continue; } for (const fn of fs) if (m[fn]) m[fn](); }
const cnt = {}; for (const r of L.rows) cnt[r.cls] = (cnt[r.cls] || 0) + 1; console.log(L.rows.length, JSON.stringify(cnt));
const bad = L.rows.filter((r) => r.cls === 'DEFECTO_ABIERTO'); for (const r of bad) console.log('ABIERTO', r.id, r.clausula.slice(0, 90), '=>', r.nota.slice(-170));
if (process.argv.includes('--strict') && (bad.length || L.rows.some((r) => /:\?/.test(r.src + r.loc)))) process.exit(1);
