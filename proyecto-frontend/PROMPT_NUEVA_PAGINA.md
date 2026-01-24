# 🚀 PROMPT PARA IMPLEMENTAR NUEVAS PÁGINAS - MINIMARKET PRO

## Instrucciones de Uso
Copia este prompt y completa los campos entre `[CORCHETES]` según tu necesidad.

---

## ⚠️ ARCHIVOS DE REFERENCIA OBLIGATORIOS
Antes de implementar, el agente DEBE leer estos archivos:

1. **`_template.html`** - Estructura HTML base completa
   - Ruta: `proyecto-frontend/pages/sucursal/_template.html`
   
2. **`export-manager.js`** - Patrón de exportación Excel/PDF
   - Ruta: `proyecto-frontend/js/utils/export-manager.js`
   
3. **`styles.css`** - Clases CSS del sistema de diseño
   - Ruta: `proyecto-frontend/css/styles.css`

4. **`sidebar.js`** - Menú de navegación (para agregar nueva opción)
   - Ruta: `proyecto-frontend/js/app/sidebar.js`

5. **Página similar existente** (categorias.html, unidad-medida.html, productos.html)
   - Para copiar patrones específicos del módulo

---

## 🚨 ERRORES COMUNES A EVITAR

### JavaScript:
1. **NO usar `$` directamente** - Siempre crear alias local:
   ```javascript
   // ❌ INCORRECTO
   $('#elemento').DataTable();
   
   // ✅ CORRECTO (dentro de IIFE)
   const $ = jQuery;
   $('#elemento').DataTable();
   ```

2. **Esperar a jQuery antes de ejecutar IIFE:**
   ```javascript
   // ✅ PATRÓN OBLIGATORIO
   (function waitForjQuery() {
       if (typeof jQuery === 'undefined') {
           setTimeout(waitForjQuery, 50);
           return;
       }
       initializeModule();
   })();
   
   function initializeModule() {
       'use strict';
       const $ = jQuery;
       // ... resto del código
   }
   ```

### PDF (ExportManager):
1. **NO usar emojis** - jsPDF no soporta Unicode emojis
   ```javascript
   // ❌ INCORRECTO
   doc.text('📊 RESUMEN', x, y);
   
   // ✅ CORRECTO
   doc.text('RESUMEN', x, y);
   ```

2. **Siempre incluir espacio después de clave:**
   ```javascript
   // ❌ INCORRECTO (produce "Medida12")
   doc.text(`${key}:`, x, y);
   doc.text(`${value}`, x + keyWidth, y);
   
   // ✅ CORRECTO (produce "Medida: 12")
   const keyText = `${key}: `;
   doc.text(keyText, x, y);
   doc.text(String(value), x + keyWidth, y);
   ```

3. **Convertir valores a String:**
   ```javascript
   // ❌ INCORRECTO (puede fallar con números)
   doc.text(value, x, y);
   
   // ✅ CORRECTO
   doc.text(String(value), x, y);
   ```

### HTML:
1. **Phosphor Icons versión 2.0.3** (NO otra versión):
   ```html
   <script src="https://unpkg.com/@phosphor-icons/web@2.0.3"></script>
   ```

2. **Sidebar con `lg:inset-0`:**
   ```html
   <aside id="sidebar" class="... lg:static lg:inset-0 ...">
   ```

3. **Rutas relativas según nivel:**
   - Nivel 2 (`pages/sucursal/`): `../../`
   - Nivel 3 (`pages/sucursal/catalogo/`): `../../../`

---

## 🎨 COMPONENTES ESTANDARIZADOS

### Botones de Exportación (OBLIGATORIO)
```html
<!-- Botón Excel (verde) -->
<button id="btnExportExcel" class="btn-export-excel">
    <i class="ph ph-file-xls text-lg"></i>
    <span class="hidden sm:inline">Excel</span>
</button>

<!-- Botón PDF (rojo) -->
<button id="btnExportPDF" class="btn-export-pdf">
    <i class="ph ph-file-pdf text-lg"></i>
    <span class="hidden sm:inline">PDF</span>
</button>

<!-- Botón Nuevo/Crear (azul primario) -->
<button id="btnNew[Entidad]" class="btn btn-primary">
    <i class="ph-bold ph-plus-circle"></i>
    Nuevo [Entidad]
</button>
```

### Tarjetas KPI (4 columnas)
```html
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    <!-- KPI 1: Primary (azul) -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-primary">
            <i class="ph-fill ph-[icono]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[Etiqueta]</p>
            <p class="kpi-value" id="[idValor]">[Valor]</p>
        </div>
    </div>
    
    <!-- KPI 2: Success (verde) -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-success">
            <i class="ph-fill ph-check-circle"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">Activos</p>
            <p class="kpi-value" id="activeCount">0</p>
        </div>
    </div>
    
    <!-- KPI 3: Warning (amarillo/naranja) -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-warning">
            <i class="ph-fill ph-[icono]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[Etiqueta]</p>
            <p class="kpi-value" id="[idValor]">0</p>
        </div>
    </div>
    
    <!-- KPI 4: Info (azul claro) -->
    <div class="kpi-card">
        <div class="kpi-icon kpi-icon-info">
            <i class="ph-fill ph-[icono]"></i>
        </div>
        <div class="kpi-content">
            <p class="kpi-label">[Etiqueta]</p>
            <p class="kpi-value" id="[idValor]">0</p>
        </div>
    </div>
</div>
```

**Variantes de iconos KPI disponibles:**
- `kpi-icon-primary` - Azul (#4318FF)
- `kpi-icon-success` - Verde (#05CD99)
- `kpi-icon-warning` - Amarillo/Naranja
- `kpi-icon-info` - Azul claro (#3B82F6)
- `kpi-icon-danger` - Rojo (#EE5D50)

### Iconos de Acciones en Tabla
```javascript
// En la función renderActions() del JavaScript:
function renderActions(item) {
    return `
        <div class="action-icons">
            <button onclick="view(${item.id})" class="action-icon action-icon-view" title="Ver detalles">
                <i class="ph ph-eye text-lg"></i>
            </button>
            <button onclick="edit(${item.id})" class="action-icon action-icon-edit" title="Editar">
                <i class="ph ph-pencil-simple text-lg"></i>
            </button>
            <button onclick="confirmDelete(${item.id})" class="action-icon action-icon-delete" title="Eliminar">
                <i class="ph ph-trash text-lg"></i>
            </button>
        </div>
    `;
}
```

**Clases de iconos de acción:**
- `action-icon-view` - Hover azul primario (ver detalles)
- `action-icon-edit` - Hover azul claro (editar)
- `action-icon-delete` - Hover rojo (eliminar)
- `action-icon-warning` - Hover naranja (ajustar, anular)
- `action-icon-success` - Hover verde (imprimir, confirmar)
- `action-icon-download` - Hover verde oscuro (descargar)
- `action-icon-upload` - Hover morado (enviar, subir)

### Tarjetas de Alerta (para vencimientos, alertas especiales)
```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
    <!-- Alerta Crítica (rojo) -->
    <div class="alert-card alert-card-critical" id="filter-critical">
        <div class="alert-card-content">
            <p class="alert-card-label">Crítico (≤7 días)</p>
            <p class="alert-card-value" id="count-critical">0</p>
            <p class="alert-card-subtitle">Descripción breve</p>
        </div>
        <div class="alert-card-icon">
            <i class="ph-fill ph-warning"></i>
        </div>
    </div>
    
    <!-- Alerta Advertencia (amarillo) -->
    <div class="alert-card alert-card-warning" id="filter-warning">
        <div class="alert-card-content">
            <p class="alert-card-label">Advertencia (≤15 días)</p>
            <p class="alert-card-value" id="count-warning">0</p>
            <p class="alert-card-subtitle">Descripción breve</p>
        </div>
        <div class="alert-card-icon">
            <i class="ph-fill ph-clock-countdown"></i>
        </div>
    </div>
    
    <!-- Alerta Precaución (azul) -->
    <div class="alert-card alert-card-caution" id="filter-caution">
        <div class="alert-card-content">
            <p class="alert-card-label">Precaución (≤30 días)</p>
            <p class="alert-card-value" id="count-caution">0</p>
            <p class="alert-card-subtitle">Descripción breve</p>
        </div>
        <div class="alert-card-icon">
            <i class="ph-fill ph-info"></i>
        </div>
    </div>
</div>
```

**Variantes de alert-card:**
- `alert-card-critical` - Rojo (situaciones urgentes)
- `alert-card-warning` - Amarillo (requiere atención)
- `alert-card-caution` - Azul (monitorear)

### Iconos Phosphor Recomendados
| Acción | Icono | Clase |
|--------|-------|-------|
| Ver | 👁️ | `ph-eye` |
| Editar | ✏️ | `ph-pencil-simple` |
| Eliminar | 🗑️ | `ph-trash` |
| Nuevo/Crear | ➕ | `ph-plus-circle` |
| Exportar Excel | 📊 | `ph-file-xls` |
| Exportar PDF | 📄 | `ph-file-pdf` |
| Buscar | 🔍 | `ph-magnifying-glass` |
| Filtrar | 🔽 | `ph-funnel` |
| Limpiar filtros | ❌ | `ph-x-circle` |
| Guardar | ✅ | `ph-check-circle` |
| Cancelar | ✖️ | `ph-x` |
| Configuración | ⚙️ | `ph-gear` |
| Usuario | 👤 | `ph-user` |
| Producto | 📦 | `ph-package` |
| Categoría | 📁 | `ph-folders` |
| Unidad de medida | 📏 | `ph-ruler` |
| Precio | 💲 | `ph-currency-dollar` |
| Certificado/SUNAT | 📜 | `ph-certificate` |

---

## 📋 PROMPT MAESTRO

```
IMPLEMENTAR NUEVA PÁGINA: [NOMBRE DE LA PÁGINA]

## CONTEXTO DEL MÓDULO
- Módulo: [sucursal | superadmin | cliente]
- Subcarpeta: [catalogo | pos | ventas | logistica | compras | config | auth]
- Nombre del archivo HTML: [nombre-archivo.html]
- Nombre del archivo JS: [nombre-modulo.js]

## DESCRIPCIÓN FUNCIONAL
[Describe qué debe hacer esta página. Ejemplo:]
- Gestión CRUD de [entidad]
- Listado con filtros de [campos]
- Exportación a Excel/PDF
- Modal para crear/editar
- Validaciones de [campos requeridos]

## CAMPOS DE LA ENTIDAD
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| [campo1] | [text/number/select/date/checkbox] | [Sí/No] | [descripción] |
| [campo2] | [tipo] | [Sí/No] | [descripción] |
| [campo3] | [tipo] | [Sí/No] | [descripción] |

## COLUMNAS DE LA TABLA (DataTable)
1. [Columna 1] - [alineación: left/center/right]
2. [Columna 2] - [alineación]
3. [Columna 3] - [alineación]
4. Acciones - center

## TARJETAS DE ESTADÍSTICAS (opcional)
1. [Stat 1]: [Icono ph-*] - [Descripción]
2. [Stat 2]: [Icono ph-*] - [Descripción]
3. [Stat 3]: [Icono ph-*] - [Descripción]
4. [Stat 4]: [Icono ph-*] - [Descripción]

## FILTROS ADICIONALES (opcional)
- [Filtro 1]: [tipo: select/date/text]
- [Filtro 2]: [tipo]

## ACCIONES POR FILA
- [ ] Ver detalles
- [ ] Editar
- [ ] Eliminar
- [ ] [Otra acción específica]

## VALIDACIONES ESPECIALES
- [Validación 1]
- [Validación 2]

## DATOS MOCK (mínimo 5 registros de ejemplo)
[Proporciona ejemplos de datos si los tienes]

## REFERENCIAS
Seguir los patrones establecidos en:
- HTML: _template.html, categorias.html, unidad-medida.html
- JS: categories.js, units.js (IIFE + jQuery alias)
- Exportación: ExportManager (export-manager.js)
- Estilos: styles.css (clases .btn, .badge, .card, .modal-*, .form-*)
```

---

## 📐 PATRONES OBLIGATORIOS A SEGUIR

### 1. ESTRUCTURA HTML (Basada en _template.html)

**⚠️ IMPORTANTE: Copiar estructura exacta de `_template.html` y modificar solo:**
- Meta description y title
- Breadcrumb y título del header
- Contenido del main
- Modales específicos
- Script del módulo

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <meta name="description" content="[Descripción] - Minimarket Pro">
    <title>[Título] - Minimarket Pro</title>
    
    <!-- Favicon (ajustar ruta según nivel) -->
    <link rel="icon" type="image/svg+xml" href="../../../assets/img/favicon.svg">
    
    <!-- Fuente: DM Sans (OBLIGATORIA - NO CAMBIAR) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
    
    <!-- Phosphor Icons (VERSIÓN EXACTA - NO CAMBIAR) -->
    <script src="https://unpkg.com/@phosphor-icons/web@2.0.3"></script>
    
    <!-- Tailwind CSS con configuración estándar -->
    <script src="https://cdn.tailwindcss.com?plugins=forms"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['DM Sans', 'sans-serif'],
                    },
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
    
    <!-- DataTables CSS (si usa tablas) -->
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.7/css/jquery.dataTables.min.css">
    
    <!-- Sistema de Diseño (OBLIGATORIO) -->
    <link rel="stylesheet" href="../../../css/styles.css">
</head>
<body class="antialiased overflow-hidden">

    <div class="flex h-screen w-full">

        <!-- ═══════════════════════════════════════════════════════════════════
             SIDEBAR - COPIAR EXACTO DE _template.html
             Clase obligatoria: lg:static lg:inset-0
             ═══════════════════════════════════════════════════════════════════ -->
        <aside id="sidebar" class="fixed inset-y-0 left-0 z-50 w-72 bg-white transition-transform duration-300 transform -translate-x-full lg:translate-x-0 lg:static lg:inset-0 shadow-xl lg:shadow-none flex flex-col border-r border-gray-100">
            
            <!-- Logo Area (h-20) -->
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

            <!-- User Profile (OBLIGATORIO - con ph-caret-right) -->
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

        <!-- Overlay para móvil -->
        <div id="sidebar-overlay" class="fixed inset-0 bg-brand-dark/50 z-40 hidden lg:hidden backdrop-blur-sm"></div>

        <!-- ═══════════════════════════════════════════════════════════════════
             ÁREA DE CONTENIDO PRINCIPAL
             ═══════════════════════════════════════════════════════════════════ -->
        <div class="flex-1 flex flex-col h-full relative overflow-hidden">

            <!-- HEADER (h-20 OBLIGATORIO) -->
            <header class="h-20 bg-brand-light/50 backdrop-blur-md flex items-center justify-between px-6 lg:px-8 z-30 sticky top-0 border-b border-gray-100">
                
                <!-- Left: Toggle Móvil + Breadcrumbs -->
                <div class="flex items-center gap-4">
                    <button id="sidebar-toggle" class="lg:hidden p-2 text-brand-dark rounded-lg hover:bg-white transition-colors shadow-sm">
                        <i class="ph-bold ph-list text-2xl"></i>
                    </button>
                    
                    <div class="flex flex-col">
                        <span class="text-xs text-brand-gray font-medium">Módulo / Sección</span>
                        <h2 class="text-2xl font-bold text-brand-dark">[TÍTULO DE PÁGINA]</h2>
                    </div>
                </div>

                <!-- Right: Acciones del Header (COPIAR EXACTO de _template.html) -->
                <div class="flex items-center gap-3">
                    <!-- Buscador -->
                    <div class="hidden md:flex items-center bg-white rounded-full px-4 py-2.5 w-64 shadow-sm border border-gray-100">
                        <i class="ph-bold ph-magnifying-glass text-brand-gray"></i>
                        <input type="text" placeholder="Buscar..." class="bg-transparent border-none outline-none text-sm ml-2 w-full text-brand-dark placeholder-gray-400">
                    </div>

                    <!-- Notificaciones -->
                    <button class="w-10 h-10 rounded-full flex items-center justify-center text-brand-gray hover:bg-white hover:text-brand-primary transition-colors relative shadow-sm border border-gray-100 bg-white">
                        <i class="ph-bold ph-bell text-xl"></i>
                        <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>

                    <!-- Selector de Sucursal -->
                    <div class="hidden sm:flex items-center gap-2 px-3 py-2 bg-white rounded-full cursor-pointer hover:shadow-md transition-all border border-gray-100">
                        <i class="ph-fill ph-storefront text-brand-primary"></i>
                        <span class="text-xs font-bold text-brand-dark">Tienda Principal</span>
                        <i class="ph-bold ph-caret-down text-xs text-brand-gray"></i>
                    </div>

                    <!-- Avatar -->
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Juan" alt="Avatar" class="w-10 h-10 rounded-full border-2 border-white shadow-md cursor-pointer hover:border-brand-primary transition-colors">
                </div>
            </header>

            <!-- ═══════════════════════════════════════════════════════════════
                 MAIN CONTENT (overflow-y-auto custom-scrollbar OBLIGATORIO)
                 ═══════════════════════════════════════════════════════════════ -->
            <main class="flex-1 overflow-y-auto p-6 lg:p-8 scroll-smooth custom-scrollbar">
                
                <!-- CONTENIDO ESPECÍFICO DE LA PÁGINA AQUÍ -->
                
            </main>
        </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         MODALES
         ═══════════════════════════════════════════════════════════════════════ -->
    
    <!-- Modal CRUD -->
    <div id="[nombre]Modal" class="modal-overlay hidden">
        <div class="modal" style="max-width: 600px;">
            <div class="modal-header">
                <h3 class="modal-title" id="modalTitle">Nuevo [Nombre]</h3>
                <button type="button" id="btnCloseModal" class="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <i class="ph-bold ph-x text-xl text-brand-gray"></i>
                </button>
            </div>
            <form id="[nombre]Form" class="modal-body">
                <!-- Campos del formulario -->
                <div class="form-group">
                    <label class="form-label">[Campo] *</label>
                    <input type="text" id="[campo]" class="form-input" required>
                </div>
            </form>
            <div class="modal-footer">
                <button type="button" id="btnCancelModal" class="btn btn-secondary">Cancelar</button>
                <button type="submit" form="[nombre]Form" class="btn btn-primary">
                    <i class="ph-bold ph-check-circle"></i>
                    Guardar
                </button>
            </div>
        </div>
    </div>

    <!-- Modal Eliminar -->
    <div id="deleteModal" class="modal-overlay hidden">
        <div class="modal" style="max-width: 450px;">
            <div class="modal-body text-center py-8">
                <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="ph-fill ph-trash text-3xl text-red-500"></i>
                </div>
                <h3 class="text-xl font-bold text-brand-dark mb-2">¿Eliminar?</h3>
                <p class="text-brand-gray" id="deleteMessage">¿Confirmar eliminación?</p>
            </div>
            <div class="modal-footer justify-center">
                <button type="button" id="btnCancelDelete" class="btn btn-secondary">Cancelar</button>
                <button type="button" id="btnConfirmDelete" class="btn bg-red-500 hover:bg-red-600 text-white">
                    <i class="ph-bold ph-trash"></i>
                    Eliminar
                </button>
            </div>
        </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════
         SCRIPTS (ORDEN OBLIGATORIO)
         ═══════════════════════════════════════════════════════════════════════ -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.7/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    
    <!-- Exportación -->
    <script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
    
    <!-- Scripts del Sistema -->
    <script src="../../../js/app.js"></script>
    <script src="../../../js/app/sidebar.js"></script>
    <script src="../../../js/services/api.js"></script>
    <script src="../../../js/utils/export-manager.js"></script>
    
    <!-- Script del módulo -->
    <script src="../../../js/sucursal/[nombre].js"></script>
    
    <!-- Inicialización -->
    <script>
        function initWhenReady() {
            if (typeof jQuery !== 'undefined' && typeof jQuery.fn.DataTable !== 'undefined') {
                if (typeof window.init[Nombre]Module === 'function') {
                    window.init[Nombre]Module();
                }
            } else {
                setTimeout(initWhenReady, 100);
            }
        }
        initWhenReady();
    </script>
</body>
</html>
```

### 2. ESTRUCTURA JAVASCRIPT (Patrón Probado)
```javascript
/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MINIMARKET PRO - Módulo de [Nombre]
 * ═══════════════════════════════════════════════════════════════════════════
 * Archivo: [nombre].js
 * Descripción: [Descripción del módulo]
 */

// ═══════════════════════════════════════════════════════════════════════════
// ESPERAR A JQUERY (OBLIGATORIO - Evita error "$ is not defined")
// ═══════════════════════════════════════════════════════════════════════════
(function waitForjQuery() {
    if (typeof jQuery === 'undefined') {
        setTimeout(waitForjQuery, 50);
        return;
    }
    // jQuery está disponible, inicializar el módulo
    initializeModule();
})();

function initializeModule() {
    'use strict';
    
    // ═══════════════════════════════════════════════════════════════════════
    // ALIAS LOCAL DE JQUERY (OBLIGATORIO - Evita conflictos con app.js)
    // ═══════════════════════════════════════════════════════════════════════
    const $ = jQuery;

    // ═══════════════════════════════════════════════════════════════════════
    // DATOS MOCK (Reemplazar con API en producción)
    // ═══════════════════════════════════════════════════════════════════════
    let DATA = [
        { id: 1, nombre: 'Ejemplo 1', activo: true },
        { id: 2, nombre: 'Ejemplo 2', activo: true },
        // ...más datos
    ];
    
    // ═══════════════════════════════════════════════════════════════════════
    // VARIABLES DEL MÓDULO
    // ═══════════════════════════════════════════════════════════════════════
    let dataTable = null;
    let currentItem = null;
    let deleteItemId = null;
    
    // ═══════════════════════════════════════════════════════════════════════
    // INICIALIZACIÓN (Expuesta a window para llamar desde HTML)
    // ═══════════════════════════════════════════════════════════════════════
    window.init[Nombre]Module = function() {
        console.log('✅ Módulo de [Nombre] inicializado');
        
        initDataTable();
        bindEvents();
        updateStats();
        loadTableData();
    };
    
    // ═══════════════════════════════════════════════════════════════════════
    // DATATABLE
    // ═══════════════════════════════════════════════════════════════════════
    function initDataTable() {
        dataTable = $('#[nombre]Table').DataTable({
            language: {
                url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json',
                search: "",
                searchPlaceholder: "Buscar...",
            },
            order: [[0, 'asc']],
            pageLength: 10,
            responsive: true,
            columnDefs: [
                { orderable: false, targets: -1 } // Última columna (acciones) no ordenable
            ]
        });
    }
    
    function loadTableData() {
        dataTable.clear();
        
        DATA.forEach(item => {
            dataTable.row.add([
                item.id,
                item.nombre,
                renderStatusBadge(item.activo),
                renderActions(item)
            ]);
        });
        
        dataTable.draw();
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // RENDERIZADO DE CELDAS
    // ═══════════════════════════════════════════════════════════════════════
    function renderStatusBadge(activo) {
        if (activo) {
            return `<span class="badge badge-success">
                <i class="ph-fill ph-check-circle"></i> Activo
            </span>`;
        }
        return `<span class="badge badge-secondary">
            <i class="ph-fill ph-minus-circle"></i> Inactivo
        </span>`;
    }
    
    function renderActions(item) {
        return `
            <div class="flex items-center justify-end gap-1">
                <button onclick="view[Nombre](${item.id})" class="p-2 text-brand-gray hover:text-brand-primary hover:bg-brand-light rounded-lg transition-colors" title="Ver">
                    <i class="ph-bold ph-eye text-lg"></i>
                </button>
                <button onclick="edit[Nombre](${item.id})" class="p-2 text-brand-gray hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                    <i class="ph-bold ph-pencil-simple text-lg"></i>
                </button>
                <button onclick="confirmDelete[Nombre](${item.id})" class="p-2 text-brand-gray hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                    <i class="ph-bold ph-trash text-lg"></i>
                </button>
            </div>
        `;
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // EVENTOS
    // ═══════════════════════════════════════════════════════════════════════
    function bindEvents() {
        // Botón Nuevo
        $('#btnNew[Nombre]').on('click', () => openModal());
        
        // Cerrar Modal
        $('#btnCloseModal, #btnCancelModal').on('click', () => closeModal());
        
        // Submit del formulario
        $('#[nombre]Form').on('submit', (e) => {
            e.preventDefault();
            saveItem();
        });
        
        // Cerrar modales con Escape
        $(document).on('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
                closeDeleteModal();
            }
        });
        
        // Cerrar modal al hacer clic fuera
        $('#[nombre]Modal, #deleteModal').on('click', function(e) {
            if (e.target === this) {
                closeModal();
                closeDeleteModal();
            }
        });
        
        // Exportaciones
        $('#btnExportExcel').on('click', exportToExcel);
        $('#btnExportPDF').on('click', exportToPDF);
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // CRUD OPERATIONS
    // ═══════════════════════════════════════════════════════════════════════
    function openModal(item = null) {
        currentItem = item;
        
        if (item) {
            $('#modalTitle').text('Editar [Nombre]');
            // Llenar campos del formulario
            $('#[campo]').val(item.[campo]);
        } else {
            $('#modalTitle').text('Nuevo [Nombre]');
            $('#[nombre]Form')[0].reset();
        }
        
        $('#[nombre]Modal').removeClass('hidden').addClass('flex');
        $('#[campoPrincipal]').focus();
    }
    
    function closeModal() {
        $('#[nombre]Modal').addClass('hidden').removeClass('flex');
        currentItem = null;
        $('#[nombre]Form')[0].reset();
    }
    
    function saveItem() {
        const itemData = {
            // Extraer datos del formulario
            [campo]: $('#[campo]').val().trim(),
        };
        
        // Validaciones
        if (!itemData.[campo]) {
            showToast('error', 'El campo [campo] es obligatorio');
            return;
        }
        
        if (currentItem) {
            // Editar existente
            const index = DATA.findIndex(i => i.id === currentItem.id);
            if (index !== -1) {
                DATA[index] = { ...DATA[index], ...itemData };
            }
            showToast('success', '[Nombre] actualizado correctamente');
        } else {
            // Crear nuevo
            const newId = Math.max(...DATA.map(i => i.id), 0) + 1;
            DATA.push({ id: newId, ...itemData });
            showToast('success', '[Nombre] creado correctamente');
        }
        
        closeModal();
        loadTableData();
        updateStats();
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // EXPORTACIÓN (Usando ExportManager - PATRÓN ESTÁNDAR)
    // ═══════════════════════════════════════════════════════════════════════
    function exportToExcel() {
        if (DATA.length === 0) {
            showToast('warning', 'No hay datos para exportar');
            return;
        }
        
        // Preparar datos (claves = encabezados de columna)
        const excelData = DATA.map(item => ({
            'ID': item.id,
            'Nombre': item.nombre,
            'Estado': item.activo ? 'Activo' : 'Inactivo'
        }));
        
        // Resumen para hoja adicional
        const summary = {
            'Total Registros': DATA.length,
            'Activos': DATA.filter(i => i.activo).length,
            'Fecha de exportación': ExportManager.formatDate(new Date(), true)
        };
        
        ExportManager.toExcel({
            data: excelData,
            fileName: '[Nombre]',
            sheetName: '[Nombre]',
            summary: summary,
            onSuccess: (result) => {
                showToast('success', `Excel generado con ${result.rows} registros`);
            },
            onError: (error) => {
                showToast('error', `Error: ${error}`);
            }
        });
    }
    
    function exportToPDF() {
        if (DATA.length === 0) {
            showToast('warning', 'No hay datos para exportar');
            return;
        }
        
        // Headers de la tabla (array simple)
        const headers = ['ID', 'Nombre', 'Estado'];
        
        // Datos de la tabla (array de arrays)
        const pdfData = DATA.map(item => [
            item.id,
            item.nombre,
            item.activo ? 'Activo' : 'Inactivo'
        ]);
        
        // KPIs para mostrar en header del PDF
        const kpis = {
            'Total': DATA.length,
            'Activos': DATA.filter(i => i.activo).length
        };
        
        // Resumen para mostrar al final del PDF
        // ⚠️ NO usar emojis - jsPDF no los soporta
        // ⚠️ Los valores se muestran como "Clave: Valor"
        const summary = {
            'Total Registros': DATA.length,
            'Registros Activos': DATA.filter(i => i.activo).length,
            'Registros Inactivos': DATA.filter(i => !i.activo).length
        };
        
        // Estilos de columnas (índice: configuración)
        const columnStyles = {
            0: { cellWidth: 20, halign: 'center' },   // ID
            1: { cellWidth: 100, halign: 'left' },    // Nombre
            2: { cellWidth: 30, halign: 'center' }    // Estado
        };
        
        ExportManager.toPDF({
            data: pdfData,
            headers: headers,
            title: 'Reporte de [Nombre]',  // Sin emojis
            fileName: '[Nombre]',
            orientation: 'landscape',       // 'portrait' o 'landscape'
            kpis: kpis,
            summary: summary,
            columnStyles: columnStyles,
            onSuccess: (result) => {
                showToast('success', `PDF generado con ${result.rows} registros`);
            },
            onError: (error) => {
                showToast('error', `Error: ${error}`);
            }
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // ESTADÍSTICAS
    // ═══════════════════════════════════════════════════════════════════════
    function updateStats() {
        $('#totalItems').text(DATA.length);
        $('#activeItems').text(DATA.filter(i => i.activo).length);
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // UTILIDADES
    // ═══════════════════════════════════════════════════════════════════════
    function showToast(type, message) {
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        
        Toast.fire({
            icon: type,
            title: message
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // EXPONER FUNCIONES GLOBALMENTE (para onclick en HTML)
    // ═══════════════════════════════════════════════════════════════════════
    window.view[Nombre] = function(id) { /* ver detalles */ };
    window.edit[Nombre] = function(id) { 
        const item = DATA.find(i => i.id === id);
        if (item) openModal(item);
    };
    window.confirmDelete[Nombre] = function(id) { /* mostrar modal de confirmación */ };

} // Fin de initializeModule
```

### 3. CLASES CSS DISPONIBLES

**Botones:**
- `.btn` - Base
- `.btn-primary` - Azul principal
- `.btn-secondary` - Gris
- `.btn-success` - Verde
- `.btn-danger` - Rojo

**Badges:**
- `.badge` - Base
- `.badge-success` - Verde
- `.badge-warning` - Amarillo
- `.badge-danger` - Rojo
- `.badge-info` - Azul
- `.badge-gray` - Gris
- `.badge-secondary` - Gris claro

**Formularios:**
- `.form-group` - Contenedor
- `.form-label` - Etiqueta
- `.form-input` - Input text
- `.form-select` - Select
- `.form-textarea` - Textarea
- `.form-checkbox` - Checkbox

**Modales:**
- `.modal-overlay` - Fondo oscuro
- `.modal` - Contenedor modal
- `.modal-header` - Cabecera
- `.modal-title` - Título
- `.modal-body` - Cuerpo
- `.modal-footer` - Pie

**Cards:**
- `.card` - Tarjeta con sombra
- `.card-flat` - Tarjeta sin sombra

### 4. ICONOS (Phosphor Icons)
Usar formato: `<i class="ph-bold ph-[nombre]"></i>`

Comunes:
- `ph-plus-circle` - Crear
- `ph-pencil-simple` - Editar
- `ph-trash` - Eliminar
- `ph-eye` - Ver
- `ph-x` - Cerrar
- `ph-magnifying-glass` - Buscar
- `ph-funnel` - Filtrar
- `ph-file-xls` - Excel
- `ph-file-pdf` - PDF
- `ph-check-circle` - Éxito
- `ph-warning` - Advertencia

### 5. COLORES BRAND
```
primary: #4318FF (Azul violeta)
dark: #1B2559 (Azul oscuro)
light: #F4F7FE (Gris muy claro)
gray: #A3AED0 (Gris medio)
success: #05CD99 (Verde)
warning: #FFCE20 (Amarillo)
danger: #EE5D50 (Rojo)
```

---

## 📝 EJEMPLO DE USO DEL PROMPT

```
IMPLEMENTAR NUEVA PÁGINA: Gestión de Proveedores

## CONTEXTO DEL MÓDULO
- Módulo: sucursal
- Subcarpeta: compras
- Nombre del archivo HTML: proveedores.html
- Nombre del archivo JS: suppliers.js

## DESCRIPCIÓN FUNCIONAL
- CRUD completo de proveedores
- Listado con búsqueda y filtros
- Exportación a Excel/PDF
- Modal para crear/editar proveedor
- Validación de RUC (11 dígitos)

## CAMPOS DE LA ENTIDAD
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| ruc | text | Sí | RUC del proveedor (11 dígitos) |
| razonSocial | text | Sí | Razón social |
| nombreComercial | text | No | Nombre comercial |
| direccion | text | Sí | Dirección fiscal |
| telefono | text | No | Teléfono de contacto |
| email | email | No | Correo electrónico |
| contacto | text | No | Nombre del contacto |
| activo | checkbox | No | Estado activo/inactivo |

## COLUMNAS DE LA TABLA
1. RUC - center
2. Razón Social - left
3. Teléfono - center
4. Email - left
5. Contacto - left
6. Estado - center
7. Acciones - center

## TARJETAS DE ESTADÍSTICAS
1. Total Proveedores: ph-users-three
2. Activos: ph-check-circle
3. Con Pedidos: ph-shopping-cart
4. Nuevos (mes): ph-user-plus

## ACCIONES POR FILA
- [x] Ver detalles
- [x] Editar
- [x] Eliminar

## VALIDACIONES ESPECIALES
- RUC debe tener exactamente 11 dígitos numéricos
- Email debe ser válido si se proporciona
- No permitir eliminar proveedores con pedidos asociados

## REFERENCIAS
Basarse en categorias.html y unidad-medida.html
```

---

## ✅ CHECKLIST POST-IMPLEMENTACIÓN

Después de crear la página, verificar:

- [ ] HTML sigue estructura de _template.html
- [ ] Phosphor Icons versión @2.0.3
- [ ] Sidebar tiene `lg:inset-0`
- [ ] Header tiene h-20 con todos los elementos
- [ ] Main tiene `overflow-y-auto custom-scrollbar`
- [ ] JS usa IIFE con `const $ = jQuery;`
- [ ] JS espera a jQuery antes de ejecutar
- [ ] Exportación usa ExportManager
- [ ] Modal tiene clases estándar
- [ ] Badges usan clases del sistema
- [ ] Botones usan clases .btn-*
- [ ] Añadido al sidebar.js (si es necesario)
- [ ] Sin errores en consola
