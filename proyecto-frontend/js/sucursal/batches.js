/**
 * MINIMARKET PRO - Gestión de Lotes y Vencimientos
 * Archivo: batches.js
 * Descripción: Control de lotes, alertas de vencimiento, FEFO, ajustes de stock
 */

(function() {
    'use strict';

    // Evitar conflictos con $ de app.js
    const $ = jQuery;

    // ============================================
    // VARIABLES GLOBALES
    // ============================================
    
    let batchesTable;
    let currentBatchId = null;
    let currentActionBatchId = null;
    
    // Mock data: Lotes de ejemplo (Fecha actual: 22 nov 2025)
    let batches = [
        {
            id: 1,
            code: 'LOT-2025-001',
            productId: 1,
            productName: 'Leche Gloria Entera 1L',
            categoryId: 4,
            categoryName: 'Lácteos',
            quantity: 48,
            initialQuantity: 60,
            manufactureDate: '2025-11-15',
            expiryDate: '2025-11-26', // Vence en 4 días - CRÍTICO
            supplier: 'Distribuidora del Sur',
            purchasePrice: 3.50,
            notes: 'Lote de reposición semanal - PRIORIDAD FEFO',
            status: 'active',
            createdAt: '2025-11-16T08:30:00'
        },
        {
            id: 2,
            code: 'LOT-2025-002',
            productId: 2,
            productName: 'Yogurt Laive Fresa 1kg',
            categoryId: 4,
            categoryName: 'Lácteos',
            quantity: 24,
            initialQuantity: 30,
            manufactureDate: '2025-11-18',
            expiryDate: '2025-11-28', // Vence en 6 días - CRÍTICO
            supplier: 'Lácteos Unidos SAC',
            purchasePrice: 8.90,
            notes: 'Rotar urgente',
            status: 'active',
            createdAt: '2025-11-19T14:20:00'
        },
        {
            id: 3,
            code: 'LOT-2025-003',
            productId: 3,
            productName: 'Pan Integral Bimbo 500g',
            categoryId: 5,
            categoryName: 'Panadería',
            quantity: 0,
            initialQuantity: 40,
            manufactureDate: '2025-11-15',
            expiryDate: '2025-11-21', // VENCIDO (ayer)
            supplier: 'Bimbo Perú',
            purchasePrice: 4.20,
            notes: 'LOTE VENCIDO - Dar de baja',
            status: 'expired',
            createdAt: '2025-11-16T06:00:00'
        },
        {
            id: 4,
            code: 'LOT-2025-004',
            productId: 4,
            productName: 'Mantequilla Gloria 200g',
            categoryId: 4,
            categoryName: 'Lácteos',
            quantity: 36,
            initialQuantity: 36,
            manufactureDate: '2025-11-10',
            expiryDate: '2026-02-10', // Vence en 80 días - NORMAL
            supplier: 'Distribuidora del Sur',
            purchasePrice: 6.80,
            notes: '',
            status: 'active',
            createdAt: '2025-11-12T10:15:00'
        },
        {
            id: 5,
            code: 'LOT-2025-005',
            productId: 5,
            productName: 'Queso Fresco Laive 500g',
            categoryId: 4,
            categoryName: 'Lácteos',
            quantity: 15,
            initialQuantity: 20,
            manufactureDate: '2025-11-20',
            expiryDate: '2025-12-02', // Vence en 10 días - ADVERTENCIA
            supplier: 'Lácteos Unidos SAC',
            purchasePrice: 12.50,
            notes: 'Producto premium',
            status: 'active',
            createdAt: '2025-11-20T09:00:00'
        },
        {
            id: 6,
            code: 'LOT-2025-006',
            productId: 6,
            productName: 'Jamón del País La Preferida 250g',
            categoryId: 6,
            categoryName: 'Embutidos',
            quantity: 18,
            initialQuantity: 25,
            manufactureDate: '2025-11-15',
            expiryDate: '2025-12-15', // Vence en 23 días - PRECAUCIÓN
            supplier: 'Embutidos Premium SAC',
            purchasePrice: 9.90,
            notes: '',
            status: 'active',
            createdAt: '2025-11-16T11:30:00'
        },
        {
            id: 7,
            code: 'LOT-2025-007',
            productId: 7,
            productName: 'Salchicha Braedt 1kg',
            categoryId: 6,
            categoryName: 'Embutidos',
            quantity: 22,
            initialQuantity: 30,
            manufactureDate: '2025-11-12',
            expiryDate: '2025-12-08', // Vence en 16 días - PRECAUCIÓN
            supplier: 'Embutidos Premium SAC',
            purchasePrice: 15.90,
            notes: '',
            status: 'active',
            createdAt: '2025-11-13T08:00:00'
        },
        {
            id: 8,
            code: 'LOT-2025-008',
            productId: 8,
            productName: 'Mortadela San Fernando 500g',
            categoryId: 6,
            categoryName: 'Embutidos',
            quantity: 0,
            initialQuantity: 20,
            manufactureDate: '2025-10-25',
            expiryDate: '2025-11-30', // Vence en 8 días pero SIN STOCK
            supplier: 'San Fernando',
            purchasePrice: 8.50,
            notes: 'Lote agotado - Dado de baja por merma',
            status: 'disposed',
            createdAt: '2025-10-26T10:00:00'
        }
    ];

    // ============================================
    // FUNCIONES AUXILIARES
    // ============================================

    /**
     * Calcula los días restantes hasta el vencimiento
     */
    function calculateDaysRemaining(expiryDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);
        const diff = expiry - today;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }

    /**
     * Obtiene el badge de estado según días restantes
     */
    function getExpiryBadge(daysRemaining, status) {
        if (status === 'expired') {
            return '<span class="badge badge-error">Vencido</span>';
        }
        if (status === 'disposed') {
            return '<span class="badge badge-secondary">Dado de Baja</span>';
        }
        
        if (daysRemaining <= 0) {
            return '<span class="badge badge-error">Vencido Hoy</span>';
        } else if (daysRemaining <= 7) {
            return `<span class="badge badge-error">Crítico (${daysRemaining}d)</span>`;
        } else if (daysRemaining <= 15) {
            return `<span class="badge badge-warning">Advertencia (${daysRemaining}d)</span>`;
        } else if (daysRemaining <= 30) {
            return `<span class="badge badge-info">Precaución (${daysRemaining}d)</span>`;
        } else {
            return `<span class="badge badge-success">Normal (${daysRemaining}d)</span>`;
        }
    }

    /**
     * Formatea fecha para display
     */
    function formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    /**
     * Actualiza contadores de alertas
     */
    function updateAlertCounters() {
        let critical = 0;
        let warning = 0;
        let caution = 0;

        batches.forEach(batch => {
            // Solo contar lotes activos con stock > 0
            if (batch.status !== 'active' || batch.quantity <= 0) return;
            
            const days = calculateDaysRemaining(batch.expiryDate);
            
            // Rangos exclusivos: cada lote solo cuenta en UNA categoría
            if (days > 0 && days <= 7) {
                critical++;
            } else if (days > 7 && days <= 15) {
                warning++;
            } else if (days > 15 && days <= 30) {
                caution++;
            }
        });

        $('#count-critical').text(critical);
        $('#count-warning').text(warning);
        $('#count-caution').text(caution);
    }

    /**
     * Valida alerta de vencimiento en modal
     */
    function validateExpiryDate() {
        const expiryDate = $('#batchExpiry').val();
        if (!expiryDate) {
            $('#expiryAlert').addClass('hidden');
            return;
        }

        const days = calculateDaysRemaining(expiryDate);
        const alertDiv = $('#expiryAlert');
        
        if (days <= 0) {
            alertDiv.removeClass('hidden border-red-500 border-yellow-500 border-blue-500')
                    .addClass('border-red-500 bg-red-50');
            alertDiv.find('i').removeClass('text-red-600 text-yellow-600 text-blue-600')
                    .addClass('text-red-600');
            $('#alertTitle').text('⚠️ Fecha vencida');
            $('#alertMessage').text('Este lote ya está vencido. Verifica la fecha ingresada.');
        } else if (days <= 7) {
            alertDiv.removeClass('hidden border-red-500 border-yellow-500 border-blue-500')
                    .addClass('border-red-500 bg-red-50');
            alertDiv.find('i').removeClass('text-red-600 text-yellow-600 text-blue-600')
                    .addClass('text-red-600');
            $('#alertTitle').text('Alerta Crítica');
            $('#alertMessage').text(`Este lote vencerá en ${days} días. Prioriza su rotación según FEFO.`);
        } else if (days <= 15) {
            alertDiv.removeClass('hidden border-red-500 border-yellow-500 border-blue-500')
                    .addClass('border-yellow-500 bg-yellow-50');
            alertDiv.find('i').removeClass('text-red-600 text-yellow-600 text-blue-600')
                    .addClass('text-yellow-600');
            $('#alertTitle').text('Advertencia');
            $('#alertMessage').text(`Este lote vencerá en ${days} días. Monitorea su rotación.`);
        } else if (days <= 30) {
            alertDiv.removeClass('hidden border-red-500 border-yellow-500 border-blue-500')
                    .addClass('border-blue-500 bg-blue-50');
            alertDiv.find('i').removeClass('text-red-600 text-yellow-600 text-blue-600')
                    .addClass('text-blue-600');
            $('#alertTitle').text('Precaución');
            $('#alertMessage').text(`Este lote vencerá en ${days} días.`);
        } else {
            alertDiv.addClass('hidden');
        }
    }

    // ============================================
    // INICIALIZACIÓN DE DATATABLE
    // ============================================

    function initDataTable() {
        batchesTable = $('#batchesTable').DataTable({
            dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>',
            data: batches,
            columns: [
                { 
                    data: 'code',
                    render: function(data, type, row) {
                        return `
                            <div class="font-mono text-sm font-semibold text-brand-dark">
                                ${data}
                            </div>
                        `;
                    }
                },
                { 
                    data: 'productName',
                    render: function(data, type, row) {
                        return `
                            <div>
                                <div class="font-semibold text-brand-dark">${data}</div>
                                <div class="text-xs text-brand-gray">Stock: ${row.quantity} / ${row.initialQuantity}</div>
                            </div>
                        `;
                    }
                },
                { 
                    data: 'categoryName',
                    render: function(data) {
                        return `<span class="text-sm text-brand-gray">${data}</span>`;
                    }
                },
                { 
                    data: 'quantity',
                    render: function(data, type, row) {
                        const percentage = (data / row.initialQuantity * 100).toFixed(0);
                        let colorClass = 'bg-green-500';
                        if (percentage < 30) colorClass = 'bg-red-500';
                        else if (percentage < 50) colorClass = 'bg-yellow-500';
                        
                        return `
                            <div class="flex items-center gap-2">
                                <span class="font-bold text-brand-dark">${data}</span>
                                <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-[60px]">
                                    <div class="${colorClass} h-full transition-all" style="width: ${percentage}%"></div>
                                </div>
                            </div>
                        `;
                    }
                },
                { 
                    data: 'expiryDate',
                    render: function(data) {
                        return `<span class="text-sm text-brand-dark font-medium">${formatDate(data)}</span>`;
                    }
                },
                { 
                    data: null,
                    render: function(data, type, row) {
                        const days = calculateDaysRemaining(row.expiryDate);
                        let textClass = 'text-green-700';
                        let icon = 'ph-check-circle';
                        
                        if (row.status === 'expired' || days <= 0) {
                            textClass = 'text-red-700';
                            icon = 'ph-x-circle';
                        } else if (days <= 7) {
                            textClass = 'text-red-700';
                            icon = 'ph-warning';
                        } else if (days <= 15) {
                            textClass = 'text-yellow-700';
                            icon = 'ph-clock-countdown';
                        } else if (days <= 30) {
                            textClass = 'text-blue-700';
                            icon = 'ph-info';
                        }
                        
                        return `
                            <div class="flex items-center gap-2 ${textClass}">
                                <i class="ph-fill ${icon}"></i>
                                <span class="font-bold">${days > 0 ? days : 0} días</span>
                            </div>
                        `;
                    }
                },
                { 
                    data: null,
                    render: function(data, type, row) {
                        const days = calculateDaysRemaining(row.expiryDate);
                        return getExpiryBadge(days, row.status);
                    }
                },
                { 
                    data: null,
                    className: 'text-center',
                    orderable: false,
                    render: function(data, type, row) {
                        const isExpired = row.status === 'expired';
                        const isDisposed = row.status === 'disposed';
                        
                        return `
                            <div class="action-icons">
                                ${!isDisposed ? `
                                    <button class="action-icon action-icon-edit" onclick="window.editBatch(${row.id})" title="Editar">
                                        <i class="ph ph-pencil-simple text-lg"></i>
                                    </button>
                                    <button class="action-icon action-icon-warning" onclick="window.adjustBatch(${row.id})" title="Ajustar stock">
                                        <i class="ph ph-arrow-counter-clockwise text-lg"></i>
                                    </button>
                                ` : ''}
                                <button class="action-icon action-icon-delete" onclick="window.deleteBatch(${row.id})" title="Eliminar">
                                    <i class="ph ph-trash text-lg"></i>
                                </button>
                            </div>
                        `;
                    }
                }
            ],
            order: [[5, 'asc']], // Ordenar por días restantes (FEFO)
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 25,
            responsive: true,
            drawCallback: function() {
                updateAlertCounters();
            }
        });
    }

    // ============================================
    // CRUD DE LOTES
    // ============================================

    function openNewBatchModal() {
        currentBatchId = null;
        $('#modalTitle').text('Nuevo Lote');
        $('#batchForm')[0].reset();
        $('#expiryAlert').addClass('hidden');
        loadProductsSelect();
        $('#batchModal').removeClass('hidden');
    }

    function openEditBatchModal(id) {
        currentBatchId = id;
        const batch = batches.find(b => b.id === id);
        if (!batch) return;

        $('#modalTitle').text('Editar Lote');
        loadProductsSelect(batch.productId);
        
        $('#batchCode').val(batch.code);
        $('#batchProduct').val(batch.productId);
        $('#batchQuantity').val(batch.quantity);
        $('#batchManufacture').val(batch.manufactureDate || '');
        $('#batchExpiry').val(batch.expiryDate);
        $('#batchSupplier').val(batch.supplier || '');
        $('#batchPrice').val(batch.purchasePrice || '');
        $('#batchNotes').val(batch.notes || '');
        
        validateExpiryDate();
        $('#batchModal').removeClass('hidden');
    }

    function saveBatch(e) {
        e.preventDefault();

        const formData = {
            code: $('#batchCode').val().trim().toUpperCase(),
            productId: parseInt($('#batchProduct').val()),
            quantity: parseInt($('#batchQuantity').val()),
            manufactureDate: $('#batchManufacture').val() || null,
            expiryDate: $('#batchExpiry').val(),
            supplier: $('#batchSupplier').val().trim(),
            purchasePrice: parseFloat($('#batchPrice').val()) || 0,
            notes: $('#batchNotes').val().trim(),
            status: 'active'
        };

        // Validación de código único
        const codeExists = batches.some(b => 
            b.code === formData.code && b.id !== currentBatchId
        );

        if (codeExists) {
            Swal.fire({
                icon: 'error',
                title: 'Código duplicado',
                text: 'Ya existe un lote con este código',
                confirmButtonColor: '#2563EB'
            });
            return;
        }

        // Obtener datos del producto
        const productSelect = $('#batchProduct option:selected');
        const productName = productSelect.text();
        const categoryData = productSelect.data('category');

        if (currentBatchId) {
            // Editar lote existente
            const batch = batches.find(b => b.id === currentBatchId);
            Object.assign(batch, formData, {
                productName,
                categoryId: categoryData?.id || batch.categoryId,
                categoryName: categoryData?.name || batch.categoryName
            });

            Swal.fire({
                icon: 'success',
                title: 'Lote actualizado',
                text: 'Los cambios se guardaron correctamente',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        } else {
            // Crear nuevo lote
            const newBatch = {
                id: batches.length > 0 ? Math.max(...batches.map(b => b.id)) + 1 : 1,
                ...formData,
                productName,
                categoryId: categoryData?.id || 0,
                categoryName: categoryData?.name || 'Sin categoría',
                initialQuantity: formData.quantity,
                createdAt: new Date().toISOString()
            };

            batches.push(newBatch);

            Swal.fire({
                icon: 'success',
                title: '¡Lote registrado!',
                text: `Lote ${formData.code} creado correctamente`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true
            });
        }

        batchesTable.clear().rows.add(batches).draw();
        closeBatchModal();
    }

    function deleteBatch(id) {
        const batch = batches.find(b => b.id === id);
        if (!batch) return;

        Swal.fire({
            title: '¿Eliminar lote?',
            html: `Se eliminará el lote <strong>${batch.code}</strong><br>Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            cancelButtonColor: '#64748B',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                batches = batches.filter(b => b.id !== id);
                batchesTable.clear().rows.add(batches).draw();

                Swal.fire({
                    icon: 'success',
                    title: 'Lote eliminado',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000
                });
            }
        });
    }

    function closeBatchModal() {
        $('#batchModal').addClass('hidden');
        currentBatchId = null;
    }

    // ============================================
    // AJUSTES DE STOCK (MERMA/AJUSTE)
    // ============================================

    function openAdjustBatchModal(id) {
        currentActionBatchId = id;
        const batch = batches.find(b => b.id === id);
        if (!batch) return;

        $('#actionBatchCode').text(batch.code);
        $('#actionProductName').text(batch.productName);
        $('#actionCurrentStock').text(batch.quantity);
        
        $('#batchActionForm')[0].reset();
        $('#batchActionModal').removeClass('hidden');
    }

    function saveAdjustment(e) {
        e.preventDefault();

        const batch = batches.find(b => b.id === currentActionBatchId);
        if (!batch) return;

        const actionType = $('#actionType').val();
        const quantity = parseInt($('#actionQuantity').val());
        const reason = $('#actionReason').val().trim();

        if (quantity > batch.quantity) {
            Swal.fire({
                icon: 'error',
                title: 'Cantidad inválida',
                text: `No puedes ajustar más de ${batch.quantity} unidades`,
                confirmButtonColor: '#2563EB'
            });
            return;
        }

        // Aplicar ajuste
        batch.quantity -= quantity;
        
        // Si llega a 0, marcar como dado de baja
        if (batch.quantity === 0) {
            batch.status = 'disposed';
            batch.notes = (batch.notes ? batch.notes + ' | ' : '') + `Baja: ${reason}`;
        }

        batchesTable.clear().rows.add(batches).draw();
        closeAdjustmentModal();

        Swal.fire({
            icon: 'success',
            title: 'Ajuste realizado',
            html: `Se ajustaron <strong>${quantity}</strong> unidades<br>Nuevo stock: <strong>${batch.quantity}</strong>`,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
    }

    function closeAdjustmentModal() {
        $('#batchActionModal').addClass('hidden');
        currentActionBatchId = null;
    }

    // ============================================
    // FILTROS Y EXPORTACIÓN
    // ============================================

    function applyFilters() {
        const productFilter = $('#filterProduct').val();
        const categoryFilter = $('#filterCategory').val();
        const statusFilter = $('#filterStatus').val();

        // Aplicar filtros de texto
        batchesTable.column(1).search(productFilter);
        batchesTable.column(2).search(categoryFilter);

        // Filtro personalizado por estado
        $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
            if (!statusFilter) return true; // Sin filtro, mostrar todos
            
            const row = batchesTable.row(dataIndex).data();
            if (!row) return true;
            
            const days = calculateDaysRemaining(row.expiryDate);
            
            // Mapear el estado del filtro con el estado real del lote
            if (statusFilter === 'active') {
                return row.status === 'active' && days > 0;
            } else if (statusFilter === 'expired') {
                return row.status === 'expired' || days <= 0;
            } else if (statusFilter === 'disposed') {
                return row.status === 'disposed';
            }
            
            return true;
        });

        batchesTable.draw();
        
        // Limpiar filtro personalizado después de aplicarlo
        $.fn.dataTable.ext.search.pop();
    }

    function clearFilters() {
        $('#filterProduct').val('');
        $('#filterCategory').val('');
        $('#filterStatus').val('');
        
        // Limpiar todos los filtros personalizados de DataTable
        $.fn.dataTable.ext.search = [];
        
        batchesTable.search('').columns().search('').draw();
        
        Swal.fire({
            icon: 'info',
            title: 'Filtros limpiados',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000
        });
    }

    function filterByAlert(minDays, maxDays) {
        // Limpiar filtros anteriores
        $('#filterProduct').val('');
        $('#filterCategory').val('');
        $('#filterStatus').val('');
        $.fn.dataTable.ext.search = [];
        
        // Aplicar filtro personalizado por días restantes
        $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
            const row = batchesTable.row(dataIndex).data();
            if (!row) return false;
            
            // Solo lotes activos con stock
            if (row.status !== 'active' || row.quantity <= 0) return false;
            
            const days = calculateDaysRemaining(row.expiryDate);
            
            // Filtrar por rango de días
            return days > minDays && days <= maxDays;
        });
        
        batchesTable.draw();
    }

    function exportToExcel() {
        if (batches.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'No hay lotes para exportar',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000
            });
            return;
        }
        
        // Preparar datos para Excel
        const excelData = batches.map(batch => {
            const days = calculateDaysRemaining(batch.expiryDate);
            return {
                'Código Lote': batch.code,
                'Producto': batch.productName,
                'Categoría': batch.categoryName,
                'Stock Actual': batch.quantity,
                'Stock Inicial': batch.initialQuantity,
                'F. Vencimiento': formatDate(batch.expiryDate),
                'Días Restantes': days,
                'Estado': batch.status === 'active' ? 'Activo' : batch.status === 'expired' ? 'Vencido' : 'Eliminado',
                'Proveedor': batch.supplier || '-',
                'Precio Compra': batch.purchasePrice ? batch.purchasePrice.toFixed(2) : '-'
            };
        });
        
        // Resumen
        const activeBatches = batches.filter(b => b.status === 'active');
        const expiredBatches = batches.filter(b => b.status === 'expired');
        const criticalBatches = activeBatches.filter(b => {
            const days = calculateDaysRemaining(b.expiryDate);
            return days <= 7;
        });
        const totalStock = batches.reduce((sum, b) => sum + b.quantity, 0);
        
        const summary = {
            'Total Lotes': batches.length,
            'Lotes Activos': activeBatches.length,
            'Lotes Vencidos': expiredBatches.length,
            'Lotes Críticos (<=7 días)': criticalBatches.length,
            'Stock Total': totalStock,
            'Fecha de exportación': ExportManager.formatDate(new Date(), true)
        };
        
        // Exportar usando ExportManager
        ExportManager.toExcel({
            data: excelData,
            fileName: 'Control_Lotes',
            sheetName: 'Lotes',
            summary: summary,
            columnWidths: [
                { wch: 18 },  // Código Lote
                { wch: 35 },  // Producto
                { wch: 20 },  // Categoría
                { wch: 15 },  // Stock Actual
                { wch: 15 },  // Stock Inicial
                { wch: 18 },  // F. Vencimiento
                { wch: 18 },  // Días Restantes
                { wch: 12 },  // Estado
                { wch: 25 },  // Proveedor
                { wch: 15 }   // Precio Compra
            ],
            onSuccess: (result) => {
                Swal.fire({
                    icon: 'success',
                    title: `Exportado ${result.rows} lotes a ${result.fileName}`,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000
                });
            },
            onError: (error) => {
                Swal.fire({
                    icon: 'error',
                    title: `Error: ${error}`,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
            }
        });
    }
    
    function exportToPDF() {
        if (batches.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'No hay lotes para exportar',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000
            });
            return;
        }
        
        // Preparar headers
        const headers = ['Código', 'Producto', 'Stock', 'Vencimiento', 'Días Rest.', 'Estado'];
        
        // Preparar datos
        const pdfData = batches.map(batch => {
            const days = calculateDaysRemaining(batch.expiryDate);
            const statusText = batch.status === 'active' ? 'Activo' : batch.status === 'expired' ? 'Vencido' : 'Eliminado';
            
            return [
                batch.code,
                ExportManager.truncate(batch.productName, 30),
                batch.quantity,
                formatDate(batch.expiryDate),
                days,
                statusText
            ];
        });
        
        // KPIs
        const activeBatches = batches.filter(b => b.status === 'active');
        const criticalBatches = activeBatches.filter(b => {
            const days = calculateDaysRemaining(b.expiryDate);
            return days <= 7;
        });
        
        const kpis = {
            'Total': batches.length,
            'Activos': activeBatches.length,
            'Críticos': criticalBatches.length
        };
        
        // Resumen
        const expiredBatches = batches.filter(b => b.status === 'expired');
        const totalStock = batches.reduce((sum, b) => sum + b.quantity, 0);
        
        const summary = {
            'Total Lotes': batches.length,
            'Lotes Activos': activeBatches.length,
            'Lotes Vencidos': expiredBatches.length,
            'Lotes Críticos (<=7 días)': criticalBatches.length,
            'Stock Total': totalStock
        };
        
        // Estilos de columnas
        const columnStyles = {
            0: { cellWidth: 35, halign: 'center' },   // Código
            1: { cellWidth: 80, halign: 'left' },     // Producto
            2: { cellWidth: 25, halign: 'center' },   // Stock
            3: { cellWidth: 30, halign: 'center' },   // Vencimiento
            4: { cellWidth: 30, halign: 'center' },   // Días Rest.
            5: { cellWidth: 25, halign: 'center' }    // Estado
        };
        
        // Exportar usando ExportManager
        ExportManager.toPDF({
            data: pdfData,
            headers: headers,
            title: 'Control de Lotes y Vencimientos',
            fileName: 'Control_Lotes',
            orientation: 'landscape',
            kpis: kpis,
            summary: summary,
            columnStyles: columnStyles,
            onSuccess: (result) => {
                Swal.fire({
                    icon: 'success',
                    title: `Generado PDF con ${result.rows} lotes`,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000
                });
            },
            onError: (error) => {
                Swal.fire({
                    icon: 'error',
                    title: `Error: ${error}`,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
            }
        });
    }

    // ============================================
    // CARGA DE DATOS AUXILIARES
    // ============================================

    function loadProductsSelect(selectedId = null) {
        const select = $('#batchProduct');
        select.empty().append('<option value="">Seleccionar producto...</option>');
        
        // Obtener productos desde products.js si está disponible
        let products = [];
        if (typeof window.getAllProducts === 'function') {
            const allProducts = window.getAllProducts();
            // Mapear al formato esperado
            products = allProducts.map(p => ({
                id: p.id,
                name: p.name,
                category: {
                    id: p.category_id,
                    name: p.category_name
                }
            }));
        } else {
            // Fallback: productos mock locales
            products = [
                { id: 1, name: 'Leche Gloria Entera 1L', category: { id: 4, name: 'Lácteos' } },
                { id: 2, name: 'Yogurt Laive Fresa 1kg', category: { id: 4, name: 'Lácteos' } },
                { id: 3, name: 'Pan Integral Bimbo 500g', category: { id: 5, name: 'Panadería' } },
                { id: 4, name: 'Mantequilla Gloria 200g', category: { id: 4, name: 'Lácteos' } },
                { id: 5, name: 'Queso Fresco Laive 500g', category: { id: 4, name: 'Lácteos' } },
                { id: 6, name: 'Jamón del País La Preferida 250g', category: { id: 6, name: 'Embutidos' } },
                { id: 7, name: 'Salchicha Braedt 1kg', category: { id: 6, name: 'Embutidos' } },
                { id: 8, name: 'Mortadela San Fernando 500g', category: { id: 6, name: 'Embutidos' } }
            ];
        }
        
        products.forEach(product => {
            const option = $('<option>')
                .val(product.id)
                .text(product.name)
                .data('category', product.category);
            select.append(option);
        });

        if (selectedId) {
            select.val(selectedId);
        }
    }

    function loadFiltersSelects() {
        // Cargar productos en filtro
        const uniqueProducts = [...new Set(batches.map(b => b.productName))].sort();
        uniqueProducts.forEach(product => {
            $('#filterProduct').append(`<option value="${product}">${product}</option>`);
        });

        // Cargar categorías en filtro (intentar obtener de categories.js)
        let categories = [];
        if (typeof window.getAllCategories === 'function') {
            categories = window.getAllCategories();
            categories.forEach(cat => {
                $('#filterCategory').append(
                    `<option value="${cat.name}">${cat.icon || ''} ${cat.name}</option>`
                );
            });
        } else {
            // Fallback: categorías únicas de los lotes
            const uniqueCategories = [...new Set(batches.map(b => b.categoryName))].sort();
            uniqueCategories.forEach(category => {
                $('#filterCategory').append(`<option value="${category}">${category}</option>`);
            });
        }
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    function initEventListeners() {
        // Modales
        $('#btnNewBatch').on('click', openNewBatchModal);
        $('#btnCloseModal, #btnCancelModal').on('click', closeBatchModal);
        $('#batchForm').on('submit', saveBatch);

        // Modal de ajustes
        $('#btnCloseActionModal, #btnCancelActionModal').on('click', closeAdjustmentModal);
        $('#batchActionForm').on('submit', saveAdjustment);

        // Validación de fecha
        $('#batchExpiry').on('change', validateExpiryDate);

        // Filtros
        $('#filterProduct, #filterCategory, #filterStatus').on('change', applyFilters);
        $('#btnClearFilters').on('click', clearFilters);
        // Botones de exportación
        $('#btnExportExcel').on('click', exportToExcel);
        $('#btnExportPDF').on('click', exportToPDF);

        // Filtros por alertas (cards superiores) - Rangos exclusivos
        $('#filter-critical').on('click', () => {
            clearFilters();
            filterByAlert(0, 7); // 1-7 días
        });
        $('#filter-warning').on('click', () => {
            clearFilters();
            filterByAlert(7, 15); // 8-15 días
        });
        $('#filter-caution').on('click', () => {
            clearFilters();
            filterByAlert(15, 30); // 16-30 días
        });

        // Mostrar fecha actual
        const today = new Date().toLocaleDateString('es-PE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        $('#current-date').text(today);
    }

    // ============================================
    // FUNCIONES PÚBLICAS (para llamar desde HTML)
    // ============================================

    window.editBatch = openEditBatchModal;
    window.deleteBatch = deleteBatch;
    window.adjustBatch = openAdjustBatchModal;
    
    /**
     * Obtiene lotes disponibles para un producto específico (FEFO)
     * Ordena por días restantes ascendente (primero los que vencen antes)
     * Solo retorna lotes activos con stock > 0
     */
    window.getBatchesForProduct = function(productId) {
        return batches
            .filter(b => 
                b.productId == productId && 
                b.status === 'active' && 
                b.quantity > 0
            )
            .map(b => ({
                id: b.id,
                productId: b.productId,
                code: b.code,
                quantity: b.quantity,
                expiryDate: b.expiryDate,
                daysRemaining: calculateDaysRemaining(b.expiryDate),
                status: b.status
            }))
            .sort((a, b) => a.daysRemaining - b.daysRemaining); // FEFO
    };
    
    /**
     * Descuenta stock de un lote específico (al completar venta)
     */
    window.decreaseBatchStock = function(batchId, quantity) {
        const batch = batches.find(b => b.id === batchId);
        if (!batch) {
            console.error(`Lote ${batchId} no encontrado`);
            return false;
        }
        
        if (batch.quantity < quantity) {
            console.error(`Stock insuficiente en lote ${batch.code}`);
            return false;
        }
        
        batch.quantity -= quantity;
        
        // Si llega a 0, actualizar estado
        if (batch.quantity === 0) {
            batch.status = 'disposed';
            batch.notes = (batch.notes ? batch.notes + ' | ' : '') + 'Agotado por ventas';
        }
        
        // Actualizar tabla si está visible
        if (batchesTable) {
            batchesTable.clear().rows.add(batches).draw();
        }
        
        return true;
    };

    // ============================================
    // INICIALIZACIÓN DEL MÓDULO
    // ============================================

    window.initBatchesModule = function() {
        initDataTable();
        initEventListeners();
        loadFiltersSelects();
        updateAlertCounters();
    };

})();
