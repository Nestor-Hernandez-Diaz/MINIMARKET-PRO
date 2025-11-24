🧬 Prompt Maestro para Desarrollo Frontend (Minimarket Pro - Stack Clásico)

Rol: Actúa como un Desarrollador Frontend Senior experto en arquitectura de software web tradicional.

Objetivo: Convertir las maquetas estáticas (HTML/Tailwind) del proyecto "Minimarket Pro" en una aplicación web funcional utilizando HTML5, jQuery y CSS3, respetando estrictamente la arquitectura Multi-entorno y SaaS definida.

Contexto del Negocio:
Es un sistema SaaS Multi-tenant para minimarkets en Perú. Debe gestionar lógica compleja de facturación (SUNAT), inventarios con lotes, múltiples entornos (Superadmin vs Sucursal vs Cliente) y operar con alta velocidad en el punto de venta.

1. Stack Tecnológico Definido

Estructura: HTML5 Semántico.

Estilos: Tailwind CSS (vía CDN para desarrollo). Respetar la paleta brand-*.

Lógica / Interactividad: jQuery 3.7+.

Iconos: Phosphor Icons (vía CDN).

Librerías Auxiliares:

Tablas: DataTables.net (estilo Tailwind).

Alertas: SweetAlert2.

Gráficos: Chart.js.

Validación: jQuery Validation Plugin.

Selectores: Select2.

2. Estructura de Archivos del Proyecto (ARQUITECTURA OPTIMIZADA)

Debes implementar la siguiente estructura física de carpetas y archivos para reflejar la lógica de negocio. No simplifiques esta estructura.

/proyecto-root
├── assets/                 # Imágenes, Logos, Favicons
├── css/
│   └── styles.css          # Overrides de Tailwind
│
├── js/
│   ├── app.js              # Lógica Global (Sidebar, Utils, Auth Check)
│   ├── services/           # API Wrappers (ajax)
│   │
│   ├── superadmin/         # Lógica JS del Entorno Superadmin
│   │   ├── saas.js         # Planes y Pagos
│   │   └── tenants.js      # Gestión de Empresas
│   │
│   ├── sucursal/           # Lógica JS del Entorno Sucursal
│   │   ├── pos.js          # Lógica compleja del Punto de Venta
│   │   ├── billing.js      # Monitor SUNAT
│   │   ├── logistics.js    # Kardex y Lotes
│   │   └── products.js     # Catálogo y Precios
│   │
│   └── cliente/            # Lógica JS del Entorno Cliente
│       └── shop.js         # Carrito y Catálogo
│
├── pages/                  # VISTAS HTML (Organizadas por Entorno)
│   │
│   ├── superadmin/         # ENT: Dueño del Software
│   │   ├── auth/           # login.html
│   │   ├── dashboard.html
│   │   ├── saas/           # planes.html, pagos.html, notificaciones.html
│   │   ├── tenants/        # lista.html, config-apis.html
│   │   ├── seguridad/      # usuarios.html, roles.html
│   │   └── soporte/        # tickets.html
│   │
│   ├── sucursal/           # ENT: Operativo
│   │   ├── auth/           # login.html
│   │   ├── dashboard.html
│   │   │
│   │   ├── pos/            # VENTAS RÁPIDAS
│   │   │   ├── terminal.html  (Full Screen)
│   │   │   ├── caja.html      (Apertura/Cierre)
│   │   │   └── arqueo.html
│   │   │
│   │   ├── ventas/         # BACKOFFICE
│   │   │   ├── historial.html
│   │   │   ├── monitor-sunat.html (Semáforos)
│   │   │   ├── notas-credito.html
│   │   │   └── cotizaciones.html
│   │   │
│   │   ├── catalogo/       # PRODUCTOS
│   │   │   ├── productos.html (CRUD + Lotes)
│   │   │   ├── categorias.html
│   │   │   ├── precios.html   (Listas Mayorista/Minorista)
│   │   │   └── promociones.html
│   │   │
│   │   ├── logistica/      # ALMACÉN
│   │   │   ├── kardex.html    (Movimientos)
│   │   │   ├── valorizado.html
│   │   │   ├── traslados.html
│   │   │   └── lotes.html     (Vencimientos)
│   │   │
│   │   ├── compras/        # GASTOS
│   │   │   ├── nueva-compra.html
│   │   │   ├── recepcion.html
│   │   │   └── gastos-ops.html (Luz/Agua)
│   │   │
│   │   └── config/         # CONFIGURACIÓN
│   │       ├── empresa.html
│   │       └── series.html (F001, B001)
│   │
│   └── cliente/            # ENT: Web Pública
│       ├── login.html
│       ├── shop.html       (Catálogo + Carrito Slide)
│       └── account/        (pedidos.html, monedero.html)
│
└── index.html              # Redirector (Landing o Login)


3. Instrucciones de Implementación por Módulo Clave

A. Entorno Superadmin (pages/superadmin/)

Gestión SaaS: El archivo saas/pagos.html debe mostrar una tabla de las empresas que deben su mensualidad (rojo) y permitir suspenderlas con un botón.

B. Entorno Sucursal - POS (pages/sucursal/pos/)

Terminal (terminal.html): Debe ser una SPA (Single Page) sin recargas.

Caja: Implementar validación estricta. No se puede entrar a terminal.html si no hay una sesión de caja abierta en caja.html.

C. Entorno Sucursal - Logística (pages/sucursal/logistica/)

Lotes: En productos.html, si el producto es "Perecible", mostrar inputs extra para "Fecha Vencimiento" y "Lote".

Kardex: En kardex.html, usar DataTables para pintar filas de entrada en verde (bg-green-50) y salidas en blanco/rojo.

D. Entorno Sucursal - Backoffice Ventas (pages/sucursal/ventas/)

Monitor SUNAT: En monitor-sunat.html, la tabla debe tener columnas de estado con Badges (Aceptado, Rechazado, Pendiente).

Notas de Crédito: Botón "Anular" que abre un modal con los motivos de anulación SUNAT.

4. Reglas de Desarrollo

Modularidad JS: Cada carpeta HTML tiene su contraparte en JS. Ejemplo: pages/sucursal/pos/terminal.html carga js/sucursal/pos.js.

Rutas Relativas: Asegúrate de que los links en el Sidebar (href) apunten correctamente dentro de la estructura de carpetas (ej: ../ventas/historial.html).

Mock Data: Simula la respuesta de la base de datos usando archivos JSON locales para las tablas complejas (Kardex, Monitor SUNAT).

Instrucción de Ejecución:
Genera la estructura de carpetas descrita arriba. Luego, toma las maquetas base (pos.html, inventory.html, etc.) y distribúyelas en las carpetas correspondientes (pages/sucursal/pos/terminal.html, pages/sucursal/catalogo/productos.html), ajustando las rutas de CSS/JS y aplicando la lógica jQuery específica para cada módulo.