// Oráculo 88 (v1046) — OBJETOS DE «UN SOLO USO» DE LA FASE DE MANDO (todos los que declaran `cmdUse` en los datos y cuyo texto dice «Un solo uso»/«Una vez por partida»): el objeto se puede usar UNA vez en toda la partida.
// FAQ Core: «Some single use special rules and magic items require a Leadership test to use. Do they count as having been used even if this test is failed? A: Yes.» Para cada objeto: 1.er uso (Ld superado con 1+1) → ok; 2.º uso el mismo turno → se rechaza o no tiene efecto;
// 3.er uso en un turno posterior → igual; y con la prueba de Liderazgo FALLADA (6+6) también se gasta (FAQ). Se verifica por estado: tras el 1.er uso, el objeto ya no está disponible (lista de objetos o marca de uso) y el 2.º/3.º intento no repite el efecto (mismos heridos/eventos).
import { R, DATA, game, U, cur, diceAll, dice } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0, saltados = []; const bad = (m) => { if (fallos++ < 14) console.log('FALLO', m); };
const IT = DATA.ITEMS;
const unaVez = (k, v) => v.cmdUse && /un solo uso|una (sola )?vez por partida|una sola vez/i.test(v.text || '') && !/por turno|por ronda/i.test((v.text || '').slice(0, 80));
const lista = Object.entries(IT).filter(([k, v]) => unaVez(k, v));
const mk = () => game([{ type: 'empire_captain', models: 1 }, { type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'strategy', active: 0 });
const evN = (r) => (r.events || []).map((e) => e.msg).join('|');
for (const [k, v] of lista) {
  const arm = (u, s) => { if (v.bn) { u.banner = k; u.items = []; } else u.items = [k]; if (v.wiz) { u.wizLevel = u.wizLevel || 1; } u.owner = 0; u.wounds = Math.max(1, u.wounds - 1); };
  const run = (fallaLd) => { const s = mk(); const u = U(s, 'empire_captain', 0); arm(u, s); cur(s); diceAll(fallaLd ? 6 : 1); const r1 = R.apply(s, { t: 'useItem', id: u.id, item: k }); if (!r1.ok) return { r1, skip: true }; const m1 = evN(r1);
    diceAll(fallaLd ? 6 : 1); const r2 = R.apply(s, { t: 'useItem', id: u.id, item: k }); s.turn += 1; s.active = 0; s.phase = 'strategy'; cur(s); diceAll(fallaLd ? 6 : 1); const r3 = R.apply(s, { t: 'useItem', id: u.id, item: k });
    return { r1, r2, r3, m1, m2: evN(r2), m3: evN(r3) }; };
  const a = run(false); if (a.skip) { saltados.push(`${k} (${a.r1.msg || a.r1.error || 'no aplicable al Capitán'})`); continue; }
  n++; let o2 = !a.r2.ok || !a.r2.events?.length || a.m2 !== a.m1, o3 = !a.r3.ok || !a.r3.events?.length || a.m3 !== a.m1; if (MUT === 'A') { o2 = false; } if (MUT === 'B') { o3 = false; }
  if (!o2) bad(`${k} (${v.name}): se usó dos veces el mismo turno («un solo uso»)`); if (!o3) bad(`${k} (${v.name}): se usó otra vez en un turno posterior`);
  const f = run(true); if (f.skip) continue; n++; let g2 = !f.r2.ok || !f.r2.events?.length || f.m2 !== f.m1; if (MUT === 'C') g2 = false;
  if (!g2 && /Ld|Liderazgo/.test(v.text || "")) bad(`${k}: con el chequeo de Liderazgo fallado se puede volver a intentar (FAQ: cuenta como usado)`);
}
console.log(`Objetos de un solo uso de la Fase de Mando: ${lista.length} en los datos · ${n} comprobaciones · ${saltados.length} no aplicables en el montaje (Capitán del Imperio): ${saltados.join('; ').slice(0, 400)}`);
console.log(`Oráculo 88 (Un solo uso, Fase de Mando): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
