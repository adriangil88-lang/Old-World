// v956 — «Reclaim the Tower» (Battle March, escenario): mapa, ocupante descontento (D6, combate, Mago dudoso), estructura reutilizada y +100 PV; oráculo 2 (reclaim.mjs)
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || '') + String(e.stderr || ''), code: e.status || 1 }; } };
T('reclaim-tower-oraculo2', 'Battle March scenario «Reclaim the Tower» (PDF, 3 págs.)', 'Mapa 44"x30", zonas A/B de 36,5"x7,5", torre central, 5 rondas, ocupante descontento (tabla D6, perfiles, combate inmediato, Mago dudoso), cualquier tamaño de unidad, +100 PV, defensor despliega primero', () => { const r = run('reclaim.mjs'); ok(r.code === 0 && /Reclaim the Tower: \d+ comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
