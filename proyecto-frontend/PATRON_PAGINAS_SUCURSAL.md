# PATRÓN DE PÁGINAS - ENTORNO SUCURSAL
## Minimarket Pro - Sistema de Diseño

---

## ESTRUCTURA GENERAL

### 1. HEAD - Dependencias y Configuración

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <meta name="description" content="[DESCRIPCIÓN] - Minimarket Pro">
    <title>[TÍTULO] - Minimarket Pro</title>
    
    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="[RUTA]/assets/img/favicon.svg">
    
    <!-- Fuente: DM Sans (OBLIGATORIA) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
    
    <!-- Iconos: Phosphor Icons -->
    <script src="https://unpkg.com/@phosphor-icons/web@2.0.3"></script>
    
    <!-- Tailwind CSS con configuración estándar -->
    <script src="https://cdn.tailwindcss.com?plugins=forms"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['DM Sans', 'sans-serif'] },
                    colors: {
                        brand: {
                            dark: '#1B2559',
                            primary: '#4318FF',
                            light: '#F4F7FE',
                            gray: '#A3AED0',
                            success: '#05CD99',
                            warning: '#FFCE20',
                            danger: '#EE5D50',
                        }
                    },
                    boxShadow: {
                        'card': '0px 18px 40px rgba(112, 144, 176, 0.12)',
                        'soft': '0px 4px 12px rgba(0, 0, 0, 0.05)',
                    }
                }
            }
        }
    </script>
    
    <!-- DataTables CSS (si se usa tabla) -->
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.7/css/jquery.dataTables.min.css">
    
    <!-- Sistema de Diseño (OBLIGATORIO) -->
    <link rel="stylesheet" href="[RUTA]/css/styles.css">
</head>
```

---

## 2. ESTRUCTURA DEL BODY

### Contenedor Principal
```html
<body class="antialiased overflow-hidden">
    <div class="flex h-screen w-full">
        <!-- SIDEBAR (Navegación Lateral) -->
        <!-- CONTENIDO PRINCIPAL (Header + Main) -->
    </div>
</body>
```

---

## 3. SIDEBAR - Navegación Lateral

### Características:
- **Ancho fijo:** 288px (w-72)
- **Responsive:** Oculto en móvil, visible en lg+
- **Posición:** Fixed en móvil, static en desktop
- **Componentes:** Logo + Navegación + User Profile

```html
<aside id="sidebar" class="fixed inset-y-0 left-0 z-50 w-72 bg-white transition-transform duration-300 transform -translate-x-full lg:translate-x-0 lg:static lg:inset-0 shadow-xl lg:shadow-none flex flex-col border-r border-gray-100">
    
    <!-- Logo Area (altura: 80px) -->
    <div class="h-20 flex items-center justify-center border-b border-gray-50 px-6">
        <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <i class="ph-fill ph-basket text-2xl"></i>
            </div>
            <div>
                <h1 class="text-xl font-bold tracking-tight text-brand-dark leading-none">
                    MINIMARKET <span class="text-brand-primary">PRO</span>
                </h1>
                <p class="text-[10px] text-brand-gray font-semibold uppercase tracking-wide">SaaS Multi-tenant</p>
            </div>
        </div>
    </div>

    <!-- Menu Items (dinámico vía sidebar.js) -->
    <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar" id="sidebar-nav">
        <!-- Se carga dinámicamente desde sidebar.js -->
    </nav>

    <!-- User Profile (footer del sidebar) -->
    <div class="p-4 border-t border-gray-50">
        <div class="flex items-center gap-3 p-3 rounded-xl bg-brand-light hover:bg-blue-50 cursor-pointer transition-colors group">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                JS
            </div>
            <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-brand-dark truncate">Juan Soto</p>
                <p class="text-xs text-brand-gray truncate">Administrador</p>
            </div>
            <i class="ph-bold ph-caret-right text-brand-gray group-hover:text-brand-primary transition-colors"></i>
        </div>
    </div>
</aside>

<!-- Overlay para móvil (OBLIGATORIO) -->
<div id="sidebar-overlay" class="fixed inset-0 bg-brand-dark/50 z-40 hidden lg:hidden backdrop-blur-sm"></div>
```

---

## 4. HEADER - Barra Superior

### Características:
- **Altura fija:** 80px (h-20)
- **Posición:** Sticky top-0
- **Backdrop blur:** Efecto glassmorphism
- **Componentes:** Toggle móvil + Breadcrumbs + Búsqueda + Notificaciones + Selector Sucursal + Avatar

```html
<header class="h-20 bg-brand-light/50 backdrop-blur-md flex items-center justify-between px-6 lg:px-8 z-30 sticky top-0 border-b border-gray-100">
    
    <!-- Left: Toggle Móvil + Breadcrumbs -->
    <div class="flex items-center gap-4">
        <button id="sidebar-toggle" class="lg:hidden p-2 text-brand-dark rounded-lg hover:bg-white transition-colors shadow-sm">
            <i class="ph-bold ph-list text-2xl"></i>
        </button>
        
        <div class="flex flex-col">
            <span class="text-xs text-brand-gray font-medium">[BREADCRUMB]</span>
            <h2 class="text-2xl font-bold text-brand-dark">[TÍTULO]</h2>
        </div>
    </div>

    <!-- Right: Acciones del Header -->
    <div class="flex items-center gap-3">
        
        <!-- Notificaciones -->
        <button class="relative p-2.5 bg-white rounded-full shadow-sm hover:shadow-md transition-all">
            <i class="ph-bold ph-bell text-brand-dark text-xl"></i>
            <span class="absolute top-1 right-1 w-2.5 h-2.5 bg-brand-danger rounded-full border-2 border-white"></span>
        </button>

        <!-- Selector de Sucursal -->
        <div class="hidden sm:flex items-center gap-2 px-3 py-2 bg-white rounded-full cursor-pointer hover:shadow-md transition-all border border-gray-100">
            <i class="ph-fill ph-storefront text-brand-primary"></i>
            <span class="text-xs font-bold text-brand-dark">Tienda Principal</span>
            <i class="ph-bold ph-caret-down text-xs text-brand-gray"></i>
        </div>

        <!-- Avatar de Usuario -->
        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Juan" alt="Avatar" class="w-10 h-10 rounded-full border-2 border-white shadow-md cursor-pointer hover:border-brand-primary transition-colors">
    </div>
</header>
```

---

## 5. MAIN CONTENT - Área de Contenido

### 5.1. Toolbar de Acciones (Opcional)

```html
<main class="flex-1 overflow-y-auto p-6 lg:p-8 scroll-smooth custom-scrollbar">
    
    <!-- Toolbar -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
            <p class="text-brand-gray">[DESCRIPCIÓN O INSTRUCCIONES]</p>
        </div>
        <div class="flex gap-2">
            <!-- Botón Exportar Excel -->
            <button id="btnExportExcel" class="btn-export-excel">
                <i class="ph ph-file-xls text-lg"></i>
                <span class="hidden sm:inline">Excel</span>
            </button>
            <!-- Botón Exportar PDF -->
            <button id="btnExportPDF" class="btn-export-pdf">
                <i class="ph ph-file-pdf text-lg"></i>
                <span class="hidden sm:inline">PDF</span>
            </button>
            <!-- Botón Acción Principal -->
            <button id="btnCreate" class="btn btn-primary">
                <i class="ph-bold ph-plus-circle"></i>
                [TEXTO BOTÓN]
            </button>
        </div>
    </div>
</main>
```

---

### 5.2. KPI Cards - Estadísticas

**Grid Responsive:** 1 columna (móvil) → 2 columnas (sm) → 4 columnas (lg)

```html
<!-- KPIs Grid -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    
    <!-- KPI Card - Primary -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-primary">
            <i class="ph-fill ph-[ICONO]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[ETIQUETA]</p>
            <p class="kpi-value" id="kpi-metric1">[VALOR]</p>
        </div>
    </div>
    
    <!-- KPI Card - Success -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-success">
            <i class="ph-fill ph-[ICONO]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[ETIQUETA]</p>
            <p class="kpi-value" id="kpi-metric2">[VALOR]</p>
        </div>
    </div>
    
    <!-- KPI Card - Warning -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-warning">
            <i class="ph-fill ph-[ICONO]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[ETIQUETA]</p>
            <p class="kpi-value" id="kpi-metric3">[VALOR]</p>
        </div>
    </div>
    
    <!-- KPI Card - Info -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-info">
            <i class="ph-fill ph-[ICONO]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[ETIQUETA]</p>
            <p class="kpi-value" id="kpi-metric4">[VALOR]</p>
        </div>
    </div>
</div>
```

**Variantes de Color:**
- `.kpi-icon-primary` → Azul (#4318FF)
- `.kpi-icon-success` → Verde (#05CD99)
- `.kpi-icon-warning` → Amarillo (#FFCE20)
- `.kpi-icon-info` → Azul info (#3B82F6)
- `.kpi-icon-danger` → Rojo (#EE5D50)

---

### 5.3. Tabla con DataTables

```html
<!-- Tabla -->
<div class="card">
    <div class="overflow-x-auto">
        <table id="dataTable" class="display w-full">
            <thead>
                <tr>
                    <th>[COLUMNA 1]</th>
                    <th>[COLUMNA 2]</th>
                    <th>[COLUMNA 3]</th>
                    <th>[COLUMNA 4]</th>
                    <th class="text-right">Acciones</th>
                </tr>
            </thead>
            <tbody>
                <!-- Se llena dinámicamente -->
            </tbody>
        </table>
    </div>
</div>
```

**Columna de Acciones (Patrón Estándar):**
```javascript
// Configuración de DataTables
$('#dataTable').DataTable({
    language: {
        url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
    },
    pageLength: 10,
    responsive: true,
    dom: 'rtip', // Sin búsqueda (r=processing, t=table, i=info, p=pagination)
    order: [[0, 'asc']],
    columnDefs: [
        {
            targets: -1, // Última columna (Acciones)
            data: null,
            orderable: false,
            className: 'text-right',
            render: function(data, type, row) {
                return `
                    <div class="action-icons">
                        <button class="action-icon action-icon-view" onclick="viewItem(${row.id})" title="Ver">
                            <i class="ph ph-eye"></i>
                        </button>
                        <button class="action-icon action-icon-edit" onclick="editItem(${row.id})" title="Editar">
                            <i class="ph ph-pencil-simple"></i>
                        </button>
                        <button class="action-icon action-icon-delete" onclick="deleteItem(${row.id})" title="Eliminar">
                            <i class="ph ph-trash"></i>
                        </button>
                    </div>
                `;
            }
        }
    ]
});
```

---

### 5.4. Filtros y Búsqueda Avanzada (Opcional)

```html
<!-- Filtros -->
<div class="card mb-6">
    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        
        <!-- Búsqueda -->
        <div class="form-group">
            <label class="form-label">Buscar</label>
            <div class="relative">
                <i class="ph-bold ph-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-brand-gray"></i>
                <input type="text" id="filterSearch" class="form-input pl-10" placeholder="Buscar...">
            </div>
        </div>
        
        <!-- Filtro 1 -->
        <div class="form-group">
            <label class="form-label">Categoría</label>
            <select id="filterCategory" class="form-select">
                <option value="">Todas</option>
                <!-- Opciones dinámicas -->
            </select>
        </div>

        <!-- Filtro 2 -->
        <div class="form-group">
            <label class="form-label">Estado</label>
            <select id="filterStatus" class="form-select">
                <option value="">Todos</option>
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
            </select>
        </div>

        <!-- Filtro 3: Rango de Fechas -->
        <div class="form-group">
            <label class="form-label">Desde</label>
            <input type="date" id="filterDateFrom" class="form-input">
        </div>

        <div class="form-group">
            <label class="form-label">Hasta</label>
            <input type="date" id="filterDateTo" class="form-input">
        </div>
    </div>

    <!-- Botones de Filtro -->
    <div class="flex gap-2 mt-4">
        <button id="btnApplyFilters" class="btn btn-primary">
            <i class="ph-bold ph-funnel"></i>
            Aplicar Filtros
        </button>
        <button id="btnClearFilters" class="btn btn-secondary">
            <i class="ph-bold ph-x"></i>
            Limpiar
        </button>
    </div>
</div>
```

---

## 6. MODALES - Crear/Editar

### Estructura Estándar:

```html
<!-- Modal: Crear/Editar -->
<div id="itemModal" class="modal-overlay hidden">
    <div class="modal" style="max-width: 600px;">
        
        <!-- Header -->
        <div class="modal-header">
            <h3 class="modal-title" id="modalTitle">[TÍTULO]</h3>
            <button type="button" id="btnCloseModal" class="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <i class="ph-bold ph-x text-xl text-brand-gray"></i>
            </button>
        </div>

        <!-- Body -->
        <form id="itemForm" class="modal-body">
            
            <!-- Campo de texto -->
            <div class="form-group">
                <label class="form-label">[ETIQUETA] *</label>
                <input type="text" id="itemName" class="form-input" placeholder="[PLACEHOLDER]" required autocomplete="off">
            </div>

            <!-- Textarea -->
            <div class="form-group">
                <label class="form-label">[ETIQUETA]</label>
                <textarea id="itemDescription" class="form-textarea" rows="3" placeholder="[PLACEHOLDER]"></textarea>
            </div>

            <!-- Select -->
            <div class="form-group">
                <label class="form-label">[ETIQUETA] *</label>
                <select id="itemCategory" class="form-select" required>
                    <option value="">Selecciona una opción</option>
                    <!-- Opciones dinámicas -->
                </select>
            </div>

            <!-- Checkbox -->
            <div class="form-group">
                <label class="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" id="itemActive" class="form-checkbox">
                    <span class="text-brand-dark font-medium">[ETIQUETA]</span>
                </label>
                <p class="text-xs text-brand-gray ml-8">[DESCRIPCIÓN]</p>
            </div>

        </form>

        <!-- Footer -->
        <div class="modal-footer">
            <button type="button" id="btnCancelModal" class="btn btn-secondary">
                Cancelar
            </button>
            <button type="submit" form="itemForm" class="btn btn-primary">
                <i class="ph-bold ph-check-circle"></i>
                Guardar
            </button>
        </div>
    </div>
</div>
```

---

## 7. NOTIFICACIONES - SweetAlert2

### Success
```javascript
Swal.fire({
    icon: 'success',
    title: 'Éxito',
    text: 'La operación se completó correctamente',
    confirmButtonColor: '#4318FF',
    confirmButtonText: 'Aceptar'
});
```

### Error
```javascript
Swal.fire({
    icon: 'error',
    title: 'Error',
    text: 'No se pudo completar la operación',
    confirmButtonColor: '#EE5D50',
    confirmButtonText: 'Aceptar'
});
```

### Confirmación
```javascript
Swal.fire({
    title: '¿Estás seguro?',
    text: "Esta acción no se puede deshacer",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#EE5D50',
    cancelButtonColor: '#A3AED0',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
}).then((result) => {
    if (result.isConfirmed) {
        // Acción confirmada
    }
});
```

---

## 8. VALIDACIONES

### Validación de Formularios (HTML5 + JavaScript)

```javascript
// Validación básica
const form = document.getElementById('itemForm');

form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validar campos requeridos
    const name = document.getElementById('itemName').value.trim();
    if (!name) {
        Swal.fire({
            icon: 'warning',
            title: 'Campo requerido',
            text: 'Por favor ingresa un nombre',
            confirmButtonColor: '#4318FF'
        });
        return;
    }
    
    // Validar formato (ejemplo: email)
    const email = document.getElementById('itemEmail').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
        Swal.fire({
            icon: 'warning',
            title: 'Email inválido',
            text: 'Por favor ingresa un email válido',
            confirmButtonColor: '#4318FF'
        });
        return;
    }
    
    // Si todo es válido, procesar
    saveItem();
});
```

### Mensajes de Error en Inputs

```html
<div class="form-group">
    <label class="form-label">Email *</label>
    <input type="email" id="itemEmail" class="form-input" required>
    <span class="form-error hidden" id="emailError">Email inválido</span>
</div>
```

```javascript
// Mostrar error
function showError(inputId, errorId, message) {
    document.getElementById(inputId).classList.add('error');
    const errorEl = document.getElementById(errorId);
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

// Limpiar error
function clearError(inputId, errorId) {
    document.getElementById(inputId).classList.remove('error');
    document.getElementById(errorId).classList.add('hidden');
}
```

---

## 9. SCRIPTS (Footer)

### Orden de Carga (IMPORTANTE)

```html
<!-- jQuery (si se usa DataTables) -->
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>

<!-- DataTables (si se usa) -->
<script src="https://cdn.datatables.net/1.13.7/js/jquery.dataTables.min.js"></script>

<!-- SweetAlert2 (notificaciones) -->
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<!-- SheetJS para Excel -->
<script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>

<!-- jsPDF para PDF -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>

<!-- Scripts propios -->
<script src="[RUTA]/js/app.js"></script>
<script src="[RUTA]/js/app/sidebar.js"></script>
<script src="[RUTA]/js/services/api.js"></script>
<script src="[RUTA]/js/utils/export-manager.js"></script>
<script src="[RUTA]/js/sucursal/[modulo].js"></script>
```

---

## 10. BADGES - Estados

```html
<!-- Success -->
<span class="badge badge-success">Activo</span>

<!-- Warning -->
<span class="badge badge-warning">Pendiente</span>

<!-- Danger -->
<span class="badge badge-danger">Inactivo</span>

<!-- Info -->
<span class="badge badge-info">En Proceso</span>

<!-- Gray -->
<span class="badge badge-gray">Sin Stock</span>
```

---

## 11. BOTONES - Variantes

```html
<!-- Primary -->
<button class="btn btn-primary">
    <i class="ph-bold ph-check"></i>
    Guardar
</button>

<!-- Secondary -->
<button class="btn btn-secondary">
    <i class="ph-bold ph-x"></i>
    Cancelar
</button>

<!-- Danger -->
<button class="btn btn-danger">
    <i class="ph-bold ph-trash"></i>
    Eliminar
</button>

<!-- Ghost -->
<button class="btn btn-ghost">
    <i class="ph-bold ph-eye"></i>
    Ver
</button>

<!-- Tamaños -->
<button class="btn btn-primary btn-sm">Pequeño</button>
<button class="btn btn-primary">Normal</button>
<button class="btn btn-primary btn-lg">Grande</button>
```

---

## 12. ICONOS PHOSPHOR - Guía de Uso

### Reglas:
- **Action Icons (tablas):** `ph ph-[icono]` (regular)
- **Botones y KPIs:** `ph-fill ph-[icono]` o `ph-bold ph-[icono]`
- **NO usar emojis** en interfaces profesionales

### Iconos Comunes:

| Contexto | Icono | Clase |
|----------|-------|-------|
| Crear | Plus Circle | `ph-bold ph-plus-circle` |
| Editar | Pencil Simple | `ph ph-pencil-simple` |
| Eliminar | Trash | `ph ph-trash` |
| Ver | Eye | `ph ph-eye` |
| Buscar | Magnifying Glass | `ph-bold ph-magnifying-glass` |
| Filtrar | Funnel | `ph-bold ph-funnel` |
| Exportar Excel | File XLS | `ph ph-file-xls` |
| Exportar PDF | File PDF | `ph ph-file-pdf` |
| Éxito | Check Circle | `ph-fill ph-check-circle` |
| Advertencia | Warning | `ph-fill ph-warning` |
| Tienda | Storefront | `ph-fill ph-storefront` |
| Usuario | User Circle | `ph-fill ph-user-circle` |
| Notificación | Bell | `ph-bold ph-bell` |

### Iconos para Categorías (Reemplazo de Emojis):

| Categoría | Icono Sugerido | Clase |
|-----------|----------------|-------|
| Bebidas | Coffee | `ph-fill ph-coffee` |
| Alimentos | Hamburger | `ph-fill ph-hamburger` |
| Snacks | Cookie | `ph-fill ph-cookie` |
| Lácteos | Drop | `ph-fill ph-drop` |
| Limpieza | Broom | `ph-fill ph-broom` |
| Electrónica | Lightning | `ph-fill ph-lightning` |
| Frutas/Verduras | Carrot | `ph-fill ph-carrot` |
| Panadería | Bread | `ph-fill ph-bread` |
| Carnes | Steak | `ph-fill ph-fork-knife` |
| Medicinas | FirstAid | `ph-fill ph-first-aid-kit` |

**Uso en HTML:**
```html
<!-- En lugar de emoji -->
<div class="w-10 h-10 bg-brand-light rounded-lg flex items-center justify-center">
    <i class="ph-fill ph-coffee text-brand-primary text-xl"></i>
</div>
```

---

## 13. NOTIFICACIONES COMPLETAS

### Tipos de Notificaciones

#### 1. Toast (Esquina superior derecha)
```javascript
Swal.fire({
    position: 'top-end',
    icon: 'success',
    title: 'Guardado correctamente',
    showConfirmButton: false,
    timer: 2000,
    toast: true
});
```

#### 2. Notificación con Acción
```javascript
Swal.fire({
    title: 'Stock bajo detectado',
    text: '3 productos requieren reposición',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#4318FF',
    cancelButtonColor: '#A3AED0',
    confirmButtonText: 'Ver productos',
    cancelButtonText: 'Cerrar'
}).then((result) => {
    if (result.isConfirmed) {
        window.location.href = 'productos.html?filter=low-stock';
    }
});
```

#### 3. Loading/Procesando
```javascript
Swal.fire({
    title: 'Procesando...',
    text: 'Por favor espera',
    allowOutsideClick: false,
    didOpen: () => {
        Swal.showLoading();
    }
});

// Cerrar cuando termine
Swal.close();
```

#### 4. HTML Personalizado
```javascript
Swal.fire({
    title: 'Detalles del Producto',
    html: `
        <div class="text-left space-y-2">
            <p><strong>SKU:</strong> PRD001</p>
            <p><strong>Stock:</strong> 45 unidades</p>
            <p><strong>Precio:</strong> S/ 12.50</p>
        </div>
    `,
    icon: 'info',
    confirmButtonColor: '#4318FF'
});
```

---

## 14. VALIDACIONES COMPLETAS

### 1. Validación HTML5 Básica
```html
<input type="text" id="name" class="form-input" required minlength="3" maxlength="100">
<input type="email" id="email" class="form-input" required>
<input type="number" id="price" class="form-input" required min="0" step="0.01">
```

### 2. Validación JavaScript Personalizada
```javascript
function validateForm() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const price = document.getElementById('price').value;
    
    // Validar nombre
    if (!name || name.length < 3) {
        showError('name', 'El nombre debe tener al menos 3 caracteres');
        return false;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        showError('email', 'Ingresa un email válido');
        return false;
    }
    
    // Validar precio
    if (!price || parseFloat(price) <= 0) {
        showError('price', 'El precio debe ser mayor a 0');
        return false;
    }
    
    return true;
}

function showError(inputId, message) {
    const input = document.getElementById(inputId);
    input.classList.add('error');
    
    // Crear o actualizar mensaje de error
    let errorEl = input.nextElementSibling;
    if (!errorEl || !errorEl.classList.contains('form-error')) {
        errorEl = document.createElement('span');
        errorEl.className = 'form-error';
        input.parentNode.insertBefore(errorEl, input.nextSibling);
    }
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
}

function clearError(inputId) {
    const input = document.getElementById(inputId);
    input.classList.remove('error');
    
    const errorEl = input.nextElementSibling;
    if (errorEl && errorEl.classList.contains('form-error')) {
        errorEl.classList.add('hidden');
    }
}
```

### 3. Validación en Tiempo Real
```javascript
// Validar mientras el usuario escribe
document.getElementById('name').addEventListener('input', function() {
    clearError('name');
    if (this.value.trim().length >= 3) {
        this.classList.add('border-green-500');
    }
});

// Validar al perder el foco
document.getElementById('email').addEventListener('blur', function() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.value.trim())) {
        showError('email', 'Email inválido');
    } else {
        clearError('email');
        this.classList.add('border-green-500');
    }
});
```

### 4. Validación de Archivos
```javascript
document.getElementById('fileInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    
    // Validar que existe
    if (!file) return;
    
    // Validar tipo
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        Swal.fire({
            icon: 'error',
            title: 'Archivo inválido',
            text: 'Solo se permiten imágenes JPG, PNG o WEBP',
            confirmButtonColor: '#EE5D50'
        });
        this.value = '';
        return;
    }
    
    // Validar tamaño (2MB)
    if (file.size > 2 * 1024 * 1024) {
        Swal.fire({
            icon: 'error',
            title: 'Archivo muy grande',
            text: 'El archivo no debe superar 2MB',
            confirmButtonColor: '#EE5D50'
        });
        this.value = '';
        return;
    }
    
    // Si es válido, mostrar preview
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('imagePreview').innerHTML = 
            `<img src="${e.target.result}" alt="Preview" class="w-full h-full object-cover">`;
    };
    reader.readAsDataURL(file);
});
```

### 5. Validación de Código de Barras
```javascript
function validateBarcode(barcode) {
    // EAN-13: 13 dígitos
    const ean13Regex = /^\d{13}$/;
    if (!ean13Regex.test(barcode)) {
        showError('barcode', 'El código debe tener 13 dígitos');
        return false;
    }
    
    // Validar dígito verificador
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        sum += parseInt(barcode[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    
    if (parseInt(barcode[12]) !== checkDigit) {
        showError('barcode', 'Código de barras inválido');
        return false;
    }
    
    return true;
}
```

---

## 13. RESPONSIVE - Breakpoints

```css
/* Mobile First */
sm:  640px  /* Tablets */
md:  768px  /* Desktop pequeño */
lg:  1024px /* Desktop */
xl:  1280px /* Desktop grande */
2xl: 1536px /* Desktop XL */
```

### Patrones Comunes:

```html
<!-- Ocultar en móvil -->
<div class="hidden md:block">...</div>

<!-- Grid responsive -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

<!-- Texto responsive -->
<span class="hidden sm:inline">Texto completo</span>

<!-- Flex responsive -->
<div class="flex-col sm:flex-row">
```

---

## CHECKLIST DE PÁGINA COMPLETA

- [ ] HEAD con todas las dependencias
- [ ] Tailwind config con colores brand
- [ ] Sidebar con logo + navegación + user profile
- [ ] Overlay para móvil
- [ ] Header con breadcrumbs y acciones
- [ ] Toolbar con botones de exportación
- [ ] KPI Cards (4 columnas responsive)
- [ ] Filtros (si aplica)
- [ ] Tabla con DataTables
- [ ] Columna de acciones estandarizada
- [ ] Modal para crear/editar
- [ ] Validaciones de formulario
- [ ] Notificaciones con SweetAlert2
- [ ] Scripts en orden correcto
- [ ] Badges para estados
- [ ] Iconos Phosphor (sin emojis)
- [ ] Responsive design
- [ ] Custom scrollbar
- [ ] Focus states en inputs

---

**Última actualización:** 12 de Enero, 2026  
**Versión:** 1.0
