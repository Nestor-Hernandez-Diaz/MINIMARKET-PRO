/**
 * ═══════════════════════════════════════════════════════════════════════════
 * MINIMARKET PRO - Módulo de Unidades de Medida
 * ═══════════════════════════════════════════════════════════════════════════
 * Gestión completa de unidades de medida (códigos SUNAT)
 * 
 * Funcionalidades:
 * - CRUD completo de unidades
 * - Integración con códigos SUNAT
 * - Exportación a Excel y PDF
 * - Validación de uso en productos
 * ═══════════════════════════════════════════════════════════════════════════
 */

// Esperar a que jQuery esté disponible antes de ejecutar el módulo
(function waitForjQuery() {
    if (typeof jQuery === 'undefined') {
        setTimeout(waitForjQuery, 50);
        return;
    }
    
    // jQuery está disponible, inicializar el módulo
    initializeUnitsModule();
})();

function initializeUnitsModule() {
    'use strict';
    
    // Alias local de jQuery para evitar conflictos
    const $ = jQuery;

// ═══════════════════════════════════════════════════════════════════════════
// DATOS DE EJEMPLO (Catálogo SUNAT)
// ═══════════════════════════════════════════════════════════════════════════
let UNITS_DATA = [
    { id: 1, code: 'NIU', name: 'Unidad (Bienes)', symbol: 'Und', type: 'cantidad', factor: 1, products: 45, active: true, description: 'Unidad estándar para bienes contables' },
    { id: 2, code: 'KGM', name: 'Kilogramo', symbol: 'Kg', type: 'peso', factor: 1000, products: 12, active: true, description: 'Unidad de masa del sistema internacional' },
    { id: 3, code: 'GRM', name: 'Gramo', symbol: 'g', type: 'peso', factor: 1, products: 8, active: true, description: 'Unidad básica de masa' },
    { id: 4, code: 'LTR', name: 'Litro', symbol: 'Lt', type: 'volumen', factor: 1000, products: 15, active: true, description: 'Unidad de volumen para líquidos' },
    { id: 5, code: 'MLT', name: 'Mililitro', symbol: 'ml', type: 'volumen', factor: 1, products: 6, active: true, description: 'Milésima parte del litro' },
    { id: 6, code: 'MTR', name: 'Metro', symbol: 'm', type: 'longitud', factor: 100, products: 3, active: true, description: 'Unidad de longitud del SI' },
    { id: 7, code: 'CMT', name: 'Centímetro', symbol: 'cm', type: 'longitud', factor: 1, products: 2, active: true, description: 'Centésima parte del metro' },
    { id: 8, code: 'BX', name: 'Caja', symbol: 'Caja', type: 'cantidad', factor: 1, products: 20, active: true, description: 'Unidad de empaque - caja' },
    { id: 9, code: 'DZN', name: 'Docena', symbol: 'Doc', type: 'cantidad', factor: 12, products: 5, active: true, description: 'Conjunto de 12 unidades' },
    { id: 10, code: 'PK', name: 'Paquete', symbol: 'Paq', type: 'cantidad', factor: 1, products: 18, active: true, description: 'Unidad de empaque - paquete' },
    { id: 11, code: 'SET', name: 'Juego/Set', symbol: 'Set', type: 'cantidad', factor: 1, products: 0, active: false, description: 'Conjunto de artículos relacionados' },
    { id: 12, code: 'ZZ', name: 'Servicio', symbol: 'Serv', type: 'otro', factor: 1, products: 0, active: true, description: 'Unidad para servicios' },
];

// Variables globales del módulo
let unitsTable = null;
let currentUnit = null;
let deleteUnitId = null;

// ═══════════════════════════════════════════════════════════════════════════
// INICIALIZACIÓN DEL MÓDULO
// ═══════════════════════════════════════════════════════════════════════════
window.initUnitsModule = function() {
    console.log('✅ Módulo de Unidades de Medida inicializado');
    
    initDataTable();
    bindEvents();
    updateStats();
    loadTableData();
};

// ═══════════════════════════════════════════════════════════════════════════
// DATATABLE
// ═══════════════════════════════════════════════════════════════════════════
function initDataTable() {
    unitsTable = $('#unitsTable').DataTable({
        language: {
            url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json',
            search: "",
            searchPlaceholder: "Buscar unidad...",
            lengthMenu: "Mostrar _MENU_ registros",
            info: "Mostrando _START_ a _END_ de _TOTAL_ unidades",
            infoEmpty: "No hay unidades registradas",
            infoFiltered: "(filtrado de _MAX_ total)",
            paginate: {
                first: "Primero",
                last: "Último",
                next: "Siguiente",
                previous: "Anterior"
            },
            zeroRecords: "No se encontraron unidades",
            emptyTable: "No hay unidades de medida registradas"
        },
        order: [[0, 'asc']],
        pageLength: 10,
        responsive: true,
        dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>',
        columnDefs: [
            { targets: [4], className: 'text-center' },
            { targets: [5], className: 'text-center' },
            { targets: [6], className: 'text-center', orderable: false }
        ]
    });
}

function loadTableData() {
    unitsTable.clear();
    
    UNITS_DATA.forEach(unit => {
        unitsTable.row.add([
            renderCodeBadge(unit.code),
            `<div>
                <p class="font-semibold text-brand-dark">${unit.name}</p>
                <p class="text-xs text-brand-gray">${unit.description || ''}</p>
            </div>`,
            `<span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">${unit.symbol}</span>`,
            renderTypeBadge(unit.type),
            renderProductsCount(unit.products),
            renderStatusBadge(unit.active),
            renderActions(unit)
        ]);
    });
    
    unitsTable.draw();
}

// ═══════════════════════════════════════════════════════════════════════════
// RENDERIZADO DE CELDAS
// ═══════════════════════════════════════════════════════════════════════════
function renderCodeBadge(code) {
    return `<span class="inline-flex items-center px-3 py-1 rounded-lg bg-brand-primary/10 text-brand-primary font-bold text-sm">${code}</span>`;
}

function renderTypeBadge(type) {
    const types = {
        'cantidad': { label: 'Cantidad', color: 'bg-blue-100 text-blue-700' },
        'peso': { label: 'Peso', color: 'bg-amber-100 text-amber-700' },
        'volumen': { label: 'Volumen', color: 'bg-cyan-100 text-cyan-700' },
        'longitud': { label: 'Longitud', color: 'bg-purple-100 text-purple-700' },
        'area': { label: 'Área', color: 'bg-green-100 text-green-700' },
        'tiempo': { label: 'Tiempo', color: 'bg-orange-100 text-orange-700' },
        'otro': { label: 'Otro', color: 'bg-gray-100 text-gray-700' }
    };
    
    const config = types[type] || types['otro'];
    return `<span class="badge ${config.color}">${config.label}</span>`;
}

function renderProductsCount(count) {
    if (count === 0) {
        return `<span class="text-brand-gray text-sm">Sin usar</span>`;
    }
    return `<span class="inline-flex items-center gap-1 text-sm font-medium text-brand-dark">
        <i class="ph-fill ph-package text-brand-primary"></i>
        ${count}
    </span>`;
}

function renderStatusBadge(active) {
    if (active) {
        return `<span class="badge badge-success">
            <i class="ph-fill ph-check-circle"></i>
            Activa
        </span>`;
    }
    return `<span class="badge badge-secondary">
        <i class="ph-fill ph-minus-circle"></i>
        Inactiva
    </span>`;
}

function renderActions(unit) {
    const deleteDisabled = unit.products > 0 ? 'opacity-50 cursor-not-allowed' : '';
    const deleteTitle = unit.products > 0 ? 'No se puede eliminar: tiene productos asociados' : 'Eliminar unidad';
    
    return `
        <div class="action-icons">
            <button onclick="viewUnit(${unit.id})" class="action-icon action-icon-view" title="Ver detalles">
                <i class="ph ph-eye text-lg"></i>
            </button>
            <button onclick="editUnit(${unit.id})" class="action-icon action-icon-edit" title="Editar unidad">
                <i class="ph ph-pencil-simple text-lg"></i>
            </button>
            <button onclick="confirmDelete(${unit.id})" class="action-icon action-icon-delete ${deleteDisabled}" title="${deleteTitle}" ${unit.products > 0 ? 'disabled' : ''}>
                <i class="ph ph-trash text-lg"></i>
            </button>
        </div>
    `;
}

// ═══════════════════════════════════════════════════════════════════════════
// EVENTOS
// ═══════════════════════════════════════════════════════════════════════════
function bindEvents() {
    // Botón Nueva Unidad
    $('#btnNewUnit').on('click', () => openModal());
    
    // Cerrar Modal
    $('#btnCloseModal, #btnCancelModal').on('click', () => closeModal());
    
    // Cerrar modal de eliminación
    $('#btnCancelDelete').on('click', () => closeDeleteModal());
    
    // Confirmar eliminación
    $('#btnConfirmDelete').on('click', () => deleteUnit());
    
    // Submit del formulario
    $('#unitForm').on('submit', (e) => {
        e.preventDefault();
        saveUnit();
    });
    
    // Cerrar modales con Escape
    $(document).on('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
            closeDeleteModal();
        }
    });
    
    // Cerrar modal al hacer clic fuera
    $('#unitModal, #deleteModal').on('click', function(e) {
        if (e.target === this) {
            closeModal();
            closeDeleteModal();
        }
    });
    
    // Convertir código a mayúsculas
    $('#unitCode').on('input', function() {
        this.value = this.value.toUpperCase();
    });
    
    // Exportar Excel
    $('#btnExportExcel').on('click', exportToExcel);
    
    // Exportar PDF
    $('#btnExportPDF').on('click', exportToPDF);
    
    // Botones de filtros
    $('#btnApplyFilters').on('click', applyFilters);
    $('#btnClearFilters').on('click', clearFilters);
}

// ═══════════════════════════════════════════════════════════════════════════
// CRUD OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════
function openModal(unit = null) {
    currentUnit = unit;
    
    if (unit) {
        $('#modalTitle').text('Editar Unidad de Medida');
        $('#unitCode').val(unit.code);
        $('#unitSymbol').val(unit.symbol);
        $('#unitName').val(unit.name);
        $('#unitDescription').val(unit.description || '');
        $('#unitType').val(unit.type);
        $('#unitFactor').val(unit.factor);
        $('#unitActive').prop('checked', unit.active);
    } else {
        $('#modalTitle').text('Nueva Unidad de Medida');
        $('#unitForm')[0].reset();
        $('#unitActive').prop('checked', true);
    }
    
    $('#unitModal').removeClass('hidden').addClass('flex');
    $('#unitCode').focus();
}

function closeModal() {
    $('#unitModal').addClass('hidden').removeClass('flex');
    currentUnit = null;
    $('#unitForm')[0].reset();
}

function saveUnit() {
    const unitData = {
        code: $('#unitCode').val().trim().toUpperCase(),
        symbol: $('#unitSymbol').val().trim(),
        name: $('#unitName').val().trim(),
        description: $('#unitDescription').val().trim(),
        type: $('#unitType').val(),
        factor: parseFloat($('#unitFactor').val()) || 1,
        active: $('#unitActive').is(':checked')
    };
    
    // Validaciones
    if (!unitData.code || unitData.code.length < 2) {
        showToast('error', 'El código SUNAT debe tener al menos 2 caracteres');
        return;
    }
    
    if (!unitData.symbol) {
        showToast('error', 'El símbolo es obligatorio');
        return;
    }
    
    if (!unitData.name) {
        showToast('error', 'El nombre es obligatorio');
        return;
    }
    
    if (!unitData.type) {
        showToast('error', 'Selecciona un tipo de unidad');
        return;
    }
    
    // Verificar código duplicado
    const existingUnit = UNITS_DATA.find(u => 
        u.code === unitData.code && (!currentUnit || u.id !== currentUnit.id)
    );
    
    if (existingUnit) {
        showToast('error', `Ya existe una unidad con el código ${unitData.code}`);
        return;
    }
    
    if (currentUnit) {
        // Editar
        const index = UNITS_DATA.findIndex(u => u.id === currentUnit.id);
        if (index !== -1) {
            UNITS_DATA[index] = { ...UNITS_DATA[index], ...unitData };
        }
        showToast('success', 'Unidad actualizada correctamente');
    } else {
        // Crear
        const newId = Math.max(...UNITS_DATA.map(u => u.id)) + 1;
        UNITS_DATA.push({
            id: newId,
            ...unitData,
            products: 0
        });
        showToast('success', 'Unidad creada correctamente');
    }
    
    closeModal();
    loadTableData();
    updateStats();
}

function viewUnit(id) {
    const unit = UNITS_DATA.find(u => u.id === id);
    if (!unit) return;
    
    Swal.fire({
        title: unit.name,
        html: `
            <div class="text-left space-y-3">
                <div class="flex justify-between py-2 border-b">
                    <span class="text-gray-500">Código SUNAT:</span>
                    <span class="font-bold text-brand-primary">${unit.code}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                    <span class="text-gray-500">Símbolo:</span>
                    <span class="font-mono bg-gray-100 px-2 py-1 rounded">${unit.symbol}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                    <span class="text-gray-500">Tipo:</span>
                    <span>${unit.type}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                    <span class="text-gray-500">Factor:</span>
                    <span>${unit.factor}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                    <span class="text-gray-500">Productos:</span>
                    <span>${unit.products}</span>
                </div>
                <div class="flex justify-between py-2 border-b">
                    <span class="text-gray-500">Estado:</span>
                    <span class="${unit.active ? 'text-green-600' : 'text-gray-500'}">${unit.active ? 'Activa' : 'Inactiva'}</span>
                </div>
                ${unit.description ? `<div class="py-2"><span class="text-gray-500">Descripción:</span><p class="mt-1">${unit.description}</p></div>` : ''}
            </div>
        `,
        showCloseButton: true,
        showConfirmButton: false,
        customClass: {
            popup: 'rounded-2xl'
        }
    });
}

function editUnit(id) {
    const unit = UNITS_DATA.find(u => u.id === id);
    if (unit) {
        openModal(unit);
    }
}

function confirmDelete(id) {
    const unit = UNITS_DATA.find(u => u.id === id);
    if (!unit) return;
    
    if (unit.products > 0) {
        showToast('warning', `No se puede eliminar: ${unit.products} producto(s) usan esta unidad`);
        return;
    }
    
    deleteUnitId = id;
    $('#deleteMessage').text(`¿Estás seguro de eliminar la unidad "${unit.name}" (${unit.code})?`);
    $('#deleteWarning').text('Esta acción no se puede deshacer.');
    $('#deleteModal').removeClass('hidden').addClass('flex');
}

function closeDeleteModal() {
    $('#deleteModal').addClass('hidden').removeClass('flex');
    deleteUnitId = null;
}

function deleteUnit() {
    if (!deleteUnitId) return;
    
    const index = UNITS_DATA.findIndex(u => u.id === deleteUnitId);
    if (index !== -1) {
        UNITS_DATA.splice(index, 1);
        showToast('success', 'Unidad eliminada correctamente');
        loadTableData();
        updateStats();
    }
    
    closeDeleteModal();
}

// ═══════════════════════════════════════════════════════════════════════════
// ESTADÍSTICAS
// ═══════════════════════════════════════════════════════════════════════════
function updateStats() {
    const total = UNITS_DATA.length;
    const active = UNITS_DATA.filter(u => u.active).length;
    const used = UNITS_DATA.filter(u => u.products > 0).length;
    
    $('#totalUnits').text(total);
    $('#activeUnits').text(active);
    $('#usedUnits').text(used);
    $('#sunatCodes').text(total);
}

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTACIÓN (usando ExportManager estándar del proyecto)
// ═══════════════════════════════════════════════════════════════════════════
function exportToExcel() {
    if (UNITS_DATA.length === 0) {
        showToast('warning', 'No hay unidades para exportar');
        return;
    }
    
    // Preparar datos para Excel
    const excelData = UNITS_DATA.map(unit => ({
        'Código SUNAT': unit.code,
        'Nombre': unit.name,
        'Símbolo': unit.symbol,
        'Tipo': capitalizeFirst(unit.type),
        'Factor': unit.factor,
        'Productos': unit.products,
        'Estado': unit.active ? 'Activa' : 'Inactiva',
        'Descripción': unit.description || '-'
    }));
    
    // Resumen
    const totalActivas = UNITS_DATA.filter(u => u.active).length;
    const totalEnUso = UNITS_DATA.filter(u => u.products > 0).length;
    
    const summary = {
        'Total Unidades': UNITS_DATA.length,
        'Unidades Activas': totalActivas,
        'Unidades Inactivas': UNITS_DATA.length - totalActivas,
        'Unidades en Uso': totalEnUso,
        'Fecha de exportación': ExportManager.formatDate(new Date(), true)
    };
    
    // Anchos de columnas
    const columnWidths = [
        { wch: 15 },  // Código SUNAT
        { wch: 25 },  // Nombre
        { wch: 10 },  // Símbolo
        { wch: 12 },  // Tipo
        { wch: 10 },  // Factor
        { wch: 12 },  // Productos
        { wch: 10 },  // Estado
        { wch: 35 }   // Descripción
    ];
    
    // Exportar usando ExportManager
    ExportManager.toExcel({
        data: excelData,
        fileName: 'Unidades_Medida',
        sheetName: 'Unidades de Medida',
        summary: summary,
        columnWidths: columnWidths,
        onSuccess: (result) => {
            showToast('success', `Excel generado con ${result.rows} unidades`);
        },
        onError: (error) => {
            showToast('error', `Error: ${error}`);
        }
    });
}

function exportToPDF() {
    if (UNITS_DATA.length === 0) {
        showToast('warning', 'No hay unidades para exportar');
        return;
    }
    
    // Preparar headers
    const headers = ['Código', 'Nombre', 'Símbolo', 'Tipo', 'Productos', 'Estado'];
    
    // Preparar datos para la tabla
    const pdfData = UNITS_DATA.map(unit => [
        unit.code,
        unit.name,
        unit.symbol,
        capitalizeFirst(unit.type),
        unit.products.toString(),
        unit.active ? 'Activa' : 'Inactiva'
    ]);
    
    // KPIs para el header
    const totalActivas = UNITS_DATA.filter(u => u.active).length;
    const totalEnUso = UNITS_DATA.filter(u => u.products > 0).length;
    
    const kpis = {
        'Total': UNITS_DATA.length,
        'Activas': totalActivas,
        'En Uso': totalEnUso
    };
    
    // Resumen para el footer
    const summary = {
        'Total Unidades de Medida': UNITS_DATA.length,
        'Unidades Activas': totalActivas,
        'Unidades Inactivas': UNITS_DATA.length - totalActivas,
        'Unidades Asignadas a Productos': totalEnUso
    };
    
    // Estilos de columnas
    const columnStyles = {
        0: { cellWidth: 25, halign: 'center' },   // Código
        1: { cellWidth: 60, halign: 'left' },     // Nombre
        2: { cellWidth: 25, halign: 'center' },   // Símbolo
        3: { cellWidth: 30, halign: 'center' },   // Tipo
        4: { cellWidth: 25, halign: 'center' },   // Productos
        5: { cellWidth: 25, halign: 'center' }    // Estado
    };
    
    // Exportar usando ExportManager
    ExportManager.toPDF({
        data: pdfData,
        headers: headers,
        title: 'Catálogo de Unidades de Medida (SUNAT)',
        fileName: 'Unidades_Medida',
        orientation: 'landscape',
        kpis: kpis,
        summary: summary,
        columnStyles: columnStyles,
        onSuccess: (result) => {
            showToast('success', `PDF generado con ${result.rows} unidades`);
        },
        onError: (error) => {
            showToast('error', `Error: ${error}`);
        }
    });
}

// Helper para capitalizar primera letra
function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ═══════════════════════════════════════════════════════════════════════════
// UTILIDADES
// ═══════════════════════════════════════════════════════════════════════════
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

// Exponer funciones globalmente
window.viewUnit = viewUnit;
window.editUnit = editUnit;

// ═══════════════════════════════════════════════════════════════════════════
// FILTROS
// ═══════════════════════════════════════════════════════════════════════════

function applyFilters() {
    const typeFilter = $('#filterType').val();
    const statusFilter = $('#filterStatus').val();
    const sunatCodeFilter = $('#filterSunatCode').val();
    const productUsageFilter = $('#filterProductUsage').val();

    // Limpiar filtros personalizados anteriores
    $.fn.dataTable.ext.search = [];

    // Aplicar filtro personalizado
    $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
        const row = unitsTable.row(dataIndex).data();
        if (!row) return true;

        // Obtener datos de la unidad desde mockUnits
        const unitId = $(unitsTable.row(dataIndex).node()).attr('data-id');
        const unit = mockUnits.find(u => u.id == unitId);
        if (!unit) return true;

        // Filtro por tipo
        if (typeFilter && unit.type.toLowerCase() !== typeFilter.toLowerCase()) {
            return false;
        }

        // Filtro por estado
        if (statusFilter) {
            if (statusFilter === 'active' && !unit.is_active) return false;
            if (statusFilter === 'inactive' && unit.is_active) return false;
        }

        // Filtro por código SUNAT
        if (sunatCodeFilter && !unit.sunat_code.toLowerCase().includes(sunatCodeFilter.toLowerCase())) {
            return false;
        }

        // Filtro por uso en productos
        if (productUsageFilter) {
            const hasProducts = unit.products_count > 0;
            if (productUsageFilter === 'used' && !hasProducts) return false;
            if (productUsageFilter === 'unused' && hasProducts) return false;
        }

        return true;
    });

    unitsTable.draw();

    MinimarketApp.ui.showToast('Filtros aplicados', 'info');
}

function clearFilters() {
    $('#filterType').val('');
    $('#filterStatus').val('');
    $('#filterSunatCode').val('');
    $('#filterProductUsage').val('');
    
    // Limpiar filtros personalizados
    $.fn.dataTable.ext.search = [];
    
    unitsTable.search('').columns().search('').draw();
    
    MinimarketApp.ui.showToast('Filtros limpiados', 'info');
}
window.confirmDelete = confirmDelete;

} // Fin de initializeUnitsModule
