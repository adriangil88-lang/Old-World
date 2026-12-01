// v899 — Fase C6b: vuelca rules/recuento/c6b_veredictos.tsv (salida propia C6B_OUT; nunca pisa otros TSV). Uso: node run_c6b.mjs [--strict]
process.env.C6B_RESET = process.env.C6B_RESET ?? '1';
const L = await import('./c6b_lib.mjs'); L.begin();
await (await import('./c6b_all.mjs')).runAll();
const cnt = {}; for (const r of L.rows) cnt[r.cls] = (cnt[r.cls] || 0) + 1;
console.log(L.OUT, L.rows.length, JSON.stringify(cnt));
if (process.argv.includes('--strict') && (cnt.DEFECTO_ABIERTO || 0) > 0) { for (const r of L.rows.filter((x) => x.cls === 'DEFECTO_ABIERTO')) console.log(r.id, r.nota.slice(-200)); process.exit(1); }
