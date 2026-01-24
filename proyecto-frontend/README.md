# 🛒 MINIMARKET PRO - Frontend

Sistema SaaS Multi-tenant para la gestión integral de minimarkets en Perú.

## 📋 Descripción

Aplicación web moderna desarrollada con **HTML5, CSS3 y jQuery** que implementa un sistema completo de gestión comercial con integración SUNAT, control de inventarios, punto de venta (POS) y facturación electrónica.

## 🎨 Stack Tecnológico

### Core
- **HTML5** - Estructura semántica
- **Tailwind CSS** - Framework de estilos (vía CDN)
- **jQuery 3.7.1** - Manipulación del DOM y AJAX

### Librerías Auxiliares
- **Phosphor Icons** - Iconografía minimalista
- **SweetAlert2** - Alertas y notificaciones
- **Chart.js** - Gráficos (Fase 6)
- **DataTables.net** - Tablas avanzadas (Fase 2)

## 📁 Estructura del Proyecto

```
proyecto-frontend/
├── assets/
│   └── img/                    # Imágenes, logos, favicons
├── css/
│   └── styles.css              # Sistema de diseño y componentes
├── js/
│   ├── app.js                  # Utilidades globales y configuración
│   ├── app/
│   │   └── sidebar.js          # Gestión del menú lateral
│   ├── services/
│   │   └── api.js              # Wrapper para llamadas AJAX
│   ├── sucursal/               # Scripts del entorno Sucursal
│   │   ├── pos.js              # Lógica del Punto de Venta
│   │   ├── products.js         # Gestión de productos
│   │   ├── billing.js          # Monitor SUNAT
│   │   └── logistics.js        # Kardex y almacén
│   ├── superadmin/             # Scripts del Superadmin
│   └── cliente/                # Scripts del cliente web
├── pages/
│   └── sucursal/               # Vistas del entorno Sucursal
│       ├── auth/               # Login
│       ├── dashboard.html      # Panel principal ✅ FASE 1
│       ├── pos/                # Punto de Venta
│       │   ├── terminal.html
│       │   ├── caja.html
│       │   └── arqueo.html
│       ├── ventas/             # Backoffice de ventas
│       │   ├── historial.html
│       │   ├── monitor-sunat.html
│       │   └── notas-credito.html
│       ├── catalogo/           # Gestión de productos
│       │   ├── productos.html
│       │   ├── categorias.html
│       │   └── precios.html
│       ├── logistica/          # Almacén
│       │   ├── kardex.html
│       │   ├── valorizado.html
│       │   └── lotes.html
│       ├── compras/            # Compras y gastos
│       └── config/             # Configuración
└── index.html                  # Punto de entrada
```

## 🚀 Instalación y Uso

### Requisitos Previos
- Navegador moderno (Chrome, Firefox, Edge)
- Servidor web local (opcional para desarrollo)

### Opción 1: Servidor Local (Recomendado)

#### Usando Python
```bash
# Navegar a la carpeta del proyecto
cd proyecto-frontend

# Python 3
python -m http.server 8000

# Abrir en el navegador
# http://localhost:8000
```

#### Usando Node.js (http-server)
```bash
# Instalar http-server globalmente
npm install -g http-server

# Ejecutar
http-server -p 8000

# Abrir en el navegador
# http://localhost:8000
```

#### Usando Live Server (VS Code)
1. Instalar extensión "Live Server"
2. Click derecho en `index.html` → "Open with Live Server"

### Opción 2: Abrir Directamente
Abrir `index.html` en el navegador (algunas funcionalidades AJAX pueden no funcionar por CORS)

## 📐 Sistema de Diseño

> 📄 **Documentación completa**: Ver [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) para la guía detallada de estándares de diseño.

### Paleta de Colores

```css
--brand-dark: #1B2559;      /* Azul oscuro - Textos principales */
--brand-primary: #4318FF;   /* Azul vibrante - Acciones (⚠️ NO usar #2563EB) */
--brand-light: #F4F7FE;     /* Fondo general */
--brand-gray: #A3AED0;      /* Textos secundarios */
--brand-success: #05CD99;   /* Verde - Estados exitosos */
--brand-warning: #FFCE20;   /* Amarillo - Alertas */
--brand-danger: #EE5D50;    /* Rojo - Errores */
```

### Plantilla Base

Para crear nuevas páginas, usar la plantilla estándar:
```
pages/sucursal/_template.html
```

Esta plantilla incluye:
- ✅ Head con todos los meta tags obligatorios
- ✅ Fuente DM Sans configurada
- ✅ Tailwind con colores brand correctos
- ✅ Estructura de sidebar estándar
- ✅ Header responsive con breadcrumbs
- ✅ Área de contenido con scroll
- ✅ Scripts en orden correcto

### Componentes Reutilizables

#### Botones
```html
<button class="btn btn-primary">Primario</button>
<button class="btn btn-secondary">Secundario</button>
<button class="btn btn-danger">Peligro</button>
<button class="btn btn-ghost">Ghost</button>

<!-- Tamaños -->
<button class="btn btn-primary btn-sm">Pequeño</button>
<button class="btn btn-primary btn-lg">Grande</button>
```

#### Badges
```html
<span class="badge badge-success">Aceptado</span>
<span class="badge badge-warning">Pendiente</span>
<span class="badge badge-danger">Rechazado</span>
<span class="badge badge-info">En proceso</span>

<!-- Badges SUNAT -->
<span class="badge-sunat badge-aceptado">
    <i class="ph-fill ph-check-circle"></i> Aceptado
</span>
<span class="badge-sunat badge-pendiente">
    <i class="ph-fill ph-clock"></i> Pendiente
</span>
<span class="badge-sunat badge-rechazado">
    <i class="ph-fill ph-x-circle"></i> Rechazado
</span>
<span class="badge-sunat badge-observado">
    <i class="ph-fill ph-warning"></i> Observado
</span>
<span class="badge-sunat badge-anulado">
    <i class="ph-fill ph-prohibit"></i> Anulado
</span>
```

#### Cards
```html
<div class="card">
    <div class="card-header">
        <h3 class="card-title">Título</h3>
    </div>
    <div>Contenido</div>
</div>
```

#### Inputs
```html
<div class="form-group">
    <label class="form-label">Nombre</label>
    <input type="text" class="form-input" placeholder="Ingrese nombre">
    <span class="form-error">Campo requerido</span>
</div>
```

## 🔧 API JavaScript

### Utilidades Globales (`MinimarketApp.utils`)

```javascript
// Formatear moneda
MinimarketApp.utils.formatCurrency(1234.56); // "S/ 1,234.56"

// Formatear fecha
MinimarketApp.utils.formatDate('2024-01-15'); // "15/01/2024"

// Validaciones
MinimarketApp.utils.validateRUC('20123456789'); // true/false
MinimarketApp.utils.validateDNI('12345678'); // true/false

// Cálculo de IGV
MinimarketApp.utils.calculateIGV(118);
// { subtotal: 100, igv: 18, total: 118 }
```

### UI (`MinimarketApp.ui`)

```javascript
// Mostrar notificación
MinimarketApp.ui.showToast('Operación exitosa', 'success');

// Confirmación
const confirmed = await MinimarketApp.ui.confirmAction(
    '¿Eliminar producto?',
    'Esta acción no se puede deshacer'
);
```

### API Service (`window.API`)

```javascript
// Obtener productos
const products = await API.products.getAll({ page: 1, limit: 20 });

// Buscar por código de barras
const product = await API.products.byBarcode('7501234567890');

// Crear venta
const sale = await API.sales.create({
    customer_id: 1,
    items: [...],
    total: 100.00
});

// Monitor SUNAT
const bills = await API.billing.getAll({ status: 'PENDING' });
await API.billing.sendToSunat(billId);
await API.billing.downloadXML(billId);
```

### Billing Manager (`billing.js`)

```javascript
// Cargar comprobantes
loadComprobantes();

// Reenviar a SUNAT
await reenviarSUNAT(comprobanteId);

// Anular con Nota de Crédito
await anularComprobante(comprobanteId);

// Comunicar baja (solo boletas)
await comunicarBaja(comprobanteId);

// Sincronizar con SUNAT
await syncWithSUNAT();

// Descargar archivos
await descargarComprobante(comprobanteId); // XML, PDF, CDR

// Exportar
exportToExcel();
exportToPDF();
```

### Sidebar (`window.SidebarManager`)

```javascript
// Abrir/cerrar
SidebarManager.toggle();
SidebarManager.open();
SidebarManager.close();

// Verificar estado
SidebarManager.isOpen(); // true/false

// Actualizar item activo
SidebarManager.setActive();
```

## 🎯 Plan de Implementación

### ✅ FASE 1: Estructura Base (COMPLETADA)
- [x] Sistema de carpetas
- [x] Variables CSS y componentes
- [x] Layout principal con sidebar responsivo
- [x] Dashboard con KPIs
- [x] Scripts modulares (app.js, sidebar.js, api.js)

### 📦 FASE 2: Catálogo e Inventario (COMPLETADA)
- [x] CRUD de productos
- [x] Gestión de categorías
- [x] Listas de precios
- [x] Control de lotes y vencimientos

### 💳 FASE 3: Punto de Venta (POS) (COMPLETADA)
- [x] Terminal de ventas con búsqueda por código de barras
- [x] Gestión de carrito con control FEFO
- [x] Módulo de cobro multi-método (Efectivo, Tarjeta, Yape, Plin)
- [x] Atajos de teclado (F1-F12, Ctrl+P)
- [x] Suspender/Recuperar ventas
- [x] Impresión de comprobantes
- [x] Integración con lotes y vencimientos

### 📊 FASE 4: Backoffice y Almacén (🔄 EN PROGRESO)
- [x] Historial de ventas con filtros avanzados
- [x] Exportación profesional (Excel/PDF)
- [x] Monitor SUNAT (comprobantes electrónicos)
  - [x] Dashboard con KPIs de estados SUNAT
  - [x] Filtros avanzados (tipo, estado, fechas)
  - [x] Gestión de comprobantes (Facturas, Boletas)
  - [x] Reenvío automático a SUNAT
  - [x] Descarga de XML, PDF, CDR
  - [x] Notas de Crédito para anulaciones
  - [x] Comunicación de baja (boletas)
  - [x] Simulación de respuestas SUNAT
  - [x] Exportación con ExportManager
- [ ] Kardex valorizado con método promedio
- [ ] Control de lotes y vencimientos mejorado

### 🚚 FASE 5: Compras
- [ ] Registro de compras
- [ ] Recepción de mercadería
- [ ] Cuentas por pagar

### ⚙️ FASE 6: Reportes y Configuración
- [ ] Dashboard con gráficos (Chart.js)
- [ ] Configuración de empresa
- [ ] Series de comprobantes
- [ ] Usuarios y permisos

## 🔐 Configuración de Seguridad

### Session Management

```javascript
// Guardar sesión
MinimarketApp.session.setCurrentUser({
    id: 1,
    name: 'Juan Soto',
    role: 'admin'
});

// Obtener usuario actual
const user = MinimarketApp.session.getCurrentUser();

// Cerrar sesión
MinimarketApp.session.logout();

// Verificar autenticación
MinimarketApp.session.checkAuth(); // Redirige si no está autenticado
```

## 🧾 Monitor SUNAT - Facturación Electrónica

### Características Principales

- **Dashboard de KPIs**: Visualización en tiempo real de estados de comprobantes
- **Gestión de Comprobantes**: Facturas (01), Boletas (03), Notas de Crédito (07), Notas de Débito (08)
- **Estados SUNAT**: Aceptado, Pendiente, Rechazado, Observado, Anulado
- **Acciones Disponibles**:
  - ✅ Reenvío automático a SUNAT
  - ✅ Descarga de XML, PDF, CDR
  - ✅ Generación de Notas de Crédito
  - ✅ Comunicación de baja (boletas)
  - ✅ Sincronización automática

### Tipos de Comprobante

| Código | Tipo | Serie | Descripción |
|--------|------|-------|-------------|
| `01` | Factura | F001-XXXXXXXX | Para clientes con RUC |
| `03` | Boleta | B001-XXXXXXXX | Para consumidores finales |
| `07` | Nota de Crédito | NC001-XXXXXXXX | Anulación o corrección |
| `08` | Nota de Débito | ND001-XXXXXXXX | Aumento de importe |

### Estados SUNAT

```javascript
const ESTADOS_SUNAT = {
    PENDIENTE: 'pendiente',   // No enviado a SUNAT
    ACEPTADO: 'aceptado',     // Aprobado por SUNAT
    RECHAZADO: 'rechazado',   // Rechazado por errores
    OBSERVADO: 'observado',   // Aceptado con observaciones
    ANULADO: 'anulado'        // Dado de baja
};
```

### Uso del Módulo

```javascript
// Inicializar
loadComprobantes();

// Reenviar comprobante
await reenviarSUNAT('comp-12345');

// Anular con Nota de Crédito
await anularComprobante('comp-12345');

// Comunicar baja de boleta
await comunicarBaja('comp-67890');

// Sincronizar con SUNAT
await syncWithSUNAT();

// Descargar archivos (XML, PDF, CDR)
await descargarComprobante('comp-12345');

// Exportar con ExportManager
exportToExcel();
exportToPDF();
```

## 📱 Responsividad

El diseño es **mobile-first** y se adapta a:

- 📱 **Móviles**: < 640px
- 📱 **Tablets**: 640px - 1024px
- 💻 **Desktop**: > 1024px

### Puntos de Quiebre

```css
/* Tailwind Breakpoints */
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

## 🎨 Personalización

### Modificar Colores

Editar en `css/styles.css`:

```css
:root {
    --brand-primary: #TU_COLOR;
    /* ... */
}
```

O en `tailwind.config` del HTML:

```javascript
tailwind.config = {
    theme: {
        extend: {
            colors: {
                brand: {
                    primary: '#TU_COLOR'
                }
            }
        }
    }
}
```

## 🐛 Debugging

### Consola del Navegador

Al cargar la app verás:

```
🚀 Minimarket Pro v1.0.0
✅ Sidebar inicializado
✅ API Service inicializado
📊 Dashboard cargado
```

### Inspeccionar Estado

```javascript
// En la consola del navegador
MinimarketApp.config
MinimarketApp.session.getCurrentUser()
API.products.getAll()
```

## 📝 Notas de Desarrollo

### Rutas Relativas
- Las rutas en el sidebar usan rutas relativas desde `pages/sucursal/`
- Ajustar `../../` según la profundidad de carpetas

### Mock Data
- Usar archivos JSON locales para desarrollo sin backend
- Ubicar en `assets/data/products.json`, etc.

### CORS en Desarrollo
- Si trabajas con archivos locales, usa un servidor web
- Configurar backend para permitir `localhost`

## 🤝 Contribución

Este proyecto sigue las especificaciones del documento "Prompt Maestro Frontend" y el esquema de base de datos MySQL adjunto.

## 📄 Licencia

© 2024 Minimarket Pro SaaS. Todos los derechos reservados.

---

**Versión Actual**: 1.5.0 (Monitor SUNAT Implementado)  
**Última Actualización**: Noviembre 2024  
**Desarrollado para**: Minimarkets en Perú 🇵🇪
