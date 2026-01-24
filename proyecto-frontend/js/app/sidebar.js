/**
 * MINIMARKET PRO - Gestión del Sidebar
 * Archivo: sidebar.js
 * Descripción: Lógica del menú lateral (toggle, multinivel, estado activo)
 */

(function() {
    'use strict';
    
    // ============================================
    // GENERACIÓN DINÁMICA DEL MENÚ
    // ============================================
    
    /**
     * Detecta la profundidad de la ruta actual para ajustar las URLs
     * @returns {string} Prefijo de ruta relativa
     */
    function getRoutePrefix() {
        const path = window.location.pathname;
        
        // Si estamos en /pages/sucursal/dashboard.html (nivel 2)
        if (path.includes('/pages/sucursal/') && !path.includes('/catalogo/') && !path.includes('/pos/') && !path.includes('/ventas/') && !path.includes('/logistica/') && !path.includes('/compras/') && !path.includes('/config/')) {
            return ''; // Sin prefijo, misma carpeta
        }
        
        // Si estamos en subcarpetas como /pages/sucursal/catalogo/ (nivel 3)
        return '../';
    }
    
    /**
     * Genera el HTML del menú de navegación con rutas dinámicas
     */
    function generateSidebarMenu() {
        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) {
            console.error('❌ Sidebar: No se encontró el elemento #sidebar-nav');
            return;
        }
        
        const prefix = getRoutePrefix();
        console.log('📍 Sidebar: Generando menú con prefix:', prefix);
        
        const menuHTML = `
            <p class="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mb-3">Principal</p>
            
            <div class="menu-item">
                <a href="${prefix}dashboard.html" class="flex items-center gap-3 px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <i class="ph-bold ph-squares-four text-xl group-hover:text-brand-primary transition-colors"></i>
                    <span class="font-semibold text-sm">Dashboard</span>
                </a>
            </div>

            <p class="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mt-6 mb-3">Operaciones</p>

            <!-- POS -->
            <div class="menu-item" data-menu="pos">
                <button class="submenu-toggle flex items-center justify-between w-full px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <div class="flex items-center gap-3">
                        <i class="ph-bold ph-shopping-cart text-xl group-hover:text-brand-primary transition-colors"></i>
                        <span class="font-semibold text-sm">Punto de Venta</span>
                    </div>
                    <i class="ph-bold ph-caret-right text-xs transition-transform submenu-icon"></i>
                </button>
                <div class="submenu hidden ml-4 mt-1 space-y-1 pl-4 border-l-2 border-gray-100">
                    <div class="menu-item">
                        <a href="${prefix}pos/terminal.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-monitor text-base"></i>
                            Terminal POS
                        </a>
                    </div>
                </div>
            </div>

            <!-- Ventas -->
            <div class="menu-item" data-menu="ventas">
                <button class="submenu-toggle flex items-center justify-between w-full px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <div class="flex items-center gap-3">
                        <i class="ph-bold ph-receipt text-xl group-hover:text-brand-primary transition-colors"></i>
                        <span class="font-semibold text-sm">Ventas</span>
                    </div>
                    <i class="ph-bold ph-caret-right text-xs transition-transform submenu-icon"></i>
                </button>
                <div class="submenu hidden ml-4 mt-1 space-y-1 pl-4 border-l-2 border-gray-100">
                    <div class="menu-item">
                        <a href="${prefix}ventas/historial.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-clock-counter-clockwise text-base"></i>
                            Historial
                        </a>
                    </div>
                    <div class="menu-item">
                        <a href="${prefix}ventas/monitor-sunat.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-cloud-check text-base"></i>
                            Monitor SUNAT
                        </a>
                    </div>
                </div>
            </div>

            <!-- Catálogo -->
            <div class="menu-item" data-menu="catalogo">
                <button class="submenu-toggle flex items-center justify-between w-full px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <div class="flex items-center gap-3">
                        <i class="ph-bold ph-package text-xl group-hover:text-brand-primary transition-colors"></i>
                        <span class="font-semibold text-sm">Catálogo</span>
                    </div>
                    <i class="ph-bold ph-caret-right text-xs transition-transform submenu-icon"></i>
                </button>
                <div class="submenu hidden ml-4 mt-1 space-y-1 pl-4 border-l-2 border-gray-100">
                    <div class="menu-item">
                        <a href="${prefix}catalogo/productos.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-cube text-base"></i>
                            Productos
                        </a>
                    </div>
                    <div class="menu-item">
                        <a href="${prefix}catalogo/categorias.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-folders text-base"></i>
                            Categorías
                        </a>
                    </div>
                    <div class="menu-item">
                        <a href="${prefix}catalogo/precios.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-tag text-base"></i>
                            Listas de Precios
                        </a>
                    </div>
                    <div class="menu-item">
                        <a href="${prefix}catalogo/unidad-medida.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-ruler text-base"></i>
                            Unidades de Medida
                        </a>
                    </div>
                </div>
            </div>

            <!-- Logística -->
            <div class="menu-item" data-menu="logistica">
                <button class="submenu-toggle flex items-center justify-between w-full px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <div class="flex items-center gap-3">
                        <i class="ph-bold ph-warehouse text-xl group-hover:text-brand-primary transition-colors"></i>
                        <span class="font-semibold text-sm">Almacén</span>
                    </div>
                    <i class="ph-bold ph-caret-right text-xs transition-transform submenu-icon"></i>
                </button>
                <div class="submenu hidden ml-4 mt-1 space-y-1 pl-4 border-l-2 border-gray-100">
                    <div class="menu-item">
                        <a href="${prefix}logistica/kardex.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-list-bullets text-base"></i>
                            Kardex
                        </a>
                    </div>
                    <div class="menu-item">
                        <a href="${prefix}logistica/lotes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-barcode text-base"></i>
                            Control de Lotes
                        </a>
                    </div>
                </div>
            </div>

            <p class="px-4 text-xs font-bold text-brand-gray uppercase tracking-wider mt-6 mb-3">Gestión</p>

            <!-- Compras -->
            <div class="menu-item" data-menu="compras">
                <button class="submenu-toggle flex items-center justify-between w-full px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <div class="flex items-center gap-3">
                        <i class="ph-bold ph-shopping-bag text-xl group-hover:text-brand-primary transition-colors"></i>
                        <span class="font-semibold text-sm">Compras</span>
                    </div>
                    <i class="ph-bold ph-caret-right text-xs transition-transform submenu-icon"></i>
                </button>
                <div class="submenu hidden ml-4 mt-1 space-y-1 pl-4 border-l-2 border-gray-100">
                    <div class="menu-item">
                        <a href="${prefix}compras/registro.html" class="flex items-center gap-2 px-4 py-2 text-sm text-brand-gray hover:text-brand-primary hover:bg-blue-50 rounded-lg transition-all">
                            <i class="ph-bold ph-file-plus text-base"></i>
                            Registro
                        </a>
                    </div>
                </div>
            </div>

            <!-- Configuración -->
            <div class="menu-item">
                <a href="${prefix}config/empresa.html" class="flex items-center gap-3 px-4 py-3 text-brand-gray hover:bg-gray-50 hover:text-brand-dark rounded-xl transition-all group">
                    <i class="ph-bold ph-gear text-xl group-hover:text-brand-primary transition-colors"></i>
                    <span class="font-semibold text-sm">Configuración</span>
                </a>
            </div>
        `;
        
        navContainer.innerHTML = menuHTML;
    }
    
    // ============================================
    // ELEMENTOS DEL DOM (se cargan después de generar el menú)
    // ============================================
    let sidebar, sidebarOverlay, sidebarToggleBtn, menuItems, submenuToggles;
    
    // ============================================
    // ESTADO DEL SIDEBAR
    // ============================================
    let isSidebarOpen = window.innerWidth >= 1024; // Abierto por defecto en desktop
    
    /**
     * Abrir sidebar
     */
    function openSidebar() {
        if (!sidebar) return;
        
        sidebar.classList.remove('-translate-x-full');
        
        if (sidebarOverlay && window.innerWidth < 1024) {
            sidebarOverlay.classList.remove('hidden');
            document.body.style.overflow = 'hidden'; // Prevenir scroll del body
        }
        
        isSidebarOpen = true;
        saveSidebarState();
    }
    
    /**
     * Cerrar sidebar
     */
    function closeSidebar() {
        if (!sidebar) return;
        
        sidebar.classList.add('-translate-x-full');
        
        if (sidebarOverlay) {
            sidebarOverlay.classList.add('hidden');
            document.body.style.overflow = ''; // Restaurar scroll
        }
        
        isSidebarOpen = false;
        saveSidebarState();
    }
    
    /**
     * Toggle sidebar (abrir/cerrar)
     */
    function toggleSidebar() {
        if (isSidebarOpen) {
            closeSidebar();
        } else {
            openSidebar();
        }
    }
    
    /**
     * Guardar estado en localStorage
     */
    function saveSidebarState() {
        localStorage.setItem('minimarket_sidebar_open', isSidebarOpen);
    }
    
    /**
     * Cargar estado desde localStorage
     */
    function loadSidebarState() {
        const saved = localStorage.getItem('minimarket_sidebar_open');
        
        // Solo aplicar en desktop
        if (window.innerWidth >= 1024 && saved !== null) {
            isSidebarOpen = saved === 'true';
            
            if (isSidebarOpen) {
                openSidebar();
            } else {
                closeSidebar();
            }
        }
    }
    
    // ============================================
    // MENÚ MULTINIVEL (Submenús)
    // ============================================
    
    /**
     * Toggle de submenú
     */
    function toggleSubmenu(button) {
        const menuItem = button.closest('.menu-item');
        const submenu = menuItem.querySelector('.submenu');
        const icon = button.querySelector('.submenu-icon');
        
        if (!submenu) return;
        
        const isOpen = !submenu.classList.contains('hidden');
        
        if (isOpen) {
            // Cerrar
            submenu.classList.add('hidden');
            icon?.classList.remove('rotate-90');
            menuItem.classList.remove('active');
        } else {
            // Abrir
            submenu.classList.remove('hidden');
            icon?.classList.add('rotate-90');
            menuItem.classList.add('active');
        }
        
        // Guardar estado del submenú
        saveSubmenuState(menuItem.dataset.menu, !isOpen);
    }
    
    /**
     * Guardar estado de submenús
     */
    function saveSubmenuState(menuName, isOpen) {
        const states = JSON.parse(localStorage.getItem('minimarket_submenu_states') || '{}');
        states[menuName] = isOpen;
        localStorage.setItem('minimarket_submenu_states', JSON.stringify(states));
    }
    
    /**
     * Cargar estados de submenús
     */
    function loadSubmenuStates() {
        const states = JSON.parse(localStorage.getItem('minimarket_submenu_states') || '{}');
        
        Object.entries(states).forEach(([menuName, isOpen]) => {
            const menuItem = document.querySelector(`[data-menu="${menuName}"]`);
            if (!menuItem) return;
            
            const submenu = menuItem.querySelector('.submenu');
            const icon = menuItem.querySelector('.submenu-icon');
            
            if (isOpen) {
                submenu?.classList.remove('hidden');
                icon?.classList.add('rotate-90');
                menuItem.classList.add('active');
            }
        });
    }
    
    // ============================================
    // MARCAR ITEM ACTIVO SEGÚN URL
    // ============================================
    
    /**
     * Establecer item activo basado en la URL actual
     */
    function setActiveMenuItem() {
        const currentPath = window.location.pathname;
        const currentFile = currentPath.split('/').pop(); // Obtener solo el nombre del archivo
        
        // Remover clase 'active' de todos los items y restablecer estilos
        const allLinks = document.querySelectorAll('#sidebar-nav a');
        allLinks.forEach(link => {
            const item = link.closest('.menu-item');
            if (item) {
                item.classList.remove('active');
            }
            link.classList.remove('bg-brand-primary', 'text-white', 'shadow-lg', 'shadow-blue-500/30');
            link.classList.add('text-brand-gray');
            
            // Remover estilos de iconos
            const icon = link.querySelector('i');
            if (icon) {
                icon.classList.remove('text-brand-primary', 'text-white');
            }
        });
        
        // Encontrar y marcar el item activo
        let activeFound = false;
        allLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (!href) return;
            
            const hrefFile = href.split('/').pop().split('?')[0]; // Obtener nombre del archivo del href
            
            // Comparar exactamente el nombre del archivo
            if (hrefFile === currentFile) {
                activeFound = true;
                const item = link.closest('.menu-item');
                
                if (item) {
                    item.classList.add('active');
                }
                
                link.classList.remove('text-brand-gray');
                link.classList.add('bg-brand-primary', 'text-white', 'shadow-lg', 'shadow-blue-500/30');
                
                // Hacer el ícono blanco cuando está activo
                const icon = link.querySelector('i');
                if (icon) {
                    icon.classList.add('text-white');
                    icon.classList.remove('text-brand-primary');
                }
                
                // Si está dentro de un submenú, abrirlo
                const parentSubmenu = link.closest('.submenu');
                if (parentSubmenu) {
                    const parentMenuItem = parentSubmenu.closest('.menu-item[data-menu]');
                    const toggleIcon = parentMenuItem?.querySelector('.submenu-icon');
                    
                    parentSubmenu.classList.remove('hidden');
                    toggleIcon?.classList.add('rotate-90');
                    if (parentMenuItem) {
                        parentMenuItem.classList.add('active');
                    }
                }
            }
        });
    }
    
    // ============================================
    // RESPONSIVIDAD
    // ============================================
    
    /**
     * Manejar cambios de tamaño de ventana
     */
    function handleResize() {
        if (window.innerWidth >= 1024) {
            // Desktop: mostrar sidebar y ocultar overlay
            openSidebar();
            if (sidebarOverlay) {
                sidebarOverlay.classList.add('hidden');
            }
            document.body.style.overflow = '';
        } else {
            // Mobile: cerrar sidebar
            closeSidebar();
        }
    }
    
    // Debounce para resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(handleResize, 150);
    });
    
    // Atajos de teclado
    document.addEventListener('keydown', (e) => {
        // ESC para cerrar sidebar en móvil
        if (e.key === 'Escape' && window.innerWidth < 1024 && isSidebarOpen) {
            closeSidebar();
        }
        
        // Ctrl + B para toggle sidebar
        if (e.ctrlKey && e.key === 'b') {
            e.preventDefault();
            toggleSidebar();
        }
    });
    
    // ============================================
    // INICIALIZACIÓN
    // ============================================
    
    /**
     * Inicializar elementos del DOM después de generar el menú
     */
    function initializeDOMElements() {
        sidebar = document.getElementById('sidebar');
        sidebarOverlay = document.getElementById('sidebar-overlay');
        sidebarToggleBtn = document.getElementById('sidebar-toggle');
        menuItems = document.querySelectorAll('.menu-item');
        submenuToggles = document.querySelectorAll('.submenu-toggle');
    }
    
    /**
     * Vincular eventos a los elementos del menú
     */
    function bindMenuEvents() {
        // Toggle desde botón del header
        if (sidebarToggleBtn) {
            sidebarToggleBtn.addEventListener('click', toggleSidebar);
        }
        
        // Click en overlay cierra el sidebar
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', closeSidebar);
        }
        
        // Toggles de submenú
        submenuToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleSubmenu(toggle);
            });
        });
        
        // Cerrar sidebar al hacer click en un enlace (solo en móvil)
        menuItems.forEach(item => {
            const link = item.querySelector('a:not(.submenu-toggle)');
            if (link) {
                link.addEventListener('click', () => {
                    if (window.innerWidth < 1024) {
                        closeSidebar();
                    }
                });
            }
        });
    }
    
    document.addEventListener('DOMContentLoaded', () => {
        // 1. Generar el menú dinámicamente
        generateSidebarMenu();
        
        // 2. Inicializar elementos del DOM
        initializeDOMElements();
        
        // 3. Vincular eventos
        bindMenuEvents();
        
        // 4. Cargar estados guardados
        loadSidebarState();
        loadSubmenuStates();
        setActiveMenuItem();
        
        console.log('✅ Sidebar inicializado');
    });
    
    // ============================================
    // API PÚBLICA
    // ============================================
    
    window.SidebarManager = {
        open: openSidebar,
        close: closeSidebar,
        toggle: toggleSidebar,
        isOpen: () => isSidebarOpen,
        setActive: setActiveMenuItem
    };
    
})();
