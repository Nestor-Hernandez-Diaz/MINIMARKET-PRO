# 🎨 MINIMARKET PRO - Sistema de Diseño v1.0

> **Guía de estándares de diseño para mantener la consistencia visual en todo el proyecto.**

---

## 📋 Tabla de Contenidos

1. [Estructura Base de Páginas](#estructura-base-de-páginas)
2. [Paleta de Colores](#paleta-de-colores)
3. [Tipografía](#tipografía)
4. [Componentes del Layout](#componentes-del-layout)
5. [Componentes Reutilizables](#componentes-reutilizables)
6. [Diseño Responsive](#diseño-responsive)
7. [Iconografía](#iconografía)
8. [Animaciones y Transiciones](#animaciones-y-transiciones)
9. [Checklist de Implementación](#checklist-de-implementación)

---

## 📄 Estructura Base de Páginas

### Head Estándar

Todas las páginas deben incluir exactamente esta estructura en el `<head>`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <meta name="description" content="[Descripción de la página] - Minimarket Pro">
    <title>[Nombre de Página] - Minimarket Pro</title>
    
    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="[ruta-relativa]/assets/img/favicon.svg">
    
    <!-- Fuente: DM Sans (OBLIGATORIA) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
    
    <!-- Iconos: Phosphor Icons (OBLIGATORIO) -->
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
    
    <!-- Estilos del Sistema de Diseño (OBLIGATORIO) -->
    <link rel="stylesheet" href="[ruta-relativa]/css/styles.css">
    
    <!-- Estilos específicos de la página (OPCIONAL) -->
    <style>
        /* Solo estilos específicos de esta página */
    </style>
</head>
```

### Rutas Relativas por Nivel

| Nivel | Ejemplo | Ruta a assets |
|-------|---------|---------------|
| Nivel 2 | `/pages/sucursal/dashboard.html` | `../../` |
| Nivel 3 | `/pages/sucursal/catalogo/productos.html` | `../../../` |

---

## 🎨 Paleta de Colores

### Colores Principales (OBLIGATORIOS)

| Variable | Hex | Uso |
|----------|-----|-----|
| `brand-dark` | `#1B2559` | Textos principales, headers |
| `brand-primary` | `#4318FF` | Acciones principales, botones, enlaces |
| `brand-light` | `#F4F7FE` | Fondo general, backgrounds claros |
| `brand-gray` | `#A3AED0` | Textos secundarios, placeholders |

### Colores de Estado

| Variable | Hex | Uso |
|----------|-----|-----|
| `brand-success` | `#05CD99` | Estados exitosos, confirmaciones |
| `brand-warning` | `#FFCE20` | Alertas, advertencias |
| `brand-danger` | `#EE5D50` | Errores, eliminaciones |

### ⚠️ IMPORTANTE: Consistencia de Colores

**NUNCA usar:**
- `#2563EB` en lugar de `#4318FF` para brand-primary
- Otros tonos de azul que no sean los definidos

---

## 🔤 Tipografía

### Fuente Principal

```css
font-family: 'DM Sans', sans-serif;
```

### Escalas de Tamaño

| Clase Tailwind | Tamaño | Uso |
|----------------|--------|-----|
| `text-2xl` | 24px | Títulos de página (h2 del header) |
| `text-xl` | 20px | Títulos de sección |
| `text-lg` | 18px | Subtítulos |
| `text-sm` | 14px | Texto normal, labels |
| `text-xs` | 12px | Breadcrumbs, badges, hints |
| `text-[10px]` | 10px | Tags pequeños, subtítulos de logo |

### Pesos de Fuente

| Clase | Peso | Uso |
|-------|------|-----|
| `font-bold` | 700 | Títulos, labels importantes |
| `font-semibold` | 600 | Subtítulos, botones |
| `font-medium` | 500 | Texto con énfasis |
| `font-normal` | 400 | Texto regular |

---

## 🏗️ Componentes del Layout

### 1. Contenedor Principal

```html
<body class="antialiased overflow-hidden">
    <div class="flex h-screen w-full">
        <!-- Sidebar -->
        <!-- Área de Contenido -->
    </div>
</body>
```

### 2. Sidebar (Navegación Lateral)

```html
<aside id="sidebar" class="fixed inset-y-0 left-0 z-50 w-72 bg-white transition-transform duration-300 transform -translate-x-full lg:translate-x-0 lg:static lg:inset-0 shadow-xl lg:shadow-none flex flex-col border-r border-gray-100">
    
    <!-- Logo Area (altura fija: 80px) -->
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

### 3. Área de Contenido Principal

```html
<div class="flex-1 flex flex-col h-full relative overflow-hidden">
    
    <!-- Header (altura fija: 80px) -->
    <header>...</header>
    
    <!-- Main Content (scrollable) -->
    <main>...</main>
    
</div>
```

### 4. Header Superior

```html
<header class="h-20 bg-brand-light/50 backdrop-blur-md flex items-center justify-between px-6 lg:px-8 z-30 sticky top-0 border-b border-gray-100">
    
    <!-- Left: Toggle Móvil + Breadcrumbs -->
    <div class="flex items-center gap-4">
        <button id="sidebar-toggle" class="lg:hidden p-2 text-brand-dark rounded-lg hover:bg-white transition-colors shadow-sm">
            <i class="ph-bold ph-list text-2xl"></i>
        </button>
        
        <div class="flex flex-col">
            <span class="text-xs text-brand-gray font-medium">Sección / Subsección</span>
            <h2 class="text-2xl font-bold text-brand-dark">Título de la Página</h2>
        </div>
    </div>

    <!-- Right: Acciones -->
    <div class="flex items-center gap-3">
        
        <!-- Buscador (opcional, hidden en móvil) -->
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

        <!-- Avatar de Usuario -->
        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Juan" alt="Avatar" class="w-10 h-10 rounded-full border-2 border-white shadow-md cursor-pointer hover:border-brand-primary transition-colors">
    </div>
</header>
```

### 5. Contenido Principal (Main)

```html
<main class="flex-1 overflow-y-auto p-6 lg:p-8 scroll-smooth custom-scrollbar">
    
    <!-- Toolbar de acciones (opcional) -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
            <p class="text-brand-gray">Descripción o instrucciones de la sección</p>
        </div>
        <div class="flex gap-2">
            <!-- Botones de acción -->
        </div>
    </div>
    
    <!-- Contenido específico -->
    
</main>
```

---

## 🧩 Componentes Reutilizables

### Botones

```html
<!-- Primario (acción principal) -->
<button class="btn btn-primary">
    <i class="ph-bold ph-plus-circle"></i>
    Crear Nuevo
</button>

<!-- Secundario (acción secundaria) -->
<button class="btn btn-secondary">
    <i class="ph-bold ph-funnel"></i>
    Filtrar
</button>

<!-- Peligro (eliminar, cancelar) -->
<button class="btn btn-danger">
    <i class="ph-bold ph-trash"></i>
    Eliminar
</button>

<!-- Ghost (acciones sutiles) -->
<button class="btn btn-ghost">
    <i class="ph-bold ph-x"></i>
    Cancelar
</button>

<!-- Tamaños -->
<button class="btn btn-primary btn-sm">Pequeño</button>
<button class="btn btn-primary btn-lg">Grande</button>
```

### Cards

```html
<!-- Card básica -->
<div class="card">
    <div class="card-header">
        <h3 class="card-title">Título de la Card</h3>
    </div>
    <!-- Contenido -->
</div>

<!-- Card sin hover -->
<div class="card card-flat">
    <!-- Contenido -->
</div>
```

### Badges

```html
<span class="badge badge-success">Activo</span>
<span class="badge badge-warning">Pendiente</span>
<span class="badge badge-danger">Rechazado</span>
<span class="badge badge-info">En proceso</span>
<span class="badge badge-gray">Inactivo</span>
```

### Formularios

```html
<div class="form-group">
    <label class="form-label">Nombre del campo *</label>
    <input type="text" class="form-input" placeholder="Placeholder...">
    <span class="form-error">Mensaje de error</span>
</div>

<div class="form-group">
    <label class="form-label">Selección</label>
    <select class="form-select">
        <option>Opción 1</option>
    </select>
</div>

<div class="form-group">
    <label class="form-label">Descripción</label>
    <textarea class="form-textarea" rows="3"></textarea>
</div>
```

### Tablas

```html
<div class="table-wrapper">
    <table class="table">
        <thead>
            <tr>
                <th>Columna 1</th>
                <th>Columna 2</th>
                <th class="text-right">Acciones</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Dato 1</td>
                <td>Dato 2</td>
                <td class="text-right">
                    <button class="btn-icon-sm">
                        <i class="ph-bold ph-pencil"></i>
                    </button>
                </td>
            </tr>
        </tbody>
    </table>
</div>
```

### Modales

```html
<div id="myModal" class="modal-overlay hidden">
    <div class="modal">
        <div class="modal-header">
            <h3 class="modal-title">Título del Modal</h3>
            <button class="btn btn-ghost p-2">
                <i class="ph-bold ph-x text-xl"></i>
            </button>
        </div>
        <div class="modal-body">
            <!-- Contenido -->
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary">Cancelar</button>
            <button class="btn btn-primary">Guardar</button>
        </div>
    </div>
</div>
```

### KPI Cards

```html
<div class="card flex items-center gap-4">
    <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-brand-primary flex items-center justify-center shadow-lg shadow-blue-500/30">
        <i class="ph-fill ph-chart-bar text-2xl text-white"></i>
    </div>
    <div>
        <p class="text-sm text-brand-gray font-medium">Label del KPI</p>
        <h3 class="text-2xl font-bold text-brand-dark">S/ 1,240.50</h3>
        <p class="text-xs text-brand-success flex items-center gap-1 font-bold mt-0.5">
            <i class="ph-bold ph-trend-up"></i> +12.5%
        </p>
    </div>
</div>
```

---

## 📱 Diseño Responsive

### Breakpoints de Tailwind

| Breakpoint | Ancho mínimo | Uso |
|------------|--------------|-----|
| `sm` | 640px | Teléfonos grandes |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Pantallas grandes |

### Reglas de Responsive

1. **Sidebar**: Se oculta en móvil (`-translate-x-full`), visible en `lg:` con `lg:translate-x-0`
2. **Header**: Padding reducido en móvil (`px-6`), mayor en desktop (`lg:px-8`)
3. **Contenido**: Padding de `p-6` en móvil, `lg:p-8` en desktop
4. **Grids**: Usar `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` para KPIs

### Patrones de Ocultamiento

```html
<!-- Ocultar en móvil, mostrar en desktop -->
<div class="hidden lg:flex">...</div>

<!-- Mostrar en móvil, ocultar en desktop -->
<button class="lg:hidden">...</button>

<!-- Ocultar en móvil pequeño, mostrar desde sm -->
<span class="hidden sm:inline">Texto largo</span>
```

---

## 🔣 Iconografía

### Librería: Phosphor Icons

**CDN:**
```html
<script src="https://unpkg.com/@phosphor-icons/web@2.0.3"></script>
```

### Variantes de Peso

| Clase | Uso |
|-------|-----|
| `ph-bold` | Iconos en botones, navegación |
| `ph-fill` | Iconos de estado, indicadores |
| `ph-duotone` | Iconos decorativos, placeholders |

### Iconos Principales del Sistema

```html
<!-- Navegación -->
<i class="ph-bold ph-squares-four"></i>      <!-- Dashboard -->
<i class="ph-bold ph-shopping-cart"></i>     <!-- POS -->
<i class="ph-bold ph-receipt"></i>           <!-- Ventas -->
<i class="ph-bold ph-package"></i>           <!-- Catálogo -->
<i class="ph-bold ph-warehouse"></i>         <!-- Almacén -->
<i class="ph-bold ph-shopping-bag"></i>      <!-- Compras -->
<i class="ph-bold ph-gear"></i>              <!-- Configuración -->

<!-- Acciones -->
<i class="ph-bold ph-plus-circle"></i>       <!-- Crear -->
<i class="ph-bold ph-pencil"></i>            <!-- Editar -->
<i class="ph-bold ph-trash"></i>             <!-- Eliminar -->
<i class="ph-bold ph-eye"></i>               <!-- Ver detalle -->
<i class="ph-bold ph-download"></i>          <!-- Descargar -->
<i class="ph-bold ph-funnel"></i>            <!-- Filtrar -->

<!-- Estados -->
<i class="ph-fill ph-check-circle"></i>      <!-- Éxito -->
<i class="ph-fill ph-warning"></i>           <!-- Advertencia -->
<i class="ph-fill ph-x-circle"></i>          <!-- Error -->
<i class="ph-fill ph-info"></i>              <!-- Información -->
```

---

## ✨ Animaciones y Transiciones

### Transiciones Estándar

```css
transition-colors      /* Para cambios de color */
transition-all         /* Para transformaciones complejas */
duration-200          /* Duración estándar: 200ms */
duration-300          /* Transiciones más lentas: 300ms */
```

### Clases de Animación (styles.css)

```html
<div class="fade-in">...</div>      <!-- Aparición suave -->
<div class="slide-up">...</div>     <!-- Deslizar hacia arriba -->
<div class="loading">...</div>      <!-- Estado de carga -->
```

---

## ✅ Checklist de Implementación

### Para cada nueva página, verificar:

- [ ] Head con todos los meta tags obligatorios
- [ ] Fuente DM Sans cargada
- [ ] Phosphor Icons v2.0.3 cargado
- [ ] Tailwind config con colores brand correctos (`#4318FF` no `#2563EB`)
- [ ] styles.css vinculado correctamente
- [ ] Sidebar con estructura estándar
- [ ] Overlay de sidebar para móvil
- [ ] Header con altura h-20 y estructura estándar
- [ ] Main con clases `flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar`
- [ ] sidebar.js cargado al final del body
- [ ] app.js cargado al final del body (si aplica)

### Scripts al final del body (orden obligatorio)

```html
    <!-- jQuery (si se usa) -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    
    <!-- Librerías adicionales (DataTables, SweetAlert, etc.) -->
    
    <!-- Scripts del sistema -->
    <script src="[ruta]/js/app/sidebar.js"></script>
    <script src="[ruta]/js/app.js"></script>
    
    <!-- Script específico de la página -->
    <script src="[ruta]/js/sucursal/[modulo].js"></script>
</body>
</html>
```

---

## 📝 Notas Finales

1. **No crear estilos inline** que contradigan el sistema de diseño
2. **Usar las clases de styles.css** siempre que existan
3. **Mantener consistencia en el sidebar** - nunca modificar su estructura base
4. **Probar siempre en móvil** antes de hacer commit
5. **El color primary es `#4318FF`**, no `#2563EB`

---

*Última actualización: Diciembre 2024*
*Versión: 1.0.0*
