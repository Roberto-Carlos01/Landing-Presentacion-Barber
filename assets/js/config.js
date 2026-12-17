/**
 * Configuración centralizada de enlaces y datos académicos del portafolio.
 * Edita únicamente este archivo para conectar tus URLs reales de producción y repositorio.
 */
window.PORTFOLIO_CONFIG = {
  autor: {
    nombre: 'Roberto Carlos Mamani Quispe',
    iniciales: 'RCMQ',
    tituloRol: 'Desarrollador Backend & Arquitectura Web',
    materia: 'Desarrollo Web Backend',
    docente: 'Lic. Felipez',
    gestion: '2026',
    universidad: 'Portafolio Académico Universitario',
    ubicacion: 'El Alto · La Paz, Bolivia (UTC-4)',
    correo: '', // Opcional: 'tu-correo@ejemplo.com'
  },
  proyecto: {
    nombre: 'Royal Barber Club',
    subtitulo: 'Sistema de Gestión Integral & Reservas Multi-Sucursal',
    version: 'v1.3',
    fecha: '6 de mayo de 2026',
    sucursales: ['Sucursal Senkata', 'Sucursal Villa Adela'],
  },
  /**
   * Enlaces principales mostrados inmediatamente después del Hero y en la barra de navegación.
   * Reemplaza cada URL con la ruta real de tu despliegue antes de publicar.
   */
  enlaces: {
    github: {
      url: 'https://github.com/tu-usuario/royal-barber- https://github.com/Roberto-Carlos01/Royal-Barber-Club',
      etiqueta: 'Repositorio GitHub',
      proveedor: 'GitHub',
      estado: 'Código Fuente Completo',
      esPlaceholder: true,
    },
    vercel: {
      url: 'https://royal-barber-club-ten.vercel.app',
      etiqueta: 'App Web Desplegada',
      proveedor: 'Vercel',
      estado: 'Frontend React + PWA',
      esPlaceholder: true,
    },
    render: {
      url: ' https://dashboard.render.com/web/srv-dchsosl9fdbs73dqqnn0',
      etiqueta: 'Backend API & Sockets',
      proveedor: 'Render',
      estado: 'NestJS REST + /agenda',
      esPlaceholder: true,
    },
    swagger: {
      url: 'https://royal-barber-api.onrender.com/api/https://royal-barber-backend.onrender.com/api/docs',
      etiqueta: 'Documentación OpenAPI',
      proveedor: 'Swagger UI',
      estado: 'Contratos /api/docs',
      esPlaceholder: true,
    },
    neon: {
      url: 'https://console.neon.tech/app/projects/misty-river-47581754/',
      etiqueta: 'PostgreSQL Serverless',
      proveedor: 'Neon Tech',
      estado: '35 Entidades · ACID',
      esPlaceholder: true,
    },
  },
};
