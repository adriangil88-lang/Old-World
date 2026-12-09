# Figuras 3D que NO son las miniaturas originales

## A. Procedurales propias (v435, hechas con cajas/esferas/conos; sustituyen al modelo genérico)
Arachnarok (arachnarok), Jinetes de araña (spider_riders), Squig Hoppers (squig_hoppers), Harpías (bm_harpies), Barco (he_ship), Merwyrm (he_merwyrm), Manadas silvanas: gatos/jabalíes/osos (we_pack_cats/boars/bears y _sk), Sanguinarios (dm_bloodletters), Thrall (vc_thrall), Señor del Terror y Maestro oscuros a pie (de_dreadlord, de_master), Gran Vidente (sk_greyseer), Ishaya, Tejedor de Tormentas, carros y mantícoras de elfos oscuros, Caldero de Sangre, Trono de Sangre, Carro Exaltado, Santuario Sangriento, Hechiceras en Pegaso, Terrorgheist y Vargheists (murciélagos), Lobos de Piel (lobos), Necroserpientes, Medusa Sangrienta y Leñadores Chracios.
En la ficha de la unidad aparece "⚠ Figura procedural aproximada".

## B. Procedurales genéricas (sin figura propia; aspecto aceptable)
br_elisse, dw_engineer, dw_sapper, he_ishaya, he_stormweaver, he_stormweaver_uni, goods_cart, de_dreadlord_chariot, de_master_chariot, de_dreadlord_manticore, gob_oddgit*, ng_warboss*, ng_bigboss* (*usan la malla de su base por alias).

## C. Mallas reales con alias (comparten malla con otra unidad)
Heraldos de Slaanesh nv1/nv2 (a pie y en corcel), jefes goblin nocturnos y Chamán Oddgit, y las variantes definidas en FIG_ALIAS (data.js).

El resto de unidades (≈626 de 660) usa la miniatura original del mod. Para sustituir cualquiera de A/B por la real hace falta el .7z con su malla y textura.


v477: Carnosaurios (Sangrevieja y Cicatrices) y Cuidador Skink pasan a usar la miniatura original del mod (paquetes Unity de los .7z antiguos; xp_lm.json). Hombres Lagarto: 28 de 28 unidades con figura original (los dos Carnosaurios comparten las dos mallas del mod: la grande para el Sangrevieja y la oscura para el Cicatrices; el mod no distingue cuál es cuál).

v843p: br_prophetess_uni pasa a figura del mod (JSON 2426103195); br_damsel_uni la toma prestada. Siguen procedurales: manadas silvanas (gatos/jabalíes/osos) y Cuidador de Bestias, Ishaya, Tejedor de Tormentas en Unicornio, Leones de Guerra, Mago Proscrito a caballo, carro de mercancías, mercenarios errantes y carro de equipaje de Hombres Bestia (los JSON de los 164 mods entregados no los traen). Ver rules/VERIFICACION.md «v843p».

v914 (otros mods de TTS): Arachnarok (arachnarok, mod 2428746683 «Skitterstrand Arachnarok»), Saltagarrapatos (squig_hoppers, mod 3352713596), Carruaje Negro (vc_blackcoach, mod 3477087013) y Engendros del Caos (woc_spawn y sus variantes de dios, mod 3477087013) pasan a figura con malla y textura reales. Herramienta: tools/v843k/otros_mods.py. Prueba visual: rules/verif/ui/figuras_otros_mods.mjs (por HTTP con window.__TOW_GL).
Siguen sin malla en ningún mod disponible: Jinetes de Araña, Arpías, Merwyrm, Vargheists, Sanguinarios (la malla del mod 2430383879 es solo la peana; la figura va en un paquete Unity no descargado), manadas silvanas, carros de los Elfos Oscuros, etc.

v914b (búsqueda en más mods de TTS, 2026-12-08): se consultó la API pública de Steam (GetPublishedFileDetails) y se descargaron los mods del «Warhammer Armies Project»: Elfos Oscuros 2959034011 (111 paquetes Unity animados), Hombres Bestia 2944179483, Condes Vampiro 2718205112/2718171474 y 2236117051. Resultado:
- Elfos Oscuros: las figuras (mantícoras, carros, Pegaso Oscuro, Caldero de Sangre…) son mallas con esqueleto (SkinnedMeshRenderer) y las texturas van en un segundo paquete. tools/v843k/wap_fig.py ya las extrae en pose de reposo con textura, pero la pose es la de «T» (alas alzadas, armas sueltas) y no se ve bien en la mesa: NO integradas.
- Hombres Bestia: «Harp» es un arpa musical, no una arpía. Engendros del Caos: mismas mallas ya integradas.
- Condes Vampiro: «Fell Bat» y «Terrorgeist» son paquetes Unity; no son Vargheists. Sin integrar.
Siguen sin figura propia en ningún mod accesible: Jinetes de Araña, Arpías, Merwyrm, Vargheists, Sanguinarios, manadas silvanas y carros/mantícoras de Elfos Oscuros (hasta resolver la pose).

v930 (2026-12-09): Carro Enano (de Minero) (dw_cart_miner) toma prestada la figura real del Carro de Bugman (mismo mod 3690182205, mismo perfil). Quedan 13 procedurales: carro de mercancías, 6 manadas silvanas (felinos, jabalíes y osos, normales y de Kurnous), Necroserpientes, Lobos de Piel (solo hay una ficha plana 2D en un mod de AoS), Compañía del Barco, Leñadores Chracios y los dos Tejedores de Tormentas. Búsqueda por nombre de figura en 922 mods descargados y nuevas consultas al Workshop: sin mallas utilizables.

## v931 — modelos procedurales mejorados
Cuadrúpedos (lobos, felinos, jabalíes, osos y variantes Kurnous) rehechos con pecho/grupa, cuello, cabeza con hocico y ojos, orejas por especie, patas de dos tramos con zarpas, colmillos (jabalí), cerdas, rayas (felino) y cola propia. Serpiente: cuerpo continuo ondulante con vientre claro, cabeza con mandíbula, lengua y cresta. Barco: casco de tablones afinado, proa/popa curvas, mástil, verga, vela, jarcias, escudos y remos.

### v931 — auditoría de renderizado
Informe completo en tools/audit/auditoria_render_unidades.csv. Correcciones: Lanzavirotes Goblin (usaba la máquina con servidores enanos → ahora procedural con servidores goblin; el mod solo trae un figurín plano de la Spear Chukka), Cañón Órgano de los Príncipes Fronterizos (servidores enanos → Helblaster imperial), Carro de Gélidos élfico (carro del Caos → procedural élfico), Lobos de Piel (modelo de troll → lobo procedural). «Compañía del Barco» y Tejedor de Tormentas a pie conservan la miniatura real de Guardia Marina/Mago.
