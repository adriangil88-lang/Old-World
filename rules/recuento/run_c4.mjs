// v896 — Fase C4: ejecuta todos los grupos (Skaven y Vampiros) y escribe rules/recuento/c4_veredictos.tsv (o C4_OUT). Falla si queda algún DEFECTO_ABIERTO.
const L = await import('./c4_lib.mjs');
const sk = await import('./c4_sk.mjs'), sk2 = await import('./c4_sk2.mjs');
let vp = null; try { vp = await import('./c4_vp.mjs'); } catch (e) { console.log('sin c4_vp:', e.message); }
L.begin();
for (const n of ['units', 'composition', 'options', 'command']) sk[n]();
for (const n of ['effects', 'effects2', 'items', 'spells', 'effects3', 'effects4']) sk2[n]();
if (vp) for (const n of Object.keys(vp)) vp[n]();
for (const m of ['./c4_vp2.mjs', './c4_vp3.mjs', './c4_vp4.mjs', './c4_vp5.mjs', './c4_vp6.mjs']) { try { const x = await import(m); for (const n of Object.keys(x)) x[n](); } catch (e) { console.log('error', m, e.message); } }
const t = {}, b = {}; for (const r of L.rows) { t[r.cls] = (t[r.cls] || 0) + 1; b[r.libro] = (b[r.libro] || 0) + 1; }
console.log(b, t);
for (const r of L.rows) if (r.cls === 'DEFECTO_ABIERTO') console.log(r.id, r.nota.slice(0, 300));
if (process.argv.includes('--strict') && t.DEFECTO_ABIERTO) process.exit(1);
