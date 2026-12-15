export default {
  // Sin barra al final.
  url: 'https://adriisempere.github.io',

  nombre: 'Adrián Sempere',
  email: 'adriisempere@proton.me',
  // Cada línea es un botón en «Contacto» (LinkedIn, TryHackMe...).
  enlaces: {
    GitHub: 'https://github.com/adriisempere',
  },
  repositorio: 'https://github.com/adriisempere/adriisempere.github.io',

  titular: 'Desarrollo aplicaciones web y me especializo en protegerlas.',
  entradilla:
    'Trabajo con TypeScript, Angular e Ionic y curso la especialización en Ciberseguridad. ' +
    'Busco incorporarme a un equipo de desarrollo o de seguridad, y acepto proyectos como freelance.',

  trayectoria: [
    { que: 'Curso de especialización en Ciberseguridad', donde: 'CIFP Nº1, Cuenca', enCurso: true },
    { que: 'Prácticas de desarrollo', donde: 'Serbatic', detalle: 'Aplicaciones con Ionic.' },
    { que: 'Grado superior en Desarrollo de Aplicaciones Web', donde: 'IES La Hontanilla, Tarancón (Cuenca)' },
  ],

  competencias: {
    'Desarrollo web': ['TypeScript', 'JavaScript', 'Angular', 'Ionic', 'Node.js', 'PHP', 'HTML', 'CSS'],
    'Datos y herramientas': ['MySQL', 'PostgreSQL', 'Git', 'Docker'],
    'Ciberseguridad': ['Nmap', 'Wazuh', 'Volatility 2 y 3', 'pfSense'],
    'Sistemas y redes': ['Arch Linux', 'Debian', 'Windows', 'QEMU/KVM', 'VirtualBox', 'Podman'],
    'Aprendiendo': ['Rust', 'Agentes de IA', 'Modelos locales'],
    'Idiomas': ['Español nativo', 'Inglés B2'],
  },

  // Cuatro, en este orden: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda.
  servicios: [
    {
      id: 'web',
      motivo: 'Proyecto web',
      rotulo: 'Web',
      nombre: 'Desarrollo web',
      texto: 'Webs y aplicaciones a medida que cargan rápido y funcionan bien en el móvil.',
      incluye: ['Webs personales y de pequeños negocios', 'Aplicaciones instalables (PWA)', 'Acceso con doble factor y paneles de datos'],
    },
    {
      id: 'redes',
      motivo: 'Redes o seguridad',
      rotulo: 'Redes',
      nombre: 'Infraestructura de redes',
      texto: 'Redes separadas por zonas, para que un fallo en una no arrastre a las demás.',
      incluye: ['Cortafuegos con pfSense, LAN y DMZ', 'Virtualización y contenedores', 'Monitorización y avisos con Wazuh'],
    },
    {
      id: 'hacking',
      motivo: 'Redes o seguridad',
      rotulo: 'Auditoría',
      nombre: 'Hacking ético',
      texto: 'Revisión de tu web o tu red en busca de fallos, con un informe para corregirlos.',
      incluye: ['Servicios expuestos a internet', 'Pruebas sobre aplicaciones web', 'Hallazgos ordenados por gravedad'],
      condicion: 'Solo con autorización por escrito y un alcance acordado antes de empezar.',
    },
    {
      id: 'forense',
      motivo: 'Redes o seguridad',
      rotulo: 'Forense',
      nombre: 'Análisis forense',
      texto: 'Estudio de un equipo o de una copia de su memoria para saber qué ha pasado.',
      incluye: ['Recogida ordenada de evidencias', 'Análisis de memoria con Volatility', 'Informe cronológico en lenguaje claro'],
      condicion: 'Si el caso va a juicio, el informe debería firmarlo un perito titulado.',
    },
  ],

  contacto: {
    entrada: '¿Buscas a alguien para tu equipo o tienes un proyecto en mente? Cuéntamelo.',
    // «guia» es el texto de ayuda del mensaje. Cada servicio apunta a uno con su campo «motivo».
    motivos: [
      { nombre: 'Oferta de empleo', guia: 'Puesto, tecnologías, modalidad y ubicación.' },
      { nombre: 'Proyecto web', guia: 'Qué necesitas, para cuándo y con qué presupuesto aproximado.' },
      { nombre: 'Redes o seguridad', guia: 'Qué quieres revisar y si tienes autorización sobre ello.' },
      { nombre: 'Otra consulta', guia: 'Escribe aquí tu mensaje.' },
    ],
  },

  // Obligatorio (LSSI, art. 10) en cuanto la web sirva para cobrar. Se muestra al rellenar los tres.
  avisoLegal: { titular: '', nif: '', direccion: '' },
};
