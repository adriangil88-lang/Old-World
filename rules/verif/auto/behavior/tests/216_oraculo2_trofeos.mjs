// v947 — oráculo 2: trofeos de guerra y Portaestandarte de batalla
import { execFileSync } from 'node:child_process';
import { T, ok } from '../lib.mjs';
const run = (f) => { try { return { out: execFileSync('node', [new URL('../../../oraculo2/' + f, import.meta.url).pathname], { encoding: 'utf8', timeout: 240000 }), code: 0 }; } catch (e) { return { out: String(e.stdout || e.message), code: e.status ?? 1 }; } };
T('oraculo2-trofeos-bsb', 'Core p.200 y p.286 (Trofeos de guerra)', 'estandarte capturado solo al destruir en combate (no por disparos), +50 PV; Portaestandarte de batalla muerto o huyendo +50 PV', () => { const r = run('trofeos.mjs'); ok(r.code === 0 && /Trofeos y Portaestandarte: 6 comprobaciones, 0 fallos/.test(r.out), r.out.slice(-500)); });
