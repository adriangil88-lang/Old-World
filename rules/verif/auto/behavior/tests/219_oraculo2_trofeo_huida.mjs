// v949 — oráculo 2: trofeo por alcanzar a una unidad en huida
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-trofeo-huida', 'Core p.200 «Trophies Of War»', 'El estandarte de una unidad en huida alcanzada (carga, contacto accidental o persecución) se captura (+50 PV); huir fuera de la mesa o morir a disparos no lo captura', () => { const r = run('trofeos2.mjs'); ok(r.code === 0 && /11 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
