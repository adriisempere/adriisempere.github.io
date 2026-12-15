---
titulo: RootMe
plataforma: TryHackMe
nivel: Introductorio
resumen: Un formulario de subida de ficheros sin control da una consola en el servidor, y un intérprete de Python con SUID da root.
cadena: Rutas no enlazadas > Subida de ficheros > Sesión como www-data > Python con SUID > root
tecnicas: Subida de ficheros, SUID, Enumeración web
herramientas: Nmap, find
orden: 1
---
## Objetivo

Obtener acceso a la máquina y llegar a root, explicando qué mala configuración permite cada paso. Es una sala introductoria de TryHackMe, hecha en su laboratorio.

## Reconocimiento

Un escaneo de puertos con Nmap muestra SSH en el 22 y HTTP en el 80.

```bash
$ nmap -sV IP_DE_LA_MAQUINA -oN nmap.txt
```

## Descubrimiento web

La portada no enlaza a nada útil, pero eso no significa que no haya más. Al enumerar rutas aparecen dos que no estaban enlazadas desde ningún sitio: un **panel de subida de ficheros** y la **carpeta donde se guarda lo subido**.

> Una ruta que nadie enlaza no está protegida: solo está sin anunciar. Las rutas sin enlazar se encuentran enumerando.

## Acceso inicial

El formulario no controla bien lo que se sube, y la carpeta de destino es una que el servidor web ejecuta. Combinadas, esas dos cosas permiten que un fichero subido se ejecute en el servidor. El resultado es una sesión como el usuario del servicio web, con pocos permisos.

## Escalada de privilegios

Con la sesión abierta se enumera el sistema. Una de las comprobaciones habituales es buscar los ficheros con el bit SUID, que se ejecutan con los permisos de su propietario y no de quien los lanza:

```bash
$ find / -type f -perm -4000 -print 2>/dev/null
```

Entre ellos aparece el **intérprete de Python, propiedad de root y con SUID**. Un intérprete permite ejecutar código arbitrario, y si lo hace con los permisos de root, el resultado es una consola de root.

Encontrar un SUID no equivale por sí solo a una vulnerabilidad: hay que saber qué binario es y qué hace. Aquí está claro, porque un intérprete nunca debería tener ese bit.

## Hallazgos

| Hallazgo | Gravedad | Corrección |
| --- | --- | --- |
| Subida de ficheros sin validar, en una carpeta que el servidor ejecuta | Crítica | Validar el contenido y guardar fuera de lo que se ejecuta |
| Intérprete de Python con SUID y propiedad de root | Crítica | Quitar el bit SUID |
| Panel de subida accesible sin autenticación | Media | Exigir autenticación y limitar el acceso |

## Corrección

- **Controlar las subidas.** Comprobar el tipo real del fichero, no solo la extensión, renombrarlo y guardarlo en una carpeta en la que el servidor no ejecute nada.
- **Quitar el SUID a lo que no lo necesite.** Es una línea:

```bash
$ chmod u-s RUTA_DEL_BINARIO
```

- **Mínimo privilegio** para el servicio web, y un inventario periódico de binarios con SUID para detectar los que sobran.

## Qué vería un defensor

- Un fichero nuevo y de tipo inesperado en la carpeta de subidas. La monitorización de integridad de ficheros de Wazuh lo avisa en cuanto aparece.
- El usuario del servidor web lanzando una consola o un intérprete.
- Un binario con SUID que no estaba en el inventario anterior.

## Lo aprendido

- Un intérprete nunca debería tener SUID.
- Un formulario de subida necesita validar el contenido y guardar los ficheros fuera de la zona que se ejecuta.
- Encontrar un SUID es solo el principio: lo importante es entender qué binario es y por qué lo tiene.
