# Auditoría de figuras (v935)
- `python3 -I tools/auditoria/audit_meshes.py` → `rules/AUDITORIA_MALLAS.tsv` (triángulos, fragmentos, degenerados, proporciones, avisos por figura).
- `python3 -I tools/auditoria/sheets.py` → `/tmp/hoja_NN.png`: todas las figuras con su FRENTE declarado en `FRONT_TABLE` hacia ARRIBA (vista cenital) o hacia la DERECHA (vista lateral, figuras altas). Si la cabeza/jinete/boca del arma no apunta hacia arriba/derecha, el yaw de la tabla está mal.
- Convención (gl3d.js): frente nativo de la malla = −yaw; +z del modelo = 0 rad, +x = +90°.
