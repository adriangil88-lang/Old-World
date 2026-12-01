// v898 — Fase C6: ejecuta los grupos de aj_dwarfs2 (AD-), aj_empire2 (AE-) y aj_highelves (AH-) y escribe rules/recuento/c6_veredictos.tsv (o C6_OUT). Con --strict falla si queda algún DEFECTO_ABIERTO.
const L = await import('./c6_lib.mjs');
L.begin();
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
for (const m of ['./c6_ad.mjs', './c6_ad2.mjs', './c6_ad3.mjs', './c6_ad4.mjs', './c6_ad5.mjs', './c6_ad6.mjs', './c6_ad7.mjs', './c6_ae.mjs', './c6_ae2.mjs', './c6_ae3.mjs', './c6_ae4.mjs', './c6_ae5.mjs', './c6_ae6.mjs', './c6_ae7.mjs', './c6_ah.mjs', './c6_ah2.mjs', './c6_ah3.mjs', './c6_ah4.mjs', './c6_ah5.mjs']) { if (only.length && !only.some((o) => m.includes(o))) continue; let x; try { x = await import(m); } catch (e) { if (String(e.code) === 'ERR_MODULE_NOT_FOUND' && !String(e.message).includes('c6_lib') && !String(e.message).includes('c4_') && !String(e.message).includes('c3_')) { console.log('sin módulo', m); continue; } throw e; } for (const n of Object.keys(x)) if (typeof x[n] === 'function') x[n](); }
const t = {}, b = {}; for (const r of L.rows) { t[r.cls] = (t[r.cls] || 0) + 1; b[r.libro] = (b[r.libro] || 0) + 1; }
console.log(b, t);
for (const r of L.rows) if (r.cls === 'DEFECTO_ABIERTO') console.log(r.id, r.clausula.slice(0, 90), '=>', r.nota.slice(-230));
if (process.argv.includes('--strict') && t.DEFECTO_ABIERTO) process.exit(1);
