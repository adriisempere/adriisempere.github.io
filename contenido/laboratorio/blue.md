---
titulo: Blue
plataforma: TryHackMe
nivel: Introductorio
resumen: Un Windows 7 sin parchear con SMBv1 activo permite ejecutar código remoto como SYSTEM con EternalBlue (MS17-010).
cadena: SMBv1 sin parchear > EternalBlue (MS17-010) > SYSTEM > Volcado de hashes NTLM > Hash descifrado
tecnicas: EternalBlue, SMB, Hashes NTLM
herramientas: Nmap, Metasploit, Hashcat
orden: 5
---
## Objetivo

Comprometer un equipo Windows que no se ha actualizado y documentar qué permite el ataque y cómo se evita. La sala es de nivel introductorio y se hace en el laboratorio de TryHackMe.

## Reconocimiento

Un escaneo completo de puertos muestra, entre otros, tres servicios de Windows de interés: **SMB (445)**, **RDP (3389)** y **WinRM (5985)**. El de SMB es el que interesa, porque la máquina es un Windows 7 y ese sistema, sin parchear, es vulnerable a un fallo muy conocido.

```bash
$ nmap -sV -p- --open IP_DE_LA_MAQUINA -oN nmap.txt
```

## Explotación

El fallo es **MS17-010**, conocido como **EternalBlue**, en la primera versión del protocolo SMB. Permite ejecutar código en el equipo de forma remota y sin credenciales. Metasploit incluye un módulo específico para este fallo, que se lanza contra el puerto 445 y abre una sesión **Meterpreter**.

La sesión corre como `NT AUTHORITY\SYSTEM`, el nivel más alto de Windows. Aquí no hay escalada: el propio fallo ya da el máximo privilegio.

## Después del acceso

- **Estabilidad.** La sesión se migra a un proceso estable del sistema (`spoolsv.exe`) para que no se caiga si se cierra el proceso original.
- **Credenciales.** Con SYSTEM se pueden volcar los hashes NTLM de las cuentas locales. Uno de ellos se descifra con Hashcat y un diccionario estándar.
- **Banderas.** La sala esconde tres ficheros de comprobación en distintos sitios del sistema, que se localizan con una búsqueda.

## Hallazgos

| Hallazgo | Gravedad | Corrección |
| --- | --- | --- |
| MS17-010 sin parchear, con ejecución remota de código | Crítica | Aplicar la actualización de seguridad |
| SMBv1 activado | Alta | Desactivarlo |
| Hash NTLM de una contraseña débil, descifrable en segundos | Alta | Contraseñas largas y no basadas en diccionario |
| SMB accesible desde toda la red | Media | Restringir el puerto 445 con el cortafuegos |

## Corrección

- **Parchear.** MS17-010 tiene actualización desde 2017 y el ataque sigue funcionando en equipos que no se actualizaron.
- **Desactivar SMBv1,** un protocolo antiguo con fallos graves:

```powershell
PS> Set-SmbServerConfiguration -EnableSMB1Protocol $false
```

- **Restringir el puerto 445** a las máquinas que de verdad lo necesitan.
- **Contraseñas robustas.** Es la última barrera cuando un atacante ya tiene SYSTEM.

## Qué vería un defensor

- Tráfico SMBv1 anómalo hacia el puerto 445. Las firmas de EternalBlue existen en la mayoría de sistemas de detección de intrusiones.
- Un proceso del sistema que recibe una inyección de código, y un cambio de proceso poco después.
- Un volcado de credenciales, que deja rastro en los registros de seguridad del equipo.

## Lo aprendido

- Parchear a tiempo es la defensa más barata: el parche tenía años cuando se resolvió la sala.
- Un protocolo antiguo activado sin necesidad es una puerta abierta.
- Con SYSTEM, un atacante puede volcar credenciales, desactivar defensas o moverse por la red, así que conviene frenarlo antes.
