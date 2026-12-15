---
titulo: Simple CTF
plataforma: TryHackMe
nivel: Introductorio
resumen: De una inyección SQL en un gestor de contenidos hasta root, pasando por una contraseña débil y un sudo demasiado permisivo.
cadena: CMS desactualizado > Inyección SQL > Contraseña débil en SSH > sudo sobre un editor > root
tecnicas: Inyección SQL, Fuerza bruta, sudo
herramientas: Nmap, sqlmap, Hydra, GTFOBins
orden: 3
---
## Objetivo

Entrar en la máquina desde fuera y llegar a root, anotando qué fallo permite cada paso y cómo se corregiría. La sala es de nivel introductorio y todo el trabajo se hace dentro del laboratorio de TryHackMe.

## Reconocimiento

Un escaneo de puertos con detección de versiones muestra tres servicios: FTP, una web y SSH escuchando en el puerto 2222 en lugar del 22. La web corre **CMS Made Simple 2.2.8**. FTP también se revisa, pero la pista útil es la versión del CMS.

```bash
$ nmap -sV -p- --open IP_DE_LA_MAQUINA -oN nmap.txt
```

La versión es lo que importa: encontrar un servicio con versión concreta permite buscar si tiene vulnerabilidades conocidas, que es mucho más rápido que buscar un fallo nuevo.

## Acceso inicial

CMS Made Simple 2.2.8 tiene una inyección SQL conocida, **CVE-2019-9053**. Es una inyección ciega: la aplicación no devuelve los datos directamente y hay que deducirlos por cómo responde.

1. Primero se prueba con sqlmap contra el parámetro afectado.
2. Después se usa un script público de ese CVE, adaptado a la sala. Extrae el nombre de usuario, un correo y el hash de la contraseña.
3. El hash no se puede descifrar con lo que trae el script.

Con el nombre de usuario ya conocido, se lanza un ataque de diccionario con Hydra contra el SSH del puerto 2222, con un diccionario estándar. La contraseña es débil y cae. Con ella se entra por SSH como un usuario normal.

> Mover SSH a un puerto no estándar no lo protege: un escaneo completo lo encuentra igual. Reduce el ruido de los robots, pero no sustituye a una buena contraseña ni a un límite de intentos.

## Escalada de privilegios

Lo primero tras entrar es mirar qué puede ejecutar el usuario con sudo:

```bash
$ sudo -l
```

El usuario puede ejecutar **vim** como root sin contraseña. Un editor no es un programa inocente en este contexto: permite lanzar comandos desde dentro, así que ejecutarlo como root equivale a tener una consola de root. GTFOBins recoge este caso y otros muchos binarios comunes que sirven para lo mismo.

## Hallazgos

| Hallazgo | Gravedad | Corrección |
| --- | --- | --- |
| CMS Made Simple 2.2.8 con inyección SQL (CVE-2019-9053) | Crítica | Actualizar a una versión corregida |
| Contraseña débil en una cuenta con acceso SSH | Alta | Contraseñas robustas y bloqueo de intentos |
| sudo sin contraseña sobre un editor | Alta | Permitir solo comandos concretos que no ejecuten otros programas |
| SSH en un puerto no estándar como única medida | Baja | Mantenerlo si se quiere, pero con controles reales |

## Corrección

- **Parchear el CMS.** Es el punto de entrada de toda la cadena.
- **Limitar los intentos de acceso.** Con fail2ban, por ejemplo, unos pocos fallos bloquean la dirección durante un tiempo:

```ini
[sshd]
enabled  = true
port     = 2222
maxretry = 5
bantime  = 1h
```

- **Preferir claves SSH** y desactivar la contraseña cuando se pueda.
- **Revisar sudo.** Reglas mínimas y concretas, y nunca editores ni intérpretes completos. Conviene repasar `sudo -l` de cada cuenta de forma periódica.

## Qué vería un defensor

- Muchos intentos fallidos de autenticación SSH seguidos desde una misma dirección. Es lo que detectan fail2ban o una regla de Wazuh.
- Peticiones web repetidas al mismo parámetro con respuestas que tardan de forma sospechosa, típicas de una inyección ciega.
- Un registro de sudo con vim ejecutado como root, y una consola hija de ese proceso.

## Lo aprendido

- Un CMS sin parchear suele ser la primera puerta.
- Un puerto distinto no es una protección. Las contraseñas débiles caen con diccionarios.
- Un binario permitido con sudo puede equivaler a root. Hay que mirar qué hace cada uno, no solo si está en la lista.
