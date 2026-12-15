---
titulo: BountyHacker
plataforma: TryHackMe
nivel: Introductorio
resumen: Un FTP que deja entrar sin credenciales filtra el nombre de una cuenta, y un sudo sobre tar abre la puerta a root.
cadena: FTP anónimo > Nombre de usuario en un fichero > Acceso por SSH > sudo sobre tar > root
tecnicas: FTP anónimo, sudo, GTFOBins
herramientas: Cliente FTP, SSH, GTFOBins
orden: 4
---
## Objetivo

Llegar a root partiendo de un servicio expuesto y explicar qué configuración lo permite. Es una sala de nivel introductorio de TryHackMe, hecha en su laboratorio.

## Acceso anónimo

El servidor FTP permite entrar sin credenciales. Dentro hay un fichero con una lista de tareas **firmada por un usuario concreto**, y esa firma da el nombre de una cuenta real del sistema.

Es un buen ejemplo de fuga de información: nada de lo que hay en el FTP parece peligroso por separado, pero el nombre de una cuenta es justo lo que se necesita para el siguiente paso.

## Acceso inicial

Con ese nombre se entra por SSH. En el laboratorio la sala facilita lo necesario para ello; en una auditoría real, las credenciales habría que conseguirlas por una vía autorizada y acordada con el cliente.

## Escalada de privilegios

Lo primero, ver qué puede ejecutar el usuario con sudo:

```bash
$ sudo -l
```

La cuenta puede ejecutar **tar** como root. Es un programa que parece inofensivo, pero tiene opciones que permiten lanzar otros comandos durante su ejecución, de modo que se puede obtener una consola de root. GTFOBins documenta este caso.

> Un intento con vim fue rechazado por la política de sudo. Eso demuestra que la regla estaba limitada a un binario concreto, y que hay que probar y revisar cada binario permitido, no solo los más conocidos.

## Hallazgos

| Hallazgo | Gravedad | Corrección |
| --- | --- | --- |
| FTP con acceso anónimo que expone información interna | Alta | Desactivar el acceso anónimo |
| Nombre de una cuenta real en un fichero público | Media | No dejar identificadores internos en recursos públicos |
| sudo sin contraseña sobre tar | Alta | Quitar la regla o acotarla a comandos que no ejecuten otros programas |

## Corrección

- **Desactivar el FTP anónimo.** En vsftpd es una directiva:

```ini
anonymous_enable=NO
```

- **No permitir sudo sobre binarios que puedan ejecutar comandos.** Antes de dar una regla conviene comprobarla en GTFOBins.
- **Mínimo privilegio** y revisión periódica de las reglas de sudo de cada cuenta.

## Qué vería un defensor

- Una sesión FTP anónima, que el propio servidor registra.
- Un acceso SSH poco después, con una cuenta que no suele conectarse desde esa dirección.
- Un registro de sudo con tar ejecutado como root y opciones poco habituales.

## Lo aprendido

- El FTP anónimo expone información interna y debería estar desactivado.
- Revisar qué binarios se pueden ejecutar con sudo es obligatorio en una auditoría.
- GTFOBins sirve para saber qué programas comunes permiten escapar a una consola.
