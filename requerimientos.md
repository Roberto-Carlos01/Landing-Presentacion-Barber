### **REQUERIMIENTOS DEL SISTEMA**

**Proyecto:** Sistema de Gestión Integral – Royal Barber Club
**Versión:** 1.3
**Fecha:** 6 de mayo de 2026

### **1. Requerimientos Funcionales**

### **1.1 Gestión de Sucursales**

- El sistema debe permitir registrar y gestionar las dos sucursales actuales (Senkata y Villa Adela).
- Cada sucursal tendrá su propia agenda, control de inventario y reportes independientes.
- El Administrador podrá consultar información consolidada de todas las sucursales.

### **1.2 Gestión de Usuarios y Roles del Sistema**

El sistema contará con dos tipos de usuarios:

**De los usuarios se requiere guardar:**

- Correo electrónico
- Nombre de usuario
- Password
- idUsuario

**Usuarios Internos (Administrativo):**

- **Administrador** (Dueño): Acceso total.
- **Encargado**: Agenda, inventario, caja y personal.
- **Barbero**: Ver su agenda, registrar atenciones, consultar comisiones.

**Usuarios Externos (Clientes):**

- **Cliente**: Podrá registrarse, iniciar sesión, reservar citas, ver su historial, consultar servicios y promociones.
- Registro de usuarios con correo electrónico, contraseña, nombre completo y nombre de usuario.
- Recuperación de contraseña y verificación de correo.
- Inicio de sesión y cierre de sesión seguro.

### **1.3 Gestión de Empleados**

- CRUD (Crear, Leer, Actualizar, Eliminar) de empleados.
- Datos personales: nombre completo, CI, teléfono, dirección, fecha de nacimiento, sucursal asignada, foto opcional, rol.
- Tipo de horario (jornada completa, medio tiempo, fines de semana).
- Control de asistencia (registro de hora de ingreso y salida).
- Gestión de vacaciones, permisos y días libres. (con un atributo que nos dirá si esta con permiso , día libre , de vacaciones o activo)
- Cálculo automático de comisiones según reglas del negocio:
  - 50% para cortes generales.
  - 35-40% para servicios que usan productos de la barbería.
- Registro de capacitaciones y reuniones internas (fecha, hora, temática, lugar, barberos asistentes, instructor).

### **1.4 Gestión de Clientes (CRM)**

- Registro y perfil de clientes: nombre completo, teléfono, oficio, fecha de nacimiento, foto opcional.
- Historial detallado de servicios por cliente (fecha, servicio(s), barbero, precio, detalles).
- Registro de preferencias (barbero preferido).
- Gestión de tarjetas de fidelidad y clientes frecuentes.
- Los clientes podrán ver su propio historial y puntos a través del portal web.
- Búsqueda rápida por nombre de usuario o CI
- Valoración de servicios: Después de cada atención, el cliente podrá calificar el servicio (1 a 5 estrellas) y dejar un comentario opcional desde el portal.

### **1.5 Gestión de Servicios**

- CRUD (Crear, Leer, Actualizar, Eliminar) de servicios ofrecidos.
- Datos por servicio: nombre, descripción, precio actual, duración aproximada (minutos)

### **1.6 Gestión de Combos y Promociones**

- Crear y gestionar combos/paquetes de servicios.
- Datos de cada combo: lista de servicios , estado y descuento (en porcentaje)

### **1.7 Gestión de Agenda y Reservaciones**

- Calendario por sucursal en tiempo real.
- Los clientes podrán:
  - Ver disponibilidad en tiempo real.
  - Reservar cita eligiendo fecha, hora, sucursal y barbero (opcional).
  - Modificar o cancelar sus propias citas (con reglas de antelación).
- Notificaciones y recordatorios automáticos (WhatsApp o email).
- Bloqueo de horarios para descansos, capacitaciones o reuniones.
- Datos de una Cita:
  - Fecha y hora (manual por el cliente)
  - Sucursal
  - Barbero asignado (manual por el cliente)
  - Cliente ( se registra automático a partir de la cuenta de usuario de cliente)
  - Servicio(s) solicitado(s) (manual por el cliente)
  - Estado (Pendiente, Confirmada, Cancelada, Completada, No se presento)
  - Detalles
  - Precio y adelanto (se calcula automáticamente)

### **1.8 Gestión de Atenciones / Historial de Servicios**

- Registro de **cada servicio efectivamente realizado con o sin cita previa**.
- Se crea una Atención cuando el cliente **llega** y comienza a ser atendido.
- Puede estar vinculada a una Cita previa o ser independiente (walk-in).
- Datos de una Atención:
  - Fecha y hora real de atención (se genera automáticamente al crear una nueva atención)
  - Cliente (solo nombre si es que no tiene una cuenta de usuario, pero se le vincula a cuenta si tiene,)
  - Barbero que atendió ( se genera automático , dependiendo desde que cuenta de usuario de barbero se creo la atención)
  - Servicio(s) realizado(s) (se busca manual)
  - Precio / Descuentos aplicados ( se calcula automáticamente)
  - **Puntuación** del cliente (1-5 estrellas)
  - Detalles

### **1.9 Gestión de Productos e Inventario**

- Registro de productos (nombre, descripción, precio de venta, costo, proveedor/marca).
- Control de stock (entradas, salidas ).
- Alertas de stock bajo.
- Control de caducidad.
- Registro de información de marcas (ej. OLEUNBEATY): contacto, seminarios y productos asociados.

### **1.10 Gestión de Pagos**

- Registro de ventas (servicios prestados y/o productos vendidos).
- Métodos de pago: Efectivo, QR .
- El sistema debe permitir el cobro de adelantos para confirmar reservas online.
- **Flujo de pago con QR:**
  - Al realizar una reserva, el sistema generará un **QR dinámico** con el monto del adelanto y un código de referencia único.
  - El cliente realizará el pago mediante QR a la cuenta bancaria de la barbería.
- **Confirmación del pago:**
  - El **Administrador** o **Encargado** podrá confirmar manualmente el pago del adelanto.
  - Una vez confirmado el pago, la cita cambiará automáticamente su estado a **"Confirmada"** y aparecerá en el calendario.
- Cálculo automático de comisiones al barbero.
- Cierre de caja diario o semanal por sucursal.

### **1.11 Reportes y Dashboards**

El sistema debe generar reportes semanales y mensuales de:

- Ingresos totales y por sucursal.
- Productividad por barbero (servicios, ventas generadas, comisiones).
- Servicios más solicitados.
- Ocupación de agenda y horas pico.
- Clientes nuevos vs. recurrentes.
- Movimiento de inventario.
- Dashboards visuales con gráficos.
- Los clientes podrán ver su historial personal

### **1.12 Gestión de Capacitaciones**

- Registro completo de capacitaciones y reuniones: fecha, hora, temática, lugar, barberos asistentes e instructor.

### **1.13 Integraciones**

- Integración con WhatsApp Business para envío de recordatorios y confirmaciones (futuro deseable).

### **1.14 Portal para Clientes (Web)**

- Registro e inicio de sesión.
- Catálogo de servicios y precios.
- Reservar citas en línea.
- Ver historial de visitas y servicios.
- Ver puntos de fidelidad y beneficios.
- Editar perfil personal.
- Recibir notificaciones de promociones y recordatorios.

---

### **2. Requerimientos No Funcionales**

- **Arquitectura:** Aplicación web responsive (accesible desde computadora , celular y tablets).
- **Módulos:**
  - Panel Administrativo (rol-based).
  - Portal Público para Clientes.
- **Usabilidad:** Interfaz moderna, intuitiva y atractiva (especialmente el portal para clientes).
- **Seguridad:**
  - Autenticación segura
  - Diferentes niveles de acceso.
  - Protección de datos personales (Ley boliviana de protección de datos).
- **Usuarios:** Solo personal interno de la barbería (Administrador, Encargado , Barberos y clientes ).
- **Modo Offline:** Soporte parcial (especialmente para registro de atenciones walk-in y cierre de caja).
- **Escalabilidad:** Diseñado para poder agregar más sucursales en el futuro.
- **Disponibilidad**: 24/7 para clientes, con mantenimiento programado.
