// v881 — Fase B3 (tramo 7): lectura profunda; correcciones (rules/RECUENTO_CIEGO.md «Fase B3 (v881)»)
import { T, ok } from '../lib3.mjs';
import fs from 'node:fs';
const rules = fs.readFileSync(new URL('../../../../../app/js/rules.js', import.meta.url), 'utf8');
const main = fs.readFileSync(new URL('../../../../../app/js/main.js', import.meta.url), 'utf8');

T('v881-vacilacion-persecucion-trasera', 'FAQ FoF p.15 (Runa de Vacilación)', 'La Runa de Vacilación también se aplica cuando la persecución alcanza por la retaguardia a una unidad que huye en buen orden', () => {
  ok(/u\.pursuitCatch = null/.test(rules), 'se reinicia pursuitCatch');
  ok(/w\.pursuitCatch = t\.id/.test(rules), 'se marca al alcanzar en persecución');
  ok(/u\.chargeSide === 'front' \|\| u\.pursuitCatch === e\.id/.test(rules), 'attackProfile usa pursuitCatch');
});

T('v881-nominaciones-previas-nombres-distintos', 'Core p.19 / FoF p.19 Atrincheramiento', 'Las opciones de nominación con el mismo nombre se distinguen con ordinal', () => {
  ok(/const pnOpts = \(s, p\) =>/.test(rules) && /\(\$\{\(cnt\[x\.label\]/.test(rules), 'pnOpts numera repetidos');
});

T('v881-modal-nominacion-abre-y-cierra', 'main.js', 'El modal de nominaciones se abre aunque el espectador ya esté listo y se cierra con {wait}', () => {
  ok(/s\.nomPick != null && s\.phase !== 'over' && !G\.aiBusy/.test(main), 'condición de apertura sin interactive()');
  ok(/if \(r\.ok \|\| r\.wait\) \{ UI\.nomOpen = false; closeModal\(\); \}/.test(main), 'cierre con ok o wait');
});
