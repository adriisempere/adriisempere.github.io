---
titulo: Ignite
plataforma: TryHackMe
nivel: Introductorio
resumen: Ejecución remota de comandos sin iniciar sesión en un gestor de contenidos y una contraseña de base de datos reutilizada por root.
cadena: Fuel CMS 1.4.1 > Ejecución remota sin autenticación > Sesión como www-data > Contraseña en la configuración > root
tecnicas: Ejecución remota, Contraseñas reutilizadas, Secretos en ficheros
herramientas: Nmap
orden: 2
---
## Objetivo

Conseguir acceso a la máquina desde fuera y llegar a root, documentando el fallo de cada paso. Es una sala de nivel introductorio, hecha en el laboratorio de TryHackMe.

## Reconocimiento

Un escaneo con detección de versiones muestra un servicio web en el puerto 80. En la propia página se identifica el gestor de contenidos: **Fuel CMS 1.4.1**.

```bash
$ nmap -sV IP_DE_LA_MAQUINA -oN nmap.txt
```

Como en otras salas, el dato clave es una versión concreta, porque permite comprobar si tiene fallos conocidos.

## Acceso inicial

Esa versión tiene una vulnerabilidad pública, **CVE-2018-16763**, que permite ejecutar comandos en el servidor **sin iniciar sesión**. Es el peor tipo de fallo para una aplicación expuesta: no hace falta ninguna credencial.

Con ella se consigue una sesión como `www-data`, el usuario con el que corre el servidor web. Tiene pocos permisos, pero ya está dentro de la máquina.

## Escalada de privilegios

Desde esa cuenta se buscan secretos en los ficheros de la aplicación. El fichero de configuración de la base de datos guarda el usuario y la contraseña **en texto plano**, y es legible para el usuario del servidor web, como tiene que ser para que la aplicación funcione.

Esa misma contraseña es la de la cuenta `root`. Al cambiar de usuario con `su -` se pide la contraseña de la cuenta de destino, así que basta con probarla.

> `su -` pide la contraseña de la cuenta a la que se cambia; `sudo` suele pedir la del usuario que lo invoca y depende de lo que se le haya permitido. Por eso reutilizar la contraseña de root en un servicio es tan grave.

## Hallazgos

| Hallazgo | Gravedad | Corrección |
| --- | --- | --- |
| Fuel CMS 1.4.1 con ejecución remota sin autenticación (CVE-2018-16763) | Crítica | Actualizar a una versión corregida |
| Contraseña de root reutilizada en la base de datos | Crítica | Una contraseña distinta para cada servicio |
| Credenciales en texto plano en un fichero legible por el servidor web | Media | Permisos restrictivos y secretos fuera de la web |
| La web anuncia su versión exacta | Baja | Ocultar versiones y mensajes de la aplicación |

## Corrección

- **Actualizar Fuel CMS** y vigilar las versiones de todo lo que esté expuesto a internet.
- **No reutilizar contraseñas.** La de la base de datos no puede servir para ninguna cuenta del sistema.
- **Proteger la configuración.** El fichero de credenciales debería ser legible solo por quien lo necesita:

```bash
$ chown root:www-data config.php
$ chmod 640 config.php
```

- **Dar menos pistas.** Una página que muestra su versión ahorra trabajo a quien la ataca.

## Qué vería un defensor

- Peticiones al servidor web con código en los parámetros, difíciles de confundir con tráfico normal.
- Un proceso del servidor web lanzando una consola. Una regla de monitorización de procesos lo marcaría enseguida.
- Un cambio de usuario a root desde una sesión que no es de administración.

## Lo aprendido

- La reutilización de contraseñas es uno de los fallos más habituales y más peligrosos.
- Los ficheros de configuración guardan secretos: hay que tratarlos como tales.
- Revisar las versiones instaladas es una parte básica de cualquier auditoría.
