// v949 — oráculo 2: objetivos secretos del Matched Play Guide
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-objetivos-secretos', 'Matched Play Guide «Secret Objective Cards»', 'Los 12 objetivos secretos (Asesinato, Duelo de reyes, Cazador de bestias solo con troop type «monster», Dominio mágico, Calma, Plaga del mago, Mantén la línea, Corta su retirada midiendo desde la huella real, Estandartes, Potencia de fuego, Artillería, Cazarrecompensas) otorgan los PV del texto', () => { const r = run('objetivos.mjs'); ok(r.code === 0 && /156 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
