Esta documentación servirá como la "Biblia" de desarrollo para tu proyecto. Está diseñada para que cualquier desarrollador (backend o frontend) entienda qué debe hacer el sistema y cómo fluyen los datos.
Nos basaremos en la Estructura Optimizada y en las normativas de SUNAT.

DOCUMENTACIÓN TÉCNICA Y FUNCIONAL: SISTEMA SaaS MINIMARKET PRO


1. Arquitectura General del Sistema

El sistema opera bajo un modelo Multi-Tenant (Multitenencia).
Lógica de Aislamiento: Aunque todos los datos residen en el mismo servidor, cada consulta a la base de datos debe filtrar obligatoriamente por company_id (ID de la empresa/minimarket).
Seguridad: Uso de Middleware para validar Roles (Superadmin vs Admin Tienda vs Cajero) y estado de suscripción (Activo/Suspendido).

2. Entorno SUPERADMIN (Gestión del Negocio SaaS)

Objetivo: Administrar las empresas suscritas, los planes de cobro y la salud técnica del servidor.

A. Módulo: Gestión SaaS

Lógica de Negocio:
Planes: Definir límites (Ej: "Plan Emprendedor" = Máx 1000 boletas/mes, 1 usuario).
Control de Suscripción (Cron Job): El sistema debe ejecutar una tarea diaria automática que verifique: Fecha_Vencimiento < Hoy.
Si es verdadero: Cambiar estado de la empresa a SUSPENDIDO y bloquear el login de sus usuarios.

B. Módulo: Tenants (Empresas)

Flujo de Alta de Empresa:
Formulario de registro (RUC, Razón Social).
Validación API: Consulta automática a PADRÓN SUNAT para obtener dirección fiscal y estado (Habido/Activo).
Carga de Certificado: El usuario sube su archivo .pfx y clave. El sistema intenta leerlo y extraer la fecha de expiración para alertas futuras.
Creación de Entorno: Al guardar, el sistema genera automáticamente:
Un usuario Admin por defecto.
Configuraciones básicas (Moneda PEN, IGV 18%).

3. Entorno SUCURSAL (Operatividad y SUNAT)

Objetivo: Gestionar la operación diaria, inventarios complejos y facturación electrónica.

A. Módulo: Inventario y Catálogo (La base de todo)

Aquí reside la inteligencia de productos. No es solo una lista.
Lógica de Producto:
Tipo de Producto: Bien (controla stock) o Servicio (intangible, ej: delivery).
Impuestos (SUNAT): Cada producto tiene un código de afectación (Ej: 10 Gravado, 20 Exonerado). Esto es vital para el XML.
Gestión de Lotes (FEFO - First Expire, First Out):
Si el producto es perecible (yogurt, leche), se activa "Controlar Lote".
Al vender, el sistema debe descontar automáticamente del lote con fecha de vencimiento más próxima.

B. Módulo: Compras y Abastecimiento

Flujo Lógico:
Orden de Compra (Opcional) $\rightarrow$ Recepción de Mercadería $\rightarrow$ Actualización de Stock y Costo.
Regla de Costo Promedio Ponderado:
Cada vez que entra mercadería, el sistema recalcula el costo unitario del producto para reportes de ganancia reales:


$$CostoPromedio = \frac{(StockActual \times CostoAntiguo) + (CantidadEntrante \times NuevoCosto)}{StockActual + CantidadEntrante}$$

C. Módulo: Ventas - POS (Punto de Venta)

Diseño UI: Pantalla completa, sin sidebar, enfoque en velocidad. Teclas rápidas (F1 Cobrar, F2 Buscar).
Flujo de la Transacción:
Apertura: Validar si existe una caja abierta por el usuario actual. Si no, forzar apertura (ingresar monto inicial).
Escaneo:
Lectura de código de barras.
Búsqueda por coincidencia de nombre (AJAX/Livewire).
Validación de Stock:
Configuración Rígida: Si Stock <= 0, bloquear venta.
Configuración Flexible: Permitir venta en negativo (alerta visual).
Cliente:
Si Total > 700 Soles y cliente es "Público General" $\rightarrow$ Bloquear. Exigir DNI o RUC (Norma SUNAT).
Cierre de Venta (Checkout):
Seleccionar Medio de Pago (Efectivo, Yape, Visa).
Generación Asíncrona:
Guardar Venta en DB (Estado: Registrado).
Descontar Stock (Kardex).
Disparar evento: Firmar XML.
Imprimir Ticket.
Enviar XML a SUNAT (puede ser en segundo plano para no congelar la pantalla).

D. Módulo: Facturación Electrónica (El Monitor)

No mezclar con la lista de ventas común.
Lógica de Estados:
Pendiente: XML generado pero no enviado.
Enviado: Recibido por SUNAT.
Aceptado: SUNAT devuelve CDR (Constancia de Recepción). Éxito.
Observado: Aceptado pero con advertencias.
Rechazado: El comprobante no vale. Se debe corregir y emitir uno nuevo con nueva correlatividad.
Anulado: Se comunicó la baja del comprobante (plazo máx 7 días según norma actual).

4. Entorno CLIENTE (Web/App)

Objetivo: Fidelización y canal de venta desatendido.
Lógica de Sincronización:
Stock Real: La Web Cliente lee directamente la tabla inventario de la sucursal. No duplicar tablas.
Reserva Temporal: Cuando el cliente añade al carrito, el stock no se descuenta, pero se "retiene" visualmente por X minutos (lógica tipo Ticketmaster) o se valida al momento del Checkout final.
Identidad Unificada: El login del cliente usa su celular o correo. Al comprar, el sistema busca si ese cliente ya existe en el módulo de Contactos de la sucursal para acumular puntos.

5. Diagrama de Flujo de Datos (Resumen Lógico)

Para guiar tu desarrollo backend, sigue este recorrido del dato:
INPUT (Compra): Proveedor entrega 10 Leches @ S/3.00.
Acción: Módulo Compras.
Efecto: Tabla Kardex (+10 entrada), Tabla Producto (Nuevo Costo S/3.00), Tabla CuentasPorPagar (+S/30.00).
PROCESS (Venta POS): Cajero vende 2 Leches @ S/5.00.
Acción: Módulo POS.
Efecto: Tabla Ventas (Cabecera y Detalle), Tabla Kardex (-2 salida), Tabla Caja (+S/10.00).
Cálculo: Ganancia Bruta = $(5.00 - 3.00) \times 2 = S/4.00$.
OUTPUT (Reporte/SUNAT):
El sistema toma los datos de Ventas para armar el XML.
El sistema toma los datos de Kardex para armar el Reporte de Inventario Valorizado (PLE - Libros Electrónicos).

6. Recomendaciones Técnicas para la Maqueta

Dado que usarás un estilo minimalista (Azul/Blanco), aquí están las directrices para tus vistas:

Estructura del Layout (HTML/CSS)

Sidebar (Menú): Color Azul Oscuro (#1B2559). Iconos blancos delgados (recomiendo librería Heroicons o Phosphor Icons).
Header (Barra Superior): Blanco puro (#FFFFFF). Sombra muy sutil (box-shadow: 0px 4px 12px rgba(0,0,0,0.05)). Debe mostrar:
Selector de Sucursal (si el usuario administra varias).
Indicador de estado de Caja (Abierta/Cerrada).
Área de Contenido: Fondo Gris muy claro (#F4F7FE).
Tablas:
Cabecera: Fondo blanco, texto gris azulado negrita.
Filas: Hover azul muy claro.
Estado (Badges): Verde suave para "Activo/Pagado", Rojo suave para "Anulado/Vencido".


---

## 📊 ESTADO DEL PROYECTO - FASE 2 COMPLETADA ✅

### **Progreso General**
- ✅ **FASE 1**: Estructura base, Sistema de diseño, Sidebar dinámico, Dashboard (100%)
- ✅ **FASE 2**: Catálogo e Inventario (100%)
- ⏳ **FASE 3**: Punto de Venta (POS) - Pendiente
- ⏳ **FASE 4**: Almacén y Facturación - Pendiente
- ⏳ **FASE 5**: Entorno Superadmin - Pendiente
- ⏳ **FASE 6**: Tienda Online Cliente - Pendiente

---

## 🎯 FASE 2: CATÁLOGO E INVENTARIO - COMPLETADA

### **Módulos Implementados**

#### 1️⃣ **CRUD de Productos** (`productos.html` + `products.js`)
**Funcionalidades:**
- ✅ DataTables con búsqueda, paginación y ordenamiento
- ✅ Modal de 3 tabs: Datos Generales, Precios, Logística
- ✅ Cálculo automático de margen de ganancia
- ✅ Control de stock con alertas visuales
- ✅ Soporte para lotes FEFO (First Expired, First Out)
- ✅ Exportación a CSV
- ✅ Validaciones: código de barras, precios, categorías
- ✅ Integración con SUNAT: Código de unidad de medida

**Campos principales:**
- Nombre, Código de Barras, SKU interno
- Categoría (carga dinámica desde `categories.js`)
- Precio de compra, Precio de venta, Precio mínimo
- Stock actual, Stock mínimo, Control de lotes
- Tipo de IGV (SUNAT), Unidad de medida

**Mock Data:** 5 productos de ejemplo

---

#### 2️⃣ **Gestión de Categorías** (`categorias.html` + `categories.js`)
**Funcionalidades:**
- ✅ DataTables con 6 columnas
- ✅ Subida de imagen de categoría (validación 2MB)
- ✅ Campo "Orden" para sorting personalizado en POS
- ✅ Exportación a CSV
- ✅ Función exportada: `window.getAllCategories()` para integración

**Campos principales:**
- Nombre, Descripción
- Emoji/Icono representativo
- Orden de visualización
- Estado Activo/Inactivo
- Contador de productos asociados

**Mock Data:** 5 categorías (Bebidas, Snacks, Limpieza, Lácteos, Panadería)

---

#### 3️⃣ **Listas de Precios** (`precios.html` + `prices.js`)
**Funcionalidades:**
- ✅ CRUD de listas especiales (Mayorista, Distribuidor, VIP)
- ✅ Asignación masiva de precios por categoría
- ✅ Descuentos/márgenes por porcentaje
- ✅ Exportación a CSV
- ✅ Función exportada: `window.getAllPriceLists()`

**Campos principales:**
- Nombre de lista, Código
- Descripción
- Porcentaje de ajuste (descuento/margen)
- Estado Activo/Inactivo

**Modal especial:** Asignación masiva con selección de categoría

**Mock Data:** 4 listas (Público, Mayorista, Distribuidor, VIP)

---

#### 4️⃣ **Control de Lotes y Vencimientos** (`lotes.html` + `batches.js`)
**Funcionalidades:**
- ✅ DataTables con 8 columnas
- ✅ Alertas de vencimiento con 3 niveles:
  - 🔴 **Crítico** (≤7 días): Prioridad máxima
  - 🟡 **Advertencia** (8-15 días): Revisar
  - 🔵 **Precaución** (16-30 días): Monitorear
- ✅ Filtros avanzados: Producto, Categoría, Estado
- ✅ Filtros rápidos por click en tarjetas de alertas
- ✅ Lógica FEFO (ordenamiento por vencimiento)
- ✅ Ajustes de stock (merma, daño, robo, devolución)
- ✅ Validación de códigos únicos de lote
- ✅ Barra de progreso visual del stock
- ✅ Exportación a CSV

**Campos principales:**
- Código de lote (único)
- Producto asociado (integración con `products.js`)
- Cantidad inicial, Cantidad actual
- Fecha de fabricación, Fecha de vencimiento
- Proveedor, Precio de compra
- Estado: Activo, Vencido, Dado de baja

**Cálculos automáticos:**
- Días restantes hasta vencimiento
- Porcentaje de stock consumido
- Clasificación de urgencia

**Mock Data:** 8 lotes con diferentes estados (actualizados a fecha 22/11/2025)

---

### **Integraciones entre Módulos**

#### ✅ **Carga Dinámica de Datos**
1. **Productos → Categorías:**
   - Select de categorías se puebla desde `categories.js`
   - Función `loadCategoriesIntoSelect()` con fallback
   - Incluye emoji/icono en las opciones

2. **Lotes → Productos:**
   - Select de productos carga desde `products.js`
   - Función `loadProductsSelect()` con mapeo automático
   - Asociación automática de categoría

3. **Lotes → Categorías:**
   - Filtro de categorías usa `window.getAllCategories()`
   - Muestra emojis en el select de filtros

#### ✅ **Funciones Exportadas Globalmente**
```javascript
window.getAllProducts()      // products.js
window.getAllCategories()    // categories.js
window.getAllPriceLists()    // prices.js
```

#### ✅ **Navegación Rápida**
- **En productos.html:** Botones a Categorías y Precios
- **En lotes.html:** Botón a Productos
- Iconos: Phosphor Icons con tooltips

---

### **Estructura de Archivos - Fase 2**

```
proyecto-frontend/
├── pages/sucursal/
│   ├── catalogo/
│   │   ├── productos.html      ← CRUD Productos
│   │   ├── categorias.html     ← Gestión Categorías
│   │   └── precios.html        ← Listas de Precios
│   └── logistica/
│       └── lotes.html          ← Control de Lotes
│
├── js/sucursal/
│   ├── products.js             ← 773 líneas
│   ├── categories.js           ← 460 líneas
│   ├── prices.js               ← 550 líneas
│   └── batches.js              ← 850 líneas
│
└── js/app/
    └── sidebar.js              ← Sidebar dinámico con rutas adaptativas
```

---

### **Tecnologías Utilizadas**

**Frontend:**
- HTML5 + Tailwind CSS (CDN v3)
- jQuery 3.7.1
- DataTables 1.13.7 (español)
- SweetAlert2 (notificaciones)
- Phosphor Icons

**Patrones de Código:**
- IIFE para encapsulación
- `const $ = jQuery` para evitar conflictos
- Funciones exportadas con `window.nombreFuncion`
- Mock data para desarrollo sin backend

**Características:**
- Responsive design (móvil + desktop)
- Sidebar colapsable con persistencia
- Validaciones en tiempo real
- Exportación de datos a CSV
- Tooltips y ayudas contextuales

---

### **Funcionalidades Destacadas**

#### 🎨 **Sistema de Diseño**
- Paleta: Azul primario (#2563EB), Gris neutro, Degradados sutiles
- Badges de estado con colores semánticos
- Iconos contextuales (Phosphor)
- Animaciones suaves (transitions)

#### 📊 **DataTables Avanzados**
- Búsqueda global + por columna
- Ordenamiento multi-columna
- Paginación configurable
- Traducción completa al español
- Exportación integrada

#### 🔔 **Alertas y Notificaciones**
- Toast notifications (SweetAlert2)
- Modales de confirmación
- Validaciones inline
- Feedback visual inmediato

#### 📱 **Responsive & UX**
- Sidebar adaptativo (desktop/móvil)
- Tablas con scroll horizontal
- Botones con iconos + texto adaptativo
- Estados de carga y errores

---

### **Próximos Pasos - FASE 3**

**Módulo: Punto de Venta (POS)**
- Terminal de ventas en pantalla completa
- Búsqueda rápida de productos
- Cálculo automático de totales e IGV
- Integración con métodos de pago
- Impresión de tickets
- Generación de comprobantes SUNAT

**Archivos a crear:**
- `pages/sucursal/pos/terminal.html`
- `js/sucursal/pos.js`

---

### **Notas Técnicas**

#### 🔧 **Sidebar Dinámico**
El sidebar se genera desde `sidebar.js` con rutas adaptativas:
- Detecta profundidad de carpeta automáticamente
- `dashboard.html` → rutas sin prefijo
- Subcarpetas → rutas con `../`
- Función `getRoutePrefix()` inteligente

#### 🗂️ **Mock Data**
Todos los módulos incluyen datos de ejemplo:
- Productos: 5 items con variedad de categorías
- Categorías: 5 con emojis y contadores
- Precios: 4 listas con diferentes descuentos
- Lotes: 8 con estados variados (crítico, advertencia, vencido)

#### 🔐 **Preparación para Backend**
Comentarios en el código indican dónde conectar API:
```javascript
// En producción: const products = await API.products.getAll();
const products = mockProducts;
```

---

### **Capturas de Pantalla**

*(Agregar screenshots cuando estén disponibles)*

---

**Última actualización:** 22 de Noviembre, 2025  
**Desarrollador Frontend:** Senior Frontend Developer  
**Estado:** Fase 2 Completada ✅




