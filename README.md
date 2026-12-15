# adriisempere.github.io

Mi web: proyectos, trayectoria y laboratorio de seguridad. La portada es el plano de una fortaleza
abaluartada en el que cada proyecto es un edificio de la plaza.

Sin frameworks ni dependencias. Un programa de Node genera HTML estático y SVG, y GitHub Actions
lo publica en GitHub Pages con cada cambio en `main`.

## Desarrollo

```bash
npm run ver    # http://localhost:4321 (Node 20 o superior, sin instalar paquetes)
```

## Publicar

Cada cambio en `main` se publica solo en <https://adriisempere.github.io> con el flujo «Publicar web». Si el
repositorio volviera a ser privado, el flujo solo comprobaría que la web se construye.

## Contenido

- `contenido/sitio.mjs`: presentación, trayectoria y servicios.
- `contenido/laboratorio/`: un archivo por máquina resuelta (TryHackMe, Hack The Box, clase). Parte de `_plantilla.md`:
  cada una genera su página en `laboratorio/<nombre>/`. Con `publicar: no` se escribe sin publicarla. Sin banderas ni
  contraseñas, y las de clase solo con permiso del profesor.
- `contenido/proyectos/`: un archivo por proyecto. Parte de `_plantilla.md`; `orden` decide su posición y su letra
  en el plano.
- `estatico/capturas/`: capturas de los proyectos (las de Cuaderno usan datos de ejemplo).
- `estatico/cv.pdf`: si existe, aparece el botón para descargarlo. Se genera desde `cv/cv.html` con `cv/generar.sh`.

## Colores

La paleta («Acero») son las variables del principio de `src/estilos.css`. El relieve del fondo (`src/terreno.mjs`)
acepta sus propios colores y los demás tonos salen de esas variables, así que cambiar la paleta es tocar solo esos
valores, el `theme-color` y el favicon en `construir.mjs`, y regenerar `estatico/og.png`.

## Seguridad

- CSP con el hash del CSS y del JavaScript; ninguna petición a otros dominios.
- Todo el contenido se escapa al generar la página y los enlaces deben ser `https://`.
- Sin cookies ni analítica. La página se lee entera sin JavaScript.

## Fuentes tipográficas

[Grenze](estatico/fuentes/LICENCIA-Grenze.txt),
[Alegreya Sans](estatico/fuentes/LICENCIA-AlegreyaSans.txt) e
[IBM Plex Mono](estatico/fuentes/LICENCIA-IBMPlexMono.txt), con licencia SIL Open Font License.
