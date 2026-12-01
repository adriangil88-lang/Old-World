// v899 — Fase C6b: ejecuta todas las sondas (en este orden fijo: los ids CB-001… dependen de él).
export const runAll = async () => {
  (await import('./c6b_a.mjs')).zones();
  (await import('./c6b_b.mjs')).turns();
  const c = await import('./c6b_c.mjs'); c.merwyrm(); c.warlions();
  (await import('./c6b_e.mjs')).flame();
  (await import('./c6b_f.mjs')).queue();
};
