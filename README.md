# adriisempere.github.io

Mi web: proyectos, trayectoria y prácticas de seguridad. La portada es el plano de una fortaleza
abaluartada en el que cada proyecto es un edificio de la plaza.

Sin frameworks ni dependencias. Un programa de Node genera HTML estático y SVG, y GitHub Actions
lo publica en GitHub Pages con cada cambio en `main`.

## Desarrollo

```bash
npm run ver    # http://localhost:4321 (Node 20 o superior, sin instalar paquetes)
```

## Publicar

Con el repositorio privado, GitHub solo comprueba que la web se construye. Para publicarla:

1. Hazlo público.
2. En Settings → Pages, elige «GitHub Actions» como origen.
3. En Actions, ejecuta «Publicar web».

## Contenido

- `contenido/sitio.mjs`: presentación, trayectoria, prácticas y servicios.
- `contenido/proyectos/`: un archivo por proyecto. Parte de `_plantilla.md`.
- `estatico/cv.pdf`: si existe, aparece el botón para descargarlo.

## Seguridad

- CSP con el hash del CSS y del JavaScript; ninguna petición a otros dominios.
- Todo el contenido se escapa al generar la página y los enlaces deben ser `https://`.
- Sin cookies ni analítica. La página se lee entera sin JavaScript.

## Fuentes tipográficas

[Grenze](estatico/fuentes/LICENCIA-Grenze.txt) y
[Alegreya Sans](estatico/fuentes/LICENCIA-AlegreyaSans.txt), con licencia SIL Open Font License.
