/**
 * MINIMARKET PRO - Módulo de Productos
 * Archivo: products.js
 * Descripción: Gestión completa del catálogo de productos (CRUD, validaciones, DataTables)
 */

(function() {
    'use strict';
    
    // Alias local de jQuery para evitar conflictos con $ de app.js
    const $ = jQuery;
    
    // ============================================
    // VARIABLES GLOBALES
    // ============================================
    let productsTable;
    let currentEditingId = null;
    let currentTab = 'datos';
    
    // ============================================
    // DATOS MOCK (Para desarrollo sin backend)
    // ============================================
    const mockProducts = [
        {
            id: 1,
            name: 'Coca Cola 500ml',
            barcode: '7750224000109',
            internal_code: 'CC500ML',
            category_id: 1,
            category_name: 'Bebidas',
            purchase_price: 2.50,
            sale_price: 3.50,
            sale_price_min: 3.00,
            stock_control: true,
            current_stock: 48,
            stock_min: 10,
            has_batches: false,
            igv_type_id: '10',
            unit_code: 'NIU',
            image_url: null,
            is_active: true
        },
        {
            id: 2,
            name: 'Galletas Oreo 36g',
            barcode: '7622300862053',
            internal_code: 'GOR36',
            category_id: 2,
            category_name: 'Snacks',
            purchase_price: 1.20,
            sale_price: 2.00,
            sale_price_min: 1.80,
            stock_control: true,
            current_stock: 5,
            stock_min: 15,
            has_batches: false,
            igv_type_id: '10',
            unit_code: 'NIU',
            image_url: null,
            is_active: true
        },
        {
            id: 3,
            name: 'Leche Gloria UHT 1L',
            barcode: '7751271012461',
            internal_code: 'LG1L',
            category_id: 4,
            category_name: 'Lácteos',
            purchase_price: 3.80,
            sale_price: 5.50,
            sale_price_min: 5.00,
            stock_control: true,
            current_stock: 24,
            stock_min: 10,
            has_batches: true,
            igv_type_id: '10',
            unit_code: 'NIU',
            image_url: null,
            is_active: true
        },
        {
            id: 4,
            name: 'Detergente Ariel 900g',
            barcode: '7501032421694',
            internal_code: 'DA900',
            category_id: 3,
            category_name: 'Limpieza',
            purchase_price: 8.50,
            sale_price: 12.00,
            sale_price_min: 11.00,
            stock_control: true,
            current_stock: 18,
            stock_min: 5,
            has_batches: false,
            igv_type_id: '10',
            unit_code: 'NIU',
            image_url: null,
            is_active: true
        },
        {
            id: 5,
            name: 'Yogurt Gloria Fresa 1L',
            barcode: '7751271013178',
            internal_code: 'YGF1L',
            category_id: 4,
            category_name: 'Lácteos',
            purchase_price: 4.20,
            sale_price: 6.50,
            sale_price_min: 6.00,
            stock_control: true,
            current_stock: 3,
            stock_min: 8,
            has_batches: true,
            igv_type_id: '10',
            unit_code: 'NIU',
            image_url: null,
            is_active: true
        }
    ];
    
    // ============================================
    // INICIALIZACIÓN
    // ============================================
    function init() {
        console.log('📦 Módulo de Productos inicializado');
        
        initDataTable();
        initFormHandlers();
        
        // Cargar datos (usar mockProducts por ahora)
        loadProducts();
    }
    
    // Esperar a que el DOM, jQuery y DataTables estén listos
    function checkDependencies() {
        console.log('🔍 Verificando dependencias...', {
            jQuery: typeof jQuery !== 'undefined',
            DataTable: typeof jQuery !== 'undefined' && typeof jQuery.fn.DataTable !== 'undefined'
        });
        
        if (typeof jQuery !== 'undefined' && typeof jQuery.fn.DataTable !== 'undefined') {
            console.log('✅ Dependencias cargadas, inicializando...');
            jQuery(document).ready(init);
        } else {
            setTimeout(checkDependencies, 50);
        }
    }
    
    // Exportar para llamar desde HTML
    window.initProductsModule = init;
    
    // Exportar función para obtener productos (usada por otros módulos como lotes)
    window.getAllProducts = function() {
        return mockProducts.filter(p => p.is_active);
    };

    // ============================================
    // DATATABLE
    // ============================================
    function initDataTable() {
        productsTable = $('#productsTable').DataTable({
            dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>',
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 20,
            order: [[0, 'asc']],
            columnDefs: [
                { orderable: false, className: 'text-center', targets: -1 } // Columna de acciones no ordenable
            ],
            drawCallback: function() {
                // Tooltips después de cada redibujado
                attachTooltips();
            }
        });
    }
    
    function loadProducts() {
        // Limpiar tabla
        productsTable.clear();
        
        // En producción, usar: const products = await API.products.getAll();
        const products = mockProducts;
        
        products.forEach(product => {
            addProductToTable(product);
        });
        
        productsTable.draw();
    }
    
    function addProductToTable(product) {
        // Calcular margen
        const margin = product.sale_price - product.purchase_price;
        const marginPercent = product.purchase_price > 0 
            ? ((margin / product.purchase_price) * 100).toFixed(1)
            : 0;
        
        // Determinar estado del stock
        let stockBadge = '';
        if (!product.stock_control) {
            stockBadge = '<span class="badge badge-gray">No controla</span>';
        } else if (product.current_stock <= 0) {
            stockBadge = `<span class="badge badge-danger"><i class="ph-fill ph-x-circle"></i> Agotado</span>`;
        } else if (product.current_stock <= product.stock_min) {
            stockBadge = `<span class="badge badge-warning"><i class="ph-fill ph-warning"></i> ${product.current_stock} unid.</span>`;
        } else {
            stockBadge = `<span class="badge badge-success"><i class="ph-fill ph-check-circle"></i> ${product.current_stock} unid.</span>`;
        }
        
        // Icono de lote si aplica
        const batchIcon = product.has_batches 
            ? '<i class="ph-fill ph-barcode text-brand-warning ml-1" title="Controla lotes"></i>'
            : '';
        
        const row = productsTable.row.add([
            // Producto
            `<div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl flex-shrink-0">
                    ${product.image_url ? `<img src="${product.image_url}" class="w-full h-full object-cover rounded-lg">` : '📦'}
                </div>
                <div class="min-w-0">
                    <p class="font-semibold text-sm text-brand-dark truncate">${product.name}</p>
                    <div class="flex items-center gap-2 text-xs text-brand-gray">
                        ${product.barcode ? `<span title="Código de barras"><i class="ph-bold ph-barcode"></i> ${product.barcode}</span>` : ''}
                        ${product.internal_code ? `<span title="SKU"><i class="ph-bold ph-tag"></i> ${product.internal_code}</span>` : ''}
                    </div>
                </div>
            </div>`,
            
            // Categoría
            `<span class="badge badge-gray">${product.category_name}</span>`,
            
            // Precio Compra
            `<span class="font-semibold text-sm">${MinimarketApp.utils.formatCurrency(product.purchase_price)}</span>`,
            
            // Precio Venta
            `<span class="font-bold text-brand-primary">${MinimarketApp.utils.formatCurrency(product.sale_price)}</span>`,
            
            // Margen
            `<div class="text-right">
                <p class="font-semibold text-sm ${margin >= 0 ? 'text-brand-success' : 'text-brand-danger'}">
                    ${MinimarketApp.utils.formatCurrency(margin)}
                </p>
                <p class="text-xs text-brand-gray">${marginPercent}%</p>
            </div>`,
            
            // Stock
            `${stockBadge}${batchIcon}`,
            
            // Estado
            product.is_active 
                ? '<span class="badge badge-success">Activo</span>'
                : '<span class="badge badge-gray">Inactivo</span>',
            
            // Acciones
            `<div class="action-icons">
                <button onclick="window.ProductsManager.editProduct(${product.id})" 
                        class="action-icon action-icon-edit" 
                        title="Editar">
                    <i class="ph ph-pencil-simple text-lg"></i>
                </button>
                <button onclick="window.ProductsManager.deleteProduct(${product.id})" 
                        class="action-icon action-icon-delete" 
                        title="Eliminar">
                    <i class="ph ph-trash text-lg"></i>
                </button>
                <button onclick="window.ProductsManager.viewKardex(${product.id})" 
                        class="action-icon action-icon-view" 
                        title="Ver Kardex">
                    <i class="ph ph-list-bullets text-lg"></i>
                </button>
            </div>`
        ]).node();
        
        // Agregar data-id para referencias futuras
        $(row).attr('data-id', product.id);
        
        return row;
    }
    
    // ============================================
    // CARGA DE DATOS RELACIONADOS
    // ============================================
    
    /**
     * Carga las categorías dinámicamente desde categories.js
     */
    function loadCategoriesIntoSelect() {
        const categorySelect = $('#category');
        categorySelect.empty().append('<option value="">Seleccionar...</option>');
        
        // Intentar obtener categorías del módulo categories.js
        if (typeof window.getAllCategories === 'function') {
            const categories = window.getAllCategories();
            categories.forEach(cat => {
                categorySelect.append(
                    `<option value="${cat.id}">${cat.icon || ''} ${cat.name}</option>`
                );
            });
        } else {
            // Fallback: categorías por defecto
            const defaultCategories = [
                { id: 1, name: 'Bebidas' },
                { id: 2, name: 'Snacks' },
                { id: 3, name: 'Limpieza' },
                { id: 4, name: 'Lácteos' }
            ];
            defaultCategories.forEach(cat => {
                categorySelect.append(`<option value="${cat.id}">${cat.name}</option>`);
            });
        }
    }
    
    // ============================================
    // MODAL - CREAR/EDITAR
    // ============================================
    function openProductModal(productId = null) {
        currentEditingId = productId;
        
        // Cargar categorías dinámicamente
        loadCategoriesIntoSelect();
        
        if (productId) {
            // Modo Edición
            document.getElementById('modalTitle').textContent = 'Editar Producto';
            loadProductData(productId);
        } else {
            // Modo Creación
            document.getElementById('modalTitle').textContent = 'Nuevo Producto';
            resetForm();
        }
        
        // Mostrar modal
        $('#productModal').removeClass('hidden').addClass('fade-in');
        
        // Focus en primer campo
        setTimeout(() => {
            $('#productName').focus();
        }, 100);
    }
    
    function closeProductModal() {
        $('#productModal').addClass('hidden');
        resetForm();
        currentEditingId = null;
    }
    
    function loadProductData(productId) {
        // En producción: const product = await API.products.getById(productId);
        const product = mockProducts.find(p => p.id === productId);
        
        if (!product) {
            MinimarketApp.ui.showToast('Producto no encontrado', 'danger');
            return;
        }
        
        // Llenar formulario
        $('#productName').val(product.name);
        $('#barcode').val(product.barcode || '');
        $('#internalCode').val(product.internal_code || '');
        $('#category').val(product.category_id);
        $('#unitCode').val(product.unit_code);
        $('#description').val(product.description || '');
        
        $('#purchasePrice').val(product.purchase_price);
        $('#salePrice').val(product.sale_price);
        $('#salePriceMin').val(product.sale_price_min || '');
        $('#igvType').val(product.igv_type_id);
        
        $('#stockControl').prop('checked', product.stock_control);
        $('#stockMin').val(product.stock_min);
        $('#currentStock').val(product.current_stock);
        
        $('#hasBatches').prop('checked', product.has_batches);
        
        // Actualizar controles
        toggleStockControls();
        toggleBatchControls();
        calculateMargin();
        
        // Si tiene imagen
        if (product.image_url) {
            previewImageFromUrl(product.image_url);
        }
    }
    
    function resetForm() {
        document.getElementById('productForm').reset();
        
        // Resetear preview de imagen
        $('#imagePreview').removeClass('has-image').html(`
            <div class="text-center text-brand-gray">
                <i class="ph-bold ph-image text-4xl mb-2"></i>
                <p class="text-xs">Click para subir</p>
            </div>
        `);
        
        // Tab inicial
        switchTab('datos');
        
        // Valores por defecto
        $('#stockControl').prop('checked', true);
        $('#stockMin').val(5);
        $('#currentStock').val(0);
        $('#hasBatches').prop('checked', false);
        $('#igvType').val('10');
        $('#unitCode').val('NIU');
        
        toggleStockControls();
        toggleBatchControls();
        calculateMargin();
    }
    
    // ============================================
    // TABS
    // ============================================
    function switchTab(tabName) {
        currentTab = tabName;
        
        // Remover activo de todos
        $('.tab-content').addClass('hidden');
        $('.tab-btn').removeClass('tab-active').addClass('text-brand-gray hover:bg-gray-100');
        
        // Activar seleccionado
        $(`#content-${tabName}`).removeClass('hidden');
        $(`.tab-btn[data-tab="${tabName}"]`).addClass('tab-active').removeClass('text-brand-gray hover:bg-gray-100');
    }
    
    // ============================================
    // PREVIEW DE IMAGEN
    // ============================================
    function previewImage(event) {
        const file = event.target.files[0];
        
        if (!file) return;
        
        // Validar tamaño (máx 2MB)
        if (file.size > 2 * 1024 * 1024) {
            MinimarketApp.ui.showToast('La imagen no puede superar 2MB', 'warning');
            return;
        }
        
        // Validar tipo
        if (!file.type.startsWith('image/')) {
            MinimarketApp.ui.showToast('Solo se permiten imágenes', 'warning');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            $('#imagePreview')
                .addClass('has-image')
                .html(`<img src="${e.target.result}" alt="Preview">`);
        };
        reader.readAsDataURL(file);
    }
    
    function previewImageFromUrl(url) {
        $('#imagePreview')
            .addClass('has-image')
            .html(`<img src="${url}" alt="Preview">`);
    }
    
    // ============================================
    // CÁLCULO DE MARGEN
    // ============================================
    function calculateMargin() {
        const purchasePrice = parseFloat($('#purchasePrice').val()) || 0;
        const salePrice = parseFloat($('#salePrice').val()) || 0;
        
        const margin = salePrice - purchasePrice;
        const marginPercent = purchasePrice > 0 
            ? ((margin / purchasePrice) * 100).toFixed(1)
            : 0;
        
        $('#marginAmount').text(MinimarketApp.utils.formatCurrency(margin));
        $('#marginPercent').text(`${marginPercent}%`);
        
        // Color según margen
        if (margin > 0) {
            $('#marginAmount, #marginPercent').removeClass('text-brand-danger').addClass('text-brand-success');
        } else if (margin < 0) {
            $('#marginAmount, #marginPercent').removeClass('text-brand-success').addClass('text-brand-danger');
        } else {
            $('#marginAmount, #marginPercent').removeClass('text-brand-success text-brand-danger');
        }
    }
    
    // ============================================
    // TOGGLES
    // ============================================
    function toggleStockControls() {
        const isChecked = $('#stockControl').is(':checked');
        
        if (isChecked) {
            $('#stockControlsWrapper').slideDown(200);
        } else {
            $('#stockControlsWrapper').slideUp(200);
        }
    }
    
    function toggleBatchControls() {
        const isChecked = $('#hasBatches').is(':checked');
        
        if (isChecked) {
            $('#batchControlsWrapper').slideDown(200);
        } else {
            $('#batchControlsWrapper').slideUp(200);
        }
    }
    
    // ============================================
    // FORM SUBMIT
    // ============================================
    function initFormHandlers() {
        // Event listeners para botones principales
        $('#btnNewProduct').on('click', function() {
            openProductModal();
        });
        
        // Botones de exportación
        $('#btnExportExcel').on('click', exportToExcel);
        $('#btnExportPDF').on('click', exportToPDF);
        
        // Botones de filtros
        $('#btnApplyFilters').on('click', applyFilters);
        $('#btnClearFilters').on('click', clearFilters);
        
        // Botones del modal
        $('#btnCloseModal, #btnCancelModal').on('click', closeProductModal);
        
        // Tabs
        $('.tab-btn').on('click', function() {
            const tabName = $(this).data('tab');
            switchTab(tabName);
        });
        
        // Click en preview de imagen
        $('#imagePreview').on('click', function() {
            $('#imageInput').click();
        });
        
        // Change en input de imagen
        $('#imageInput').on('change', previewImage);
        
        // Input en precios para calcular margen
        $('.price-input').on('input', calculateMargin);
        
        // Toggles
        $('#stockControl').on('change', toggleStockControls);
        $('#hasBatches').on('change', toggleBatchControls);
        
        // Submit del formulario
        $('#productForm').on('submit', async function(e) {
            e.preventDefault();
            
            // Validar formulario
            if (!validateForm()) {
                return;
            }
            
            // Recopilar datos
            const formData = {
                name: $('#productName').val().trim(),
                barcode: $('#barcode').val().trim() || null,
                internal_code: $('#internalCode').val().trim() || null,
                category_id: $('#category').val(),
                unit_code: $('#unitCode').val(),
                description: $('#description').val().trim() || null,
                
                purchase_price: parseFloat($('#purchasePrice').val()) || 0,
                sale_price: parseFloat($('#salePrice').val()),
                sale_price_min: parseFloat($('#salePriceMin').val()) || null,
                igv_type_id: $('#igvType').val(),
                
                stock_control: $('#stockControl').is(':checked'),
                stock_min: parseInt($('#stockMin').val()) || 5,
                has_batches: $('#hasBatches').is(':checked'),
                
                is_active: true
            };
            
            // Manejar imagen (si existe)
            const imageFile = $('#imageInput')[0].files[0];
            if (imageFile) {
                // En producción: subir imagen primero
                // const uploadResult = await API.products.uploadImage(imageFile);
                // formData.image_path = uploadResult.path;
            }
            
            try {
                if (currentEditingId) {
                    // Actualizar
                    // await API.products.update(currentEditingId, formData);
                    console.log('Actualizando producto:', currentEditingId, formData);
                    updateMockProduct(currentEditingId, formData);
                    MinimarketApp.ui.showToast('Producto actualizado correctamente', 'success');
                } else {
                    // Crear
                    // await API.products.create(formData);
                    console.log('Creando producto:', formData);
                    createMockProduct(formData);
                    MinimarketApp.ui.showToast('Producto creado correctamente', 'success');
                }
                
                closeProductModal();
                loadProducts();
                
            } catch (error) {
                console.error('Error al guardar producto:', error);
                MinimarketApp.ui.showToast('Error al guardar el producto', 'danger');
            }
        });
    }
    
    function validateForm() {
        // Validar nombre
        if (!$('#productName').val().trim()) {
            MinimarketApp.ui.showToast('El nombre del producto es obligatorio', 'warning');
            switchTab('datos');
            $('#productName').focus();
            return false;
        }
        
        // Validar categoría
        if (!$('#category').val()) {
            MinimarketApp.ui.showToast('Selecciona una categoría', 'warning');
            switchTab('datos');
            $('#category').focus();
            return false;
        }
        
        // Validar precio de venta
        const salePrice = parseFloat($('#salePrice').val());
        if (!salePrice || salePrice <= 0) {
            MinimarketApp.ui.showToast('El precio de venta debe ser mayor a 0', 'warning');
            switchTab('precios');
            $('#salePrice').focus();
            return false;
        }
        
        // Validar precio mínimo
        const salePriceMin = parseFloat($('#salePriceMin').val());
        if (salePriceMin && salePriceMin > salePrice) {
            MinimarketApp.ui.showToast('El precio mínimo no puede ser mayor al precio de venta', 'warning');
            switchTab('precios');
            $('#salePriceMin').focus();
            return false;
        }
        
        return true;
    }
    
    // ============================================
    // CRUD OPERATIONS
    // ============================================
    window.ProductsManager = {
        editProduct: function(productId) {
            openProductModal(productId);
        },
        
        deleteProduct: async function(productId) {
            const confirmed = await MinimarketApp.ui.confirmAction(
                '¿Eliminar producto?',
                'Esta acción no se puede deshacer. El producto será eliminado permanentemente.',
                'Sí, eliminar'
            );
            
            if (!confirmed) return;
            
            try {
                // await API.products.delete(productId);
                console.log('Eliminando producto:', productId);
                deleteMockProduct(productId);
                
                MinimarketApp.ui.showToast('Producto eliminado correctamente', 'success');
                loadProducts();
                
            } catch (error) {
                console.error('Error al eliminar:', error);
                MinimarketApp.ui.showToast('Error al eliminar el producto', 'danger');
            }
        },
        
        viewKardex: function(productId) {
            const product = mockProducts.find(p => p.id === productId);
            if (!product) return;
            
            // Redirigir a Kardex con filtro de producto
            window.location.href = `../logistica/kardex.html?product_id=${productId}`;
        }
    };
    
    // ============================================
    // EXPORTAR
    // ============================================
    function exportToExcel() {
        const products = mockProducts;
        
        if (products.length === 0) {
            MinimarketApp.ui.showToast('No hay productos para exportar', 'warning');
            return;
        }
        
        // Preparar datos para Excel
        const excelData = products.map(product => ({
            'ID': product.id,
            'Nombre': product.name,
            'Código Barras': product.barcode || '-',
            'Código Interno': product.internal_code || '-',
            'Categoría': getCategoryName(product.category_id),
            'Precio Compra': product.purchase_price.toFixed(2),
            'Precio Venta': product.sale_price.toFixed(2),
            'Precio Mínimo': product.sale_price_min ? product.sale_price_min.toFixed(2) : '-',
            'Stock Actual': product.current_stock,
            'Stock Mínimo': product.stock_min,
            'Unidad': product.unit_code,
            'Estado': product.is_active ? 'Activo' : 'Inactivo'
        }));
        
        // Resumen
        const totalActivos = products.filter(p => p.is_active).length;
        const valorInventario = products.reduce((sum, p) => sum + (p.sale_price * p.current_stock), 0);
        const productosStockBajo = products.filter(p => p.current_stock <= p.stock_min).length;
        
        const summary = {
            'Total Productos': products.length,
            'Productos Activos': totalActivos,
            'Productos Inactivos': products.length - totalActivos,
            'Valor Inventario': ExportManager.formatCurrency(valorInventario),
            'Productos con Stock Bajo': productosStockBajo,
            'Fecha de exportación': ExportManager.formatDate(new Date(), true)
        };
        
        // Exportar usando ExportManager
        ExportManager.toExcel({
            data: excelData,
            fileName: 'Catalogo_Productos',
            sheetName: 'Productos',
            summary: summary,
            columnWidths: [
                { wch: 8 },   // ID
                { wch: 35 },  // Nombre
                { wch: 18 },  // Código Barras
                { wch: 18 },  // Código Interno
                { wch: 20 },  // Categoría
                { wch: 15 },  // Precio Compra
                { wch: 15 },  // Precio Venta
                { wch: 15 },  // Precio Mínimo
                { wch: 15 },  // Stock Actual
                { wch: 15 },  // Stock Mínimo
                { wch: 12 },  // Unidad
                { wch: 12 }   // Estado
            ],
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Exportado ${result.rows} productos a ${result.fileName}`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'danger');
            }
        });
    }
    
    function exportToPDF() {
        const products = mockProducts;
        
        if (products.length === 0) {
            MinimarketApp.ui.showToast('No hay productos para exportar', 'warning');
            return;
        }
        
        // Preparar headers
        const headers = ['ID', 'Nombre', 'Categoría', 'P. Compra', 'P. Venta', 'Stock', 'Estado'];
        
        // Preparar datos
        const pdfData = products.map(product => [
            product.id,
            ExportManager.truncate(product.name, 35),
            ExportManager.truncate(getCategoryName(product.category_id), 20),
            ExportManager.formatCurrency(product.purchase_price),
            ExportManager.formatCurrency(product.sale_price),
            product.current_stock,
            product.is_active ? 'Activo' : 'Inactivo'
        ]);
        
        // KPIs
        const totalActivos = products.filter(p => p.is_active).length;
        const valorInventario = products.reduce((sum, p) => sum + (p.sale_price * p.current_stock), 0);
        
        const kpis = {
            'Total': products.length,
            'Activos': totalActivos,
            'Valor': ExportManager.formatCurrency(valorInventario)
        };
        
        // Resumen
        const productosStockBajo = products.filter(p => p.current_stock <= p.stock_min).length;
        const summary = {
            'Total Productos': products.length,
            'Productos Activos': totalActivos,
            'Productos Inactivos': products.length - totalActivos,
            'Valor Inventario': ExportManager.formatCurrency(valorInventario),
            'Productos con Stock Bajo': productosStockBajo
        };
        
        // Estilos de columnas
        const columnStyles = {
            0: { cellWidth: 15, halign: 'center' },   // ID
            1: { cellWidth: 80, halign: 'left' },     // Nombre
            2: { cellWidth: 40, halign: 'left' },     // Categoría
            3: { cellWidth: 25, halign: 'right' },    // P. Compra
            4: { cellWidth: 25, halign: 'right' },    // P. Venta
            5: { cellWidth: 20, halign: 'center' },   // Stock
            6: { cellWidth: 20, halign: 'center' }    // Estado
        };
        
        // Exportar usando ExportManager
        ExportManager.toPDF({
            data: pdfData,
            headers: headers,
            title: 'Catálogo de Productos',
            fileName: 'Catalogo_Productos',
            orientation: 'landscape',
            kpis: kpis,
            summary: summary,
            columnStyles: columnStyles,
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Generado PDF con ${result.rows} productos`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'danger');
            }
        });
    }
    
    // ============================================
    // HELPERS PARA MOCK DATA
    // ============================================
    function createMockProduct(data) {
        const newId = Math.max(...mockProducts.map(p => p.id)) + 1;
        mockProducts.push({
            id: newId,
            ...data,
            category_name: getCategoryName(data.category_id),
            current_stock: 0,
            image_url: null
        });
    }
    
    function updateMockProduct(id, data) {
        const index = mockProducts.findIndex(p => p.id === id);
        if (index !== -1) {
            mockProducts[index] = {
                ...mockProducts[index],
                ...data,
                category_name: getCategoryName(data.category_id)
            };
        }
    }
    
    function deleteMockProduct(id) {
        const index = mockProducts.findIndex(p => p.id === id);
        if (index !== -1) {
            mockProducts.splice(index, 1);
        }
    }
    
    function getCategoryName(categoryId) {
        const categories = {
            1: 'Bebidas',
            2: 'Snacks',
            3: 'Limpieza',
            4: 'Lácteos'
        };
        return categories[categoryId] || 'Sin categoría';
    }
    
    function attachTooltips() {
        // Placeholder para tooltips
    }

    // ============================================
    // FILTROS
    // ============================================
    
    function applyFilters() {
        const categoryFilter = $('#filterCategory').val();
        const statusFilter = $('#filterStatus').val();
        const stockFilter = $('#filterStock').val();
        const priceRangeFilter = $('#filterPriceRange').val();

        // Limpiar filtros personalizados anteriores
        $.fn.dataTable.ext.search = [];

        // Aplicar filtro personalizado
        $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
            const row = productsTable.row(dataIndex).data();
            if (!row) return true;

            // Obtener datos del producto desde mockProducts
            const productId = $(productsTable.row(dataIndex).node()).attr('data-id');
            const product = mockProducts.find(p => p.id == productId);
            if (!product) return true;

            // Filtro por categoría
            if (categoryFilter && product.category_name.toLowerCase() !== categoryFilter.toLowerCase()) {
                return false;
            }

            // Filtro por estado
            if (statusFilter) {
                if (statusFilter === 'active' && !product.is_active) return false;
                if (statusFilter === 'inactive' && product.is_active) return false;
            }

            // Filtro por stock
            if (stockFilter && product.stock_control) {
                if (stockFilter === 'zero' && product.current_stock > 0) return false;
                if (stockFilter === 'low' && (product.current_stock === 0 || product.current_stock > product.stock_min)) return false;
                if (stockFilter === 'normal' && (product.current_stock <= product.stock_min || product.current_stock > product.stock_min * 3)) return false;
                if (stockFilter === 'high' && product.current_stock <= product.stock_min * 3) return false;
            }

            // Filtro por rango de precio
            if (priceRangeFilter) {
                const price = product.sale_price;
                if (priceRangeFilter === '0-10' && (price < 0 || price > 10)) return false;
                if (priceRangeFilter === '10-50' && (price < 10 || price > 50)) return false;
                if (priceRangeFilter === '50-100' && (price < 50 || price > 100)) return false;
                if (priceRangeFilter === '100+' && price < 100) return false;
            }

            return true;
        });

        productsTable.draw();

        MinimarketApp.ui.showToast('Filtros aplicados', 'info');
    }

    function clearFilters() {
        $('#filterCategory').val('');
        $('#filterStatus').val('');
        $('#filterStock').val('');
        $('#filterPriceRange').val('');
        
        // Limpiar filtros personalizados
        $.fn.dataTable.ext.search = [];
        
        productsTable.search('').columns().search('').draw();
        
        MinimarketApp.ui.showToast('Filtros limpiados', 'info');
    }
    
})();
