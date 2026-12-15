Parte 1: Tutorial Técnico Completo para la Defensa (De lo Macro a lo Micro)

1. Arquitectura General del Backend (NestJS como Monolito Modular)
   ¿Por qué NestJS y por qué Monolito Modular?

El backend está construido con NestJS + TypeScript siguiendo el patrón de Monolito Modular (backend/src/modulos/ con 21 módulos de dominio: autenticacion, usuarios, sucursales, catalogo, empleados, clientes, citas, agenda, atenciones, pagos, ventas, inventario, cajas, comisiones, capacitaciones, reportes, notificaciones, auditoria, sincronizacion, archivos y configuracion-negocio).

¿Por qué monolito modular y no microservicios? En una barbería multi-sucursal, una sola operación como cobrar una atención debe actualizar en una única transacción atómica (ACID) la atención, el pago, los puntos de fidelidad, la comisión del barbero y el inventario de productos vendidos. En microservicios eso obligaría a implementar sagas distribuidas y aumentaría la latencia y la complejidad operativa; el monolito modular mantiene límites estrictos por módulo, inyección de dependencias (IoC) y transacciones ACID locales en PostgreSQL.
¿Por qué NestJS? Provee una arquitectura estándar en capas (Módulos → Controladores → Servicios → Repositorios/Entidades), más tuberías transversales (Guards, Pipes, Interceptors, Filters) que evitan duplicar seguridad, validación y manejo de errores en cada ruta.
Arranque y configuración global (main.ts)

Al iniciar, NestJS configura de forma centralizada:

TZ = 'America/La_Paz': garantiza que todas las fechas y tareas programadas trabajen en hora oficial de Bolivia.
setGlobalPrefix('api/v1'): versiona toda la API bajo /api/v1.
helmet(...): agrega cabeceras HTTP de seguridad (protección contra clickjacking, MIME sniffing, etc.).
cookieParser() + set('trust proxy', 1): permite leer cookies httpOnly y confiar en el primer proxy inverso (Nginx/Ingress/nube) para obtener la IP real del cliente en auditoría y limitación de peticiones.
enableCors({ origin: ..., credentials: true }): habilita orígenes declarados en URL_FRONTEND permitiendo envío de cookies de sesión.
Ciclo de vida de una petición HTTP (orden exacto de ejecución)

Cada solicitud que entra al backend atraviesa esta secuencia antes y después del controlador:

Middlewares (Helmet, cookieParser, CORS).
Guardias globales (APP_GUARD en app.module.ts):
ThrottlerGuard: límite global de tasa de peticiones (rate limiting: 120 req/min por defecto, o 3 req/min en rutas críticas como olvide-contrasena).
JwtGuardia: exige JWT Bearer válido en toda la API excepto en endpoints marcados con @Publico().
RolesGuardia: verifica que el rol del usuario coincida con @Roles(...).
ValidationPipe global: valida y transforma cada DTO con whitelist: true (elimina campos extra no declarados), forbidNonWhitelisted: true (rechaza propiedades inesperadas) y transform: true.
Interceptor de Auditoría (auditoria.interceptor.ts): intercepta métodos mutables (POST, PUT, PATCH, DELETE), enmascara campos sensibles (contrasena, nuevaContrasena, token, contrasenaActual, captchaRespuesta) reemplazándolos por '\*\*\*' y guarda la acción con usuario, entidad, ruta, IP y navegador.
Controlador → Servicio → TypeORM → PostgreSQL.
Filtro global de excepciones (excepciones-http.filtro.ts): normaliza cualquier error en { codigoEstado, mensaje, errores, detalles, ruta, fecha } y traduce errores nativos de PostgreSQL (23505 unicidad, 23503 llave foránea) a 409 Conflict sin filtrar trazas internas. 2. La API REST: Cómo Está Hecha y Por Qué
Tipo de API elegida

Se implementó una API REST sobre HTTP/JSON versionada (/api/v1) complementada con documentación OpenAPI / Swagger (/api/docs) y un canal WebSocket dedicado para la agenda en vivo.

¿Por qué REST?
Es stateless en sus endpoints de negocio (cada request lleva su JWT), fácil de consumir desde la SPA React, navegadores móviles y la cola de sincronización offline (Axios).
Aprovecha la semántica HTTP (GET consultas, POST creación/acciones, PATCH actualizaciones parciales, DELETE baja lógica) y códigos de estado precisos (200, 201, 400, 401, 403, 404, 409, 423 Locked para cuenta bloqueada).
Validación y Contratos (DTOs + Swagger):
Cada endpoint recibe DTOs con decoradores de class-validator y parámetros UUID validados con ParseUUIDPipe (por ejemplo en citas.controlador.ts).
SwaggerModule (main.ts) genera /api/docs directamente desde los DTOs y decoradores @ApiTags / @ApiBearerAuth(), evitando documentación desfasada respecto al código real.
Soporte de sincronización offline idempotente:
El módulo sincronizacion (sincronizacion.servicio.ts) recibe lotes de operaciones creadas sin internet (ATENCION, VENTA, MOVIMIENTO_CAJA), los ordena cronológicamente, valida cada DTO individualmente con plainToInstance + validate y verifica el identificador idLocal generado en el cliente para garantizar idempotencia (si el cliente reintenta por fallo de red, no se duplica un cobro ni una venta). 3. Tiempo Real con WebSockets (Socket.IO)
Implementación: AgendaGateway levanta un servidor Socket.IO en el namespace /agenda. Cada recepcionista/barbero se suscribe a la sala de su sucursal (sucursal:${sucursalId}) y recibe en vivo los eventos cita-creada, cita-actualizada y bloqueo-actualizado.
¿Por qué WebSockets y no Polling HTTP? En agenda compartida, si el cliente consultara por GET cada 5–10 segundos (polling), generaría tráfico innecesario y dejaría segundos muertos donde dos personas ven libre el mismo horario. Con WebSockets la conexión bidireccional permanece abierta y el servidor notifica al instante solo a los usuarios conectados a esa sucursal.
Desacoplamiento por Eventos de Dominio (EventEmitter2): CitasServicio no depende directamente de AgendaGateway (evita acoplamiento y dependencias circulares). En su lugar emite eventos internos (EVENTOS.CITA_CREADA, CITA_ACTUALIZADA, CITA_CONFIRMADA, CITA_CANCELADA, BLOQUEO_ACTUALIZADO) que tanto AgendaGateway (WebSocket) como NotificacionesOyente (correos/notificaciones con { async: true }) escuchan por separado. 4. Base de Datos PostgreSQL y ORM (TypeORM)
¿Por qué PostgreSQL + TypeORM? El dominio requiere integridad referencial estricta, transacciones ACID, decimales exactos para finanzas, bloqueos a nivel de fila/transacción y consultas agregadas complejas para reportes. El modelo consta de 35 entidades (\*.entidad.ts).
Entidad base, UUID y Eliminación Lógica (entidad-base.ts): Todas las entidades principales heredan id (uuid), creadoEn, actualizadoEn y eliminadoEn (@DeleteDateColumn).
UUID evita exponer el volumen de registros por IDs secuenciales y permite crear identificadores offline en el navegador.
Eliminación lógica (eliminadoEn) cumple el requisito de no borrar físicamente registros históricos de clientes, citas o cobros, manteniendo la integridad de reportes y auditoría.
Convención snake_case y Migraciones: EstrategiaNombresSnake convierte propiedades camelCase de TypeScript a columnas snake_case en SQL. En opciones-base-datos.ts está fijado synchronize: false (y migrationsRun: true en producción) para evitar que TypeORM modifique tablas automáticamente y garantizar control de cambios vía migraciones.
Técnicas avanzadas de concurrencia e integridad:
Bloqueo consultivo por barbero (pg_advisory_xact_lock) en CitasServicio.bloquearBarbero: ejecuta SELECT pg_advisory_xact_lock(hashtext($1)) sobre barberoId al iniciar la transacción de reserva/reprogramación. Así, dos clientes que reserven exactamente el mismo segundo al mismo barbero no pueden producir doble reserva (race condition).
Bloqueo pesimista (pessimistic_write) en cobros y stock: AtencionesServicio.procesarCobro bloquea la fila de la atención antes de cobrar para impedir cobros dobles, aplica el adelanto previo, descuenta puntos canjeados, registra el pago, calcula la comisión, acumula nuevos puntos y procesa venta de productos en una misma transacción.
Precios congelados (snapshot): al crear una cita o atención se copian nombre y precioUnitario en el detalle; si mañana sube el precio de un corte en catálogo, el historial financiero pasado no se altera.
Inventario multi-sucursal y FIFO por lotes (inventario.servicio.ts): la salida de stock usa bloqueo pessimistic_write, consume lotes en orden ascendente por fecha de vencimiento (consumirLotes) y emite EVENTOS.STOCK_BAJO cuando llega al mínimo. 5. Seguridad, Autenticación y Protección de Datos
JWT de corta duración + Refresh Token rotativo en cookie httpOnly:
En autenticacion.module.ts, el tokenAcceso expira en 15 minutos (JWT_EXPIRACION_ACCESO).
En autenticacion.controlador.ts y autenticacion.servicio.ts, el tokenRefresco dura 7 días, viaja en cookie httpOnly restringida al path /api/v1/autenticacion (inaccesible desde JavaScript contra ataques XSS), se guarda en BD solo su hash SHA-256 y rota en cada refresco marcando usadoEn.
Encriptación de contraseñas: UsuariosServicio utiliza bcryptjs con 12 rondas de salt.
CAPTCHA SVG autocontenido (captcha.servicio.ts):
Genera un código aleatorio de 5 caracteres sin ambigüedades visuales (0/O, 1/I), almacena su hash SHA-256 con TTL de 5 minutos en memoria, devuelve una imagen <svg> con líneas y puntos aleatorios de ruido, y lo destruye al primer intento de validación (un solo uso). Se eligió implementación propia para evitar depender de servicios externos de Google/Cloudflare en entornos locales u offline.
Límite de 3 intentos y bloqueo temporal (autenticacion.servicio.ts):
Tras MAX_INTENTOS_LOGIN (3) fallos consecutivos, la cuenta queda bloqueada MINUTOS_BLOQUEO_LOGIN (5 min) respondiendo 423 Locked con segundosRestantes para mostrar la cuenta regresiva en el frontend.
RBAC + Alcance de Sucursal (alcance-sucursal.ts):
No basta con validar el rol (ADMINISTRADOR, ENCARGADO, BARBERO, CLIENTE): resolverSucursal y verificarAccesoSucursal aseguran que un encargado o barbero nunca consulte ni modifique datos de otra sucursal distinta a la suya.
Bitácora de accesos y Privacidad de datos:
Login, logout e intentos fallidos registran eventos INGRESO, SALIDA e INGRESO_FALLIDO con ip, navegador (User-Agent), usuario y fecha.
El cliente puede exportar su historial completo en JSON (GET /api/v1/mi/datos/exportar) o anonimizar su cuenta y eliminar su foto (DELETE /api/v1/mi/cuenta) en portal-cliente.controlador.ts. 6. Automatización, Notificaciones, Reportes PDF y Pagos QR
5 Tareas Programadas (@Cron) en hora de Bolivia (America/La_Paz):
Cada 5 min (citas.tareas.ts): expira reservas PENDIENTE cuyo tiempo límite venció, liberando el horario automáticamente.
Cada 10 min (citas.tareas.ts): envía recordatorios de citas confirmadas 24 h y 2 h antes.
Lunes 03:00 (fidelidad.servicio.ts): recalcula etiqueta de clientes frecuentes.
Diario 00:05 (ausencias.servicio.ts): sincroniza estados de disponibilidad según ausencias.
Diario 07:00 (inventario.servicio.ts): alerta stock por debajo del mínimo.
Canales de Notificación: CorreoCanal (SMTP vía nodemailer, conectado a Mailpit en desarrollo) y WhatsappCanal listo para Meta WhatsApp Cloud API mediante WHATSAPP_URL_API y WHATSAPP_TOKEN.
Reportes PDF en servidor (PDFKit): GeneradorPdfServicio y ReportesControlador generan reportes A4 en streaming binario (application/pdf), incluyendo el informe ejecutivo consolidado. Hacerlo en backend garantiza un diseño corporativo consistente independiente del navegador del usuario.
Pagos QR desacoplados: la interfaz ProveedorPago e inyección por token PROVEEDOR_PAGO permiten que QrManualProveedor genere el QR con qrcode hoy, y cambiar mañana a una pasarela bancaria sin modificar PagosServicio.
Archivos locales: ArchivosServicio valida formato (JPG/PNG/WEBP) y límite de 3 MB, guarda en disco (DIRECTORIO_ARCHIVOS) y sirve vía /archivos. 7. Infraestructura: Docker y Kubernetes (Qué Hacen y Por Qué)
Docker (backend/Dockerfile, frontend/Dockerfile, docker-compose.yml)
¿Por qué se usa? Empaqueta cada componente con su versión exacta de Node, Nginx y PostgreSQL eliminando diferencias entre sistemas operativos ("en mi máquina sí funciona").
Multi-stage builds: tanto backend/Dockerfile como frontend/Dockerfile separan una etapa builder (compila TypeScript o Vite) de una etapa runner ligera (node:22-alpine / nginx:1.27-alpine) con HEALTHCHECK, reduciendo peso final y exposición de herramientas de compilación.
Nginx en frontend: sirve el SPA con try_files (evita errores 404 al recargar rutas de React Router) y actúa como reverse proxy reenviando /api, /archivos y /socket.io (con cabeceras WebSocket Upgrade) al contenedor del backend.
Kubernetes (k8s/) — Qué hace cada manifiesto y por qué

Mientras Docker Compose corre en un único servidor, Kubernetes gestiona un clúster con auto-recuperación, escalado, almacenamiento persistente, configuración desacoplada y balanceo de tráfico:

01-configmap.yaml y 02-secret.yaml: separan configuración no sensible (PUERTO, URL_FRONTEND, BD_HOST, MAX_INTENTOS_LOGIN) de secretos (POSTGRES_PASSWORD, secretos JWT), dentro del namespace royal-barber (00-namespace.yaml).
03-postgres.yaml: crea un PersistentVolumeClaim (postgres-datos-pvc, 1Gi) para que los datos de PostgreSQL sobrevivan reinicios del Pod, probes pg_isready y el Service interno postgres:5432.
04-mailpit.yaml: servicio SMTP de pruebas dentro del clúster.
05-backend.yaml: levanta el backend con su propio PersistentVolumeClaim (backend-uploads-pvc) para fotos subidas y probes HTTP (readinessProbe y livenessProbe) contra /api/v1/sucursales.
05b-job-semillas.yaml: un Job de Kubernetes (tarea finita de una sola ejecución) que corre npm run migracion:ejecutar && npm run semilla.
06-frontend.yaml: despliega 2 réplicas del frontend Nginx (replicas: 2) para alta disponibilidad y expone el puerto 30080.
07-ingress.yaml: enrutador L7 (nginx) que unifica todo bajo un mismo dominio: /api, /archivos y /socket.io (con proxy-read-timeout / proxy-send-timeout de 3600 s para WebSockets) al backend, y / al frontend. 8. Resumen Técnico del Frontend (React + Vite)
Enrutamiento y Code Splitting (enrutador.tsx): usa React.lazy + Suspense para cargar páginas bajo demanda y separa con RutaProtegida las rutas públicas/de clientes (/, /servicios, /reservar, /mi/_) del panel administrativo (/panel/_, roles ADMINISTRADOR, ENCARGADO, BARBERO).
Estado del servidor vs estado de sesión:
TanStack Query (QueryClient en aplicacion.tsx y hooks useConsulta, useListado, useMutacion en consultas.ts) cachea datos de API (staleTime: 30000) e invalida consultas tras cada mutación.
Zustand (sesion.almacen.ts y preferencias.almacen.ts) persiste token en memoria/storage, datos del usuario, sucursal activa y tema claro/oscuro.
HTTP, Formularios, Gráficos y UI: Axios con interceptor de refresco silencioso (cliente-http.ts), validación en cliente con React Hook Form + Zod, gráficos estadísticos interactivos con Recharts en reportes.tsx (barras/torta, exportación CSV y previsualización/descarga PDF) y componentes construidos con Tailwind CSS y Radix UI.
Modo Offline (PWA + IndexedDB): Dexie (base-local.ts) guarda una copia del catálogo y encola operaciones pendientes (ATENCION, VENTA, MOVIMIENTO_CAJA) en IndexedDB con idLocal para sincronizarlas automáticamente al volver la conexión.
