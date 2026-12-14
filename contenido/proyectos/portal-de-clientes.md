---
titulo: Portal de clientes de Ofiseg
resumen: Formulario público y zona privada con doble factor para informes e incidencias. Proyecto académico.
estado: obras
fecha: 2026-11-30
orden: 2
tecnologias: PHP, Nginx, MariaDB, Docker
---
- PHP sin framework, con Nginx y MariaDB en Docker Compose.
- Segundo factor obligatorio y un mismo contador de bloqueo para contraseña y código.
- Los identificadores de sesión se guardan como hash.
- Incluye inventario de componentes (SBOM) y configuración para Wazuh.
- En pruebas locales, todavía sin publicar.
