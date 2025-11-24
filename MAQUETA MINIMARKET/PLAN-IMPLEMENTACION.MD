
📅 PLAN MAESTRO DE IMPLEMENTACIÓN (Roadmap)

Objetivo: Desarrollar una maqueta HTML/CSS/JS funcional y responsiva.
Estrategia: "Sucursal First" (Primero la operatividad).
Estilo: Minimalista (Azules #1B2559 / #4318FF y Blancos).

🟢 FASE 1: Cimientos y Estructura Visual (v0.1.0)

Antes de crear formularios, definimos el "esqueleto" y el diseño atómico para no repetir código.
Versión v0.1.0 - UI Kit & Layout
1. Definición de Variables CSS: Configurar paleta de colores (Azul primario, gris fondo, rojo error, verde éxito), tipografías (Inter/Roboto) y sombras.
2. Componentes Atómicos: Diseñar los "bloques lego":
Botones (Primario, Secundario, Peligro).
Inputs (Texto, Selects, Checkboxes con estilo).
Badges/Etiquetas (Para estados: "Pagado", "Vencido").
Cards (Contenedores blancos con sombra suave).
3. Layout Principal (Sucursal):
Sidebar: Menú lateral colapsable con navegación multinivel (iconos minimalistas).
Header: Barra superior con buscador global, notificaciones y perfil.
Footer: Créditos y versión del sistema.
4. Dashboard Inicial: Maquetar la vista principal con "Stat Cards" (Tarjetas de resumen) vacías por ahora, solo estructura visual.

🟡 FASE 2: El Núcleo - Inventario y Catálogo (v0.2.0)

Sin productos no hay ventas. Aquí aplicamos la lógica SUNAT y Lotes.
Versión v0.2.1 - Gestión de Productos
Lista de Productos (Datatable): Tabla avanzada con filtros, paginación, foto del producto y acciones (Editar/Eliminar).
Formulario Crear/Editar:
Sección Datos Básicos (Nombre, Categoría, Marca).
Sección Precios: Precio compra vs Precio Venta.
Sección SUNAT: Select para Tipo de Afectación (Gravado/Exonerado) y Unidad de Medida.
Sección Logística: Toggle para "¿Controla Stock?" y "¿Tiene Lote/Vencimiento?".
Versión v0.2.2 - Categorías y Atributos
Modales rápidos para crear Categorías y Unidades sin salir de la pantalla de productos.

🔵 FASE 3: El Corazón - Punto de Venta POS (v0.3.0)

Esta es la pantalla más crítica. Debe ser usable en pantallas táctiles y PC.
Versión v0.3.1 - Interfaz de Venta
Layout POS (Full Screen): Ocultar sidebar y header estándar.
Grid de Productos (Izquierda): Buscador grande, categorías como pestañas, tarjetas de productos con foto y precio.
Ticket Virtual (Derecha): Lista de ítems agregados, controles de cantidad (+/-), descuentos por ítem.
Versión v0.3.2 - Proceso de Cobro (Checkout)
Modal de Pago:
Inputs grandes para "Monto Recibido".
Tabs para medios de pago (Efectivo, Yape, Tarjeta).
Lógica SUNAT: Switch para cambiar entre Boleta/Factura. Input para DNI/RUC con botón "Buscar Cliente".
Vista de Éxito: Pantalla post-venta con opciones: "Imprimir Ticket", "Enviar por WhatsApp", "Nueva Venta".

🟠 FASE 4: Gestión Comercial y Almacén (v0.4.0)

El soporte administrativo.
Versión v0.4.1 - Movimientos de Almacén (Kardex)
Vista de Recepción de Compras (Formulario similar a venta pero de entrada).
Tabla de Kardex visual (Entradas en verde, Salidas en rojo).
Versión v0.4.2 - Listado de Ventas y Facturación
Tabla de historial de ventas.
Monitor SUNAT: Columnas con estado visual (Semáforos) para el estado del comprobante electrónico.
Botón para anular venta (Nota de Crédito).

🟣 FASE 5: Entorno SUPERADMIN (v0.5.0)

Una vez que la sucursal funciona, creamos quien la administra.
Versión v0.5.1 - Gestión de Tenants
Adaptación del Layout (mismo estilo, diferentes opciones).
CRUD de Empresas (Formulario con carga de Certificado Digital y Logo).
Configuración de Planes (Pricing).
Versión v0.5.2 - Métricas Globales
Dashboard Superadmin con gráficos de ingresos por suscripción.

⚪ FASE 6: Entorno CLIENTE (v0.6.0)

El "bonus" que cierra el ecosistema.
Versión v0.6.1 - Catálogo Público
Vista tipo E-commerce simplificada (Grid de productos).
Carrito de compras flotante.
Versión v0.6.2 - Mi Cuenta
Login simple.
Historial de pedidos.

🛠️ Flujo de Trabajo Técnico (Git & Control)

Para mantener el orden, usaremos la siguiente nomenclatura en tu repositorio (GitHub/GitLab):
Rama main: Solo código 100% funcional y aprobado (Producción).
Rama develop: Donde se integra todo el trabajo en progreso.
Ramas feature/: Cada tarea del plan tendrá su rama.
Ejemplo: feature/v0.1-layout-principal
Ejemplo: feature/v0.2-crud-productos
Ejemplo: feature/v0.3-pos-design
Regla de Oro: No pasamos a la siguiente fase hasta que la maqueta actual sea totalmente responsiva (se vea bien en celular y PC).

