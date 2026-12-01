// v897 — Fase C5: ejecuta los grupos de aj_beasts2 (AB-), aj_bretonnia (AR-) y aj_chaos2 (AC-) y escribe rules/recuento/c5_veredictos.tsv (o C5_OUT). Con --strict falla si queda algún DEFECTO_ABIERTO.
const L = await import('./c5_lib.mjs');
L.begin();
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
for (const m of ['./c5_ab.mjs', './c5_ar.mjs', './c5_ac.mjs']) { if (only.length && !only.some((o) => m.includes(o))) continue; let x; try { x = await import(m); } catch (e) { if (/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e.code || e.message)) && !String(e.message).includes('c5_')) { console.log('error', m, e.message); continue; } if (String(e.code) === 'ERR_MODULE_NOT_FOUND') { console.log('sin módulo', m); continue; } throw e; } for (const n of Object.keys(x)) if (typeof x[n] === 'function') x[n](); }
const t = {}, b = {}; for (const r of L.rows) { t[r.cls] = (t[r.cls] || 0) + 1; b[r.libro] = (b[r.libro] || 0) + 1; }
console.log(b, t);
for (const r of L.rows) if (r.cls === 'DEFECTO_ABIERTO') console.log(r.id, r.clausula.slice(0, 90), '=>', r.nota.slice(-230));
if (process.argv.includes('--strict') && t.DEFECTO_ABIERTO) process.exit(1);
