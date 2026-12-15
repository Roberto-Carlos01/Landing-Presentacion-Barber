/* ==========================================================================
   Royal Barber Club — Interactividad, Animaciones y Gestor de Enlaces
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'royal_barber_portfolio_links_v1';
  const config = window.PORTFOLIO_CONFIG;
  const data = window.PROJECT_DATA;

  const toastEl = document.getElementById('royalToast');
  const toastBody = document.getElementById('royalToastBody');
  const bsToast = toastEl ? new bootstrap.Toast(toastEl, { delay: 3200 }) : null;

  function showToast(message) {
    if (!bsToast || !toastBody) return;
    toastBody.textContent = message;
    bsToast.show();
  }

  /* ------------------------------------------------------------------------
     1. Navbar Scroll & Active Section Highlight
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('mainNavbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link-custom'));
  const observedSections = ['enlaces', 'portafolio', 'presentacion', 'detalle-tecnico']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function handleNavbarScroll() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 45);

    const offsetPos = window.scrollY + 140;
    let currentId = 'enlaces';
    for (const sec of observedSections) {
      if (sec.offsetTop <= offsetPos) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', target === currentId);
    });
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  // Close mobile navbar on link click
  const navbarCollapse = document.getElementById('navbarNav');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navbarCollapse && navbarCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. Hero Canvas (Partículas doradas sutiles + malla arquitectónica)
     ------------------------------------------------------------------------ */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    let animId = null;

    function resize() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      const count = Math.min(48, Math.max(20, Math.floor(width / 32)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -0.15 - Math.random() * 0.35,
        radius: 0.9 + Math.random() * 1.9,
        alpha: 0.18 + Math.random() * 0.45,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural diagonal lines
      ctx.strokeStyle = 'rgba(212, 168, 83, 0.045)';
      ctx.lineWidth = 1;
      const spacing = 130;
      for (let x = -height; x < width + height; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height * 0.45, height);
        ctx.stroke();
      }

      // Golden ambient sparks
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 201, 119, ${p.alpha})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('beforeunload', () => {
      if (animId) window.cancelAnimationFrame(animId);
    });
  }

  /* ------------------------------------------------------------------------
     3. Reveal On Scroll & Metric Counters
     ------------------------------------------------------------------------ */
  function initRevealObservers() {
    const revealEls = document.querySelectorAll('.reveal-up');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));

    // Animate hero telemetry numbers
    document.querySelectorAll('[data-counter]').forEach((el) => {
      const target = Number(el.getAttribute('data-counter'));
      if (!Number.isFinite(target)) return;
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 24));
      const timer = setInterval(() => {
        current = Math.min(target, current + step);
        el.textContent = String(current);
        if (current >= target) clearInterval(timer);
      }, 36);
    });
  }

  /* ------------------------------------------------------------------------
     4. Gestor Centralizado de Enlaces (GitHub, Vercel, Render, Swagger, Neon)
     ------------------------------------------------------------------------ */
  function loadEffectiveLinks() {
    const base = structuredClone(config.enlaces);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.keys(parsed).forEach((key) => {
          if (base[key] && parsed[key]) {
            base[key].url = parsed[key];
            base[key].esPlaceholder = false;
          }
        });
      }
    } catch {
      // Ignore storage parsing errors
    }
    return base;
  }

  let activeLinks = loadEffectiveLinks();
  const configModalEl = document.getElementById('modalConfigEnlaces');
  const configModal = configModalEl ? new bootstrap.Modal(configModalEl) : null;

  function renderLinks() {
    activeLinks = loadEffectiveLinks();
    let hasCustom = false;

    document.querySelectorAll('[data-link-key]').forEach((anchor) => {
      const key = anchor.getAttribute('data-link-key');
      const info = activeLinks[key];
      if (!info) return;

      anchor.setAttribute('href', info.url);
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');

      if (!info.esPlaceholder) hasCustom = true;

      const labelEl = anchor.querySelector(`[data-link-label="${key}"]`);
      if (labelEl) {
        labelEl.textContent = info.url.replace(/^https?:\/\//, '');
      }
    });

    const statusBadge = document.getElementById('linksStatusBadge');
    if (statusBadge) {
      statusBadge.textContent = hasCustom
        ? 'URLs personalizadas aplicadas en este navegador'
        : 'Modo Plantilla · Clic para abrir o configurar tus URLs reales';
    }

    // Fill modal inputs
    const mapInputs = {
      github: 'inputUrlGithub',
      vercel: 'inputUrlVercel',
      render: 'inputUrlRender',
      swagger: 'inputUrlSwagger',
      neon: 'inputUrlNeon',
    };
    Object.entries(mapInputs).forEach(([k, id]) => {
      const input = document.getElementById(id);
      if (input && activeLinks[k]) {
        input.value = activeLinks[k].url;
      }
    });
  }

  function initLinkHandlers() {
    renderLinks();

    configModalEl?.addEventListener('hidden.bs.modal', () => {
      const titleEl = document.getElementById('modalConfigTitle');
      const alertEl = document.getElementById('modalLinkAlert');
      const openContainer = document.getElementById('directOpenContainer');
      if (titleEl) titleEl.textContent = 'Conecta tus URLs de GitHub, Vercel, Render y Neon';
      if (alertEl) {
        alertEl.innerHTML =
          'Pega tus enlaces reales aquí para probarlos al instante en tu navegador (se guardan en <code class="text-gold">localStorage</code>) o edita directamente <code class="text-gold">assets/js/config.js</code> antes de subir a GitHub.';
      }
      openContainer?.classList.add('d-none');
    });

    document.querySelectorAll('[data-link-key]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const key = anchor.getAttribute('data-link-key');
        const info = activeLinks[key];
        if (!info) return;

        // If placeholder URL has not been customized yet, open the helpful modal first
        if (info.esPlaceholder && configModal) {
          e.preventDefault();
          const titleEl = document.getElementById('modalConfigTitle');
          const alertEl = document.getElementById('modalLinkAlert');
          const openContainer = document.getElementById('directOpenContainer');
          const openBtn = document.getElementById('btnAbrirUrlActual');

          if (titleEl) titleEl.textContent = `Enlace: ${info.etiqueta} (${info.proveedor})`;
          if (alertEl) {
            alertEl.innerHTML = `Este enlace aún usa la URL de plantilla (<code>${info.url}</code>). Pega tu enlace real de <strong>${info.proveedor}</strong> abajo o ábrelo directamente si ya corresponde.`;
          }
          if (openContainer && openBtn) {
            openContainer.classList.remove('d-none');
            openBtn.setAttribute('href', info.url);
          }
          configModal.show();
        }
      });
    });

    document.getElementById('btnGuardarUrls')?.addEventListener('click', () => {
      const payload = {
        github: document.getElementById('inputUrlGithub')?.value.trim(),
        vercel: document.getElementById('inputUrlVercel')?.value.trim(),
        render: document.getElementById('inputUrlRender')?.value.trim(),
        swagger: document.getElementById('inputUrlSwagger')?.value.trim(),
        neon: document.getElementById('inputUrlNeon')?.value.trim(),
      };
      const cleanPayload = {};
      Object.entries(payload).forEach(([k, v]) => {
        if (v) cleanPayload[k] = v;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanPayload));
      renderLinks();
      configModal?.hide();
      showToast('Enlaces guardados y aplicados correctamente.');
    });

    document.getElementById('btnRestablecerUrls')?.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      renderLinks();
      showToast('Se restablecieron las URLs de plantilla.');
    });

    document.getElementById('btnCopiarConfigJs')?.addEventListener('click', async () => {
      const snippet = {
        github: document.getElementById('inputUrlGithub')?.value.trim(),
        vercel: document.getElementById('inputUrlVercel')?.value.trim(),
        render: document.getElementById('inputUrlRender')?.value.trim(),
        swagger: document.getElementById('inputUrlSwagger')?.value.trim(),
        neon: document.getElementById('inputUrlNeon')?.value.trim(),
      };
      try {
        await navigator.clipboard.writeText(JSON.stringify(snippet, null, 2));
        showToast('URLs copiadas al portapapeles para pegarlas en assets/js/config.js.');
      } catch {
        showToast('No se pudo copiar automáticamente; selecciona y copia desde los campos.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Botón Copiar Ficha Académica
     ------------------------------------------------------------------------ */
  document.getElementById('btnCopiarFicha')?.addEventListener('click', async () => {
    const ficha = [
      `Proyecto: Sistema de Gestión Integral – ${config.proyecto.nombre} (${config.proyecto.version})`,
      `Autor: ${config.autor.nombre}`,
      `Materia: ${config.autor.materia}`,
      `Docente: ${config.autor.docente}`,
      `Fecha: ${config.proyecto.fecha}`,
      `Sucursales: ${config.proyecto.sucursales.join(' & ')}`,
      `Stack: NestJS + TypeScript, PostgreSQL (Neon), TypeORM, Socket.IO, React + Vite (Vercel), Render, Docker & Kubernetes`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(ficha);
      showToast('Ficha académica copiada al portapapeles.');
    } catch {
      showToast('Ficha lista en pantalla.');
    }
  });

  /* ------------------------------------------------------------------------
     6. Selector Interactivo de los 4 Roles del Sistema
     ------------------------------------------------------------------------ */
  function initRolesShowcase() {
    const listEl = document.getElementById('rolesSelectorList');
    const detailEl = document.getElementById('roleDetailPanel');
    if (!listEl || !detailEl) return;

    function selectRole(roleId) {
      const role = data.roles.find((r) => r.id === roleId) || data.roles[0];
      listEl.querySelectorAll('.pipeline-step-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.roleId === role.id);
      });

      detailEl.innerHTML = `
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-3 border-bottom border-secondary border-opacity-25">
          <div class="d-flex align-items-center gap-3">
            <span class="deploy-icon-box icon-swagger"><i class="bi ${role.icono}"></i></span>
            <div>
              <h4 class="h5 fw-bold text-white mb-0">${role.nombre}</h4>
              <span class="font-mono-code small text-gold">${role.alcance}</span>
            </div>
          </div>
          <span class="badge rounded-pill text-bg-dark border border-warning border-opacity-50 text-gold">
            RBAC + Sucursal
          </span>
        </div>
        <p class="small text-secondary-custom mb-3">${role.resumen}</p>
        <h5 class="h6 fw-bold text-white mb-2">Capacidades y Reglas de Acceso:</h5>
        <ul class="small text-secondary-custom mb-0 ps-3">
          ${role.permisos.map((p) => `<li class="mb-2">${p}</li>`).join('')}
        </ul>
      `;
    }

    listEl.innerHTML = data.roles
      .map(
        (r, idx) => `
      <button type="button" class="pipeline-step-btn ${idx === 0 ? 'active' : ''}" data-role-id="${r.id}">
        <div class="d-flex align-items-center justify-content-between">
          <span class="fw-semibold"><i class="bi ${r.icono} text-gold me-2"></i>${r.nombre}</span>
          <i class="bi bi-chevron-right small text-secondary-custom"></i>
        </div>
        <small class="text-secondary-custom d-block mt-1">${r.alcance}</small>
      </button>
    `
      )
      .join('');

    listEl.querySelectorAll('[data-role-id]').forEach((btn) => {
      btn.addEventListener('click', () => selectRole(btn.dataset.roleId));
    });

    selectRole(data.roles[0].id);
  }

  /* ------------------------------------------------------------------------
     7. Módulos Funcionales con Filtro y Modal Detallado
     ------------------------------------------------------------------------ */
  function initFunctionalModules() {
    const gridEl = document.getElementById('functionalModulesGrid');
    const filterBtns = document.querySelectorAll('#funcFilterBar [data-filter]');
    const modalEl = document.getElementById('modalDetalleFuncional');
    const modalObj = modalEl ? new bootstrap.Modal(modalEl) : null;

    if (!gridEl) return;

    function renderGrid(filter) {
      const items =
        filter === 'all'
          ? data.modulosFuncionales
          : data.modulosFuncionales.filter((m) => m.categoria === filter);

      gridEl.innerHTML = items
        .map(
          (m) => `
        <div class="col-md-6 col-lg-4">
          <div class="royal-card module-card" role="button" tabindex="0" data-func-code="${m.codigo}">
            <div>
              <div class="d-flex align-items-center justify-content-between mb-3">
                <span class="module-code">REQ ${m.codigo}</span>
                <i class="bi ${m.icono} fs-4 text-gold"></i>
              </div>
              <h4 class="h6 fw-bold text-white mb-2">${m.titulo}</h4>
              <p class="small text-secondary-custom mb-3">${m.resumen}</p>
            </div>
            <div class="d-flex align-items-center justify-content-between pt-2 border-top border-secondary border-opacity-25 small text-gold">
              <span>Ver especificaciones</span>
              <i class="bi bi-plus-circle"></i>
            </div>
          </div>
        </div>
      `
        )
        .join('');

      gridEl.querySelectorAll('[data-func-code]').forEach((card) => {
        const openModal = () => {
          const item = data.modulosFuncionales.find((m) => m.codigo === card.dataset.funcCode);
          if (!item || !modalObj) return;
          document.getElementById('modalFuncCodigo').textContent = `REQUERIMIENTO ${item.codigo}`;
          document.getElementById('modalFuncTitulo').textContent = item.titulo;
          document.getElementById('modalFuncResumen').textContent = item.resumen;
          document.getElementById('modalFuncLista').innerHTML = item.detalles
            .map(
              (d) => `
            <li class="list-group-item bg-transparent text-light border-secondary border-opacity-25 px-0 py-2 small">
              <i class="bi bi-check2-circle text-gold me-2"></i>${d}
            </li>
          `
            )
            .join('');
          modalObj.show();
        };

        card.addEventListener('click', openModal);
        card.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            openModal();
          }
        });
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderGrid(btn.dataset.filter);
      });
    });

    renderGrid('all');
  }

  /* ------------------------------------------------------------------------
     8. Stepper Interactivo de Reserva + Pago QR + Cobro ACID
     ------------------------------------------------------------------------ */
  function initQrFlowStepper() {
    const nodes = document.querySelectorAll('#qrFlowStepper [data-step]');
    const inspector = document.getElementById('qrStepInspector');
    if (!nodes.length || !inspector) return;

    const stepDetails = [
      '<strong>Detalle Técnico Paso 01:</strong> Al enviar la reserva, <code class="text-gold">CitasServicio.bloquearBarbero</code> ejecuta <code class="text-info">SELECT pg_advisory_xact_lock(hashtext($1))</code> sobre el <code class="text-info">barberoId</code> para serializar reservas concurrentes al mismo segundo.',
      '<strong>Detalle Técnico Paso 02:</strong> La interfaz <code class="text-gold">ProveedorPago</code> inyecta <code class="text-info">QrManualProveedor</code> (librería <code class="text-info">qrcode</code>) generando un QR dinámico desacoplado con monto de adelanto calculado y referencia única.',
      '<strong>Detalle Técnico Paso 03:</strong> El Administrador o Encargado confirma el adelanto; la cita cambia a <code class="text-success">Confirmada</code> y <code class="text-gold">EventEmitter2</code> dispara <code class="text-info">CITA_CONFIRMADA</code> hacia <code class="text-info">AgendaGateway</code> (Socket.IO) y <code class="text-info">NotificacionesOyente</code>.',
      '<strong>Detalle Técnico Paso 04:</strong> Al iniciar el servicio (o en modalidad walk-in sin cita), se crea la Atención congelando nombres y <code class="text-gold">precioUnitario</code> en el detalle (snapshot histórico).',
      '<strong>Detalle Técnico Paso 05:</strong> <code class="text-gold">AtencionesServicio.procesarCobro</code> bloquea la fila con <code class="text-info">pessimistic_write</code>, aplica adelanto y puntos, calcula comisión (50% / 35-40%), consume stock FIFO por caducidad y persiste todo en una sola transacción ACID.',
    ];

    function setStep(idx) {
      nodes.forEach((n) => n.classList.toggle('active-step', Number(n.dataset.step) === idx));
      inspector.innerHTML = stepDetails[idx] || stepDetails[0];
    }

    nodes.forEach((node) => {
      const idx = Number(node.dataset.step);
      node.addEventListener('click', () => setStep(idx));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setStep(idx);
        }
      });
    });

    setStep(0);
  }

  /* ------------------------------------------------------------------------
     9. 21 Módulos NestJS + Pipeline HTTP (8 Pasos) + Captcha SVG + Cron + K8s
     ------------------------------------------------------------------------ */
  function initTechnicalSections() {
    // 21 NestJS Modules
    const nestGrid = document.getElementById('nestModulesGrid');
    const nestFilters = document.querySelectorAll('#nestFilterBar [data-nest-filter]');
    if (nestGrid) {
      function renderNest(group) {
        const list =
          group === 'all'
            ? data.modulosNest
            : data.modulosNest.filter((m) => {
                if (group === 'Operación') {
                  return ['Núcleo', 'Personal', 'CRM', 'Reservas', 'Tiempo Real', 'Operación', 'Comunicación', 'Offline', 'Infraestructura', 'Analítica'].includes(m.grupo);
                }
                return m.grupo === group;
              });

        nestGrid.innerHTML = list
          .map(
            (m) => `
          <div class="col-sm-6 col-lg-4">
            <div class="nest-module-chip">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <code class="text-gold fw-semibold">${m.nombre}</code>
                <span class="badge bg-secondary bg-opacity-25 text-secondary-custom" style="font-size: 0.7rem;">${m.grupo}</span>
              </div>
              <div class="small text-secondary-custom">${m.desc}</div>
            </div>
          </div>
        `
          )
          .join('');
      }

      nestFilters.forEach((btn) => {
        btn.addEventListener('click', () => {
          nestFilters.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderNest(btn.dataset.nestFilter);
        });
      });

      renderNest('all');
    }

    // 8-Step HTTP Lifecycle
    const pipeList = document.getElementById('pipelineStepsList');
    const pipeDetail = document.getElementById('pipelineDetailBox');
    if (pipeList && pipeDetail) {
      function renderPipeDetail(idx) {
        const step = data.pipelineHttp[idx] || data.pipelineHttp[0];
        pipeList.querySelectorAll('[data-pipe-idx]').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.pipeIdx) === idx);
        });
        pipeDetail.innerHTML = `
          <div>
            <div class="d-flex align-items-center justify-content-between mb-3">
              <span class="module-code">PASO ${step.paso} DE 08</span>
              <span class="font-mono-code small text-info">${step.clase}</span>
            </div>
            <h4 class="h4 fw-bold text-white mb-2">${step.nombre}</h4>
            <p class="text-secondary-custom mb-3">${step.resumen}</p>
            <div class="p-3 rounded-3 bg-black bg-opacity-50 border border-secondary border-opacity-25 small text-light">
              <i class="bi bi-terminal text-gold me-2"></i>${step.detalle}
            </div>
          </div>
        `;
      }

      pipeList.innerHTML = data.pipelineHttp
        .map(
          (s, idx) => `
        <button type="button" class="pipeline-step-btn ${idx === 0 ? 'active' : ''}" data-pipe-idx="${idx}">
          <div class="d-flex align-items-center justify-content-between">
            <span class="small fw-semibold"><span class="font-mono-code text-gold me-2">${s.paso}.</span>${s.nombre}</span>
            <i class="bi bi-chevron-right small text-secondary-custom"></i>
          </div>
        </button>
      `
        )
        .join('');

      pipeList.querySelectorAll('[data-pipe-idx]').forEach((btn) => {
        btn.addEventListener('click', () => renderPipeDetail(Number(btn.dataset.pipeIdx)));
      });
      renderPipeDetail(0);
    }

    // Live SVG CAPTCHA simulation matching backend spec (5 chars excluding 0/O and 1/I)
    const captchaBox = document.getElementById('captchaSvgContainer');
    function generateCaptchaSvg() {
      if (!captchaBox) return;
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 5; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      const lines = Array.from({ length: 5 }, () => {
        const x1 = Math.floor(Math.random() * 170);
        const y1 = Math.floor(Math.random() * 52);
        const x2 = Math.floor(Math.random() * 170);
        const y2 = Math.floor(Math.random() * 52);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(212,168,83,0.45)" stroke-width="1.3"/>`;
      }).join('');
      const dots = Array.from({ length: 24 }, () => {
        const cx = Math.floor(Math.random() * 170);
        const cy = Math.floor(Math.random() * 52);
        return `<circle cx="${cx}" cy="${cy}" r="1.1" fill="rgba(56,189,248,0.45)"/>`;
      }).join('');
      const letters = code
        .split('')
        .map((ch, idx) => {
          const x = 18 + idx * 30;
          const y = 34 + Math.floor(Math.random() * 8 - 4);
          const rot = Math.floor(Math.random() * 24 - 12);
          return `<text x="${x}" y="${y}" fill="#f0c977" font-family="JetBrains Mono, monospace" font-size="23" font-weight="700" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
        })
        .join('');

      captchaBox.innerHTML = `
        <svg width="170" height="52" viewBox="0 0 170 52" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vista previa CAPTCHA SVG">
          <rect width="170" height="52" rx="8" fill="#10141e"/>
          ${lines}
          ${dots}
          ${letters}
        </svg>
      `;
    }
    generateCaptchaSvg();
    document.getElementById('btnRegenerarCaptcha')?.addEventListener('click', generateCaptchaSvg);

    // 5 Cron Jobs
    const cronEl = document.getElementById('cronJobsList');
    if (cronEl) {
      cronEl.innerHTML = data.cronJobs
        .map(
          (c) => `
        <div class="academic-item">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
            <span class="badge bg-warning bg-opacity-10 text-gold border border-warning border-opacity-25 font-mono-code">${c.frecuencia}</span>
            <code class="small text-info">${c.archivo}</code>
          </div>
          <div class="small text-secondary-custom">${c.accion}</div>
        </div>
      `
        )
        .join('');
    }

    // Kubernetes Table inside Modal
    const k8sBody = document.getElementById('k8sTableBody');
    if (k8sBody) {
      k8sBody.innerHTML = data.k8sManifiestos
        .map(
          (k) => `
        <tr>
          <td><code class="text-gold">${k.archivo}</code></td>
          <td><span class="badge bg-secondary bg-opacity-25 text-light">${k.recurso}</span></td>
          <td class="text-secondary-custom">${k.desc}</td>
        </tr>
      `
        )
        .join('');
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function syncAuthorMetadata() {
    const map = {
      autorNombreDisplay: config.autor.nombre,
      autorMateriaDisplay: config.autor.materia,
      autorDocenteDisplay: config.autor.docente,
    };
    Object.entries(map).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el && value) el.textContent = value;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncAuthorMetadata();
    initHeroCanvas();
    initRevealObservers();
    initLinkHandlers();
    initRolesShowcase();
    initFunctionalModules();
    initQrFlowStepper();
    initTechnicalSections();
  });
})();
