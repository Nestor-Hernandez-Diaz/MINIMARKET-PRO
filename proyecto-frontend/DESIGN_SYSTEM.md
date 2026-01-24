    # 🎨 MINIMARKET PRO - Design System v2.0

    > **Sistema de Diseño Profesional para SaaS Multi-tenant**
    > 
    > Este documento define los estándares visuales, componentes y patrones de diseño para mantener consistencia en todo el proyecto Minimarket Pro.

    ---

    ## 📋 Tabla de Contenidos

Perfecto, el archivo no existe. Voy a crearlo con el Design System completo:

Created DESIGN_SYSTEM.md

Summarized conversation history

✅ DESIGN_SYSTEM.md creado exitosamente

El documento completo incluye todas las secciones que analizamos:


    1. [Fundamentos del Sistema](#i-fundamentos-del-sistema)
    2. [Tipografía y Texto](#ii-tipografía-y-texto)
    3. [Paleta de Colores](#iii-paleta-de-colores)
    4. [Espaciado y Layout](#iv-espaciado-y-layout)
    5. [Componentes Estructurales](#v-componentes-estructurales)
    6. [Componentes Atómicos](#vi-componentes-atómicos)
    7. [Elementos Funcionales](#vii-elementos-funcionales)
    8. [Animaciones y Transiciones](#viii-animaciones-y-transiciones)
    9. [Recursos Visuales](#ix-recursos-visuales)
    10. [Estados y Feedback](#x-estados-y-feedback)
    11. [Responsive Design](#xi-responsive-design)
    12. [Accesibilidad](#xii-accesibilidad)
    13. [Performance](#xiii-performance)
    14. [Checklist de Implementación](#xiv-checklist-de-implementación)

    ---

    ## I. FUNDAMENTOS DEL SISTEMA

    ### 1.1 Arquitectura Visual por Contexto

    El proyecto tiene **3 entornos diferenciados** visualmente:

    | Entorno | Usuario | Color Principal | Descripción |
    |---------|---------|-----------------|-------------|
    | **SUPERADMIN** | Operador SaaS | `#7530ff` (Púrpura) | Panel de gestión de la plataforma |
    | **SUCURSAL** | Tenant/Staff | `#4318FF` (Azul) | Panel de operación del negocio |
    | **CLIENTE** | Usuario final | `#10B981` (Verde) | Tienda online e-commerce |

    ### 1.2 Principios de Diseño

    1. **Consistencia**: Mismo componente = Mismo comportamiento
    2. **Accesibilidad**: Contraste WCAG 2.1 AA mínimo (4.5:1)
    3. **Responsive**: Mobile-first approach
    4. **Performance**: Optimización de assets y animaciones
    5. **Escalabilidad**: Componentes reutilizables

    ### 1.3 Tecnologías Base

    ```
    Framework CSS:    Tailwind CSS v3.x (CDN)
    Fuente:           DM Sans (Google Fonts)
    Iconografía:      Phosphor Icons v2.0.3
    ```

    ---

    ## II. TIPOGRAFÍA Y TEXTO

    ### 2.1 Fuente Principal

    ```css
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    ```

    **Carga obligatoria en cada página:**
    ```html
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
    ```

    ### 2.2 Escala Tipográfica

    | Clase Tailwind | Tamaño | Line Height | Uso |
    |----------------|--------|-------------|-----|
    | `text-xs` | 12px | 16px | Badges, hints, subtítulos pequeños |
    | `text-sm` | 14px | 20px | **Texto regular**, labels, inputs |
    | `text-base` | 16px | 24px | Texto base (body) |
    | `text-lg` | 18px | 28px | Subtítulos destacados |
    | `text-xl` | 20px | 28px | Títulos de sección (h3) |
    | `text-2xl` | 24px | 32px | **Títulos de página (h2)** |
    | `text-3xl` | 30px | 36px | Títulos principales (h1) |
    | `text-4xl` | 36px | 40px | Hero titles |
    | `text-[10px]` | 10px | 14px | Tags de logo, micro text |

    ### 2.3 Pesos de Fuente

    | Clase | Peso | Uso |
    |-------|------|-----|
    | `font-normal` | 400 | Texto regular, párrafos |
    | `font-medium` | 500 | Énfasis leve, navegación inactiva |
    | `font-semibold` | 600 | Subtítulos, botones, labels importantes |
    | `font-bold` | 700 | **Títulos**, valores numéricos destacados |

    ### 2.4 Jerarquía de Contenido

    ```html
    <!-- H1: Título principal (landing/hero) -->
    <h1 class="text-3xl lg:text-4xl font-bold text-brand-dark">

    <!-- H2: Título de página en dashboard -->
    <h2 class="text-2xl font-bold text-brand-dark">

    <!-- H3: Título de sección/card -->
    <h3 class="text-xl font-bold text-brand-dark">
    <h3 class="text-lg font-bold text-brand-dark">

    <!-- Label: Formularios, KPIs -->
    <label class="text-sm font-semibold text-gray-700">
    <p class="text-sm text-gray-600 font-medium">

    <!-- Body: Texto regular -->
    <p class="text-sm text-gray-600">

    <!-- Caption: Texto secundario -->
    <span class="text-xs text-gray-500">
    ```

    ---

    ## III. PALETA DE COLORES

    ### 3.1 Colores Base (Compartidos)

    ```css
    /* Variables CSS */
    :root {
    /* Neutrales (Todos los entornos) */
    --brand-dark: #1B2559;      /* Textos principales */
    --brand-light: #F4F7FE;     /* Fondo general */
    --brand-gray: #A3AED0;      /* Textos secundarios */
    }
    ```

    **Tailwind Config:**
    ```javascript
    colors: {
    brand: {
        dark: '#1B2559',
        light: '#F4F7FE',
        gray: '#A3AED0',
    }
    }
    ```

    ### 3.2 Escala de Grises (Tailwind Default)

    | Variable | Hex | Uso |
    |----------|-----|-----|
    | `gray-50` | #F9FAFB | Fondos hover, backgrounds sutiles |
    | `gray-100` | #F3F4F6 | Fondos de cards secundarios |
    | `gray-200` | #E5E7EB | Bordes, dividers |
    | `gray-300` | #D1D5DB | Bordes hover |
    | `gray-400` | #9CA3AF | Placeholders |
    | `gray-500` | #6B7280 | Texto disabled |
    | `gray-600` | #4B5563 | Texto secundario |
    | `gray-700` | #374151 | Texto principal alternativo |
    | `gray-900` | #111827 | Texto muy oscuro |

    ### 3.3 Colores por Contexto

    #### A) SUPERADMIN

    ```javascript
    admin: {
    primary: '#7530ff',        // Acciones principales
    'primary-dark': '#5a1fd1', // Hover
    secondary: '#8B5CF6',      // Acentos
    accent: '#EC4899',         // Destacados especiales
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    }
    ```

    **Gradiente principal:**
    ```css
    .gradient-admin-primary {
    background: linear-gradient(135deg, #7530ff 0%, #8B5CF6 100%);
    }
    ```

    #### B) SUCURSAL

    ```javascript
    brand: {
    primary: '#4318FF',        // Acciones principales
    'primary-dark': '#3311cc', // Hover
    success: '#05CD99',        // Estados exitosos
    warning: '#FFCE20',        // Advertencias
    danger: '#EE5D50',         // Errores
    }
    ```

    #### C) CLIENTE/TIENDA

    ```javascript
    shop: {
    primary: '#10B981',        // CTAs, agregar carrito
    'primary-dark': '#059669', // Hover
    secondary: '#6366F1',      // Acentos (ofertas)
    accent: '#F59E0B',         // Descuentos, promociones
    cart: '#EF4444',           // Badge carrito
    favorite: '#EC4899',       // Favoritos
    }
    ```

    ### 3.4 Colores Semánticos (Universales)

    ```css
    /* Estados */
    --success: #10B981;   /* Verde - Éxito, activo */
    --warning: #F59E0B;   /* Ámbar - Advertencia */
    --danger: #EF4444;    /* Rojo - Error, crítico */
    --info: #3B82F6;      /* Azul - Información */
    ```

    **Uso con fondos claros:**
    ```html
    <!-- Success -->
    <span class="bg-green-50 text-green-700">Activo</span>

    <!-- Warning -->
    <span class="bg-yellow-50 text-yellow-700">Trial</span>

    <!-- Danger -->
    <span class="bg-red-50 text-red-700">Suspendido</span>

    <!-- Info -->
    <span class="bg-blue-50 text-blue-700">Información</span>
    ```

    ### 3.5 Contraste WCAG

    | Combinación | Ratio | Cumple |
    |-------------|-------|--------|
    | `#1B2559` sobre `#FFFFFF` | 13.4:1 | AAA ✅ |
    | `#7530ff` sobre `#FFFFFF` | 5.2:1 | AA ✅ |
    | `#4318FF` sobre `#FFFFFF` | 7.8:1 | AAA ✅ |
    | `#10B981` sobre `#FFFFFF` | 2.9:1 | ❌ Solo decorativo |

    > **Nota:** El verde `#10B981` requiere texto oscuro encima, no blanco.

    ---

    ## IV. ESPACIADO Y LAYOUT

    ### 4.1 Sistema de Espaciado (Base 8px)

    | Clase | Valor | Uso común |
    |-------|-------|-----------|
    | `p-1`, `m-1` | 4px | Espacios mínimos |
    | `p-2`, `m-2` | 8px | Padding interno pequeño |
    | `p-3`, `m-3` | 12px | Separaciones ligeras |
    | `p-4`, `m-4` | 16px | **Padding estándar** |
    | `p-5`, `m-5` | 20px | Espaciado medio |
    | `p-6`, `m-6` | 24px | **Padding de cards** |
    | `p-8`, `m-8` | 32px | **Separación de secciones** |
    | `gap-4` | 16px | Gap en grids pequeños |
    | `gap-6` | 24px | **Gap en grids estándar** |

    ### 4.2 Breakpoints Responsive

    ```javascript
    // Tailwind defaults
    sm: '640px',   // Tablet pequeño
    md: '768px',   // Tablet
    lg: '1024px',  // Desktop
    xl: '1280px',  // Desktop grande
    '2xl': '1536px' // Ultra wide
    ```

    ### 4.3 Anchos Máximos de Contenido

    | Clase | Valor | Uso |
    |-------|-------|-----|
    | `max-w-7xl` | 1280px | **Dashboard, páginas internas** |
    | `max-w-6xl` | 1152px | Formularios complejos |
    | `max-w-4xl` | 896px | Artículos, contenido |
    | `max-w-2xl` | 672px | Formularios simples, modales |
    | `max-w-md` | 448px | Modales pequeños, login |

    ### 4.4 Layout Principal

    ```
    ┌─────────────────────────────────────────────────────────┐
    │ SIDEBAR (w-72)     │     CONTENIDO PRINCIPAL            │
    │ 288px fixed        │     flex-1                         │
    │                    │ ┌─────────────────────────────────┐│
    │ Logo (h-20)        │ │ HEADER (h-20, sticky)          ││
    │ Navigation         │ ├─────────────────────────────────┤│
    │ User Profile       │ │ MAIN (overflow-y-auto)          ││
    │                    │ │ p-6 lg:p-8                      ││
    │                    │ │                                 ││
    │                    │ └─────────────────────────────────┘│
    └─────────────────────────────────────────────────────────┘
    ```

    ---

    ## V. COMPONENTES ESTRUCTURALES

    ### 5.1 SIDEBAR

    **Especificaciones:**
    - Ancho: `w-72` (288px)
    - Altura: `h-screen` (100vh)
    - Position: `fixed` en móvil, `static` en desktop
    - Z-index: `z-50`

    **Estructura:**
    ```html
    <aside class="fixed inset-y-0 left-0 z-50 w-72 bg-white 
                transition-transform duration-300 transform 
                -translate-x-full lg:translate-x-0 lg:static 
                shadow-xl lg:shadow-none flex flex-col 
                border-r border-gray-100">
    
    <!-- Logo Area (80px) -->
    <div class="h-20 flex items-center justify-center border-b px-6">
        <div class="flex items-center gap-2.5">
        <div class="w-10 h-10 [gradient] rounded-xl flex items-center 
                    justify-center text-white shadow-lg">
            <i class="ph-fill ph-basket text-2xl"></i>
        </div>
        <div>
            <h1 class="text-xl font-bold tracking-tight text-brand-dark">
            MINIMARKET <span class="text-[context]-primary">PRO</span>
            </h1>
            <p class="text-[10px] text-[context]-primary font-bold uppercase 
                    tracking-wide bg-[context]-primary/10 px-2 py-0.5 rounded">
            [Badge Contexto]
            </p>
        </div>
        </div>
    </div>

    <!-- Navigation (scrollable) -->
    <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
        <!-- Menu items -->
    </nav>

    <!-- User Profile -->
    <div class="p-4 border-t">
        <!-- User info -->
    </div>
    
    </aside>
    ```

    **Estados de navegación:**
    ```html
    <!-- Activo -->
    <a class="flex items-center gap-3 px-4 py-3 rounded-xl 
            bg-[context]-primary/10 text-[context]-primary font-semibold">

    <!-- Normal -->
    <a class="flex items-center gap-3 px-4 py-3 rounded-xl 
            text-gray-700 hover:bg-gray-50 font-medium">
    ```

    ### 5.2 HEADER

    **Especificaciones:**
    - Altura: `h-20` (80px)
    - Position: `sticky top-0`
    - Z-index: `z-30`

    **Estructura:**
    ```html
    <header class="h-20 bg-white backdrop-blur-md flex items-center 
                justify-between px-6 lg:px-8 z-30 sticky top-0 
                border-b border-gray-100">
    
    <!-- Left: Breadcrumbs + Mobile Toggle -->
    <div class="flex items-center gap-4">
        <button class="lg:hidden p-2 rounded-lg hover:bg-gray-50">
        <i class="ph-bold ph-list text-2xl"></i>
        </button>
        <div class="flex flex-col">
        <span class="text-xs text-brand-gray font-medium">Ruta / Actual</span>
        <h2 class="text-2xl font-bold text-brand-dark">Título Página</h2>
        </div>
    </div>

    <!-- Right: Actions -->
    <div class="flex items-center gap-3">
        <!-- Search, Notifications, Avatar -->
    </div>
    
    </header>
    ```

    ### 5.3 MAIN CONTENT

    ```html
    <main class="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50 
                scroll-smooth custom-scrollbar">
    <!-- Contenido scrollable -->
    </main>
    ```

    ### 5.4 FOOTER (Solo Cliente/Tienda)

    ```html
    <footer class="bg-brand-dark text-white pt-12 pb-6">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Grid de columnas -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        <!-- Company Info -->
        <!-- Quick Links -->
        <!-- Help -->
        <!-- Contact -->
        </div>

        <!-- Bottom Bar -->
        <div class="border-t border-gray-700 pt-6">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
            <p class="text-sm text-gray-400">© 2026 Minimarket Pro</p>
            <!-- Payment methods -->
        </div>
        </div>
        
    </div>
    </footer>
    ```

    ---

    ## VI. COMPONENTES ATÓMICOS

    ### 6.1 BOTONES

    #### Jerarquía de Botones:

    ```html
    <!-- PRIMARIO: Acción principal -->
    <button class="px-4 py-2 bg-[context]-primary text-white rounded-lg 
                font-semibold hover:bg-[context]-primary-dark 
                transition-all shadow-sm hover:shadow-md">
    Acción Principal
    </button>

    <!-- SECUNDARIO: Acción secundaria -->
    <button class="px-4 py-2 bg-white text-gray-700 border border-gray-300 
                rounded-lg font-semibold hover:bg-gray-50 transition-all">
    Acción Secundaria
    </button>

    <!-- GHOST: Acción terciaria -->
    <button class="px-4 py-2 text-[context]-primary hover:bg-[context]-primary/10 
                rounded-lg font-semibold transition-all">
    Acción Terciaria
    </button>

    <!-- DANGER: Eliminación/Crítico -->
    <button class="px-4 py-2 bg-red-500 text-white rounded-lg 
                font-semibold hover:bg-red-600 transition-all">
    Eliminar
    </button>

    <!-- ICON BUTTON -->
    <button class="w-10 h-10 rounded-lg flex items-center justify-center 
                text-gray-600 hover:bg-gray-100 hover:text-[context]-primary 
                transition-colors">
    <i class="ph-bold ph-icon"></i>
    </button>
    ```

    #### Tamaños:

    | Tamaño | Clases | Uso |
    |--------|--------|-----|
    | Small | `px-3 py-1.5 text-sm` | Tablas, acciones inline |
    | Medium | `px-4 py-2 text-sm` | **Default** |
    | Large | `px-6 py-3 text-base` | CTAs, hero sections |

    ### 6.2 INPUTS

    ```html
    <!-- Text Input -->
    <input type="text" 
        class="w-full px-4 py-2.5 border border-gray-200 rounded-lg
                focus:border-[context]-primary focus:ring-2 
                focus:ring-[context]-primary/20 outline-none 
                text-sm placeholder-gray-400 transition-all">

    <!-- Select -->
    <select class="px-4 py-2.5 border border-gray-200 rounded-lg
                focus:border-[context]-primary focus:ring-2 
                focus:ring-[context]-primary/20 outline-none text-sm">
    <option>Opción</option>
    </select>

    <!-- Textarea -->
    <textarea rows="4" 
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg
                    focus:border-[context]-primary focus:ring-2 
                    focus:ring-[context]-primary/20 outline-none 
                    text-sm resize-none">
    </textarea>

    <!-- Label -->
    <label class="block text-sm font-semibold text-gray-700 mb-2">
    Nombre del Campo
    </label>

    <!-- Search Bar -->
    <div class="relative">
    <i class="ph-bold ph-magnifying-glass absolute left-3 top-1/2 
                -translate-y-1/2 text-gray-400"></i>
    <input type="text" placeholder="Buscar..."
            class="w-full pl-10 pr-4 py-2.5 rounded-full border-2 
                    border-gray-200 focus:border-[context]-primary text-sm">
    </div>
    ```

    ### 6.3 CARDS

    ```html
    <!-- Card Estándar -->
    <div class="bg-white rounded-2xl p-6 shadow-soft border border-gray-100">
    <h3 class="text-lg font-bold text-brand-dark mb-4">Título</h3>
    <p class="text-sm text-gray-600">Contenido</p>
    </div>

    <!-- KPI Card -->
    <div class="bg-white rounded-2xl p-6 shadow-soft border border-gray-100
                hover:shadow-card transition-all">
    <div class="flex items-start justify-between mb-4">
        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[color] to-[color] 
                    flex items-center justify-center text-white shadow-lg">
        <i class="ph-fill ph-icon text-2xl"></i>
        </div>
        <span class="text-xs font-bold text-green-600 bg-green-50 
                    px-2 py-1 rounded-full flex items-center gap-1">
        <i class="ph-fill ph-arrow-up"></i>
        +12%
        </span>
    </div>
    <p class="text-sm text-gray-600 font-medium mb-1">Label</p>
    <p class="text-3xl font-bold text-brand-dark">Valor</p>
    </div>

    <!-- Product Card (E-commerce) -->
    <div class="bg-white rounded-2xl overflow-hidden shadow-soft 
                hover:shadow-card transition-all hover:-translate-y-1">
    <div class="relative aspect-square bg-gray-100 overflow-hidden">
        <img src="..." class="w-full h-full object-cover">
        <span class="absolute top-3 left-3 px-3 py-1 bg-amber-500 
                    text-white text-xs font-bold rounded-full">-20%</span>
        <button class="absolute top-3 right-3 w-9 h-9 bg-white rounded-full 
                    flex items-center justify-center hover:text-pink-500">
        <i class="ph-bold ph-heart"></i>
        </button>
    </div>
    <div class="p-4">
        <p class="text-xs text-gray-500 font-medium mb-1">CATEGORÍA</p>
        <h3 class="font-semibold text-brand-dark mb-2 line-clamp-2">Nombre</h3>
        <div class="flex items-center gap-1 mb-3">
        <!-- Rating stars -->
        </div>
        <div class="flex items-end gap-2 mb-3">
        <span class="text-2xl font-bold text-brand-dark">S/ XX.XX</span>
        <span class="text-sm text-gray-400 line-through">S/ XX.XX</span>
        </div>
        <button class="w-full py-2.5 bg-shop-primary text-white font-semibold 
                    rounded-xl hover:bg-shop-primary-dark">
        <i class="ph-bold ph-shopping-cart mr-2"></i>
        Agregar
        </button>
    </div>
    </div>
    ```

    ### 6.4 BADGES

    ```html
    <!-- Badge de Estado -->
    <span class="inline-flex items-center gap-2 px-3 py-1.5 
                rounded-full text-xs font-semibold
                bg-green-50 text-green-700">
    <span class="w-1.5 h-1.5 bg-current rounded-full"></span>
    Activo
    </span>

    <!-- Badge Contador -->
    <span class="px-2 py-0.5 rounded-full text-xs font-bold
                bg-red-500 text-white">
    5
    </span>

    <!-- Badge de Plan -->
    <span class="px-2.5 py-1 rounded-md text-xs font-bold uppercase
                tracking-wide bg-indigo-100 text-indigo-700">
    Pro
    </span>
    ```

    **Colores por Estado:**
    ```html
    Activo:     bg-green-50 text-green-700
    Trial:      bg-yellow-50 text-yellow-700
    Suspendido: bg-red-50 text-red-700
    Expirado:   bg-gray-100 text-gray-600
    ```

    **Colores por Plan:**
    ```html
    Basic:      bg-blue-100 text-blue-700
    Pro:        bg-indigo-100 text-indigo-700
    Enterprise: bg-purple-100 text-purple-700
    ```

    ### 6.5 TABLAS

    ```html
    <div class="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden">
    
    <!-- Header de tabla -->
    <div class="p-6 border-b border-gray-100">
        <div class="flex items-center justify-between">
        <div>
            <h3 class="text-lg font-bold text-brand-dark">Título Tabla</h3>
            <p class="text-sm text-gray-500">Descripción</p>
        </div>
        <a href="#" class="text-sm font-semibold text-[context]-primary 
                            hover:underline flex items-center gap-1">
            Ver todos
            <i class="ph-bold ph-arrow-right"></i>
        </a>
        </div>
    </div>
    
    <!-- Tabla -->
    <div class="overflow-x-auto">
        <table class="w-full">
        <thead class="bg-gray-50 border-b border-gray-100">
            <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold 
                        text-gray-600 uppercase tracking-wider">
                Columna
            </th>
            </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
            <tr class="hover:bg-gray-50 transition-colors">
            <td class="px-6 py-4">
                <span class="text-sm text-gray-700">Dato</span>
            </td>
            </tr>
        </tbody>
        </table>
    </div>
    
    </div>
    ```

    ---

    ## VII. ELEMENTOS FUNCIONALES

    ### 7.1 BÚSQUEDA

    ```html
    <!-- Search en Header -->
    <div class="hidden md:flex items-center bg-white rounded-full 
                px-4 py-2.5 w-64 shadow-sm border border-gray-100">
    <i class="ph-bold ph-magnifying-glass text-brand-gray"></i>
    <input type="text" placeholder="Buscar..." 
            class="bg-transparent border-none outline-none text-sm ml-2 
                    w-full text-brand-dark placeholder-gray-400">
    </div>

    <!-- Search con Botón (Tienda) -->
    <div class="relative w-full max-w-2xl">
    <input type="text" placeholder="Buscar productos..."
            class="w-full px-4 py-2.5 pr-12 rounded-full border-2 
                    border-gray-200 focus:border-shop-primary text-sm">
    <button class="absolute right-2 top-1/2 -translate-y-1/2 
                    w-9 h-9 bg-shop-primary rounded-full text-white">
        <i class="ph-bold ph-magnifying-glass"></i>
    </button>
    </div>
    ```

    ### 7.2 FILTROS

    ```html
    <div class="flex flex-wrap items-center gap-3 p-4 bg-white rounded-xl border">
    
    <select class="px-3 py-1.5 border rounded-lg text-sm">
        <option>Todas las categorías</option>
    </select>
    
    <select class="px-3 py-1.5 border rounded-lg text-sm">
        <option>Todos los estados</option>
    </select>
    
    <input type="date" class="px-3 py-1.5 border rounded-lg text-sm">
    
    <button class="px-4 py-1.5 bg-[context]-primary text-white 
                    rounded-lg font-semibold text-sm">
        Aplicar
    </button>
    
    <button class="px-4 py-1.5 text-gray-600 hover:bg-gray-50 
                    rounded-lg font-semibold text-sm">
        Limpiar
    </button>
    
    </div>
    ```

    ### 7.3 PAGINACIÓN

    ```html
    <div class="flex items-center justify-between p-6 border-t">
    
    <!-- Info -->
    <p class="text-sm text-gray-600">
        Mostrando <span class="font-semibold">1-10</span> de 
        <span class="font-semibold">247</span> resultados
    </p>
    
    <!-- Controles -->
    <div class="flex items-center gap-2">
        <button class="px-3 py-1.5 border rounded-lg hover:bg-gray-50
                    disabled:opacity-50 disabled:cursor-not-allowed">
        <i class="ph-bold ph-caret-left"></i>
        </button>
        
        <button class="px-3 py-1.5 bg-[context]-primary text-white 
                    rounded-lg font-semibold">1</button>
        <button class="px-3 py-1.5 border rounded-lg hover:bg-gray-50">2</button>
        <button class="px-3 py-1.5 border rounded-lg hover:bg-gray-50">3</button>
        <span class="px-2">...</span>
        <button class="px-3 py-1.5 border rounded-lg hover:bg-gray-50">25</button>
        
        <button class="px-3 py-1.5 border rounded-lg hover:bg-gray-50">
        <i class="ph-bold ph-caret-right"></i>
        </button>
    </div>
    
    </div>
    ```

    ### 7.4 BREADCRUMBS

    ```html
    <nav class="flex items-center gap-2 text-sm">
    <a href="#" class="text-gray-500 hover:text-[context]-primary">Inicio</a>
    <i class="ph-bold ph-caret-right text-gray-400 text-xs"></i>
    <a href="#" class="text-gray-500 hover:text-[context]-primary">Gestión</a>
    <i class="ph-bold ph-caret-right text-gray-400 text-xs"></i>
    <span class="text-brand-dark font-semibold">Productos</span>
    </nav>
    ```

    ### 7.5 MODALES

    ```html
    <!-- Overlay -->
    <div class="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm 
                flex items-center justify-center p-4">
    
    <!-- Modal -->
    <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full 
                max-h-[90vh] overflow-hidden">
        
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b">
        <h3 class="text-xl font-bold text-brand-dark">Título Modal</h3>
        <button class="w-9 h-9 rounded-full hover:bg-gray-100 
                        flex items-center justify-center">
            <i class="ph-bold ph-x text-xl"></i>
        </button>
        </div>
        
        <!-- Body -->
        <div class="p-6 overflow-y-auto" style="max-height: calc(90vh - 160px)">
        <!-- Contenido -->
        </div>
        
        <!-- Footer -->
        <div class="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
        <button class="btn-secondary">Cancelar</button>
        <button class="btn-primary">Confirmar</button>
        </div>
        
    </div>
    </div>
    ```

    ### 7.6 DRAWER (Panel Lateral)

    ```html
    <!-- Drawer -->
    <div class="fixed inset-y-0 right-0 z-[60] w-full sm:w-96 bg-white 
                shadow-2xl transform translate-x-full transition-transform 
                duration-300" id="drawer">
    
    <!-- Header -->
    <div class="flex items-center justify-between p-6 border-b">
        <h3 class="text-xl font-bold text-brand-dark">Título</h3>
        <button class="w-9 h-9 rounded-full hover:bg-gray-100">
        <i class="ph-bold ph-x text-xl"></i>
        </button>
    </div>

    <!-- Body -->
    <div class="flex-1 overflow-y-auto p-6">
        <!-- Contenido -->
    </div>

    <!-- Footer -->
    <div class="border-t p-6 bg-gray-50">
        <!-- Acciones -->
    </div>
    
    </div>

    <!-- Overlay -->
    <div class="fixed inset-0 bg-black/50 z-[55] hidden backdrop-blur-sm" 
        id="drawer-overlay"></div>
    ```

    ---

    ## VIII. ANIMACIONES Y TRANSICIONES

    ### 8.1 Tiempos Estándar

    ```css
    --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
    --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);    /* Default */
    --transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
    ```

    **Tailwind:**
    ```html
    transition-all       <!-- Todas las propiedades -->
    transition-colors    <!-- Solo colores -->
    transition-transform <!-- Solo transform -->
    duration-150         <!-- Fast -->
    duration-200         <!-- Base -->
    duration-300         <!-- Slow -->
    ```

    ### 8.2 Efectos Comunes

    ```css
    /* Hover en Cards */
    .card {
    transition: all 0.3s ease;
    }
    .card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
    }

    /* Slide In (Drawer) */
    @keyframes slideInRight {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
    }

    /* Fade In */
    @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
    }

    /* Pulse (Notifications) */
    @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
    }

    /* Scale on Click */
    .button:active {
    transform: scale(0.98);
    }
    ```

    ### 8.3 Loading States

    ```html
    <!-- Spinner -->
    <div class="w-8 h-8 border-4 border-gray-200 border-t-[context]-primary 
                rounded-full animate-spin"></div>

    <!-- Skeleton -->
    <div class="animate-pulse">
    <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
    <div class="h-4 bg-gray-200 rounded w-1/2"></div>
    </div>

    <!-- Button Loading -->
    <button disabled class="opacity-70 cursor-wait">
    <i class="ph ph-circle-notch animate-spin mr-2"></i>
    Procesando...
    </button>
    ```

    ---

    ## IX. RECURSOS VISUALES

    ### 9.1 ICONOGRAFÍA

    **Librería:** Phosphor Icons v2.0.3

    ```html
    <script src="https://unpkg.com/@phosphor-icons/web@2.0.3"></script>
    ```

    #### Pesos por Contexto:

    ```html
    <!-- Regular: Interfaces limpias, e-commerce -->
    <i class="ph ph-icon"></i>

    <!-- Bold: Navegación, acciones, dashboards -->
    <i class="ph-bold ph-icon"></i>

    <!-- Fill: Estados activos, iconos destacados -->
    <i class="ph-fill ph-icon"></i>
    ```

    #### Tamaños:

    | Contexto | Clase | Tamaño |
    |----------|-------|--------|
    | Inline text | `text-sm` | 14px |
    | Botones | `text-base` | 16px |
    | Navegación | `text-xl` | 20px |
    | KPIs | `text-2xl` | 24px |
    | Hero | `text-4xl+` | 36px+ |

    #### Iconos Core:

    ```
    ph-basket             → Logo (canasta)
    ph-chart-line         → Dashboard
    ph-buildings          → Tenants
    ph-shopping-cart      → Carrito, ventas
    ph-package            → Productos
    ph-currency-dollar    → Facturación/Dinero
    ph-users-three        → Usuarios
    ph-bell               → Notificaciones
    ph-gear-six           → Configuración
    ph-magnifying-glass   → Búsqueda
    ph-heart              → Favoritos
    ph-eye                → Ver detalles
    ph-pencil-simple      → Editar
    ph-trash              → Eliminar
    ph-x                  → Cerrar
    ph-check              → Confirmar
    ph-warning            → Advertencia
    ph-plus               → Agregar
    ph-arrow-right        → Navegación/CTA
    ph-caret-down/up      → Expandir/Colapsar
    ```

    ### 9.2 IMÁGENES

    #### Formatos Recomendados:

    | Tipo | Formato | Fallback |
    |------|---------|----------|
    | Fotos de productos | WebP | JPG |
    | Iconos/Logos | SVG | - |
    | Ilustraciones | SVG | PNG |
    | Backgrounds | WebP | JPG |

    #### Tamaños Estándar:

    ```css
    /* Avatares */
    w-8 h-8:   32x32px (small)
    w-10 h-10: 40x40px (medium) ← Default
    w-12 h-12: 48x48px (large)
    w-16 h-16: 64x64px (xlarge)

    /* Product Cards */
    aspect-square: 300x300px (thumbnail)
                800x800px (detail)

    /* Logos */
    w-10 h-10: 40x40px (sidebar)
    w-12 h-12: 48x48px (footer)

    /* Banners */
    Hero: 1920x600px (16:5)
    Promo: 1200x400px (3:1)
    ```

    #### Lazy Loading:

    ```html
    <img src="image.jpg" 
        loading="lazy" 
        alt="Descripción"
        class="w-full h-full object-cover">
    ```

    #### Placeholder:

    ```html
    <div class="aspect-square bg-gray-100 flex items-center justify-center">
    <i class="ph ph-image text-4xl text-gray-400"></i>
    </div>
    ```

    ### 9.3 SOMBRAS

    ```css
    shadow-soft: 0px 4px 12px rgba(0, 0, 0, 0.05);    /* Cards estándar */
    shadow-card: 0px 18px 40px rgba(112, 144, 176, 0.12);  /* Cards hover */
    shadow-lg:   Standard Tailwind  /* Modales, dropdowns */
    shadow-2xl:  Standard Tailwind  /* Drawers */
    ```

    ---

    ## X. ESTADOS Y FEEDBACK

    ### 10.1 Estados de Elementos

    ```css
    /* Default */
    .element { /* Estado normal */ }

    /* Hover */
    .element:hover {
    /* Visual feedback */
    }

    /* Focus */
    .element:focus {
    outline: none;
    ring: 2px [context]-primary/20;
    border-color: [context]-primary;
    }

    /* Active */
    .element:active {
    transform: scale(0.98);
    }

    /* Disabled */
    .element:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    }
    ```

    ### 10.2 Notificaciones Toast

    ```html
    <!-- Success -->
    <div class="fixed top-4 right-4 z-[100] flex items-center gap-3 
                px-4 py-3 bg-green-50 border border-green-200 
                rounded-xl shadow-lg">
    <i class="ph-fill ph-check-circle text-green-600 text-xl"></i>
    <p class="text-sm font-semibold text-green-800">¡Guardado exitoso!</p>
    <button class="ml-4 text-green-600 hover:text-green-800">
        <i class="ph-bold ph-x"></i>
    </button>
    </div>

    <!-- Error -->
    <div class="... bg-red-50 border-red-200">
    <i class="ph-fill ph-x-circle text-red-600"></i>
    <p class="text-red-800">Error al guardar</p>
    </div>

    <!-- Warning -->
    <div class="... bg-yellow-50 border-yellow-200">
    <i class="ph-fill ph-warning text-yellow-600"></i>
    <p class="text-yellow-800">Advertencia</p>
    </div>

    <!-- Info -->
    <div class="... bg-blue-50 border-blue-200">
    <i class="ph-fill ph-info text-blue-600"></i>
    <p class="text-blue-800">Información</p>
    </div>
    ```

    ### 10.3 Empty States

    ```html
    <div class="flex flex-col items-center justify-center py-12 px-4">
    <div class="w-16 h-16 rounded-full bg-gray-100 flex items-center 
                justify-center mb-4">
        <i class="ph ph-package text-3xl text-gray-400"></i>
    </div>
    <h3 class="text-lg font-bold text-brand-dark mb-2">
        No hay datos disponibles
    </h3>
    <p class="text-sm text-gray-600 text-center mb-6">
        Comienza agregando tu primer elemento
    </p>
    <button class="btn-primary">
        <i class="ph-bold ph-plus mr-2"></i>
        Agregar Nuevo
    </button>
    </div>
    ```

    ---

    ## XI. RESPONSIVE DESIGN

    ### 11.1 Estrategia Mobile-First

    ```html
    <!-- Base (mobile) → sm → md → lg → xl → 2xl -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    ```

    ### 11.2 Patrones por Componente

    #### Sidebar:
    ```
    Mobile: Hidden (-translate-x-full), overlay toggle
    lg+:    Visible (static)
    ```

    #### Header:
    ```
    Mobile: Toggle button + minimal actions
    md+:    Full actions (search, status)
    ```

    #### Grids de Cards:
    ```
    Mobile: 1 columna
    sm:     2 columnas
    lg:     3-4 columnas
    ```

    #### Padding de Main:
    ```
    Mobile: p-6 (24px)
    lg+:    p-8 (32px)
    ```

    ### 11.3 Touch Targets

    ```
    Mínimo aceptable: 40x40px (w-10 h-10)
    Recomendado:      44x44px
    Ideal para CTAs:  48x48px+
    ```

    ---

    ## XII. ACCESIBILIDAD

    ### 12.1 Contraste

    - Texto normal: 4.5:1 mínimo
    - Texto grande (18px+): 3:1 mínimo
    - UI components: 3:1 mínimo

    ### 12.2 Navegación por Teclado

    ```html
    <!-- Focus visible -->
    <button class="focus:ring-2 focus:ring-[context]-primary 
                focus:ring-offset-2 outline-none">

    <!-- Skip to content -->
    <a href="#main-content" 
    class="sr-only focus:not-sr-only focus:absolute focus:top-4 
            focus:left-4 z-50 bg-white px-4 py-2 rounded">
    Saltar al contenido
    </a>
    ```

    ### 12.3 ARIA Labels

    ```html
    <!-- Iconos sin texto -->
    <button aria-label="Cerrar modal">
    <i class="ph-bold ph-x"></i>
    </button>

    <!-- Estados dinámicos -->
    <div role="alert" aria-live="polite">
    Producto agregado al carrito
    </div>
    ```

    ---

    ## XIII. PERFORMANCE

    ### 13.1 Optimizaciones

    ```
    Imágenes:
    - WebP con fallback
    - Lazy loading
    - Responsive srcset

    CSS:
    - Tailwind JIT
    - PurgeCSS en producción

    JavaScript:
    - Defer/Async scripts
    - Code splitting
    ```

    ### 13.2 Core Web Vitals Target

    | Métrica | Target |
    |---------|--------|
    | LCP (Largest Contentful Paint) | < 2.5s |
    | FID (First Input Delay) | < 100ms |
    | CLS (Cumulative Layout Shift) | < 0.1 |

    ---

    ## XIV. CHECKLIST DE IMPLEMENTACIÓN

    ### Cada nueva página debe cumplir:

    - [ ] Usa DM Sans como fuente
    - [ ] Implementa escala tipográfica correcta
    - [ ] Usa colores del contexto adecuado (admin/brand/shop)
    - [ ] Espaciado múltiplo de 8px
    - [ ] Responsive mobile-first
    - [ ] Iconos de Phosphor con peso correcto
    - [ ] Transiciones suaves (duration-200/300)
    - [ ] Focus states visibles
    - [ ] ARIA labels donde corresponda
    - [ ] Lazy loading de imágenes
    - [ ] Loading states implementados
    - [ ] Empty states definidos
    - [ ] Error handling visual
    - [ ] Contraste WCAG AA mínimo

    ### Estructura HTML base:

    ```html
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>[Página] - Minimarket Pro</title>
        
        <!-- Favicon -->
        <link rel="icon" type="image/svg+xml" href="[ruta]/assets/img/favicon.svg">
        
        <!-- Fuente -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
        
        <!-- Iconos -->
        <script src="https://unpkg.com/@phosphor-icons/web@2.0.3"></script>
        
        <!-- Tailwind -->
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
                                light: '#F4F7FE',
                                gray: '#A3AED0',
                            },
                            // + colores del contexto
                        }
                    }
                }
            }
        </script>
        
        <!-- CSS -->
        <link rel="stylesheet" href="[ruta]/css/styles.css">
    </head>
    <body class="antialiased">
        <!-- Contenido -->
    </body>
    </html>
    ```

    ---

    ## Rutas Relativas por Nivel

    | Ubicación | Ruta a assets |
    |-----------|---------------|
    | `/pages/[contexto]/page.html` | `../../` |
    | `/pages/[contexto]/carpeta/page.html` | `../../../` |

    ---

    **Versión:** 2.0  
    **Última actualización:** Enero 2026  
    **Autor:** Minimarket Pro Team
