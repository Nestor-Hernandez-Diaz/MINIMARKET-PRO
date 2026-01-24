/**
 * MINIMARKET PRO - Módulo de Listas de Precios
 * Archivo: prices.js
 * Descripción: Gestión de listas de precios especiales, asignación masiva, descuentos por volumen
 */

(function() {
    'use strict';
    
    // Alias local de jQuery
    const $ = jQuery;
    
    // ============================================
    // VARIABLES GLOBALES
    // ============================================
    let priceListsTable;
    let currentEditingId = null;
    let currentViewMode = 'lists'; // 'lists' o 'products'
    
    // ============================================
    // MOCK DATA
    // ============================================
    let mockPriceLists = [
        {
            id: 1,
            name: 'Precio Público',
            code: 'PUBLICO',
            description: 'Precio de venta al público general',
            is_default: true,
            discount_percent: 0,
            markup_percent: 0,
            is_active: true,
            created_at: '2024-01-10'
        },
        {
            id: 2,
            name: 'Precio Mayorista',
            code: 'MAYORISTA',
            description: 'Para compras mayores a 20 unidades',
            is_default: false,
            discount_percent: 15,
            markup_percent: 0,
            is_active: true,
            created_at: '2024-01-10'
        },
        {
            id: 3,
            name: 'Precio Distribuidor',
            code: 'DISTRIBUIDOR',
            description: 'Para distribuidores autorizados',
            is_default: false,
            discount_percent: 25,
            markup_percent: 0,
            is_active: true,
            created_at: '2024-01-10'
        },
        {
            id: 4,
            name: 'Precio VIP',
            code: 'VIP',
            description: 'Clientes especiales con descuento adicional',
            is_default: false,
            discount_percent: 10,
            markup_percent: 0,
            is_active: true,
            created_at: '2024-01-12'
        }
    ];
    
    // Precios por producto y lista (ID de productos coinciden con products.js mock)
    let mockProductPrices = [
        // Lista Público (id:1) - Precio base
        { product_id: 1, price_list_id: 1, price: 2.50 },
        { product_id: 2, price_list_id: 1, price: 15.90 },
        { product_id: 3, price_list_id: 1, price: 1.80 },
        { product_id: 4, price_list_id: 1, price: 8.50 },
        { product_id: 5, price_list_id: 1, price: 18.90 },
        
        // Lista Mayorista (id:2) - 15% descuento
        { product_id: 1, price_list_id: 2, price: 2.10 },  // S/ 2.50 - 15% = S/ 2.10
        { product_id: 2, price_list_id: 2, price: 13.50 }, // S/ 15.90 - 15% = S/ 13.52
        { product_id: 3, price_list_id: 2, price: 1.50 },  // S/ 1.80 - 15% = S/ 1.53
        { product_id: 4, price_list_id: 2, price: 7.20 },  // S/ 8.50 - 15% = S/ 7.22
        { product_id: 5, price_list_id: 2, price: 16.00 }, // S/ 18.90 - 15% = S/ 16.07
        
        // Lista Distribuidor (id:3) - 25% descuento
        { product_id: 1, price_list_id: 3, price: 1.90 },  // S/ 2.50 - 25% = S/ 1.88
        { product_id: 2, price_list_id: 3, price: 11.90 }, // S/ 15.90 - 25% = S/ 11.93
        { product_id: 3, price_list_id: 3, price: 1.35 },  // S/ 1.80 - 25% = S/ 1.35
        { product_id: 4, price_list_id: 3, price: 6.40 },  // S/ 8.50 - 25% = S/ 6.38
        { product_id: 5, price_list_id: 3, price: 14.20 }, // S/ 18.90 - 25% = S/ 14.18
        
        // Lista VIP (id:4) - 10% descuento
        { product_id: 1, price_list_id: 4, price: 2.25 },  // S/ 2.50 - 10% = S/ 2.25
        { product_id: 2, price_list_id: 4, price: 14.30 }, // S/ 15.90 - 10% = S/ 14.31
        { product_id: 3, price_list_id: 4, price: 1.60 },  // S/ 1.80 - 10% = S/ 1.62
        { product_id: 4, price_list_id: 4, price: 7.65 },  // S/ 8.50 - 10% = S/ 7.65
        { product_id: 5, price_list_id: 4, price: 17.00 }  // S/ 18.90 - 10% = S/ 17.01
    ];
    
    // ============================================
    // INICIALIZACIÓN
    // ============================================
    function init() {
        console.log('💰 Módulo de Listas de Precios inicializado');
        
        initDataTable();
        initFormHandlers();
        loadPriceLists();
    }
    
    window.initPricesModule = init;
    
    // ============================================
    // DATATABLE
    // ============================================
    function initDataTable() {
        priceListsTable = $('#priceListsTable').DataTable({
            dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>',
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 10,
            order: [[0, 'asc']],
            columnDefs: [
                { orderable: false, targets: -1 }
            ]
        });
    }
    
    function loadPriceLists() {
        priceListsTable.clear();
        
        mockPriceLists.forEach(list => {
            const row = createPriceListRow(list);
            priceListsTable.row.add(row);
        });
        
        priceListsTable.draw();
    }
    
    function createPriceListRow(list) {
        const statusBadge = list.is_active 
            ? '<span class="badge badge-success">Activa</span>'
            : '<span class="badge badge-secondary">Inactiva</span>';
        
        const defaultBadge = list.is_default
            ? '<span class="badge badge-info">Por defecto</span>'
            : '';
        
        const discountText = list.discount_percent > 0
            ? `<span class="text-red-600 font-semibold">-${list.discount_percent}%</span>`
            : list.markup_percent > 0
            ? `<span class="text-green-600 font-semibold">+${list.markup_percent}%</span>`
            : '<span class="text-brand-gray">Sin ajuste</span>';
        
        return [
            `<div>
                <div class="font-bold text-brand-dark">${list.name}</div>
                <div class="text-xs text-brand-gray">${list.code}</div>
            </div>`,
            `<span class="text-sm text-brand-gray">${list.description || 'Sin descripción'}</span>`,
            discountText,
            `<div class="flex gap-2">${statusBadge} ${defaultBadge}</div>`,
            `<span class="text-sm text-brand-dark">${MinimarketApp.utils.formatDate(list.created_at)}</span>`,
            `<div class="flex gap-2 justify-end">
                <button class="btn btn-sm btn-ghost assign-prices" data-id="${list.id}" title="Asignar precios">
                    <i class="ph-bold ph-tag"></i>
                </button>
                <button class="btn btn-sm btn-secondary edit-price-list" data-id="${list.id}" title="Editar">
                    <i class="ph-bold ph-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-price-list" data-id="${list.id}" title="Eliminar" ${list.is_default ? 'disabled' : ''}>
                    <i class="ph-bold ph-trash"></i>
                </button>
            </div>`
        ];
    }
    
    // ============================================
    // MODAL CRUD
    // ============================================
    function openPriceListModal(listId = null) {
        currentEditingId = listId;
        
        if (listId) {
            const list = mockPriceLists.find(l => l.id === listId);
            if (!list) return;
            
            $('#modalTitle').text('Editar Lista de Precios');
            $('#priceListName').val(list.name);
            $('#priceListCode').val(list.code);
            $('#priceListDescription').val(list.description || '');
            
            // Radios de ajuste
            if (list.discount_percent > 0) {
                $('#adjustType').val('discount').trigger('change');
                $('#adjustValue').val(list.discount_percent);
            } else if (list.markup_percent > 0) {
                $('#adjustType').val('markup').trigger('change');
                $('#adjustValue').val(list.markup_percent);
            } else {
                $('#adjustType').val('none').trigger('change');
            }
            
            $('#priceListActive').prop('checked', list.is_active);
            $('#priceListDefault').prop('checked', list.is_default);
            
            // Si es default, no se puede desactivar
            if (list.is_default) {
                $('#priceListActive').prop('disabled', true);
            }
        } else {
            $('#modalTitle').text('Nueva Lista de Precios');
            $('#priceListForm')[0].reset();
            $('#adjustType').val('none').trigger('change');
            $('#priceListActive').prop('checked', true).prop('disabled', false);
            $('#priceListDefault').prop('checked', false);
        }
        
        $('#priceListModal').removeClass('hidden').addClass('fade-in');
        setTimeout(() => $('#priceListName').focus(), 300);
    }
    
    function closePriceListModal() {
        $('#priceListModal').addClass('hidden');
        currentEditingId = null;
    }
    
    // ============================================
    // ASIGNACIÓN MASIVA
    // ============================================
    function openMassiveAssignModal(listId) {
        const list = mockPriceLists.find(l => l.id === listId);
        if (!list) return;
        
        $('#massiveListName').text(list.name);
        $('#massiveListId').val(listId);
        
        // Cargar categorías en el select
        loadCategoriesSelect();
        
        $('#massiveAssignModal').removeClass('hidden').addClass('fade-in');
    }
    
    function loadCategoriesSelect() {
        const categories = typeof window.getAllCategories === 'function'
            ? window.getAllCategories()
            : [
                { id: 1, name: 'Bebidas' },
                { id: 2, name: 'Snacks' },
                { id: 3, name: 'Limpieza' },
                { id: 4, name: 'Lácteos' }
            ];
        
        const select = $('#massiveCategory');
        select.empty();
        select.append('<option value="">Seleccionar categoría</option>');
        select.append('<option value="all">📦 Todos los productos</option>');
        
        categories.forEach(cat => {
            select.append(`<option value="${cat.id}">${cat.icon || '📁'} ${cat.name}</option>`);
        });
    }
    
    function closeMassiveAssignModal() {
        $('#massiveAssignModal').addClass('hidden');
        $('#massiveAssignForm')[0].reset();
    }
    
    // ============================================
    // FORM HANDLERS
    // ============================================
    function initFormHandlers() {
        // Botón nueva lista
        $('#btnNewPriceList').on('click', () => openPriceListModal());
        
        // Botones cerrar
        $('#btnCloseModal, #btnCancelModal').on('click', closePriceListModal);
        $('#btnCloseMassive, #btnCancelMassive').on('click', closeMassiveAssignModal);
        
        // Acciones de tabla
        $('#priceListsTable').on('click', '.edit-price-list', function() {
            const id = parseInt($(this).data('id'));
            openPriceListModal(id);
        });
        
        $('#priceListsTable').on('click', '.delete-price-list', async function() {
            const id = parseInt($(this).data('id'));
            await deletePriceList(id);
        });
        
        $('#priceListsTable').on('click', '.assign-prices', function() {
            const id = parseInt($(this).data('id'));
            openMassiveAssignModal(id);
        });
        
        // Submit formularios
        $('#priceListForm').on('submit', handlePriceListSubmit);
        $('#massiveAssignForm').on('submit', handleMassiveAssignSubmit);
        
        // Cambio de tipo de ajuste
        $('#adjustType').on('change', function() {
            const type = $(this).val();
            const wrapper = $('#adjustValueWrapper');
            const label = $('#adjustLabel');
            const input = $('#adjustValue');
            
            if (type === 'none') {
                wrapper.addClass('hidden');
            } else {
                wrapper.removeClass('hidden');
                if (type === 'discount') {
                    label.text('Porcentaje de Descuento');
                    input.attr('placeholder', 'Ej: 15');
                } else {
                    label.text('Porcentaje de Aumento');
                    input.attr('placeholder', 'Ej: 20');
                }
            }
        });
        
        // Cambio de método de asignación
        $('#massiveMethod').on('change', function() {
            const method = $(this).val();
            $('#customPriceWrapper').toggleClass('hidden', method !== 'custom');
        });
        
        // Botón exportar
        // Botones de exportación
        $('#btnExportExcel').on('click', exportToExcel);
        $('#btnExportPDF').on('click', exportToPDF);
        
        // Botones de filtros
        $('#btnApplyFilters').on('click', applyFilters);
        $('#btnClearFilters').on('click', clearFilters);
    }
    
    async function handlePriceListSubmit(e) {
        e.preventDefault();
        
        const data = {
            name: $('#priceListName').val().trim(),
            code: $('#priceListCode').val().trim().toUpperCase(),
            description: $('#priceListDescription').val().trim(),
            is_active: $('#priceListActive').is(':checked'),
            is_default: $('#priceListDefault').is(':checked'),
            discount_percent: 0,
            markup_percent: 0
        };
        
        const adjustType = $('#adjustType').val();
        const adjustValue = parseFloat($('#adjustValue').val()) || 0;
        
        if (adjustType === 'discount') {
            data.discount_percent = adjustValue;
        } else if (adjustType === 'markup') {
            data.markup_percent = adjustValue;
        }
        
        // Validaciones
        if (!data.name) {
            MinimarketApp.ui.showToast('El nombre es requerido', 'warning');
            return;
        }
        
        if (!data.code) {
            MinimarketApp.ui.showToast('El código es requerido', 'warning');
            return;
        }
        
        // Verificar código único
        const existing = mockPriceLists.find(l => 
            l.code === data.code && l.id !== currentEditingId
        );
        
        if (existing) {
            MinimarketApp.ui.showToast('El código ya existe', 'warning');
            return;
        }
        
        try {
            if (currentEditingId) {
                updateMockPriceList(currentEditingId, data);
                MinimarketApp.ui.showToast('Lista actualizada correctamente', 'success');
            } else {
                createMockPriceList(data);
                MinimarketApp.ui.showToast('Lista creada correctamente', 'success');
            }
            
            closePriceListModal();
            loadPriceLists();
        } catch (error) {
            console.error('Error:', error);
            MinimarketApp.ui.showToast('Error al guardar', 'danger');
        }
    }
    
    async function handleMassiveAssignSubmit(e) {
        e.preventDefault();
        
        const listId = parseInt($('#massiveListId').val());
        const categoryId = $('#massiveCategory').val();
        const method = $('#massiveMethod').val();
        const customPrice = parseFloat($('#massiveCustomPrice').val()) || 0;
        
        if (!categoryId) {
            MinimarketApp.ui.showToast('Selecciona una categoría', 'warning');
            return;
        }
        
        if (method === 'custom' && customPrice <= 0) {
            MinimarketApp.ui.showToast('Ingresa un precio válido', 'warning');
            return;
        }
        
        // Simulación de asignación masiva
        const list = mockPriceLists.find(l => l.id === listId);
        const categoryText = categoryId === 'all' ? 'todos los productos' : 'la categoría seleccionada';
        
        MinimarketApp.ui.showToast(`Precios asignados a ${categoryText}`, 'success');
        closeMassiveAssignModal();
    }
    
    async function deletePriceList(listId) {
        const list = mockPriceLists.find(l => l.id === listId);
        if (!list || list.is_default) return;
        
        const confirmed = await MinimarketApp.ui.confirmAction(
            `¿Eliminar "${list.name}"?`,
            'Los productos asociados perderán estos precios',
            'Sí, eliminar'
        );
        
        if (!confirmed) return;
        
        try {
            deleteMockPriceList(listId);
            MinimarketApp.ui.showToast('Lista eliminada correctamente', 'success');
            loadPriceLists();
        } catch (error) {
            console.error('Error:', error);
            MinimarketApp.ui.showToast('Error al eliminar', 'danger');
        }
    }
    
    // ============================================
    // EXPORTAR
    // ============================================
    function exportToExcel() {
        if (mockPriceLists.length === 0) {
            MinimarketApp.ui.showToast('No hay listas para exportar', 'warning');
            return;
        }
        
        // Preparar datos para Excel
        const excelData = mockPriceLists.map(list => ({
            'ID': list.id,
            'Nombre': list.name,
            'Código': list.code,
            'Descripción': list.description || '-',
            'Descuento %': list.discount_percent.toFixed(2),
            'Aumento %': list.markup_percent.toFixed(2),
            'Estado': list.is_active ? 'Activa' : 'Inactiva',
            'Por Defecto': list.is_default ? 'Sí' : 'No',
            'Fecha Creación': ExportManager.formatDate(list.created_at)
        }));
        
        // Resumen
        const totalActivas = mockPriceLists.filter(l => l.is_active).length;
        const listaDefault = mockPriceLists.find(l => l.is_default);
        
        const summary = {
            'Total Listas': mockPriceLists.length,
            'Listas Activas': totalActivas,
            'Listas Inactivas': mockPriceLists.length - totalActivas,
            'Lista por Defecto': listaDefault ? listaDefault.name : 'Ninguna',
            'Fecha de exportación': ExportManager.formatDate(new Date(), true)
        };
        
        // Exportar usando ExportManager
        ExportManager.toExcel({
            data: excelData,
            fileName: 'Listas_Precios',
            sheetName: 'Listas de Precios',
            summary: summary,
            columnWidths: [
                { wch: 8 },   // ID
                { wch: 25 },  // Nombre
                { wch: 12 },  // Código
                { wch: 40 },  // Descripción
                { wch: 15 },  // Descuento %
                { wch: 15 },  // Aumento %
                { wch: 12 },  // Estado
                { wch: 15 },  // Por Defecto
                { wch: 18 }   // Fecha Creación
            ],
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Exportado ${result.rows} listas a ${result.fileName}`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'danger');
            }
        });
    }
    
    function exportToPDF() {
        if (mockPriceLists.length === 0) {
            MinimarketApp.ui.showToast('No hay listas para exportar', 'warning');
            return;
        }
        
        // Preparar headers
        const headers = ['ID', 'Nombre', 'Código', 'Desc. %', 'Aum. %', 'Estado', 'Defecto'];
        
        // Preparar datos
        const pdfData = mockPriceLists.map(list => [
            list.id,
            ExportManager.truncate(list.name, 30),
            list.code,
            list.discount_percent.toFixed(1) + '%',
            list.markup_percent.toFixed(1) + '%',
            list.is_active ? 'Activa' : 'Inactiva',
            list.is_default ? 'Sí' : 'No'
        ]);
        
        // KPIs
        const totalActivas = mockPriceLists.filter(l => l.is_active).length;
        const kpis = {
            'Total': mockPriceLists.length,
            'Activas': totalActivas,
            'Inactivas': mockPriceLists.length - totalActivas
        };
        
        // Resumen
        const listaDefault = mockPriceLists.find(l => l.is_default);
        const summary = {
            'Total Listas': mockPriceLists.length,
            'Listas Activas': totalActivas,
            'Listas Inactivas': mockPriceLists.length - totalActivas,
            'Lista por Defecto': listaDefault ? listaDefault.name : 'Ninguna'
        };
        
        // Estilos de columnas
        const columnStyles = {
            0: { cellWidth: 15, halign: 'center' },   // ID
            1: { cellWidth: 60, halign: 'left' },     // Nombre
            2: { cellWidth: 25, halign: 'center' },   // Código
            3: { cellWidth: 25, halign: 'right' },    // Desc. %
            4: { cellWidth: 25, halign: 'right' },    // Aum. %
            5: { cellWidth: 25, halign: 'center' },   // Estado
            6: { cellWidth: 25, halign: 'center' }    // Defecto
        };
        
        // Exportar usando ExportManager
        ExportManager.toPDF({
            data: pdfData,
            headers: headers,
            title: 'Listas de Precios',
            fileName: 'Listas_Precios',
            orientation: 'landscape',
            kpis: kpis,
            summary: summary,
            columnStyles: columnStyles,
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Generado PDF con ${result.rows} listas`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'danger');
            }
        });
    }
    
    // ============================================
    // HELPERS MOCK DATA
    // ============================================
    function createMockPriceList(data) {
        const newId = mockPriceLists.length > 0
            ? Math.max(...mockPriceLists.map(l => l.id)) + 1
            : 1;
        
        const newList = {
            id: newId,
            ...data,
            created_at: new Date().toISOString().split('T')[0]
        };
        
        mockPriceLists.push(newList);
    }
    
    function updateMockPriceList(id, data) {
        const index = mockPriceLists.findIndex(l => l.id === id);
        if (index !== -1) {
            mockPriceLists[index] = {
                ...mockPriceLists[index],
                ...data
            };
        }
    }
    
    function deleteMockPriceList(id) {
        const index = mockPriceLists.findIndex(l => l.id === id);
        if (index !== -1) {
            mockPriceLists.splice(index, 1);
        }
    }
    
    // ============================================
    // FUNCIÓN EXPORTADA
    // ============================================
    window.getAllPriceLists = function() {
        // Retornar listas activas con sus items (precios por producto)
        return mockPriceLists
            .filter(l => l.is_active)
            .map(list => ({
                ...list,
                items: mockProductPrices
                    .filter(pp => pp.price_list_id === list.id)
                    .map(pp => ({
                        product_id: pp.product_id,
                        custom_price: pp.price
                    }))
            }));
    };

    // ============================================
    // FILTROS
    // ============================================
    
    function applyFilters() {
        const statusFilter = $('#filterStatus').val();
        const adjustTypeFilter = $('#filterAdjustType').val();
        const dateFromFilter = $('#filterDateFrom').val();
        const dateToFilter = $('#filterDateTo').val();

        // Limpiar filtros personalizados anteriores
        $.fn.dataTable.ext.search = [];

        // Aplicar filtro personalizado
        $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
            const row = priceListsTable.row(dataIndex).data();
            if (!row) return true;

            // Obtener datos de la lista desde mockPriceLists
            const listId = $(priceListsTable.row(dataIndex).node()).attr('data-id');
            const priceList = mockPriceLists.find(l => l.id == listId);
            if (!priceList) return true;

            // Filtro por estado
            if (statusFilter) {
                if (statusFilter === 'active' && !priceList.is_active) return false;
                if (statusFilter === 'inactive' && priceList.is_active) return false;
            }

            // Filtro por tipo de ajuste
            if (adjustTypeFilter && priceList.adjust_type !== adjustTypeFilter) {
                return false;
            }

            // Filtro por fecha desde
            if (dateFromFilter && priceList.created_at) {
                if (new Date(priceList.created_at) < new Date(dateFromFilter)) return false;
            }

            // Filtro por fecha hasta
            if (dateToFilter && priceList.created_at) {
                if (new Date(priceList.created_at) > new Date(dateToFilter)) return false;
            }

            return true;
        });

        priceListsTable.draw();

        MinimarketApp.ui.showToast('Filtros aplicados', 'info');
    }

    function clearFilters() {
        $('#filterStatus').val('');
        $('#filterAdjustType').val('');
        $('#filterDateFrom').val('');
        $('#filterDateTo').val('');
        
        // Limpiar filtros personalizados
        $.fn.dataTable.ext.search = [];
        
        priceListsTable.search('').columns().search('').draw();
        
        MinimarketApp.ui.showToast('Filtros limpiados', 'info');
    }
    
})();
