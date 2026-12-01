// v911 — Fase H6: ejecutor. Salida M_OUT (por omisión m_veredictos.tsv). Uso: M_RESET=1 node m_run.mjs [--strict]
const L = await import('./m_lib.mjs'); L.begin();
export const MODS = ['m1_h6', 'm2_h6', 'm3_h6'];
for (const f of MODS) { let m; try { m = await import('./' + f + '.mjs'); } catch (e) { console.log('NO CARGA', f, String(e).slice(0, 400)); continue; } if (m.run) m.run(); }
const cnt = {}; for (const r of L.rows) { const k = r.categoria + ' ' + r.veredicto; cnt[k] = (cnt[k] || 0) + 1; } console.log(L.rows.length, JSON.stringify(cnt));
for (const r of L.rows) if (r.veredicto === 'DEFECTO_ABIERTO') console.log(r.id, r.entrada.slice(0, 90), '|', r.nota.slice(0, 200));
if (process.argv.includes('--strict') && L.rows.some((r) => /:\?$/.test(r.motor) || /:\?$/.test(r.fuente) || r.veredicto === 'DEFECTO_ABIERTO')) process.exit(1);
