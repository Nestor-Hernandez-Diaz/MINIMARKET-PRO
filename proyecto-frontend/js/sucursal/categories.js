/**
 * MINIMARKET PRO - Módulo de Categorías
 * Archivo: categories.js
 * Descripción: Gestión completa de categorías (CRUD, DataTables, validaciones, exportación)
 */

(function() {
    'use strict';
    
    // Alias local de jQuery para evitar conflictos
    const $ = jQuery;
    
    // ============================================
    // VARIABLES GLOBALES
    // ============================================
    let categoriesTable;
    let currentEditingId = null;
    
    // ============================================
    // MOCK DATA
    // ============================================
    let mockCategories = [
        { 
            id: 1, 
            name: 'Bebidas', 
            description: 'Gaseosas, jugos, agua mineral', 
            icon: '🥤', 
            image_url: null,
            order: 1,
            products_count: 15, 
            is_active: true,
            created_at: '2024-01-10'
        },
        { 
            id: 2, 
            name: 'Snacks', 
            description: 'Galletas, papas fritas, dulces', 
            icon: '🍪', 
            image_url: null,
            order: 2,
            products_count: 23, 
            is_active: true,
            created_at: '2024-01-10'
        },
        { 
            id: 3, 
            name: 'Limpieza', 
            description: 'Detergentes, desinfectantes, jabones', 
            icon: '🧼', 
            image_url: null,
            order: 3,
            products_count: 12, 
            is_active: true,
            created_at: '2024-01-10'
        },
        { 
            id: 4, 
            name: 'Lácteos', 
            description: 'Leche, yogurt, quesos, mantequilla', 
            icon: '🥛', 
            image_url: null,
            order: 4,
            products_count: 18, 
            is_active: true,
            created_at: '2024-01-10'
        },
        { 
            id: 5, 
            name: 'Panadería', 
            description: 'Pan, pasteles, galletas artesanales', 
            icon: '🍞', 
            image_url: null,
            order: 5,
            products_count: 8, 
            is_active: true,
            created_at: '2024-01-15'
        }
    ];
    
    // ============================================
    // INICIALIZACIÓN
    // ============================================
    function init() {
        console.log('📁 Módulo de Categorías inicializado');
        
        initDataTable();
        initFormHandlers();
        loadCategories();
    }
    
    // Exportar para llamar desde HTML
    window.initCategoriesModule = init;
    
    // ============================================
    // DATATABLE
    // ============================================
    function initDataTable() {
        categoriesTable = $('#categoriesTable').DataTable({
            dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>',
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 10,
            order: [[4, 'asc']], // Ordenar por columna "Orden"
            columnDefs: [
                { orderable: false, className: 'text-center', targets: -1 } // Columna de acciones no ordenable
            ]
        });
    }
    
    function loadCategories() {
        categoriesTable.clear();
        
        mockCategories.forEach(category => {
            const row = createCategoryRow(category);
            categoriesTable.row.add(row);
        });
        
        categoriesTable.draw();
    }
    
    function createCategoryRow(category) {
        const statusBadge = category.is_active 
            ? '<span class="badge badge-success">Activa</span>'
            : '<span class="badge badge-secondary">Inactiva</span>';
        
        const icon = category.icon || '📁';
        
        return [
            `<div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center text-2xl flex-shrink-0">
                    ${icon}
                </div>
                <div>
                    <div class="font-semibold text-brand-dark">${category.name}</div>
                    <div class="text-sm text-brand-gray">${category.description || 'Sin descripción'}</div>
                </div>
            </div>`,
            `<span class="text-brand-dark font-medium">${category.products_count}</span>`,
            statusBadge,
            `<span class="text-brand-dark">${MinimarketApp.utils.formatDate(category.created_at)}</span>`,
            `<span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand-light text-brand-dark font-bold">${category.order}</span>`,
            `<div class="action-icons">
                <button class="action-icon action-icon-edit edit-category" data-id="${category.id}" title="Editar">
                    <i class="ph ph-pencil-simple text-lg"></i>
                </button>
                <button class="action-icon action-icon-delete delete-category" data-id="${category.id}" title="Eliminar">
                    <i class="ph ph-trash text-lg"></i>
                </button>
            </div>`
        ];
    }
    
    // ============================================
    // MODAL
    // ============================================
    function openCategoryModal(categoryId = null) {
        currentEditingId = categoryId;
        
        if (categoryId) {
            // Modo edición
            const category = mockCategories.find(c => c.id === categoryId);
            if (!category) return;
            
            $('#modalTitle').text('Editar Categoría');
            $('#categoryName').val(category.name);
            $('#categoryDescription').val(category.description || '');
            $('#categoryIcon').val(category.icon || '');
            $('#categoryOrder').val(category.order);
            $('#categoryActive').prop('checked', category.is_active);
            
            // Mostrar imagen si existe
            if (category.image_url) {
                $('#imagePreview').addClass('has-image').html(`
                    <img src="${category.image_url}" alt="Preview" class="max-h-32 rounded-lg">
                    <button type="button" class="remove-image">
                        <i class="ph-bold ph-x"></i>
                    </button>
                `);
            }
        } else {
            // Modo creación
            $('#modalTitle').text('Nueva Categoría');
            $('#categoryForm')[0].reset();
            
            // Auto-calcular siguiente orden
            const maxOrder = mockCategories.length > 0 
                ? Math.max(...mockCategories.map(c => c.order)) 
                : 0;
            $('#categoryOrder').val(maxOrder + 1);
            $('#categoryActive').prop('checked', true);
            
            // Limpiar preview
            $('#imagePreview').removeClass('has-image').html(`
                <i class="ph-duotone ph-image text-6xl text-brand-gray/30"></i>
                <p class="text-sm text-brand-gray">Arrastra una imagen o haz clic para seleccionar</p>
            `);
        }
        
        $('#categoryModal').removeClass('hidden').addClass('fade-in');
        setTimeout(() => $('#categoryName').focus(), 300);
    }
    
    function closeCategoryModal() {
        $('#categoryModal').addClass('hidden');
        currentEditingId = null;
    }
    
    // ============================================
    // FORMULARIO
    // ============================================
    function initFormHandlers() {
        // Botón nuevo
        $('#btnNewCategory').on('click', () => openCategoryModal());
        
        // Botones cerrar
        $('#btnCloseModal, #btnCancelModal').on('click', closeCategoryModal);
        
        // Botones editar/eliminar (delegación de eventos)
        $('#categoriesTable').on('click', '.edit-category', function() {
            const id = parseInt($(this).data('id'));
            openCategoryModal(id);
        });
        
        $('#categoriesTable').on('click', '.delete-category', async function() {
            const id = parseInt($(this).data('id'));
            await deleteCategory(id);
        });
        
        // Submit formulario
        $('#categoryForm').on('submit', handleFormSubmit);
        
        // Upload de imagen
        $('#categoryImage').on('change', handleImageUpload);
        
        // Click en preview para abrir selector
        $('#imagePreview').on('click', function() {
            if (!$(this).hasClass('has-image')) {
                $('#categoryImage').click();
            }
        });
        
        // Remover imagen
        $('#imagePreview').on('click', '.remove-image', function(e) {
            e.stopPropagation();
            $('#categoryImage').val('');
            $('#imagePreview').removeClass('has-image').html(`
                <i class="ph-duotone ph-image text-6xl text-brand-gray/30"></i>
                <p class="text-sm text-brand-gray">Arrastra una imagen o haz clic para seleccionar</p>
            `);
        });
        
        // Botones de exportación
        $('#btnExportExcel').on('click', exportToExcel);
        $('#btnExportPDF').on('click', exportToPDF);
        
        // Botones de filtros
        $('#btnApplyFilters').on('click', applyFilters);
        $('#btnClearFilters').on('click', clearFilters);
    }
    
    async function handleFormSubmit(e) {
        e.preventDefault();
        
        const data = {
            name: $('#categoryName').val().trim(),
            description: $('#categoryDescription').val().trim(),
            icon: $('#categoryIcon').val().trim(),
            order: parseInt($('#categoryOrder').val()),
            is_active: $('#categoryActive').is(':checked')
        };
        
        // Validaciones
        if (!data.name) {
            MinimarketApp.ui.showToast('El nombre es requerido', 'warning');
            $('#categoryName').focus();
            return;
        }
        
        // Verificar nombre único
        const existingCategory = mockCategories.find(c => 
            c.name.toLowerCase() === data.name.toLowerCase() && 
            c.id !== currentEditingId
        );
        
        if (existingCategory) {
            MinimarketApp.ui.showToast('Ya existe una categoría con ese nombre', 'warning');
            $('#categoryName').focus();
            return;
        }
        
        try {
            if (currentEditingId) {
                // Actualizar
                updateMockCategory(currentEditingId, data);
                MinimarketApp.ui.showToast('Categoría actualizada correctamente', 'success');
            } else {
                // Crear
                createMockCategory(data);
                MinimarketApp.ui.showToast('Categoría creada correctamente', 'success');
            }
            
            closeCategoryModal();
            loadCategories();
            
        } catch (error) {
            console.error('Error al guardar:', error);
            MinimarketApp.ui.showToast('Error al guardar la categoría', 'danger');
        }
    }
    
    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // Validar tipo
        if (!file.type.startsWith('image/')) {
            MinimarketApp.ui.showToast('Solo se permiten imágenes', 'warning');
            return;
        }
        
        // Validar tamaño (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            MinimarketApp.ui.showToast('La imagen no debe superar 2MB', 'warning');
            return;
        }
        
        // Preview
        const reader = new FileReader();
        reader.onload = function(e) {
            $('#imagePreview').addClass('has-image').html(`
                <img src="${e.target.result}" alt="Preview" class="max-h-32 rounded-lg">
                <button type="button" class="remove-image">
                    <i class="ph-bold ph-x"></i>
                </button>
            `);
        };
        reader.readAsDataURL(file);
    }
    
    async function deleteCategory(categoryId) {
        const category = mockCategories.find(c => c.id === categoryId);
        if (!category) return;
        
        const confirmed = await MinimarketApp.ui.confirmAction(
            `¿Eliminar "${category.name}"?`,
            category.products_count > 0 
                ? `Tiene ${category.products_count} productos asociados que quedarán sin categoría`
                : 'Esta acción no se puede deshacer',
            'Sí, eliminar'
        );
        
        if (!confirmed) return;
        
        try {
            deleteMockCategory(categoryId);
            MinimarketApp.ui.showToast('Categoría eliminada correctamente', 'success');
            loadCategories();
        } catch (error) {
            console.error('Error al eliminar:', error);
            MinimarketApp.ui.showToast('Error al eliminar la categoría', 'danger');
        }
    }
    
    // ============================================
    // EXPORTAR
    // ============================================
    function exportToExcel() {
        if (mockCategories.length === 0) {
            MinimarketApp.ui.showToast('No hay categorías para exportar', 'warning');
            return;
        }
        
        // Preparar datos para Excel
        const excelData = mockCategories.map(category => ({
            'ID': category.id,
            'Nombre': category.name,
            'Descripción': category.description || '-',
            'Icono': category.icon || '-',
            'Orden': category.order,
            'Productos': category.products_count,
            'Estado': category.is_active ? 'Activa' : 'Inactiva',
            'Fecha Creación': ExportManager.formatDate(category.created_at)
        }));
        
        // Resumen
        const totalActivas = mockCategories.filter(c => c.is_active).length;
        const totalProductos = mockCategories.reduce((sum, c) => sum + c.products_count, 0);
        
        const summary = {
            'Total Categorías': mockCategories.length,
            'Categorías Activas': totalActivas,
            'Categorías Inactivas': mockCategories.length - totalActivas,
            'Total Productos': totalProductos,
            'Fecha de exportación': ExportManager.formatDate(new Date(), true)
        };
        
        // Exportar usando ExportManager
        ExportManager.toExcel({
            data: excelData,
            fileName: 'Categorias',
            sheetName: 'Categorías',
            summary: summary,
            columnWidths: [
                { wch: 8 },   // ID
                { wch: 25 },  // Nombre
                { wch: 40 },  // Descripción
                { wch: 15 },  // Icono
                { wch: 10 },  // Orden
                { wch: 12 },  // Productos
                { wch: 12 },  // Estado
                { wch: 18 }   // Fecha Creación
            ],
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Exportado ${result.rows} categorías a ${result.fileName}`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'danger');
            }
        });
    }
    
    function exportToPDF() {
        if (mockCategories.length === 0) {
            MinimarketApp.ui.showToast('No hay categorías para exportar', 'warning');
            return;
        }
        
        // Preparar headers
        const headers = ['ID', 'Nombre', 'Descripción', 'Orden', 'Productos', 'Estado'];
        
        // Preparar datos
        const pdfData = mockCategories.map(category => [
            category.id,
            category.name,
            ExportManager.truncate(category.description || '-', 40),
            category.order,
            category.products_count,
            category.is_active ? 'Activa' : 'Inactiva'
        ]);
        
        // KPIs
        const totalActivas = mockCategories.filter(c => c.is_active).length;
        const totalProductos = mockCategories.reduce((sum, c) => sum + c.products_count, 0);
        
        const kpis = {
            'Total': mockCategories.length,
            'Activas': totalActivas,
            'Productos': totalProductos
        };
        
        // Resumen
        const summary = {
            'Total Categorías': mockCategories.length,
            'Categorías Activas': totalActivas,
            'Categorías Inactivas': mockCategories.length - totalActivas,
            'Total Productos': totalProductos
        };
        
        // Estilos de columnas
        const columnStyles = {
            0: { cellWidth: 15, halign: 'center' },   // ID
            1: { cellWidth: 50, halign: 'left' },     // Nombre
            2: { cellWidth: 80, halign: 'left' },     // Descripción
            3: { cellWidth: 20, halign: 'center' },   // Orden
            4: { cellWidth: 25, halign: 'center' },   // Productos
            5: { cellWidth: 25, halign: 'center' }    // Estado
        };
        
        // Exportar usando ExportManager
        ExportManager.toPDF({
            data: pdfData,
            headers: headers,
            title: 'Listado de Categorías',
            fileName: 'Categorias',
            orientation: 'landscape',
            kpis: kpis,
            summary: summary,
            columnStyles: columnStyles,
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Generado PDF con ${result.rows} categorías`, 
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
    function createMockCategory(data) {
        const newId = mockCategories.length > 0 
            ? Math.max(...mockCategories.map(c => c.id)) + 1 
            : 1;
        
        const newCategory = {
            id: newId,
            ...data,
            products_count: 0,
            image_url: null,
            created_at: new Date().toISOString().split('T')[0]
        };
        
        mockCategories.push(newCategory);
        return newCategory;
    }
    
    function updateMockCategory(id, data) {
        const index = mockCategories.findIndex(c => c.id === id);
        if (index !== -1) {
            mockCategories[index] = {
                ...mockCategories[index],
                ...data
            };
        }
    }
    
    function deleteMockCategory(id) {
        const index = mockCategories.findIndex(c => c.id === id);
        if (index !== -1) {
            mockCategories.splice(index, 1);
        }
    }
    
    // ============================================
    // FUNCIÓN PARA OBTENER CATEGORÍAS (usada por otros módulos)
    // ============================================
    window.getAllCategories = function() {
        return mockCategories.filter(c => c.is_active);
    };

    // ============================================
    // FILTROS
    // ============================================
    
    function applyFilters() {
        const statusFilter = $('#filterStatus').val();
        const productCountFilter = $('#filterProductCount').val();
        const dateFromFilter = $('#filterDateFrom').val();
        const dateToFilter = $('#filterDateTo').val();

        // Limpiar filtros personalizados anteriores
        $.fn.dataTable.ext.search = [];

        // Aplicar filtro personalizado
        $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
            const row = categoriesTable.row(dataIndex).data();
            if (!row) return true;

            // Obtener datos de la categoría desde mockCategories
            const categoryId = $(categoriesTable.row(dataIndex).node()).attr('data-id');
            const category = mockCategories.find(c => c.id == categoryId);
            if (!category) return true;

            // Filtro por estado
            if (statusFilter) {
                if (statusFilter === 'active' && !category.is_active) return false;
                if (statusFilter === 'inactive' && category.is_active) return false;
            }

            // Filtro por cantidad de productos
            if (productCountFilter) {
                const count = category.products_count || 0;
                if (productCountFilter === '0' && count > 0) return false;
                if (productCountFilter === '1-10' && (count < 1 || count > 10)) return false;
                if (productCountFilter === '11-50' && (count < 11 || count > 50)) return false;
                if (productCountFilter === '50+' && count <= 50) return false;
            }

            // Filtro por fecha desde
            if (dateFromFilter && category.created_at) {
                if (new Date(category.created_at) < new Date(dateFromFilter)) return false;
            }

            // Filtro por fecha hasta
            if (dateToFilter && category.created_at) {
                if (new Date(category.created_at) > new Date(dateToFilter)) return false;
            }

            return true;
        });

        categoriesTable.draw();

        MinimarketApp.ui.showToast('Filtros aplicados', 'info');
    }

    function clearFilters() {
        $('#filterStatus').val('');
        $('#filterProductCount').val('');
        $('#filterDateFrom').val('');
        $('#filterDateTo').val('');
        
        // Limpiar filtros personalizados
        $.fn.dataTable.ext.search = [];
        
        categoriesTable.search('').columns().search('').draw();
        
        MinimarketApp.ui.showToast('Filtros limpiados', 'info');
    }
    
})();
