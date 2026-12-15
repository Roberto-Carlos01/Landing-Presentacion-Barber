# Royal Barber Club — Landing Page & Portafolio Backend

Landing page de presentación académica y portafolio técnico para el **Sistema de Gestión Integral – Royal Barber Club (v1.3)**.

## Datos Académicos
- **Autor:** Roberto Carlos Mamani Quispe
- **Materia:** Desarrollo Web Backend
- **Docente:** Lic. Felipez
- **Documentación base:** [requerimientos.md](requerimientos.md) y [detalle-tecnico.md](detalle-tecnico.md)

## Cómo conectar tus URLs reales (GitHub, Vercel, Render, Swagger y Neon)
Antes de publicar en GitHub Pages o Vercel, abre [`assets/js/config.js`](assets/js/config.js) y reemplaza los valores dentro de `enlaces` cambiando `esPlaceholder: true` a `esPlaceholder: false`:

```js
enlaces: {
  github: {
    url: 'https://github.com/TU-USUARIO/tu-repositorio',
    ...
    esPlaceholder: false,
  },
  vercel: {
    url: 'https://tu-proyecto.vercel.app',
    ...
    esPlaceholder: false,
  },
  render: {
    url: 'https://tu-backend.onrender.com/api/v1/sucursales',
    ...
    esPlaceholder: false,
  },
  swagger: {
    url: 'https://tu-backend.onrender.com/api/docs',
    ...
    esPlaceholder: false,
  },
  neon: {
    url: 'https://console.neon.tech/...',
    ...
    esPlaceholder: false,
  },
}
```

También puedes probar tus URLs en vivo desde el botón **"Configurar URLs"** en la barra superior de `index.html`.

## Estructura del Repositorio
- `index.html` — Landing page principal (Bootstrap 5.3 + diseño personalizado)
- `assets/css/styles.css` — Tema Obsidian & Burnished Gold, animaciones y estilos responsivos
- `assets/js/config.js` — Configuración editable de enlaces y datos académicos
- `assets/js/data.js` — Catálogo estructurado de requerimientos, 21 módulos NestJS, pipeline HTTP, tareas cron y manifiestos Kubernetes
- `assets/js/main.js` — Canvas animado, filtros, stepper QR/ACID, simulador CAPTCHA SVG, modales y gestor de enlaces
- `assets/img/` — Imágenes modernas de barbería generadas para la presentación
- `.gitignore` — Reglas estándar para excluir archivos temporales, entornos locales y editores
