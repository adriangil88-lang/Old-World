// Oráculo 14 (v1013) — DEFINICIÓN de las reglas del motor que el Oráculo 12 no cubría (reglas de ejército, de unidad, de héroe y de objeto con nombre propio).
// Misma comprobación que el Oráculo 12 (números en ambos sentidos contra el cuerpo de la regla en el libro/FAQ), con DOS diferencias: (1) el glosario inglés→id es `glos14.json`
// (tabla declarada a mano: el oráculo demuestra que cada nombre existe como encabezado en los libros y que sus cifras cuadran; un nombre mal puesto sale como «sin encabezado localizado»);
// (2) el cuerpo se corta también en cualquier encabezado genérico «Título Con Mayúsculas» tras línea en blanco (BLEED=1), para no arrastrar la regla vecina.
process.env.ORC = '14'; process.env.BLEED = '1'; process.env.GLOSJSON = new URL('./glos14.json', import.meta.url).pathname;
await import('./reglas12.mjs');
