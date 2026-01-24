/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 🛒 MINIMARKET PRO - TERMINAL POS (PUNTO DE VENTA)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 
 * Funcionalidades:
 * ✅ Búsqueda de productos (código de barras, nombre, SKU)
 * ✅ Grid visual con categorías
 * ✅ Gestión de carrito (agregar, editar, eliminar)
 * ✅ Cálculo automático de totales (subtotal, IGV 18%, total)
 * ✅ Listas de precios dinámicas
 * ✅ Descuentos por ítem y general
 * ✅ Validación de stock
 * ✅ Integración FEFO con lotes
 * ✅ Atajos de teclado (F1-F12)
 * 
 * Autor: Minimarket Pro Team
 * Versión: 0.3.0
 * Fecha: Noviembre 2024
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

(function() {
    'use strict';
    const $ = jQuery; // Evitar conflictos con app.js
    
    // ═══════════════════════════════════════════════════════════════════════════
    // ESTADO GLOBAL DEL TERMINAL
    // ═══════════════════════════════════════════════════════════════════════════
    
    const state = {
        products: [],           // Todos los productos disponibles
        categories: [],         // Todas las categorías
        priceLists: [],        // Listas de precios
        batches: [],           // Lotes disponibles
        cart: [],              // Items en el carrito
        selectedPriceList: 1,  // ID de lista de precios activa (1 = Precio Público)
        selectedCategory: 'all',   // Categoría filtrada
        selectedCartIndex: -1,     // Ítem seleccionado en carrito
        discount: {            // Descuento general
            type: 'none',      // 'percentage' | 'fixed' | 'none'
            value: 0
        },
        customer: {            // Cliente seleccionado
            id: null,
            name: 'Cliente General',
            docType: 'DNI',
            docNumber: '00000000'
        }
    };
    
    // ═══════════════════════════════════════════════════════════════════════════
    // ELEMENTOS DEL DOM
    // ═══════════════════════════════════════════════════════════════════════════
    
    let elements = {};
    
    function initializeDOMElements() {
        elements = {
            // Header
            searchInput: $('#searchInput'),
            selectCustomerBtn: $('#selectCustomerBtn'),
            customerName: $('#customerName'),
            newSaleBtn: $('#newSaleBtn'),
            toggleSidebar: $('#toggleSidebar'),
            
            // Productos
            categoriesBar: $('#categoriesBar'),
            productsGrid: $('#productsGrid'),
            emptyProducts: $('#emptyProducts'),
            
            // Carrito
            cartCount: $('#cartCount'),
            priceListSelect: $('#priceListSelect'),
            cartItems: $('#cartItems'),
            emptyCart: $('#emptyCart'),
            
            // Descuento
            applyDiscountBtn: $('#applyDiscountBtn'),
            removeDiscountBtn: $('#removeDiscountBtn'),
            discountDisplay: $('#discountDisplay'),
            discountAmount: $('#discountAmount'),
            
            // Totales
            subtotalAmount: $('#subtotalAmount'),
            igvAmount: $('#igvAmount'),
            totalAmount: $('#totalAmount'),
            checkoutBtn: $('#checkoutBtn')
        };
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // INICIALIZACIÓN
    // ═══════════════════════════════════════════════════════════════════════════
    
    function init() {
        console.log('🛒 Inicializando Terminal POS...');
        
        initializeDOMElements();
        loadInitialData();
        bindEvents();
        setupKeyboardShortcuts();
        
        console.log('✅ Terminal POS inicializado correctamente');
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // CARGA DE DATOS INICIALES
    // ═══════════════════════════════════════════════════════════════════════════
    
    function loadInitialData() {
        // Cargar productos desde products.js
        if (typeof window.getAllProducts === 'function') {
            state.products = window.getAllProducts();
            console.log(`✅ Cargados ${state.products.length} productos`);
        } else {
            console.warn('⚠️ window.getAllProducts() no disponible');
            state.products = getMockProducts();
        }
        
        // Cargar categorías desde categories.js
        if (typeof window.getAllCategories === 'function') {
            state.categories = window.getAllCategories();
            console.log(`✅ Cargadas ${state.categories.length} categorías`);
        } else {
            console.warn('⚠️ window.getAllCategories() no disponible');
            state.categories = getMockCategories();
        }
        
        // Cargar listas de precios desde prices.js
        if (typeof window.getAllPriceLists === 'function') {
            state.priceLists = window.getAllPriceLists();
            console.log(`✅ Cargadas ${state.priceLists.length} listas de precios`);
        } else {
            console.warn('⚠️ window.getAllPriceLists() no disponible');
            state.priceLists = getMockPriceLists();
        }
        
        // Cargar lotes desde batches.js
        if (typeof window.getAllBatches === 'function') {
            state.batches = window.getAllBatches();
            console.log(`✅ Cargados ${state.batches.length} lotes`);
        } else {
            console.warn('⚠️ window.getAllBatches() no disponible');
            state.batches = [];
        }
        
        // Renderizar interfaz inicial
        renderCategories();
        renderPriceLists();
        renderProducts();
        updateCartUI();
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // RENDERIZADO DE CATEGORÍAS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function renderCategories() {
        const categoriesHTML = state.categories.map(cat => `
            <div class="category-chip" data-category="${cat.id}">
                <span style="font-size: 1.125rem;">${cat.icon}</span>
                <span class="ml-1">${cat.name}</span>
            </div>
        `).join('');
        
        // Mantener el botón "Todos" y agregar categorías
        elements.categoriesBar.find('[data-category="all"]').siblings().remove();
        elements.categoriesBar.append(categoriesHTML);
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // RENDERIZADO DE LISTAS DE PRECIOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function renderPriceLists() {
        const optionsHTML = state.priceLists.map(list => `
            <option value="${list.id}">${list.name}</option>
        `).join('');
        
        elements.priceListSelect.html(optionsHTML);
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // RENDERIZADO DE PRODUCTOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function renderProducts(searchTerm = '') {
        let filtered = state.products.filter(p => p.is_active);
        
        // Filtrar por categoría
        if (state.selectedCategory !== 'all') {
            filtered = filtered.filter(p => p.category_id == state.selectedCategory);
        }
        
        // Filtrar por búsqueda
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(p =>
                (p.barcode || '').toLowerCase().includes(term) ||
                (p.name || '').toLowerCase().includes(term) ||
                (p.sku || p.internal_code || '').toLowerCase().includes(term)
            );
        }
        
        // Renderizar productos
        if (filtered.length === 0) {
            elements.productsGrid.addClass('hidden');
            elements.emptyProducts.removeClass('hidden');
            return;
        }
        
        elements.productsGrid.removeClass('hidden');
        elements.emptyProducts.addClass('hidden');
        
        const productsHTML = filtered.map(product => {
            const category = state.categories.find(c => c.id == product.category_id);
            const price = getProductPrice(product);
            
            // CONTROL FEFO: Mostrar stock del primer lote disponible
            const batches = getAvailableBatches(product.id);
            const displayStock = batches.length > 0 ? batches[0].quantity : (product.current_stock || product.stock || 0);
            const totalStock = batches.reduce((sum, b) => sum + b.quantity, 0);
            const minStock = product.stock_min || product.min_stock || 0;
            const stockClass = displayStock <= minStock ? 'text-red-500' : 'text-green-600';
            
            // Tooltip informativo de lotes
            const stockTooltip = batches.length > 1 
                ? `Lote FEFO: ${batches[0].code} (${displayStock} und)\\nTotal en ${batches.length} lotes: ${totalStock} und`
                : batches.length === 1
                ? `Lote ${batches[0].code} • Vence en ${batches[0].daysRemaining} días`
                : 'Sin lotes disponibles';
            
            return `
                <div class="product-card" data-product-id="${product.id}">
                    <div class="product-image">
                        ${category ? category.icon : '📦'}
                    </div>
                    <div class="flex-1 flex flex-col">
                        <h3 class="font-semibold text-sm text-brand-dark line-clamp-2 mb-1" title="${product.name}">
                            ${product.name}
                        </h3>
                        <div class="mt-auto">
                            <div class="text-lg font-bold text-brand-primary mb-1">
                                S/ ${price.toFixed(2)}
                            </div>
                            <div class="text-xs ${stockClass} font-medium" title="${stockTooltip}">
                                Stock: ${displayStock}${batches.length > 1 ? ` (${batches.length} lotes)` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        elements.productsGrid.html(productsHTML);
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // OBTENER PRECIO DEL PRODUCTO SEGÚN LISTA
    // ═══════════════════════════════════════════════════════════════════════════
    
    function getProductPrice(product) {
        const priceList = state.priceLists.find(pl => pl.id == state.selectedPriceList);
        
        // Si no hay lista seleccionada o no tiene items, usar precio base
        if (!priceList || !priceList.items) {
            return product.sale_price;
        }
        
        // Buscar precio personalizado para este producto
        const priceItem = priceList.items.find(item => item.product_id == product.id);
        return priceItem ? priceItem.custom_price : product.sale_price;
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // GESTIÓN DEL CARRITO
    // ═══════════════════════════════════════════════════════════════════════════
    
    // Integración FEFO: Obtener lotes disponibles ordenados por vencimiento
    function getAvailableBatches(productId) {
        // Intentar obtener lotes desde batches.js si está disponible
        if (typeof window.getBatchesForProduct === 'function') {
            return window.getBatchesForProduct(productId);
        }
        
        // Mock de lotes para desarrollo (si batches.js no está cargado)
        const mockBatches = [
            {
                id: 1,
                productId: 1,
                code: 'LOT-2025-001',
                quantity: 48,
                expiryDate: '2025-11-26',
                daysRemaining: 4,
                status: 'active'
            },
            {
                id: 2,
                productId: 2,
                code: 'LOT-2025-002',
                quantity: 24,
                expiryDate: '2025-11-28',
                daysRemaining: 6,
                status: 'active'
            }
        ];
        
        return mockBatches
            .filter(b => b.productId == productId && b.status === 'active' && b.quantity > 0)
            .sort((a, b) => a.daysRemaining - b.daysRemaining); // FEFO: primero los que vencen antes
    }
    
    function calculateDaysRemaining(expiryDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);
        const diff = expiry - today;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
    
    function validateBatchExpiry(batch) {
        const days = calculateDaysRemaining(batch.expiryDate);
        
        if (days <= 0) {
            return {
                valid: false,
                level: 'error',
                message: `🚫 Lote ${batch.code} VENCIDO - No se puede vender`
            };
        } else if (days <= 7) {
            return {
                valid: true,
                level: 'critical',
                message: `⚠️ Lote ${batch.code} vence en ${days} día(s) - CRÍTICO`
            };
        } else if (days <= 15) {
            return {
                valid: true,
                level: 'warning',
                message: `⚡ Lote ${batch.code} vence en ${days} días - Advertencia`
            };
        } else if (days <= 30) {
            return {
                valid: true,
                level: 'caution',
                message: `ℹ️ Lote ${batch.code} vence en ${days} días - Precaución`
            };
        }
        
        return { valid: true, level: 'ok', message: '' };
    }
    
    function addToCart(productId) {
        const product = state.products.find(p => p.id == productId);
        if (!product) {
            MinimarketApp.ui.showToast('Producto no encontrado', 'error');
            return;
        }
        
        // CONTROL FEFO: Obtener lotes disponibles
        const batches = getAvailableBatches(productId);
        
        if (batches.length === 0) {
            MinimarketApp.ui.showToast('No hay lotes disponibles para este producto', 'warning');
            return;
        }
        
        // Obtener el lote con menor días restantes (FEFO)
        const selectedBatch = batches[0];
        
        // Validar vencimiento del lote
        const validation = validateBatchExpiry(selectedBatch);
        
        if (!validation.valid) {
            MinimarketApp.ui.showToast(validation.message, 'error');
            return;
        }
        
        // Mostrar alerta si el lote está próximo a vencer
        if (validation.level === 'critical') {
            MinimarketApp.ui.showToast(validation.message, 'error');
        } else if (validation.level === 'warning') {
            MinimarketApp.ui.showToast(validation.message, 'warning');
        } else if (validation.level === 'caution') {
            // Precaución: toast informativo (opcional, no tan urgente)
            MinimarketApp.ui.showToast(validation.message, 'info');
        }
        
        // Validar stock del lote
        const currentQty = getCartQuantity(productId);
        if (currentQty >= selectedBatch.quantity) {
            MinimarketApp.ui.showToast(`Stock insuficiente en lote ${selectedBatch.code}`, 'warning');
            return;
        }
        
        // Buscar si ya existe en el carrito
        const existingIndex = state.cart.findIndex(item => item.product_id == productId);
        
        if (existingIndex >= 0) {
            // Incrementar cantidad
            state.cart[existingIndex].quantity++;
            // Actualizar información del lote
            state.cart[existingIndex].batch = selectedBatch;
        } else {
            // Agregar nuevo ítem
            const price = getProductPrice(product);
            state.cart.push({
                product_id: productId,
                name: product.name,
                barcode: product.barcode,
                quantity: 1,
                unit_price: price,
                discount: 0,
                discount_type: 'none', // 'percentage' | 'fixed' | 'none'
                subtotal: price,
                product: product, // Referencia completa
                batch: selectedBatch // Información del lote FEFO
            });
        }
        
        updateCartItem(state.cart.length - 1);
        updateCartUI();
        
        // Mensaje con información del lote (solo si es crítico o advertencia)
        const batchInfo = selectedBatch.daysRemaining <= 15 
            ? ` (Lote ${selectedBatch.code} - ${selectedBatch.daysRemaining}d)` 
            : '';
        MinimarketApp.ui.showToast(`${product.name} agregado${batchInfo}`, 'success');
    }
    
    function removeFromCart(index) {
        if (index < 0 || index >= state.cart.length) return;
        
        state.cart.splice(index, 1);
        state.selectedCartIndex = -1;
        updateCartUI();
    }
    
    function updateCartItemQuantity(index, quantity) {
        if (index < 0 || index >= state.cart.length) return;
        
        const item = state.cart[index];
        const product = item.product;
        
        // CONTROL FEFO: Validar stock del lote asignado
        if (item.batch) {
            const batches = getAvailableBatches(product.id);
            const currentBatch = batches.find(b => b.id === item.batch.id);
            
            if (!currentBatch) {
                MinimarketApp.ui.showToast('Lote no disponible', 'error');
                return false;
            }
            
            // Validar vencimiento
            const validation = validateBatchExpiry(currentBatch);
            if (!validation.valid) {
                MinimarketApp.ui.showToast(validation.message, 'error');
                return false;
            }
            
            // Validar stock del lote
            const otherItemsQty = state.cart
                .filter((cartItem, idx) => idx !== index && cartItem.product_id == product.id)
                .reduce((sum, cartItem) => sum + cartItem.quantity, 0);
            
            const available = currentBatch.quantity - otherItemsQty;
            
            if (quantity > available) {
                MinimarketApp.ui.showToast(`Stock máximo: ${available} (Lote ${currentBatch.code})`, 'warning');
                return false;
            }
            
            // Actualizar referencia del lote con datos actuales
            item.batch = currentBatch;
        } else {
            // Fallback: validación normal de stock
            const availableStock = product.current_stock || product.stock || 0;
            if (quantity > availableStock) {
                MinimarketApp.ui.showToast('Stock insuficiente', 'warning');
                return false;
            }
        }
        
        if (quantity <= 0) {
            removeFromCart(index);
            return true;
        }
        
        item.quantity = quantity;
        updateCartItem(index);
        updateCartUI();
        return true;
    }
    
    function updateCartItem(index) {
        const item = state.cart[index];
        
        // Calcular subtotal según descuento
        let subtotal = item.unit_price * item.quantity;
        
        if (item.discount_type === 'percentage') {
            subtotal -= subtotal * (item.discount / 100);
        } else if (item.discount_type === 'fixed') {
            subtotal -= item.discount;
        }
        
        item.subtotal = Math.max(0, subtotal);
    }
    
    function getCartQuantity(productId) {
        const item = state.cart.find(i => i.product_id == productId);
        return item ? item.quantity : 0;
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // CÁLCULO DE TOTALES
    // ═══════════════════════════════════════════════════════════════════════════
    
    function calculateTotals() {
        // Sumar subtotales de items
        let subtotal = state.cart.reduce((sum, item) => sum + item.subtotal, 0);
        
        // Aplicar descuento general
        if (state.discount.type === 'percentage') {
            subtotal -= subtotal * (state.discount.value / 100);
        } else if (state.discount.type === 'fixed') {
            subtotal -= state.discount.value;
        }
        
        subtotal = Math.max(0, subtotal);
        
        // Calcular IGV (18% incluido en el precio)
        const igv = subtotal * 0.18 / 1.18;
        const base = subtotal - igv;
        
        return {
            subtotal: base,
            igv: igv,
            total: subtotal,
            discount: state.discount.type !== 'none' ? state.discount.value : 0
        };
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // ACTUALIZAR UI DEL CARRITO
    // ═══════════════════════════════════════════════════════════════════════════
    
    function updateCartUI() {
        // Actualizar contador
        elements.cartCount.text(state.cart.length);
        
        // Mostrar/ocultar carrito vacío
        if (state.cart.length === 0) {
            elements.cartItems.html('<div id="emptyCart" class="text-center py-12"><i class="ph ph-shopping-cart-simple text-6xl text-brand-gray mb-4"></i><p class="text-brand-gray">Carrito vacío</p><p class="text-sm text-brand-gray mt-2">Agrega productos para comenzar</p></div>');
            elements.checkoutBtn.prop('disabled', true);
        } else {
            elements.emptyCart.remove();
            renderCartItems();
            elements.checkoutBtn.prop('disabled', false);
        }
        
        // Actualizar totales
        updateTotalsUI();
    }
    
    function renderCartItems() {
        const itemsHTML = state.cart.map((item, index) => {
            const selectedClass = index === state.selectedCartIndex ? 'selected' : '';
            const discountHTML = item.discount_type !== 'none' ? `
                <div class="text-xs text-yellow-600 font-medium mt-1">
                    <i class="ph ph-percent"></i> Dto: ${item.discount_type === 'percentage' ? item.discount + '%' : 'S/ ' + item.discount.toFixed(2)}
                </div>
            ` : '';
            
            // FEFO: Mostrar información del lote si existe
            let batchHTML = '';
            if (item.batch) {
                const days = item.batch.daysRemaining;
                let badgeClass = 'bg-gray-100 text-gray-700';
                let icon = 'ph-package';
                
                // Alineado con batches.js: 0=vencido, 1-7=crítico, 8-15=advertencia, 16-30=precaución, 31+=normal
                if (days <= 0) {
                    badgeClass = 'bg-red-100 text-red-700 border border-red-300';
                    icon = 'ph-x-circle';
                } else if (days <= 7) {
                    badgeClass = 'bg-red-100 text-red-700 border border-red-300';
                    icon = 'ph-warning';
                } else if (days <= 15) {
                    badgeClass = 'bg-yellow-100 text-yellow-700 border border-yellow-300';
                    icon = 'ph-clock-countdown';
                } else if (days <= 30) {
                    badgeClass = 'bg-blue-100 text-blue-700';
                    icon = 'ph-info';
                }
                
                batchHTML = `
                    <div class="text-xs ${badgeClass} px-2 py-1 rounded-md mt-1 flex items-center gap-1">
                        <i class="ph ${icon}"></i>
                        <span>Lote ${item.batch.code} (${days}d)</span>
                    </div>
                `;
            }
            
            return `
                <div class="cart-item ${selectedClass}" data-index="${index}">
                    <div class="flex items-start justify-between mb-2">
                        <div class="flex-1">
                            <h4 class="font-semibold text-sm text-brand-dark">${item.name}</h4>
                            <p class="text-xs text-brand-gray">${item.barcode}</p>
                            ${discountHTML}
                            ${batchHTML}
                        </div>
                        <button class="remove-item text-brand-danger hover:bg-red-50 p-1 rounded" data-index="${index}">
                            <i class="ph ph-trash text-lg"></i>
                        </button>
                    </div>
                    
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <button class="decrease-qty bg-gray-200 hover:bg-gray-300 w-7 h-7 rounded flex items-center justify-center font-bold" data-index="${index}">
                                <i class="ph ph-minus"></i>
                            </button>
                            <input type="number" class="quantity-input qty-input" data-index="${index}" value="${item.quantity}" min="1" max="${item.batch ? item.batch.quantity : (item.product.current_stock || item.product.stock || 999)}">
                            <button class="increase-qty bg-gray-200 hover:bg-gray-300 w-7 h-7 rounded flex items-center justify-center font-bold" data-index="${index}">
                                <i class="ph ph-plus"></i>
                            </button>
                        </div>
                        <div class="text-right">
                            <div class="text-xs text-brand-gray">S/ ${item.unit_price.toFixed(2)} c/u</div>
                            <div class="text-base font-bold text-brand-primary">S/ ${item.subtotal.toFixed(2)}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        elements.cartItems.html(itemsHTML);
    }
    
    function updateTotalsUI() {
        const totals = calculateTotals();
        
        elements.subtotalAmount.text(totals.subtotal.toFixed(2));
        elements.igvAmount.text(totals.igv.toFixed(2));
        elements.totalAmount.text(totals.total.toFixed(2));
        
        // Mostrar/ocultar descuento con cálculo correcto
        if (state.discount.type !== 'none') {
            // Calcular el monto real del descuento
            const subtotalBeforeDiscount = state.cart.reduce((sum, item) => sum + item.subtotal, 0);
            let discountAmount = 0;
            
            if (state.discount.type === 'percentage') {
                discountAmount = subtotalBeforeDiscount * (state.discount.value / 100);
            } else if (state.discount.type === 'fixed') {
                discountAmount = state.discount.value;
            }
            
            elements.discountAmount.text(discountAmount.toFixed(2));
            elements.discountDisplay.removeClass('hidden');
        } else {
            elements.discountDisplay.addClass('hidden');
        }
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // BÚSQUEDA DE PRODUCTOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function handleSearch(searchTerm) {
        // Si es un código de barras completo (presionó Enter), agregarlo directamente
        const product = state.products.find(p => p.barcode === searchTerm);
        if (product) {
            addToCart(product.id);
            elements.searchInput.val('').focus();
            renderProducts(); // Volver a mostrar todos
            return;
        }
        
        // Filtrar productos en el grid
        renderProducts(searchTerm);
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // EVENTOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function bindEvents() {
        // Búsqueda
        elements.searchInput.on('input', function() {
            handleSearch($(this).val());
        });
        
        elements.searchInput.on('keypress', function(e) {
            if (e.which === 13) { // Enter
                handleSearch($(this).val());
            }
        });
        
        // Categorías
        elements.categoriesBar.on('click', '.category-chip', function() {
            const categoryId = $(this).data('category');
            state.selectedCategory = categoryId;
            
            // Actualizar UI
            elements.categoriesBar.find('.category-chip').removeClass('active');
            $(this).addClass('active');
            
            // Filtrar productos
            renderProducts(elements.searchInput.val());
        });
        
        // Click en producto para agregar al carrito
        elements.productsGrid.on('click', '.product-card', function() {
            const productId = $(this).data('product-id');
            addToCart(productId);
        });
        
        // Lista de precios
        elements.priceListSelect.on('change', function() {
            state.selectedPriceList = $(this).val();
            
            // Recalcular precios del carrito
            state.cart.forEach((item, index) => {
                const product = item.product;
                item.unit_price = getProductPrice(product);
                updateCartItem(index);
            });
            
            updateCartUI();
            renderProducts(elements.searchInput.val());
            
            MinimarketApp.ui.showToast('Lista de precios actualizada', 'success');
        });
        
        // Botones del carrito (delegación de eventos)
        elements.cartItems.on('click', '.remove-item', function(e) {
            e.stopPropagation();
            const index = $(this).data('index');
            removeFromCart(index);
        });
        
        elements.cartItems.on('click', '.decrease-qty', function() {
            const index = $(this).data('index');
            const item = state.cart[index];
            updateCartItemQuantity(index, item.quantity - 1);
        });
        
        elements.cartItems.on('click', '.increase-qty', function() {
            const index = $(this).data('index');
            const item = state.cart[index];
            updateCartItemQuantity(index, item.quantity + 1);
        });
        
        elements.cartItems.on('change', '.qty-input', function() {
            const index = $(this).data('index');
            const quantity = parseInt($(this).val()) || 1;
            updateCartItemQuantity(index, quantity);
        });
        
        // Seleccionar ítem del carrito al hacer click
        elements.cartItems.on('click', '.cart-item', function() {
            const index = $(this).data('index');
            state.selectedCartIndex = index;
            updateCartUI();
        });
        
        // Botón descuento
        elements.applyDiscountBtn.on('click', applyGeneralDiscount);
        
        // Botón quitar descuento
        elements.removeDiscountBtn.on('click', function() {
            state.discount = { type: 'none', value: 0 };
            updateCartUI();
            MinimarketApp.ui.showToast('Descuento eliminado', 'success');
        });
        
        // Botón nueva venta
        elements.newSaleBtn.on('click', clearSale);
        
        // Botón cobrar
        elements.checkoutBtn.on('click', openCheckoutModal);
        
        // Selector de cliente
        elements.selectCustomerBtn.on('click', openCustomerModal);
        
        // Toggle sidebar
        elements.toggleSidebar.on('click', function() {
            if (typeof SidebarManager !== 'undefined') {
                SidebarManager.toggle();
            }
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // ATAJOS DE TECLADO
    // ═══════════════════════════════════════════════════════════════════════════
    
    function setupKeyboardShortcuts() {
        $(document).on('keydown', function(e) {
            // Prevenir acciones del navegador para F-keys
            if (e.key.startsWith('F') && e.key.length <= 3) {
                e.preventDefault();
            }
            
            // Ignorar si está en un input/textarea (excepto searchInput)
            if ($(e.target).is('input, textarea') && !$(e.target).is('#searchInput')) {
                return;
            }
            
            switch(e.key) {
                case 'F1':
                    showHelpModal();
                    break;
                case 'F2':
                    elements.searchInput.focus().select();
                    break;
                case 'F3':
                    openCustomerModal();
                    break;
                case 'F4':
                    applyGeneralDiscount();
                    break;
                case 'F5':
                    clearSale();
                    break;
                case 'F6':
                    openSalesHistoryModal();
                    break;
                case 'F7':
                    suspendCurrentSale();
                    break;
                case 'F8':
                    openSuspendedSalesModal();
                    break;
                case 'F9':
                    quickCheckout('cash');
                    break;
                case 'F10':
                    quickCheckout('card');
                    break;
                case 'F11':
                    quickCheckout('yape');
                    break;
                case 'F12':
                    openCheckoutModal();
                    break;
                case 'p':
                case 'P':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        quickCheckout('plin');
                    }
                    break;
                case 'Delete':
                    if (state.selectedCartIndex >= 0) {
                        removeFromCart(state.selectedCartIndex);
                    }
                    break;
            }
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // MODALES (Placeholder - Se implementarán en siguientes tareas)
    // ═══════════════════════════════════════════════════════════════════════════
    
    function applyGeneralDiscount() {
        if (state.cart.length === 0) {
            MinimarketApp.ui.showToast('El carrito está vacío', 'warning');
            return;
        }
        
        // Calcular subtotal actual (sin descuento general)
        const currentSubtotal = state.cart.reduce((sum, item) => sum + item.subtotal, 0);
        
        Swal.fire({
            title: 'Aplicar Descuento General',
            html: `
                <div class="text-left space-y-4">
                    <div class="bg-blue-50 p-3 rounded-lg mb-4">
                        <p class="text-sm text-brand-dark font-semibold">Subtotal actual: <span class="text-brand-primary">S/ ${currentSubtotal.toFixed(2)}</span></p>
                    </div>
                    <div>
                        <label class="form-label">Tipo de Descuento</label>
                        <select id="discountType" class="form-input">
                            <option value="percentage">Porcentaje (%)</option>
                            <option value="fixed">Monto Fijo (S/)</option>
                        </select>
                    </div>
                    <div>
                        <label class="form-label">Valor</label>
                        <input type="number" id="discountValue" class="form-input" placeholder="0.00" step="0.01" min="0">
                        <p class="text-xs text-brand-gray mt-1" id="discountHelper">
                            Ingrese el porcentaje de descuento
                        </p>
                    </div>
                    <div id="discountPreview" class="hidden bg-green-50 p-3 rounded-lg">
                        <p class="text-sm text-green-800 font-semibold">
                            Nuevo total: <span id="newTotalPreview">S/ 0.00</span>
                        </p>
                    </div>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Aplicar',
            cancelButtonText: 'Cancelar',
            didOpen: () => {
                const discountTypeSelect = $('#discountType');
                const discountValueInput = $('#discountValue');
                const discountHelper = $('#discountHelper');
                const discountPreview = $('#discountPreview');
                const newTotalPreview = $('#newTotalPreview');
                
                // Cambiar texto de ayuda según tipo
                discountTypeSelect.on('change', function() {
                    const type = $(this).val();
                    if (type === 'percentage') {
                        discountHelper.text('Ingrese el porcentaje de descuento (0-100)');
                        discountValueInput.attr('max', '100');
                    } else {
                        discountHelper.text('Ingrese el monto fijo de descuento (máx. S/ ' + currentSubtotal.toFixed(2) + ')');
                        discountValueInput.attr('max', currentSubtotal.toFixed(2));
                    }
                    discountPreview.addClass('hidden');
                });
                
                // Preview del descuento
                discountValueInput.on('input', function() {
                    const type = discountTypeSelect.val();
                    const value = parseFloat($(this).val()) || 0;
                    
                    if (value > 0) {
                        let discountAmount = 0;
                        if (type === 'percentage') {
                            discountAmount = currentSubtotal * (value / 100);
                        } else {
                            discountAmount = value;
                        }
                        
                        const newTotal = Math.max(0, currentSubtotal - discountAmount);
                        newTotalPreview.text('S/ ' + newTotal.toFixed(2));
                        discountPreview.removeClass('hidden');
                    } else {
                        discountPreview.addClass('hidden');
                    }
                });
            },
            preConfirm: () => {
                const type = $('#discountType').val();
                const value = parseFloat($('#discountValue').val()) || 0;
                
                // Validación: valor mayor a 0
                if (value <= 0) {
                    Swal.showValidationMessage('El descuento debe ser mayor a 0');
                    return false;
                }
                
                // Validación: porcentaje no mayor a 100%
                if (type === 'percentage' && value > 100) {
                    Swal.showValidationMessage('El porcentaje no puede ser mayor a 100%');
                    return false;
                }
                
                // Validación: monto fijo no mayor al subtotal
                if (type === 'fixed' && value > currentSubtotal) {
                    Swal.showValidationMessage('El descuento no puede ser mayor al subtotal (S/ ' + currentSubtotal.toFixed(2) + ')');
                    return false;
                }
                
                return { type, value };
            }
        }).then(result => {
            if (result.isConfirmed) {
                state.discount = result.value;
                updateCartUI();
                
                // Mostrar mensaje con detalle
                const discountAmount = result.value.type === 'percentage' 
                    ? currentSubtotal * (result.value.value / 100)
                    : result.value.value;
                
                MinimarketApp.ui.showToast(
                    `Descuento aplicado: ${result.value.type === 'percentage' ? result.value.value + '%' : 'S/ ' + result.value.value.toFixed(2)} (-S/ ${discountAmount.toFixed(2)})`,
                    'success'
                );
            }
        });
    }
    
    function openCustomerModal() {
        MinimarketApp.ui.showToast('Modal de clientes (próximamente)', 'info');
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // MÓDULO DE COBRO Y PAGOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function openCheckoutModal() {
        if (state.cart.length === 0) return;
        
        const totals = calculateTotals();
        const totalToPay = totals.total;
        
        // Estado del modal de cobro
        const paymentState = {
            total: totalToPay,
            payments: [], // Array de { method, amount }
            paid: 0,
            remaining: totalToPay
        };
        
        showCheckoutModal(paymentState);
    }
    
    function reopenCheckoutModal(paymentState) {
        // Reabrir el modal principal con el estado actualizado
        showCheckoutModal(paymentState);
    }
    
    function showCheckoutModal(paymentState) {
        Swal.fire({
            title: '💰 Procesar Cobro',
            html: generateCheckoutHTML(paymentState),
            width: '600px',
            showCancelButton: true,
            showConfirmButton: false,
            cancelButtonText: 'Cancelar',
            customClass: {
                popup: 'checkout-modal'
            },
            didOpen: () => {
                bindCheckoutEvents(paymentState);
            }
        });
    }
    
    function generateCheckoutHTML(paymentState) {
        const paymentsListHTML = paymentState.payments.map((payment, index) => `
            <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg mb-2">
                <div class="flex items-center gap-3">
                    ${getPaymentIcon(payment.method)}
                    <div>
                        <p class="font-semibold text-sm text-brand-dark">${getPaymentMethodName(payment.method)}</p>
                        <p class="text-xs text-brand-gray">S/ ${payment.amount.toFixed(2)}</p>
                    </div>
                </div>
                <button class="remove-payment text-red-500 hover:text-red-700" data-index="${index}">
                    <i class="ph-bold ph-trash text-lg"></i>
                </button>
            </div>
        `).join('');
        
        return `
            <div class="checkout-container text-left">
                <!-- Resumen de Venta -->
                <div class="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl mb-4 border border-blue-100">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm text-brand-gray">Total a cobrar</span>
                        <span class="text-3xl font-bold text-brand-primary">S/ ${paymentState.total.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-brand-gray">Pagado</span>
                        <span class="font-bold text-green-600">S/ <span id="paidAmount">${paymentState.paid.toFixed(2)}</span></span>
                    </div>
                    <div class="flex justify-between text-sm mt-1">
                        <span class="text-brand-gray">Restante</span>
                        <span class="font-bold ${paymentState.remaining > 0 ? 'text-red-600' : 'text-green-600'}">
                            S/ <span id="remainingAmount">${paymentState.remaining.toFixed(2)}</span>
                        </span>
                    </div>
                </div>
                
                <!-- Métodos de Pago Rápido -->
                <div class="grid grid-cols-5 gap-2 mb-4">
                    <button class="payment-method-btn" data-method="cash">
                        <i class="ph-fill ph-money text-2xl text-green-600"></i>
                        <span class="text-xs font-semibold mt-1">Efectivo</span>
                        <span class="text-xs text-brand-gray">F9</span>
                    </button>
                    <button class="payment-method-btn" data-method="card">
                        <i class="ph-fill ph-credit-card text-2xl text-blue-600"></i>
                        <span class="text-xs font-semibold mt-1">Tarjeta</span>
                        <span class="text-xs text-brand-gray">F10</span>
                    </button>
                    <button class="payment-method-btn" data-method="yape">
                        <i class="ph-fill ph-device-mobile text-2xl text-purple-600"></i>
                        <span class="text-xs font-semibold mt-1">Yape</span>
                        <span class="text-xs text-brand-gray">F11</span>
                    </button>
                    <button class="payment-method-btn" data-method="plin">
                        <i class="ph-fill ph-device-mobile text-2xl text-indigo-600"></i>
                        <span class="text-xs font-semibold mt-1">Plin</span>
                        <span class="text-xs text-brand-gray">Ctrl+P</span>
                    </button>
                    <button class="payment-method-btn" data-method="transfer">
                        <i class="ph-fill ph-bank text-2xl text-gray-600"></i>
                        <span class="text-xs font-semibold mt-1">Transfer</span>
                    </button>
                </div>
                
                <!-- Pagos Agregados -->
                <div id="paymentsList" class="mb-4 ${paymentState.payments.length === 0 ? 'hidden' : ''}">
                    <h3 class="text-sm font-bold text-brand-dark mb-2">Pagos agregados:</h3>
                    ${paymentsListHTML}
                </div>
                
                <!-- Botones de Acción -->
                <div class="flex gap-2">
                    <button id="completePaymentBtn" class="btn btn-primary flex-1" ${paymentState.remaining > 0 ? 'disabled' : ''}>
                        <i class="ph-bold ph-check-circle"></i>
                        Completar Venta
                    </button>
                </div>
            </div>
            
            <style>
                .payment-method-btn {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 1rem 0.5rem;
                    background: white;
                    border: 2px solid #E5E7EB;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .payment-method-btn:hover {
                    border-color: #2563EB;
                    background: #F0F9FF;
                    transform: translateY(-2px);
                }
            </style>
        `;
    }
    
    function getPaymentIcon(method) {
        const icons = {
            cash: '<i class="ph-fill ph-money text-2xl text-green-600"></i>',
            card: '<i class="ph-fill ph-credit-card text-2xl text-blue-600"></i>',
            yape: '<i class="ph-fill ph-device-mobile text-2xl text-purple-600"></i>',
            plin: '<i class="ph-fill ph-device-mobile text-2xl text-indigo-600"></i>',
            transfer: '<i class="ph-fill ph-bank text-2xl text-gray-600"></i>'
        };
        return icons[method] || icons.cash;
    }
    
    function getPaymentMethodName(method) {
        const names = {
            cash: 'Efectivo',
            card: 'Tarjeta',
            yape: 'Yape',
            plin: 'Plin',
            transfer: 'Transferencia'
        };
        return names[method] || 'Efectivo';
    }
    
    function bindCheckoutEvents(paymentState) {
        // Botones de método de pago
        $('.payment-method-btn').on('click', function() {
            const method = $(this).data('method');
            handlePaymentMethod(method, paymentState, false); // false = desde modal principal
        });
        
        // Eliminar pago
        $(document).on('click', '.remove-payment', function() {
            const index = $(this).data('index');
            removePayment(index, paymentState);
        });
        
        // Completar venta
        $('#completePaymentBtn').on('click', function() {
            completeSale(paymentState);
        });
        
        // Shortcuts dentro del modal
        $(document).on('keydown.checkout', function(e) {
            if (e.key === 'F9') {
                e.preventDefault();
                handlePaymentMethod('cash', paymentState, false);
            } else if (e.key === 'F10') {
                e.preventDefault();
                handlePaymentMethod('card', paymentState, false);
            } else if (e.key === 'F11') {
                e.preventDefault();
                handlePaymentMethod('yape', paymentState, false);
            }
        });
    }
    
    function handlePaymentMethod(method, paymentState, isQuickCheckout = false) {
        if (paymentState.remaining <= 0 && !isQuickCheckout) {
            MinimarketApp.ui.showToast('El total ya está cubierto', 'info');
            return;
        }
        
        if (method === 'cash') {
            showCashPaymentModal(paymentState, isQuickCheckout);
        } else {
            showOtherPaymentModal(method, paymentState, isQuickCheckout);
        }
    }
    
    function showCashPaymentModal(paymentState, isQuickCheckout = false) {
        Swal.fire({
            title: '💵 Pago en Efectivo',
            html: `
                <div class="text-left space-y-4">
                    <div class="bg-blue-50 p-3 rounded-lg">
                        <p class="text-sm text-brand-gray">Monto restante</p>
                        <p class="text-2xl font-bold text-brand-primary">S/ ${paymentState.remaining.toFixed(2)}</p>
                    </div>
                    ${!isQuickCheckout ? `
                        <div class="bg-yellow-50 p-2 rounded-lg border border-yellow-200">
                            <p class="text-xs text-yellow-700">
                                <i class="ph-bold ph-info"></i> 
                                Puedes pagar parcial o el total. Si pagas parcial, no habrá vuelto.
                            </p>
                        </div>
                    ` : ''}
                    <div>
                        <label class="form-label">Monto a pagar con efectivo</label>
                        <input type="number" id="cashAmount" class="form-input text-lg font-bold" 
                               placeholder="0.00" step="0.01" min="0" max="${paymentState.remaining.toFixed(2)}"
                               value="${paymentState.remaining.toFixed(2)}">
                        <p class="text-xs text-brand-gray mt-1">
                            ${isQuickCheckout ? 'Ingresa el monto recibido (puede ser mayor para calcular vuelto)' : 'Máximo: S/ ' + paymentState.remaining.toFixed(2)}
                        </p>
                    </div>
                    <div id="changeDisplay" class="bg-green-50 p-3 rounded-lg ${isQuickCheckout ? '' : 'hidden'}">
                        <p class="text-sm text-brand-gray">Vuelto</p>
                        <p class="text-2xl font-bold text-green-600">S/ <span id="changeAmount">0.00</span></p>
                    </div>
                    
                    <!-- Botones Rápidos -->
                    <div class="grid grid-cols-3 gap-2">
                        <button class="quick-amount btn btn-secondary btn-sm" data-amount="${paymentState.remaining.toFixed(2)}">
                            Total
                        </button>
                        ${!isQuickCheckout ? `
                            <button class="quick-amount btn btn-secondary btn-sm" data-amount="${(paymentState.remaining / 2).toFixed(2)}">
                                Mitad
                            </button>
                        ` : `
                            <button class="quick-amount btn btn-secondary btn-sm" data-amount="${Math.ceil(paymentState.remaining / 10) * 10}">
                                S/ ${Math.ceil(paymentState.remaining / 10) * 10}
                            </button>
                        `}
                        <button class="quick-amount btn btn-secondary btn-sm" data-amount="${Math.ceil(paymentState.remaining / 50) * 50}">
                            S/ ${Math.ceil(paymentState.remaining / 50) * 50}
                        </button>
                    </div>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Agregar Pago',
            cancelButtonText: 'Cancelar',
            didOpen: () => {
                const cashInput = $('#cashAmount');
                const changeDisplay = $('#changeAmount');
                const changeContainer = $('#changeDisplay');
                
                // Si es quick checkout, quitar el max para permitir vuelto
                if (isQuickCheckout) {
                    cashInput.removeAttr('max');
                }
                
                // Calcular vuelto en tiempo real (solo para quick checkout)
                cashInput.on('input', function() {
                    const amount = parseFloat($(this).val()) || 0;
                    
                    if (isQuickCheckout) {
                        const change = Math.max(0, amount - paymentState.remaining);
                        changeDisplay.text(change.toFixed(2));
                    }
                });
                
                // Botones rápidos
                $('.quick-amount').on('click', function() {
                    const amount = $(this).data('amount');
                    cashInput.val(amount).trigger('input');
                });
                
                cashInput.focus().select();
            },
            preConfirm: () => {
                const amount = parseFloat($('#cashAmount').val()) || 0;
                
                if (amount <= 0) {
                    Swal.showValidationMessage('Ingrese un monto válido');
                    return false;
                }
                
                // Validación según contexto
                if (isQuickCheckout) {
                    // Quick checkout: debe cubrir TODO el restante (puede ser mayor para vuelto)
                    if (amount < paymentState.remaining) {
                        Swal.showValidationMessage('El monto es insuficiente. Debe cubrir todo el total.');
                        return false;
                    }
                } else {
                    // Modal principal: puede ser parcial o total (no puede exceder)
                    if (amount > paymentState.remaining) {
                        Swal.showValidationMessage('El monto no puede ser mayor al restante (S/ ' + paymentState.remaining.toFixed(2) + ')');
                        return false;
                    }
                }
                
                return { amount };
            }
        }).then(result => {
            if (result.isConfirmed) {
                const amountPaid = result.value.amount;
                let change = 0;
                
                if (isQuickCheckout) {
                    // Quick checkout: calcular vuelto
                    change = amountPaid - paymentState.remaining;
                    addPayment('cash', paymentState.remaining, paymentState);
                } else {
                    // Modal principal: pago exacto (parcial o total)
                    addPayment('cash', amountPaid, paymentState);
                }
                
                // Guardar vuelto para mostrarlo después
                if (change > 0) {
                    paymentState.change = change;
                }
                
                // Solo auto-completar si es quick checkout (F9 directo)
                if (isQuickCheckout && paymentState.remaining <= 0) {
                    completeSale(paymentState);
                } else if (!isQuickCheckout) {
                    // Si viene desde modal principal, reabrirlo
                    setTimeout(() => reopenCheckoutModal(paymentState), 100);
                }
            } else if (!isQuickCheckout) {
                // Si cancela y viene del modal principal, reabrirlo
                setTimeout(() => reopenCheckoutModal(paymentState), 100);
            }
        });
    }
    
    function showOtherPaymentModal(method, paymentState, isQuickCheckout = false) {
        const methodName = getPaymentMethodName(method);
        
        Swal.fire({
            title: `${getPaymentIcon(method)} ${methodName}`,
            html: `
                <div class="text-left space-y-4">
                    <div class="bg-blue-50 p-3 rounded-lg">
                        <p class="text-sm text-brand-gray">Monto restante</p>
                        <p class="text-2xl font-bold text-brand-primary">S/ ${paymentState.remaining.toFixed(2)}</p>
                    </div>
                    <div>
                        <label class="form-label">Monto a pagar con ${methodName}</label>
                        <input type="number" id="paymentAmount" class="form-input text-lg font-bold" 
                               placeholder="0.00" step="0.01" min="0" max="${paymentState.remaining}" 
                               value="${paymentState.remaining.toFixed(2)}">
                    </div>
                    ${method === 'card' ? `
                        <div>
                            <label class="form-label">N° de Operación (opcional)</label>
                            <input type="text" id="operationNumber" class="form-input" placeholder="Últimos 4 dígitos">
                        </div>
                    ` : ''}
                    ${method === 'yape' || method === 'transfer' ? `
                        <div>
                            <label class="form-label">N° de Operación</label>
                            <input type="text" id="operationNumber" class="form-input" placeholder="Código de operación">
                        </div>
                    ` : ''}
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Agregar Pago',
            cancelButtonText: 'Cancelar',
            didOpen: () => {
                $('#paymentAmount').focus().select();
            },
            preConfirm: () => {
                const amount = parseFloat($('#paymentAmount').val()) || 0;
                
                if (amount <= 0) {
                    Swal.showValidationMessage('Ingrese un monto válido');
                    return false;
                }
                
                if (amount > paymentState.remaining) {
                    Swal.showValidationMessage('El monto no puede ser mayor al restante');
                    return false;
                }
                
                return { amount };
            }
        }).then(result => {
            if (result.isConfirmed) {
                addPayment(method, result.value.amount, paymentState);
                
                // Solo auto-completar si es quick checkout (F10/F11 directo)
                if (isQuickCheckout && paymentState.remaining <= 0) {
                    completeSale(paymentState);
                } else if (!isQuickCheckout) {
                    // Si viene desde modal principal, reabrirlo
                    setTimeout(() => reopenCheckoutModal(paymentState), 100);
                }
            } else if (!isQuickCheckout) {
                // Si cancela y viene del modal principal, reabrirlo
                setTimeout(() => reopenCheckoutModal(paymentState), 100);
            }
        });
    }
    
    function addPayment(method, amount, paymentState) {
        paymentState.payments.push({ method, amount });
        paymentState.paid += amount;
        paymentState.remaining = Math.max(0, paymentState.total - paymentState.paid);
        
        updateCheckoutUI(paymentState);
    }
    
    function removePayment(index, paymentState) {
        const payment = paymentState.payments[index];
        paymentState.paid -= payment.amount;
        paymentState.remaining = paymentState.total - paymentState.paid;
        paymentState.payments.splice(index, 1);
        
        updateCheckoutUI(paymentState);
    }
    
    function updateCheckoutUI(paymentState) {
        // Actualizar montos
        $('#paidAmount').text(paymentState.paid.toFixed(2));
        $('#remainingAmount').text(paymentState.remaining.toFixed(2));
        
        // Actualizar color del restante
        if (paymentState.remaining > 0) {
            $('#remainingAmount').parent().removeClass('text-green-600').addClass('text-red-600');
        } else {
            $('#remainingAmount').parent().removeClass('text-red-600').addClass('text-green-600');
        }
        
        // Actualizar lista de pagos
        if (paymentState.payments.length > 0) {
            const paymentsListHTML = paymentState.payments.map((payment, index) => `
                <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg mb-2">
                    <div class="flex items-center gap-3">
                        ${getPaymentIcon(payment.method)}
                        <div>
                            <p class="font-semibold text-sm text-brand-dark">${getPaymentMethodName(payment.method)}</p>
                            <p class="text-xs text-brand-gray">S/ ${payment.amount.toFixed(2)}</p>
                        </div>
                    </div>
                    <button class="remove-payment text-red-500 hover:text-red-700" data-index="${index}">
                        <i class="ph-bold ph-trash text-lg"></i>
                    </button>
                </div>
            `).join('');
            
            $('#paymentsList').html(`
                <h3 class="text-sm font-bold text-brand-dark mb-2">Pagos agregados:</h3>
                ${paymentsListHTML}
            `).removeClass('hidden');
        } else {
            $('#paymentsList').addClass('hidden');
        }
        
        // Habilitar/deshabilitar botón de completar
        if (paymentState.remaining <= 0) {
            $('#completePaymentBtn').prop('disabled', false);
        } else {
            $('#completePaymentBtn').prop('disabled', true);
        }
    }
    
    function completeSale(paymentState) {
        if (paymentState.remaining > 0) {
            MinimarketApp.ui.showToast('Aún falta completar el pago', 'warning');
            return;
        }
        
        // Cerrar modal de checkout y limpiar eventos
        Swal.close();
        $(document).off('keydown.checkout');
        
        // Mostrar selector de comprobante
        showVoucherSelector(paymentState);
    }
    
    function showVoucherSelector(paymentState) {
        Swal.fire({
            title: '📄 Tipo de Comprobante',
            html: `
                <div class="space-y-4">
                    <div class="grid grid-cols-2 gap-3">
                        <button type="button" id="btnBoleta" class="voucher-type-btn p-6 rounded-lg border-2 border-gray-300 hover:border-brand-primary hover:bg-brand-primary/5 transition-all">
                            <div class="text-4xl mb-2">🧾</div>
                            <div class="font-bold text-lg">Boleta</div>
                            <div class="text-sm text-gray-500">Consumidor final</div>
                        </button>
                        <button type="button" id="btnFactura" class="voucher-type-btn p-6 rounded-lg border-2 border-gray-300 hover:border-brand-primary hover:bg-brand-primary/5 transition-all">
                            <div class="text-4xl mb-2">📋</div>
                            <div class="font-bold text-lg">Factura</div>
                            <div class="text-sm text-gray-500">Empresa/Negocio</div>
                        </button>
                    </div>
                </div>
            `,
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: '← Volver',
            allowOutsideClick: false,
            didOpen: () => {
                $('#btnBoleta').on('click', () => {
                    handleVoucherSelection('boleta', paymentState);
                });
                $('#btnFactura').on('click', () => {
                    handleVoucherSelection('factura', paymentState);
                });
            }
        });
    }
    
    function handleVoucherSelection(type, paymentState) {
        if (type === 'boleta') {
            // Generar boleta directamente
            const voucherData = {
                type: 'boleta',
                series: 'B001',
                number: generateCorrelativeNumber('B'),
                ruc: null,
                businessName: 'CLIENTE VARIOS'
            };
            finalizeSale(paymentState, voucherData);
        } else {
            // Solicitar RUC para factura
            showRucInput(paymentState);
        }
    }
    
    function showRucInput(paymentState) {
        Swal.fire({
            title: '📋 Datos para Factura',
            html: `
                <div class="text-left space-y-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">RUC</label>
                        <input type="text" id="rucInput" class="swal2-input !m-0 !w-full" placeholder="20123456789" maxlength="11" style="box-sizing: border-box;" />
                        <p class="text-xs text-gray-500 mt-1">Ingrese 11 dígitos</p>
                    </div>
                    <div id="companyInfo" class="hidden bg-green-50 p-3 rounded-lg border border-green-200">
                        <p class="text-sm font-semibold text-gray-700">Razón Social:</p>
                        <p id="businessName" class="text-brand-primary font-bold"></p>
                        <p id="businessAddress" class="text-sm text-gray-600 mt-1"></p>
                    </div>
                </div>
            `,
            confirmButtonText: '✓ Generar Factura',
            showCancelButton: true,
            cancelButtonText: '← Volver',
            allowOutsideClick: false,
            preConfirm: () => {
                const ruc = $('#rucInput').val().trim();
                if (!ruc || ruc.length !== 11 || !/^\d{11}$/.test(ruc)) {
                    Swal.showValidationMessage('El RUC debe tener 11 dígitos numéricos');
                    return false;
                }
                const businessName = $('#businessName').text();
                const companyInfo = $('#companyInfo');
                // Verificar que se haya consultado (el div no esté oculto y tenga datos)
                if (companyInfo.hasClass('hidden') || !businessName || businessName.includes('Consultando')) {
                    Swal.showValidationMessage('Debe esperar que se complete la consulta SUNAT');
                    return false;
                }
                // Extraer solo el texto sin el ícono
                const cleanBusinessName = businessName.replace(/<[^>]*>/g, '').trim();
                return { ruc, businessName: cleanBusinessName };
            },
            didOpen: () => {
                const rucInput = $('#rucInput');
                
                // Auto-consulta al escribir 11 dígitos
                rucInput.on('input', function() {
                    const value = $(this).val().replace(/\D/g, '');
                    $(this).val(value);
                    
                    if (value.length === 11) {
                        consultaSunat(value);
                    } else {
                        $('#companyInfo').addClass('hidden');
                    }
                });
                
                rucInput.focus();
            }
        }).then(result => {
            if (result.isConfirmed) {
                const voucherData = {
                    type: 'factura',
                    series: 'F001',
                    number: generateCorrelativeNumber('F'),
                    ruc: result.value.ruc,
                    businessName: result.value.businessName
                };
                finalizeSale(paymentState, voucherData);
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                // Volver al selector de comprobante solo si presionó el botón "← Volver"
                showVoucherSelector(paymentState);
            }
            // Si presionó ESC o click fuera, no hacer nada (cancelar todo)
        });
    }
    
    function consultaSunat(ruc) {
        // Mostrar indicador de carga
        const companyInfo = $('#companyInfo');
        const businessName = $('#businessName');
        const businessAddress = $('#businessAddress');
        
        companyInfo.removeClass('hidden bg-green-50').addClass('bg-gray-50');
        businessName.html('<i class="ph ph-spinner ph-spin"></i> Consultando SUNAT...');
        businessAddress.text('');
        
        // Simulación de consulta SUNAT (mock data)
        const mockData = {
            '20123456789': {
                razonSocial: 'EJEMPLO COMERCIAL S.A.C.',
                direccion: 'AV. PRINCIPAL 123, LIMA - LIMA - MIRAFLORES'
            },
            '20987654321': {
                razonSocial: 'NEGOCIOS MODERNOS E.I.R.L.',
                direccion: 'JR. COMERCIO 456, LIMA - LIMA - SAN ISIDRO'
            }
        };
        
        // Simular delay de API
        setTimeout(() => {
            const data = mockData[ruc] || {
                razonSocial: `EMPRESA CON RUC ${ruc}`,
                direccion: 'DIRECCIÓN NO DISPONIBLE'
            };
            
            businessName.html(`<i class="ph ph-check-circle text-green-600"></i> ${data.razonSocial}`);
            businessAddress.text(data.direccion);
            companyInfo.removeClass('bg-gray-50').addClass('bg-green-50');
            // NO mostrar toast para evitar que cierre el modal
        }, 500);
    }
    
    function generateCorrelativeNumber(type) {
        // Generar número correlativo (mock - en producción vendría del backend)
        const prefix = type === 'B' ? 'boleta' : 'factura';
        const lastNumber = parseInt(localStorage.getItem(`last_${prefix}_number`) || '0');
        const newNumber = lastNumber + 1;
        localStorage.setItem(`last_${prefix}_number`, newNumber.toString());
        
        return String(newNumber).padStart(8, '0');
    }
    
    function finalizeSale(paymentState, voucherData) {
        // CONTROL FEFO: Descontar stock de los lotes correspondientes
        const batchUpdates = [];
        state.cart.forEach(item => {
            if (item.batch && typeof window.decreaseBatchStock === 'function') {
                const success = window.decreaseBatchStock(item.batch.id, item.quantity);
                batchUpdates.push({
                    productName: item.name,
                    batchCode: item.batch.code,
                    quantity: item.quantity,
                    success
                });
            }
        });
        
        // Log de actualizaciones de lotes
        if (batchUpdates.length > 0) {
            console.log('📦 Lotes actualizados:', batchUpdates);
        }
        
        // Aquí se procesará la venta con el backend
        console.log('💰 Completando venta:', {
            cart: state.cart,
            payments: paymentState.payments,
            total: paymentState.total,
            customer: state.customer,
            discount: state.discount,
            voucher: voucherData,
            batchUpdates
        });
        
        // Guardar venta en historial
        saveSaleToHistory({
            documentType: voucherData.type,
            documentNumber: `${voucherData.series}-${voucherData.number}`,
            customer: state.customer,
            items: state.cart.map(item => ({
                product: { id: item.product.id, name: item.product.name },
                quantity: item.quantity,
                unit_price: item.unit_price,
                total_price: item.total_price
            })),
            totals: {
                subtotal: paymentState.subtotal,
                discount: paymentState.discount,
                igv: paymentState.igv,
                total: paymentState.total
            },
            payments: paymentState.payments,
            change: paymentState.change || 0
        });
        
        // Preparar mensaje de vuelto si hay
        const changeHTML = paymentState.change && paymentState.change > 0 ? `
            <div class="bg-yellow-50 p-4 rounded-lg border-2 border-yellow-400 mb-3">
                <p class="text-sm text-yellow-800 font-semibold">💵 VUELTO</p>
                <p class="text-3xl font-bold text-yellow-600">S/ ${paymentState.change.toFixed(2)}</p>
            </div>
        ` : '';
        
        // Preparar mensaje del comprobante
        const voucherHTML = `
            <div class="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-3">
                <p class="text-sm text-blue-800 font-semibold">
                    ${voucherData.type === 'boleta' ? '🧾 Boleta Electrónica' : '📋 Factura Electrónica'}
                </p>
                <p class="text-lg font-bold text-blue-600">${voucherData.series}-${voucherData.number}</p>
                ${voucherData.ruc ? `<p class="text-xs text-gray-600 mt-1">RUC: ${voucherData.ruc}</p>` : ''}
                <p class="text-xs text-gray-600">${voucherData.businessName}</p>
            </div>
        `;
        
        // Mostrar confirmación
        Swal.fire({
            icon: 'success',
            title: '🎉 ¡Venta Completada!',
            html: `
                <div class="text-left space-y-3">
                    ${voucherHTML}
                    ${changeHTML}
                    <div class="bg-green-50 p-4 rounded-lg">
                        <p class="text-sm text-brand-gray">Total cobrado</p>
                        <p class="text-3xl font-bold text-green-600">S/ ${paymentState.total.toFixed(2)}</p>
                    </div>
                    <div class="text-sm text-brand-gray">
                        <p class="font-semibold mb-2">Métodos de pago:</p>
                        ${paymentState.payments.map(p => `
                            <p class="flex items-center gap-2">
                                ${getPaymentIcon(p.method)}
                                <span>${getPaymentMethodName(p.method)}: <strong>S/ ${p.amount.toFixed(2)}</strong></span>
                            </p>
                        `).join('')}
                    </div>
                </div>
            `,
            confirmButtonText: '🖨️ Imprimir Comprobante',
            showDenyButton: true,
            denyButtonText: '🔄 Nueva Venta',
            allowOutsideClick: false
        }).then(result => {
            if (result.isConfirmed) {
                printTicket(paymentState, voucherData);
            }
            // Limpiar carrito (sin confirmación aquí)
            state.cart = [];
            state.discount = { type: 'none', value: 0 };
            state.selectedCartIndex = -1;
            updateCartUI();
            elements.searchInput.val('').focus();
        });
    }
    
    function printTicket(paymentState, voucherData) {
        // Generar HTML del ticket
        const ticketHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Comprobante de Venta</title>
                <style>
                    @media print {
                        body { margin: 0; }
                        @page { margin: 0; }
                    }
                    body {
                        font-family: 'Courier New', monospace;
                        width: 80mm;
                        margin: 0 auto;
                        padding: 10px;
                        font-size: 12px;
                    }
                    .center { text-align: center; }
                    .bold { font-weight: bold; }
                    .line { border-top: 1px dashed #000; margin: 5px 0; }
                    .header { margin-bottom: 10px; }
                    .item { display: flex; justify-content: space-between; margin: 3px 0; }
                    .total { font-size: 14px; margin-top: 10px; }
                </style>
            </head>
            <body>
                <div class="header center">
                    <div class="bold">MINIMARKET PRO</div>
                    <div>RUC: 20123456789</div>
                    <div>AV. PRINCIPAL 123, LIMA</div>
                    <div>Tel: 999-888-777</div>
                </div>
                
                <div class="line"></div>
                
                <div class="center bold">
                    ${voucherData.type === 'boleta' ? 'BOLETA DE VENTA ELECTRÓNICA' : 'FACTURA ELECTRÓNICA'}
                </div>
                <div class="center bold">
                    ${voucherData.series}-${voucherData.number}
                </div>
                
                <div class="line"></div>
                
                <div>
                    <div>Fecha: ${new Date().toLocaleString('es-PE')}</div>
                    ${voucherData.ruc ? `
                        <div>RUC: ${voucherData.ruc}</div>
                        <div>Razón Social: ${voucherData.businessName}</div>
                    ` : `
                        <div>Cliente: ${voucherData.businessName}</div>
                    `}
                </div>
                
                <div class="line"></div>
                
                <div>
                    ${state.cart.map(item => `
                        <div class="item">
                            <span>${item.name}</span>
                        </div>
                        <div class="item">
                            <span>${item.quantity} x S/ ${item.unit_price.toFixed(2)}</span>
                            <span class="bold">S/ ${(item.quantity * item.unit_price).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="line"></div>
                
                <div class="item total bold">
                    <span>TOTAL:</span>
                    <span>S/ ${paymentState.total.toFixed(2)}</span>
                </div>
                
                <div class="line"></div>
                
                <div>
                    <div class="bold">Formas de Pago:</div>
                    ${paymentState.payments.map(p => `
                        <div class="item">
                            <span>${getPaymentMethodName(p.method)}</span>
                            <span>S/ ${p.amount.toFixed(2)}</span>
                        </div>
                    `).join('')}
                    ${paymentState.change && paymentState.change > 0 ? `
                        <div class="item bold">
                            <span>VUELTO:</span>
                            <span>S/ ${paymentState.change.toFixed(2)}</span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="line"></div>
                
                <div class="center">
                    <div>¡Gracias por su compra!</div>
                    <div>www.minimarketpro.com</div>
                </div>
            </body>
            </html>
        `;
        
        // Abrir ventana de impresión
        const printWindow = window.open('', '_blank', 'width=300,height=600');
        printWindow.document.write(ticketHTML);
        printWindow.document.close();
        printWindow.focus();
        
        // Imprimir automáticamente
        setTimeout(() => {
            printWindow.print();
        }, 250);
        
        MinimarketApp.ui.showToast('✓ Ticket generado', 'success');
    }
    
    function quickCheckout(method) {
        if (state.cart.length === 0) {
            MinimarketApp.ui.showToast('El carrito está vacío', 'warning');
            return;
        }
        
        const totals = calculateTotals();
        const paymentState = {
            total: totals.total,
            payments: [],
            paid: 0,
            remaining: totals.total
        };
        
        // Mostrar modal de pago según método
        if (method === 'cash') {
            showCashPaymentModal(paymentState, true); // true = quick checkout
        } else {
            // Para otros métodos, mostrar modal para ingresar datos
            showOtherPaymentModal(method, paymentState, true); // true = quick checkout
        }
    }
    
    function suspendSale() {
        if (state.cart.length === 0) return;
        MinimarketApp.ui.showToast('Venta suspendida (próximamente)', 'info');
    }
    
    function showHelpModal() {
        Swal.fire({
            title: '⌨️ Atajos de Teclado',
            html: `
                <div class="text-left text-sm space-y-2">
                    <div class="flex justify-between"><span><kbd>F1</kbd></span><span>Ayuda</span></div>
                    <div class="flex justify-between"><span><kbd>F2</kbd></span><span>Buscar Producto</span></div>
                    <div class="flex justify-between"><span><kbd>F3</kbd></span><span>Seleccionar Cliente</span></div>
                    <div class="flex justify-between"><span><kbd>F4</kbd></span><span>Aplicar Descuento</span></div>
                    <div class="flex justify-between"><span><kbd>F5</kbd></span><span>Nueva Venta</span></div>
                    <div class="flex justify-between"><span><kbd>F8</kbd></span><span>Suspender Venta</span></div>
                    <div class="flex justify-between"><span><kbd>F9</kbd></span><span>Cobro Efectivo</span></div>
                    <div class="flex justify-between"><span><kbd>F10</kbd></span><span>Cobro Tarjeta</span></div>
                    <div class="flex justify-between"><span><kbd>F11</kbd></span><span>Cobro Yape</span></div>
                    <div class="flex justify-between"><span><kbd>F12</kbd></span><span>Cobrar</span></div>
                    <div class="flex justify-between"><span><kbd>Delete</kbd></span><span>Eliminar Ítem</span></div>
                    <div class="flex justify-between"><span><kbd>Enter</kbd></span><span>Agregar por Código</span></div>
                </div>
            `,
            confirmButtonText: 'Entendido'
        });
    }
    
    function clearSale(force = false) {
        if (state.cart.length === 0) {
            elements.searchInput.focus();
            return;
        }
        
        // Si es forzado (desde completeSale), limpiar directamente
        if (force) {
            state.cart = [];
            state.discount = { type: 'none', value: 0 };
            state.selectedCartIndex = -1;
            updateCartUI();
            elements.searchInput.val('').focus();
            return;
        }
        
        // Confirmación solo si se llama manualmente (F5 o botón)
        Swal.fire({
            title: '¿Nueva venta?',
            text: 'Se perderá el carrito actual',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, nueva venta',
            cancelButtonText: 'Cancelar'
        }).then(result => {
            if (result.isConfirmed) {
                state.cart = [];
                state.discount = { type: 'none', value: 0 };
                state.selectedCartIndex = -1;
                updateCartUI();
                elements.searchInput.val('').focus();
                MinimarketApp.ui.showToast('Nueva venta iniciada', 'success');
            }
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // DATOS MOCK (Fallback)
    // ═══════════════════════════════════════════════════════════════════════════
    
    function getMockProducts() {
        return [
            { id: 1, barcode: '7751234567891', sku: 'BEB-001', name: 'Coca Cola 500ml', category_id: 1, sale_price: 3.50, current_stock: 50, stock_min: 10, is_active: true },
            { id: 2, barcode: '7751234567892', sku: 'SNK-001', name: 'Papas Lays Original', category_id: 2, sale_price: 2.80, current_stock: 30, stock_min: 5, is_active: true },
            { id: 3, barcode: '7751234567893', sku: 'LAC-001', name: 'Leche Gloria 1L', category_id: 4, sale_price: 4.50, current_stock: 25, stock_min: 8, is_active: true }
        ];
    }
    
    function getMockCategories() {
        return [
            { id: 1, name: 'Bebidas', icon: '🥤', order: 1 },
            { id: 2, name: 'Snacks', icon: '🍿', order: 2 },
            { id: 4, name: 'Lácteos', icon: '🥛', order: 3 }
        ];
    }
    
    function getMockPriceLists() {
        return [
            { id: 1, name: 'Mayorista', items: [] },
            { id: 2, name: 'Distribuidor', items: [] }
        ];
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // HISTORIAL DE VENTAS & VENTAS SUSPENDIDAS
    // ═══════════════════════════════════════════════════════════════════════════
    
    let salesHistoryTable = null;
    
    // Guardar venta completada en localStorage
    function saveSaleToHistory(saleData) {
        try {
            let sales = JSON.parse(localStorage.getItem('pos_sales_history') || '[]');
            
            const sale = {
                id: Date.now(),
                timestamp: new Date().toISOString(),
                ...saleData
            };
            
            sales.unshift(sale); // Agregar al inicio
            
            // Mantener solo últimas 500 ventas
            if (sales.length > 500) {
                sales = sales.slice(0, 500);
            }
            
            localStorage.setItem('pos_sales_history', JSON.stringify(sales));
            console.log('✅ Venta guardada en historial:', sale.id);
            
        } catch (error) {
            console.error('❌ Error guardando venta en historial:', error);
        }
    }
    
    // Obtener historial de ventas
    function getSalesHistory() {
        try {
            return JSON.parse(localStorage.getItem('pos_sales_history') || '[]');
        } catch (error) {
            console.error('❌ Error leyendo historial:', error);
            return [];
        }
    }
    
    // Abrir modal de historial (F6) - Redirigir a página dedicada
    function openSalesHistoryModal() {
        // Redirigir a la página completa de historial de ventas
        window.location.href = '../ventas/historial.html';
    }
    
    // Cerrar modal de historial (función mantenida por compatibilidad, pero no se usa)
    function closeSalesHistoryModal() {
        // Ya no hay modal, esta función ya no es necesaria
        console.warn('closeSalesHistoryModal() deprecated - historial ahora es una página separada');
    }
    
    // Cargar tabla de historial con DataTables
    function loadSalesHistoryTable() {
        if (salesHistoryTable) {
            salesHistoryTable.destroy();
        }
        
        const sales = getSalesHistory();
        
        salesHistoryTable = $('#salesHistoryTable').DataTable({
            data: sales,
            responsive: true,
            order: [[0, 'desc']],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            columns: [
                {
                    data: 'timestamp',
                    render: function(data) {
                        const date = new Date(data);
                        return `
                            <div class="text-sm">
                                <div class="font-semibold">${date.toLocaleDateString('es-PE')}</div>
                                <div class="text-gray-500">${date.toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'})}</div>
                            </div>
                        `;
                    }
                },
                {
                    data: null,
                    render: function(data) {
                        const type = data.documentType === 'factura' ? 'FACTURA' : 'BOLETA';
                        const color = data.documentType === 'factura' ? 'blue' : 'green';
                        return `
                            <div>
                                <span class="badge badge-${color}">${type}</span>
                                <div class="text-xs text-gray-600 mt-1">${data.documentNumber}</div>
                            </div>
                        `;
                    }
                },
                {
                    data: null,
                    render: function(data) {
                        return `
                            <div class="text-sm">
                                <div class="font-semibold">${data.customer.name}</div>
                                <div class="text-gray-500">${data.customer.docType}: ${data.customer.docNumber}</div>
                            </div>
                        `;
                    }
                },
                {
                    data: 'items',
                    render: function(data) {
                        const totalQty = data.reduce((sum, item) => sum + item.quantity, 0);
                        return `<span class="badge badge-gray">${data.length} item(s) / ${totalQty} und.</span>`;
                    }
                },
                {
                    data: 'totals',
                    render: function(data) {
                        return `<span class="text-gray-700">S/ ${data.subtotal.toFixed(2)}</span>`;
                    }
                },
                {
                    data: 'totals',
                    render: function(data) {
                        return data.discount > 0 
                            ? `<span class="text-red-600">-S/ ${data.discount.toFixed(2)}</span>`
                            : '<span class="text-gray-400">-</span>';
                    }
                },
                {
                    data: 'totals',
                    render: function(data) {
                        return `<span class="text-gray-700">S/ ${data.igv.toFixed(2)}</span>`;
                    }
                },
                {
                    data: 'totals',
                    render: function(data) {
                        return `<span class="text-lg font-bold text-brand-primary">S/ ${data.total.toFixed(2)}</span>`;
                    }
                },
                {
                    data: null,
                    orderable: false,
                    render: function(data, type, row) {
                        return `
                            <div class="action-icons">
                                <button onclick="viewSaleDetails(${row.id})" class="action-icon action-icon-view" title="Ver detalles">
                                    <i class="ph ph-eye text-lg"></i>
                                </button>
                                <button onclick="reprintReceipt(${row.id})" class="action-icon action-icon-success" title="Reimprimir">
                                    <i class="ph ph-printer text-lg"></i>
                                </button>
                            </div>
                        `;
                    }
                }
            ]
        });
    }
    
    // Filtrar historial de ventas
    function filterSalesHistory() {
        const dateFrom = $('#historyDateFrom').val();
        const dateTo = $('#historyDateTo').val();
        const docType = $('#historyDocType').val();
        
        let sales = getSalesHistory();
        
        // Filtrar por fechas
        if (dateFrom) {
            sales = sales.filter(s => new Date(s.timestamp) >= new Date(dateFrom));
        }
        if (dateTo) {
            const endDate = new Date(dateTo);
            endDate.setHours(23, 59, 59, 999);
            sales = sales.filter(s => new Date(s.timestamp) <= endDate);
        }
        
        // Filtrar por tipo documento
        if (docType) {
            sales = sales.filter(s => s.documentType === docType);
        }
        
        // Actualizar tabla
        if (salesHistoryTable) {
            salesHistoryTable.clear();
            salesHistoryTable.rows.add(sales);
            salesHistoryTable.draw();
        }
        
        MinimarketApp.ui.showToast(`${sales.length} venta(s) encontrada(s)`, 'info');
    }
    
    // Ver detalles de una venta
    function viewSaleDetails(saleId) {
        const sales = getSalesHistory();
        const sale = sales.find(s => s.id === saleId);
        
        if (!sale) {
            MinimarketApp.ui.showToast('Venta no encontrada', 'error');
            return;
        }
        
        let itemsHTML = sale.items.map(item => `
            <tr>
                <td class="px-4 py-2">${item.product.name}</td>
                <td class="px-4 py-2 text-center">${item.quantity}</td>
                <td class="px-4 py-2 text-right">S/ ${item.unit_price.toFixed(2)}</td>
                <td class="px-4 py-2 text-right font-semibold">S/ ${item.total_price.toFixed(2)}</td>
            </tr>
        `).join('');
        
        let paymentsHTML = sale.payments.map(p => `
            <div class="flex justify-between py-1">
                <span class="text-gray-600">${p.method}</span>
                <span class="font-semibold">S/ ${p.amount.toFixed(2)}</span>
            </div>
        `).join('');
        
        Swal.fire({
            title: `Detalle de Venta #${sale.id}`,
            width: '800px',
            html: `
                <div class="text-left">
                    <div class="mb-4 p-4 bg-gray-50 rounded">
                        <div class="grid grid-cols-2 gap-2 text-sm">
                            <div><strong>Fecha:</strong> ${new Date(sale.timestamp).toLocaleString('es-PE')}</div>
                            <div><strong>Comprobante:</strong> ${sale.documentType.toUpperCase()} ${sale.documentNumber}</div>
                            <div><strong>Cliente:</strong> ${sale.customer.name}</div>
                            <div><strong>${sale.customer.docType}:</strong> ${sale.customer.docNumber}</div>
                        </div>
                    </div>
                    
                    <h4 class="font-bold mb-2">Productos:</h4>
                    <table class="w-full text-sm mb-4">
                        <thead class="bg-gray-100">
                            <tr>
                                <th class="px-4 py-2 text-left">Producto</th>
                                <th class="px-4 py-2 text-center">Cant.</th>
                                <th class="px-4 py-2 text-right">P. Unit.</th>
                                <th class="px-4 py-2 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHTML}
                        </tbody>
                    </table>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <h4 class="font-bold mb-2">Métodos de Pago:</h4>
                            ${paymentsHTML}
                        </div>
                        <div class="text-right">
                            <div class="flex justify-between py-1">
                                <span class="text-gray-600">Subtotal:</span>
                                <span>S/ ${sale.totals.subtotal.toFixed(2)}</span>
                            </div>
                            ${sale.totals.discount > 0 ? `
                            <div class="flex justify-between py-1 text-red-600">
                                <span>Descuento:</span>
                                <span>-S/ ${sale.totals.discount.toFixed(2)}</span>
                            </div>` : ''}
                            <div class="flex justify-between py-1">
                                <span class="text-gray-600">IGV (18%):</span>
                                <span>S/ ${sale.totals.igv.toFixed(2)}</span>
                            </div>
                            <div class="flex justify-between py-2 text-xl font-bold border-t-2 border-gray-300 mt-2">
                                <span>TOTAL:</span>
                                <span class="text-brand-primary">S/ ${sale.totals.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `,
            showCloseButton: true,
            showConfirmButton: false
        });
    }
    
    // Reimprimir comprobante
    function reprintReceipt(saleId) {
        const sales = getSalesHistory();
        const sale = sales.find(s => s.id === saleId);
        
        if (!sale) {
            MinimarketApp.ui.showToast('Venta no encontrada', 'error');
            return;
        }
        
        // Generar HTML del comprobante
        const receiptHTML = generateReceiptHTML(sale);
        
        // Abrir ventana de impresión
        const printWindow = window.open('', '_blank', 'width=300,height=600');
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        printWindow.focus();
        
        setTimeout(() => {
            printWindow.print();
        }, 250);
        
        MinimarketApp.ui.showToast('Reimprimiendo comprobante...', 'info');
    }
    
    // Generar HTML de comprobante (reutilizar del proceso de pago)
    function generateReceiptHTML(sale) {
        const itemsHTML = sale.items.map(item => `
            <tr>
                <td style="padding: 4px 0;">${item.product.name}</td>
            </tr>
            <tr>
                <td style="padding: 0 0 8px 0; font-size: 11px;">
                    ${item.quantity} x S/ ${item.unit_price.toFixed(2)} = S/ ${item.total_price.toFixed(2)}
                </td>
            </tr>
        `).join('');
        
        const paymentsHTML = sale.payments.map(p => `
            <tr>
                <td>${p.method}:</td>
                <td style="text-align: right;">S/ ${p.amount.toFixed(2)}</td>
            </tr>
        `).join('');
        
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>${sale.documentType.toUpperCase()} ${sale.documentNumber}</title>
                <style>
                    body {
                        font-family: 'Courier New', monospace;
                        font-size: 12px;
                        margin: 0;
                        padding: 10px;
                        width: 280px;
                    }
                    .center { text-align: center; }
                    .bold { font-weight: bold; }
                    .line { border-top: 1px dashed #000; margin: 8px 0; }
                    table { width: 100%; border-collapse: collapse; }
                    .total-row { font-size: 14px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="center bold">MINIMARKET PRO</div>
                <div class="center">RUC: 20123456789</div>
                <div class="center">Jr. Los Comerciantes 123</div>
                <div class="center">Tel: 01-234-5678</div>
                
                <div class="line"></div>
                
                <div class="center bold">${sale.documentType.toUpperCase()}</div>
                <div class="center">${sale.documentNumber}</div>
                
                <div class="line"></div>
                
                <table style="font-size: 11px; margin-bottom: 8px;">
                    <tr>
                        <td>Fecha:</td>
                        <td style="text-align: right;">${new Date(sale.timestamp).toLocaleString('es-PE')}</td>
                    </tr>
                    <tr>
                        <td>Cliente:</td>
                        <td style="text-align: right;">${sale.customer.name}</td>
                    </tr>
                    <tr>
                        <td>${sale.customer.docType}:</td>
                        <td style="text-align: right;">${sale.customer.docNumber}</td>
                    </tr>
                </table>
                
                <div class="line"></div>
                
                <table>
                    ${itemsHTML}
                </table>
                
                <div class="line"></div>
                
                <table style="font-size: 11px;">
                    <tr>
                        <td>Subtotal:</td>
                        <td style="text-align: right;">S/ ${sale.totals.subtotal.toFixed(2)}</td>
                    </tr>
                    ${sale.totals.discount > 0 ? `
                    <tr>
                        <td>Descuento:</td>
                        <td style="text-align: right;">-S/ ${sale.totals.discount.toFixed(2)}</td>
                    </tr>` : ''}
                    <tr>
                        <td>IGV (18%):</td>
                        <td style="text-align: right;">S/ ${sale.totals.igv.toFixed(2)}</td>
                    </tr>
                    <tr class="total-row">
                        <td>TOTAL:</td>
                        <td style="text-align: right;">S/ ${sale.totals.total.toFixed(2)}</td>
                    </tr>
                </table>
                
                <div class="line"></div>
                
                <table style="font-size: 11px;">
                    ${paymentsHTML}
                </table>
                
                <div class="line"></div>
                
                <div class="center" style="font-size: 10px; margin-top: 10px;">
                    ¡Gracias por su compra!<br>
                    REIMPRESIÓN
                </div>
            </body>
            </html>
        `;
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // VENTAS SUSPENDIDAS
    // ═══════════════════════════════════════════════════════════════════════════
    
    // Suspender venta actual (F7)
    function suspendCurrentSale() {
        if (state.cart.length === 0) {
            MinimarketApp.ui.showToast('No hay productos en el carrito', 'warning');
            return;
        }
        
        Swal.fire({
            title: '¿Suspender esta venta?',
            html: `
                <div class="text-left space-y-3">
                    <p class="text-sm text-gray-600">Podrás recuperarla después con F8</p>
                    <div>
                        <label class="form-label">Motivo de suspensión</label>
                        <select id="suspendReason" class="form-input">
                            <option value="cliente_regresa">Cliente regresa en un momento</option>
                            <option value="falta_dinero">Cliente no tiene dinero completo</option>
                            <option value="verificar_precio">Verificar precio/disponibilidad</option>
                            <option value="cambio_turno">Cambio de turno</option>
                            <option value="otro">Otro</option>
                        </select>
                    </div>
                    <div>
                        <label class="form-label">Notas adicionales (opcional)</label>
                        <textarea id="suspendNotes" class="form-input" rows="2" placeholder="Ej: Cliente va por efectivo, regresa en 10 min"></textarea>
                    </div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, suspender',
            cancelButtonText: 'Cancelar',
            preConfirm: () => ({
                reason: $('#suspendReason').val(),
                notes: $('#suspendNotes').val().trim()
            })
        }).then(result => {
            if (result.isConfirmed) {
                try {
                    let suspended = JSON.parse(localStorage.getItem('pos_suspended_sales') || '[]');
                    
                    const suspendedSale = {
                        id: Date.now(),
                        timestamp: new Date().toISOString(),
                        cart: JSON.parse(JSON.stringify(state.cart)),
                        discount: { ...state.discount },
                        customer: { ...state.customer },
                        priceList: state.selectedPriceList,
                        suspendReason: result.value.reason,
                        suspendNotes: result.value.notes
                    };
                    
                    suspended.push(suspendedSale);
                    
                    // Mantener solo últimas 20 ventas suspendidas
                    if (suspended.length > 20) {
                        suspended = suspended.slice(-20);
                    }
                    
                    localStorage.setItem('pos_suspended_sales', JSON.stringify(suspended));
                    
                    // Limpiar venta actual
                    state.cart = [];
                    state.discount = { type: 'none', value: 0 };
                    updateCartUI();
                    
                    MinimarketApp.ui.showToast('Venta suspendida correctamente', 'success');
                    
                } catch (error) {
                    console.error('❌ Error suspendiendo venta:', error);
                    MinimarketApp.ui.showToast('Error al suspender venta', 'error');
                }
            }
        });
    }
    
    // Abrir modal de ventas suspendidas (F8)
    function openSuspendedSalesModal() {
        const suspended = JSON.parse(localStorage.getItem('pos_suspended_sales') || '[]');
        
        if (suspended.length === 0) {
            Swal.fire({
                icon: 'info',
                title: '📋 Sin Ventas Suspendidas',
                html: `
                    <div class="text-center py-6">
                        <i class="ph ph-clipboard text-6xl text-gray-300 mb-4"></i>
                        <p class="text-gray-500 text-lg">No hay ventas suspendidas</p>
                        <p class="text-sm text-gray-400 mt-2">Usa F7 para suspender una venta</p>
                    </div>
                `,
                confirmButtonText: 'Entendido',
                width: '500px'
            });
            return;
        }
        
        // Generar HTML de ventas suspendidas
        const suspendedHTML = generateSuspendedSalesHTML(suspended);
        
        Swal.fire({
            title: '📋 Ventas Suspendidas',
            html: suspendedHTML,
            width: '900px',
            showConfirmButton: false,
            showCloseButton: true,
            customClass: {
                popup: 'suspended-sales-modal',
                htmlContainer: 'suspended-sales-container'
            },
            didOpen: () => {
                // Bind eventos de los botones
                bindSuspendedSalesEvents(suspended);
            }
        });
    }
    
    // Cerrar modal de ventas suspendidas (mantener para compatibilidad)
    function closeSuspendedSalesModal() {
        Swal.close();
    }
    
    // Generar HTML de ventas suspendidas
    function generateSuspendedSalesHTML(suspended) {
        const reasonMap = {
            'cliente_regresa': { icon: '👤', text: 'Cliente regresa', color: 'blue' },
            'falta_dinero': { icon: '💰', text: 'Falta dinero', color: 'yellow' },
            'verificar_precio': { icon: '🔍', text: 'Verificar precio', color: 'purple' },
            'cambio_turno': { icon: '🔄', text: 'Cambio de turno', color: 'green' },
            'otro': { icon: '📝', text: 'Otro motivo', color: 'gray' }
        };
        
        const cards = suspended.map((sale, index) => {
            const totalItems = sale.cart.reduce((sum, item) => sum + item.quantity, 0);
            const total = sale.cart.reduce((sum, item) => sum + item.subtotal, 0);
            const date = new Date(sale.timestamp);
            const reason = reasonMap[sale.suspendReason] || reasonMap['otro'];
            
            // Calcular tiempo transcurrido
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const timeAgo = diffMins < 60 
                ? `Hace ${diffMins} min${diffMins !== 1 ? 's' : ''}`
                : `Hace ${Math.floor(diffMins / 60)}h ${diffMins % 60}m`;
            
            return `
                <div class="suspended-sale-card" data-sale-id="${sale.id}" data-index="${index}">
                    <div class="suspended-sale-header">
                        <div class="flex-1">
                            <div class="flex items-center gap-2 mb-1">
                                <h4 class="font-bold text-lg text-brand-dark">${sale.customer.name}</h4>
                                <span class="badge badge-${reason.color} text-xs">
                                    ${reason.icon} ${reason.text}
                                </span>
                            </div>
                            <div class="flex items-center gap-3 text-xs text-gray-500">
                                <span>
                                    <i class="ph ph-clock"></i>
                                    ${date.toLocaleString('es-PE', { 
                                        day: '2-digit', 
                                        month: '2-digit', 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                    })}
                                </span>
                                <span class="text-brand-primary font-semibold">${timeAgo}</span>
                            </div>
                            ${sale.suspendNotes ? `
                                <div class="suspended-sale-notes">
                                    <i class="ph ph-chat-text"></i>
                                    ${sale.suspendNotes}
                                </div>
                            ` : ''}
                        </div>
                        <button class="btn-delete-suspended" data-sale-id="${sale.id}" title="Eliminar venta">
                            <i class="ph-bold ph-trash"></i>
                        </button>
                    </div>
                    
                    <div class="suspended-sale-body">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-4 text-sm">
                                <div class="flex items-center gap-1 text-gray-600">
                                    <i class="ph ph-shopping-cart"></i>
                                    <span>${sale.cart.length} producto${sale.cart.length !== 1 ? 's' : ''}</span>
                                </div>
                                <div class="flex items-center gap-1 text-gray-600">
                                    <i class="ph ph-package"></i>
                                    <span>${totalItems} unidad${totalItems !== 1 ? 'es' : ''}</span>
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="text-2xl font-bold text-brand-primary">S/ ${total.toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="suspended-sale-footer">
                        <button class="btn-recover-suspended btn btn-primary w-full" data-sale-id="${sale.id}">
                            <i class="ph-bold ph-arrow-counter-clockwise"></i>
                            Recuperar Venta
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        return `
            <div class="suspended-sales-grid">
                ${cards}
            </div>
            
            <style>
                .suspended-sales-container {
                    max-height: 70vh;
                    overflow-y: auto;
                    padding: 0 !important;
                }
                
                .suspended-sales-grid {
                    display: grid;
                    gap: 1rem;
                    padding: 1rem;
                }
                
                .suspended-sale-card {
                    background: white;
                    border: 2px solid #E5E7EB;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: all 0.2s;
                }
                
                .suspended-sale-card:hover {
                    border-color: #2563EB;
                    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
                    transform: translateY(-2px);
                }
                
                .suspended-sale-header {
                    display: flex;
                    gap: 1rem;
                    padding: 1rem 1rem 0.75rem 1rem;
                    border-bottom: 1px solid #F3F4F6;
                }
                
                .suspended-sale-notes {
                    background: #F9FAFB;
                    padding: 0.5rem 0.75rem;
                    border-radius: 6px;
                    margin-top: 0.5rem;
                    font-size: 0.75rem;
                    color: #4B5563;
                    display: flex;
                    align-items: start;
                    gap: 0.5rem;
                }
                
                .suspended-sale-notes i {
                    color: #9CA3AF;
                    margin-top: 2px;
                }
                
                .suspended-sale-body {
                    padding: 1rem;
                }
                
                .suspended-sale-footer {
                    padding: 0 1rem 1rem 1rem;
                }
                
                .btn-delete-suspended {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #FEE2E2;
                    color: #DC2626;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    flex-shrink: 0;
                }
                
                .btn-delete-suspended:hover {
                    background: #DC2626;
                    color: white;
                    transform: scale(1.05);
                }
                
                .btn-recover-suspended {
                    font-size: 0.875rem;
                    padding: 0.75rem 1rem;
                }
                
                .badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.25rem;
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    font-weight: 600;
                }
                
                .badge-blue { background: #DBEAFE; color: #1E40AF; }
                .badge-yellow { background: #FEF3C7; color: #92400E; }
                .badge-purple { background: #E9D5FF; color: #6B21A8; }
                .badge-green { background: #D1FAE5; color: #065F46; }
                .badge-gray { background: #F3F4F6; color: #4B5563; }
            </style>
        `;
    }
    
    // Bind eventos de botones en modal de suspendidas
    function bindSuspendedSalesEvents(suspended) {
        // Botones de recuperar
        $('.btn-recover-suspended').on('click', function() {
            const saleId = parseInt($(this).data('sale-id'));
            Swal.close();
            setTimeout(() => recoverSuspendedSale(saleId), 100);
        });
        
        // Botones de eliminar
        $('.btn-delete-suspended').on('click', function(e) {
            e.stopPropagation();
            const saleId = parseInt($(this).data('sale-id'));
            deleteSuspendedSale(saleId);
        });
    }
    
    // Cargar lista de ventas suspendidas (deprecated - ahora se usa generateSuspendedSalesHTML)
    function loadSuspendedSales() {
        console.warn('loadSuspendedSales() deprecated - ahora usa openSuspendedSalesModal()');
    }
    
    // Recuperar venta suspendida
    function recoverSuspendedSale(saleId) {
        try {
            const suspended = JSON.parse(localStorage.getItem('pos_suspended_sales') || '[]');
            const saleIndex = suspended.findIndex(s => s.id === saleId);
            
            if (saleIndex === -1) {
                MinimarketApp.ui.showToast('Venta no encontrada', 'error');
                return;
            }
            
            const sale = suspended[saleIndex];
            
            // Verificar si hay una venta actual
            if (state.cart.length > 0) {
                Swal.fire({
                    title: '¿Reemplazar venta actual?',
                    text: 'Perderás los productos del carrito actual',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Sí, recuperar',
                    cancelButtonText: 'Cancelar'
                }).then(result => {
                    if (result.isConfirmed) {
                        restoreSuspendedSale(sale, suspended, saleIndex);
                    }
                });
            } else {
                restoreSuspendedSale(sale, suspended, saleIndex);
            }
            
        } catch (error) {
            console.error('❌ Error recuperando venta:', error);
            MinimarketApp.ui.showToast('Error al recuperar venta', 'error');
        }
    }
    
    function restoreSuspendedSale(sale, suspended, saleIndex) {
        // Restaurar estado
        state.cart = JSON.parse(JSON.stringify(sale.cart));
        state.discount = { ...sale.discount };
        state.customer = { ...sale.customer };
        state.selectedPriceList = sale.priceList;
        
        // Actualizar UI
        updateCartUI();
        elements.customerName.text(state.customer.name);
        elements.priceListSelect.val(state.selectedPriceList);
        
        // Eliminar de suspendidas
        suspended.splice(saleIndex, 1);
        localStorage.setItem('pos_suspended_sales', JSON.stringify(suspended));
        
        closeSuspendedSalesModal();
        MinimarketApp.ui.showToast('Venta recuperada correctamente', 'success');
    }
    
    // Eliminar venta suspendida
    function deleteSuspendedSale(saleId) {
        Swal.fire({
            title: '¿Eliminar venta suspendida?',
            text: 'Esta acción no se puede deshacer',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#EE5D50'
        }).then(result => {
            if (result.isConfirmed) {
                try {
                    let suspended = JSON.parse(localStorage.getItem('pos_suspended_sales') || '[]');
                    const saleToDelete = suspended.find(s => s.id === saleId);
                    suspended = suspended.filter(s => s.id !== saleId);
                    localStorage.setItem('pos_suspended_sales', JSON.stringify(suspended));
                    
                    MinimarketApp.ui.showToast('Venta eliminada correctamente', 'success');
                    
                    // Reabrir modal actualizado si aún hay ventas
                    setTimeout(() => openSuspendedSalesModal(), 200);
                    
                } catch (error) {
                    console.error('❌ Error eliminando venta:', error);
                    MinimarketApp.ui.showToast('Error al eliminar venta', 'error');
                }
            }
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // EXPORTAR AL GLOBAL
    // ═══════════════════════════════════════════════════════════════════════════
    
    window.POSTerminal = {
        init: init,
        addToCart: addToCart,
        clearSale: clearSale
    };
    
    // Funciones globales para los modales
    window.closeSalesHistoryModal = closeSalesHistoryModal;
    window.filterSalesHistory = filterSalesHistory;
    window.viewSaleDetails = viewSaleDetails;
    window.reprintReceipt = reprintReceipt;
    window.closeSuspendedSalesModal = closeSuspendedSalesModal;
    window.recoverSuspendedSale = recoverSuspendedSale;
    window.deleteSuspendedSale = deleteSuspendedSale;
    
})();
