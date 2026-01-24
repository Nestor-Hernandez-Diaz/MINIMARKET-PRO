/**
 * MINIMARKET PRO - Historial de Ventas
 * Archivo: sales-history.js
 * Descripción: Dashboard analítico completo de ventas con KPIs, gráficos y reportes
 */

(function() {
    'use strict';
    
    const $ = jQuery;
    
    // ═══════════════════════════════════════════════════════════════════════════
    // VARIABLES GLOBALES
    // ═══════════════════════════════════════════════════════════════════════════
    
    let salesTable = null;
    let allSales = [];
    let filteredSales = [];
    
    const state = {
        filters: {
            dateFrom: null,
            dateTo: null,
            docType: '',
            paymentMethod: ''
        },
        activePreset: 'today'
    };
    
    // ═══════════════════════════════════════════════════════════════════════════
    // INICIALIZACIÓN
    // ═══════════════════════════════════════════════════════════════════════════
    
    function init() {
        console.log('📊 Iniciando Historial de Ventas...');
        
        // Establecer fechas por defecto (hoy)
        const today = new Date().toISOString().split('T')[0];
        $('#filterDateFrom').val(today);
        $('#filterDateTo').val(today);
        state.filters.dateFrom = today;
        state.filters.dateTo = today;
        
        // Cargar datos
        loadSalesData();
        
        // Inicializar componentes
        initDataTable();
        initEventListeners();
        
        // Calcular KPIs y actualizar UI
        updateDashboard();
        
        console.log('✅ Historial de Ventas iniciado');
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // CARGA DE DATOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function loadSalesData() {
        try {
            allSales = JSON.parse(localStorage.getItem('pos_sales_history') || '[]');
            
            // Si no hay ventas en localStorage, cargar datos mock para demostración
            if (allSales.length === 0) {
                console.log('📦 No hay ventas en historial, cargando datos MOCK para demostración...');
                allSales = generateMockSales();
                // Opcional: guardar mock en localStorage
                localStorage.setItem('pos_sales_history', JSON.stringify(allSales));
            }
            
            console.log(`📦 Cargadas ${allSales.length} ventas del historial`);
            
            // Aplicar filtros iniciales
            applyFilters();
            
        } catch (error) {
            console.error('❌ Error cargando ventas:', error);
            allSales = [];
            filteredSales = [];
        }
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // GENERAR DATOS MOCK PARA DEMOSTRACIÓN
    // ═══════════════════════════════════════════════════════════════════════════
    
    function generateMockSales() {
        const mockSales = [];
        const today = new Date();
        
        // Productos de ejemplo
        const products = [
            { id: 1, name: 'Coca Cola 500ml' },
            { id: 2, name: 'Papas Lays Original' },
            { id: 3, name: 'Leche Gloria 1L' },
            { id: 4, name: 'Pan Integral' },
            { id: 5, name: 'Aceite Primor 1L' },
            { id: 6, name: 'Arroz Costeño 1kg' },
            { id: 7, name: 'Azúcar Rubia 1kg' },
            { id: 8, name: 'Galletas Oreo' },
            { id: 9, name: 'Cerveza Pilsen 355ml' },
            { id: 10, name: 'Agua San Luis 2.5L' }
        ];
        
        // Clientes de ejemplo
        const customers = [
            { name: 'Cliente General', docType: 'DNI', docNumber: '00000000' },
            { name: 'Juan Pérez García', docType: 'DNI', docNumber: '12345678' },
            { name: 'María López Torres', docType: 'DNI', docNumber: '87654321' },
            { name: 'Carlos Rojas Vega', docType: 'DNI', docNumber: '45678912' },
            { name: 'Ana Flores Díaz', docType: 'DNI', docNumber: '78945612' },
            { name: 'Comercial Los Andes SAC', docType: 'RUC', docNumber: '20123456789' },
            { name: 'Bodega Don José EIRL', docType: 'RUC', docNumber: '20987654321' }
        ];
        
        // Métodos de pago
        const paymentMethods = ['cash', 'card', 'yape', 'plin', 'transfer'];
        
        // Generar 50 ventas de los últimos 30 días
        for (let i = 0; i < 50; i++) {
            // Fecha aleatoria en los últimos 30 días
            const daysAgo = Math.floor(Math.random() * 30);
            const saleDate = new Date(today);
            saleDate.setDate(saleDate.getDate() - daysAgo);
            saleDate.setHours(Math.floor(Math.random() * 12) + 8); // Entre 8am y 8pm
            saleDate.setMinutes(Math.floor(Math.random() * 60));
            
            // Cliente aleatorio
            const customer = customers[Math.floor(Math.random() * customers.length)];
            
            // Tipo de documento (80% boleta, 20% factura)
            const docType = customer.docType === 'RUC' || Math.random() > 0.8 ? 'factura' : 'boleta';
            const series = docType === 'boleta' ? 'B001' : 'F001';
            const number = String(1000 + i).padStart(8, '0');
            
            // Items de la venta (1-5 productos)
            const numItems = Math.floor(Math.random() * 5) + 1;
            const items = [];
            let subtotal = 0;
            
            for (let j = 0; j < numItems; j++) {
                const product = products[Math.floor(Math.random() * products.length)];
                const quantity = Math.floor(Math.random() * 5) + 1;
                const unitPrice = (Math.random() * 20 + 2).toFixed(2) * 1; // Entre S/ 2 y S/ 22
                const totalPrice = quantity * unitPrice;
                
                items.push({
                    product: product,
                    quantity: quantity,
                    unit_price: unitPrice,
                    total_price: totalPrice
                });
                
                subtotal += totalPrice;
            }
            
            // Descuento aleatorio (30% sin descuento, 70% con descuento del 5-15%)
            const discount = Math.random() > 0.3 ? subtotal * (Math.random() * 0.1 + 0.05) : 0;
            
            // IGV (18%)
            const taxableAmount = subtotal - discount;
            const igv = taxableAmount * 0.18;
            const total = taxableAmount + igv;
            
            // Método de pago (70% un solo método, 30% mixto)
            const payments = [];
            if (Math.random() > 0.3) {
                // Pago simple
                const method = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
                payments.push({ method: method, amount: total });
            } else {
                // Pago mixto (2 métodos)
                const method1 = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
                let method2 = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
                while (method2 === method1) {
                    method2 = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
                }
                const amount1 = total * (Math.random() * 0.5 + 0.3); // 30-80% del total
                const amount2 = total - amount1;
                payments.push({ method: method1, amount: parseFloat(amount1.toFixed(2)) });
                payments.push({ method: method2, amount: parseFloat(amount2.toFixed(2)) });
            }
            
            // Crear venta
            const sale = {
                id: Date.now() + i,
                timestamp: saleDate.toISOString(),
                documentType: docType,
                documentNumber: `${series}-${number}`,
                customer: customer,
                items: items,
                totals: {
                    subtotal: parseFloat(subtotal.toFixed(2)),
                    discount: parseFloat(discount.toFixed(2)),
                    igv: parseFloat(igv.toFixed(2)),
                    total: parseFloat(total.toFixed(2))
                },
                payments: payments,
                change: 0
            };
            
            mockSales.push(sale);
        }
        
        // Ordenar por fecha descendente (más recientes primero)
        mockSales.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        console.log('✅ Generadas 50 ventas MOCK para demostración');
        return mockSales;
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // FILTROS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function applyFilters() {
        filteredSales = allSales.filter(sale => {
            const saleDate = new Date(sale.timestamp);
            const saleDateStr = saleDate.toISOString().split('T')[0];
            
            // Filtro de fecha desde
            if (state.filters.dateFrom && saleDateStr < state.filters.dateFrom) {
                return false;
            }
            
            // Filtro de fecha hasta
            if (state.filters.dateTo && saleDateStr > state.filters.dateTo) {
                return false;
            }
            
            // Filtro de tipo de documento
            if (state.filters.docType && sale.documentType !== state.filters.docType) {
                return false;
            }
            
            // Filtro de método de pago
            if (state.filters.paymentMethod) {
                const hasMethod = sale.payments.some(p => p.method === state.filters.paymentMethod);
                if (!hasMethod) return false;
            }
            
            return true;
        });
        
        console.log(`🔍 Filtradas ${filteredSales.length} ventas de ${allSales.length} totales`);
    }
    
    function setDatePreset(preset) {
        const today = new Date();
        let dateFrom, dateTo;
        
        switch(preset) {
            case 'today':
                dateFrom = dateTo = today;
                break;
            case 'yesterday':
                dateFrom = dateTo = new Date(today);
                dateFrom.setDate(dateFrom.getDate() - 1);
                dateTo.setDate(dateTo.getDate() - 1);
                break;
            case 'week':
                dateFrom = new Date(today);
                dateFrom.setDate(dateFrom.getDate() - 7);
                dateTo = today;
                break;
            case 'month':
                dateFrom = new Date(today);
                dateFrom.setDate(dateFrom.getDate() - 30);
                dateTo = today;
                break;
            case 'all':
                dateFrom = null;
                dateTo = null;
                break;
        }
        
        if (dateFrom) {
            $('#filterDateFrom').val(dateFrom.toISOString().split('T')[0]);
            state.filters.dateFrom = dateFrom.toISOString().split('T')[0];
        } else {
            $('#filterDateFrom').val('');
            state.filters.dateFrom = null;
        }
        
        if (dateTo) {
            $('#filterDateTo').val(dateTo.toISOString().split('T')[0]);
            state.filters.dateTo = dateTo.toISOString().split('T')[0];
        } else {
            $('#filterDateTo').val('');
            state.filters.dateTo = null;
        }
        
        state.activePreset = preset;
        
        // Actualizar UI de presets
        $('.date-preset-btn').removeClass('active');
        $(`.date-preset-btn[data-preset="${preset}"]`).addClass('active');
        
        // Aplicar filtros
        applyFilters();
        updateDashboard();
    }
    
    function clearFilters() {
        $('#filterDateFrom').val('');
        $('#filterDateTo').val('');
        $('#filterDocType').val('');
        $('#filterPaymentMethod').val('');
        
        state.filters = {
            dateFrom: null,
            dateTo: null,
            docType: '',
            paymentMethod: ''
        };
        
        $('.date-preset-btn').removeClass('active');
        
        applyFilters();
        updateDashboard();
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // CÁLCULO DE KPIs
    // ═══════════════════════════════════════════════════════════════════════════
    
    function calculateKPIs() {
        const kpis = {
            totalSales: 0,
            totalTransactions: 0,
            avgTicket: 0,
            avgItems: 0,
            topMethod: '',
            topMethodPercent: 0,
            paymentMethods: {},
            docTypes: {},
            salesByDate: {},
            topProducts: {}
        };
        
        if (filteredSales.length === 0) {
            return kpis;
        }
        
        // Totales
        filteredSales.forEach(sale => {
            kpis.totalSales += sale.totals.total;
            kpis.totalTransactions++;
            
            // Items promedio
            const itemCount = sale.items.reduce((sum, item) => sum + item.quantity, 0);
            kpis.avgItems += itemCount;
            
            // Métodos de pago
            sale.payments.forEach(payment => {
                if (!kpis.paymentMethods[payment.method]) {
                    kpis.paymentMethods[payment.method] = 0;
                }
                kpis.paymentMethods[payment.method] += payment.amount;
            });
            
            // Tipos de documento
            if (!kpis.docTypes[sale.documentType]) {
                kpis.docTypes[sale.documentType] = 0;
            }
            kpis.docTypes[sale.documentType]++;
            
            // Ventas por fecha
            const dateStr = new Date(sale.timestamp).toISOString().split('T')[0];
            if (!kpis.salesByDate[dateStr]) {
                kpis.salesByDate[dateStr] = 0;
            }
            kpis.salesByDate[dateStr] += sale.totals.total;
            
            // Productos más vendidos
            sale.items.forEach(item => {
                const productName = item.product.name;
                if (!kpis.topProducts[productName]) {
                    kpis.topProducts[productName] = 0;
                }
                kpis.topProducts[productName] += item.quantity;
            });
        });
        
        // Promedios
        kpis.avgTicket = kpis.totalSales / kpis.totalTransactions;
        kpis.avgItems = Math.round(kpis.avgItems / kpis.totalTransactions);
        
        // Método de pago más usado
        let maxAmount = 0;
        Object.entries(kpis.paymentMethods).forEach(([method, amount]) => {
            if (amount > maxAmount) {
                maxAmount = amount;
                kpis.topMethod = method;
            }
        });
        kpis.topMethodPercent = ((maxAmount / kpis.totalSales) * 100).toFixed(1);
        
        return kpis;
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // ACTUALIZAR DASHBOARD
    // ═══════════════════════════════════════════════════════════════════════════
    
    function updateDashboard() {
        const kpis = calculateKPIs();
        
        // Actualizar KPI Cards
        $('#kpiTotalSales').text(`S/ ${kpis.totalSales.toFixed(2)}`);
        $('#kpiTotalTrans').text(kpis.totalTransactions);
        $('#kpiAvgTicket').text(`S/ ${kpis.avgTicket.toFixed(2)}`);
        $('#kpiAvgItems').text(kpis.avgItems);
        $('#kpiTopMethod').text(getPaymentMethodName(kpis.topMethod));
        $('#kpiMethodPercent').text(`${kpis.topMethodPercent}%`);
        
        // Actualizar período
        if (state.filters.dateFrom && state.filters.dateTo) {
            if (state.filters.dateFrom === state.filters.dateTo) {
                const date = new Date(state.filters.dateFrom);
                $('#kpiPeriod').text(date.toLocaleDateString('es-PE'));
            } else {
                $('#kpiPeriod').text(`${state.filters.dateFrom} - ${state.filters.dateTo}`);
            }
        } else {
            $('#kpiPeriod').text('Todo el período');
        }
        
        // Actualizar tabla
        updateDataTable();
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // DATATABLE
    // ═══════════════════════════════════════════════════════════════════════════
    
    function initDataTable() {
        salesTable = $('#salesTable').DataTable({
            dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>',
            data: [],
            responsive: {
                details: {
                    type: 'column',
                    target: 0
                }
            },
            columnDefs: [
                {
                    className: 'dtr-control',
                    orderable: false,
                    targets: 0
                },
                {
                    targets: 6, // Columna Estado SUNAT
                    width: '120px',
                    className: 'text-center'
                },
                {
                    targets: 7, // Columna Acciones
                    width: '100px',
                    className: 'text-center'
                }
            ],
            order: [[1, 'desc']],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            columns: [
                {
                    data: null,
                    defaultContent: '',
                    className: 'dtr-control',
                    orderable: false
                },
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
                        return `<span class="text-lg font-bold text-brand-primary">S/ ${data.total.toFixed(2)}</span>`;
                    }
                },
                {
                    data: null,
                    render: function(data) {
                        // Simular estado SUNAT (90% aceptado, 5% pendiente, 5% otros)
                        const random = Math.random();
                        let estadoBadge = '';
                        
                        if (random > 0.10) {
                            estadoBadge = `<span class="inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700">
                                Aceptado
                            </span>`;
                        } else if (random > 0.05) {
                            estadoBadge = `<span class="inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700">
                                Pendiente
                            </span>`;
                        } else {
                            estadoBadge = `<span class="inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700">
                                Rechazado
                            </span>`;
                        }
                        
                        return estadoBadge;
                    }
                },
                {
                    data: null,
                    orderable: false,
                    className: 'text-center',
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
    
    function updateDataTable() {
        if (salesTable) {
            salesTable.clear();
            salesTable.rows.add(filteredSales);
            salesTable.draw();
        }
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // GRÁFICOS
    // ═══════════════════════════════════════════════════════════════════════════
    // EVENTOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function initEventListeners() {
        // Botón aplicar filtros (nuevos IDs)
        $('#btnApplyFilters, #applyFiltersBtn').on('click', function() {
            state.filters.dateFrom = $('#filterDateFrom').val() || null;
            state.filters.dateTo = $('#filterDateTo').val() || null;
            state.filters.docType = $('#filterDocType').val();
            state.filters.paymentMethod = $('#filterPaymentMethod').val();
            
            $('.date-preset-btn').removeClass('active');
            
            applyFilters();
            updateDashboard();
        });
        
        // Botón limpiar filtros (nuevos IDs)
        $('#btnClearFilters, #clearFiltersBtn').on('click', clearFilters);
        
        // Presets de fechas
        $('.date-preset-btn').on('click', function() {
            const preset = $(this).data('preset');
            setDatePreset(preset);
        });
        
        // Exportar Excel (nuevos IDs)
        $('#btnExportExcel, #exportExcelBtn').on('click', exportToExcel);
        
        // Exportar PDF (nuevos IDs)
        $('#btnExportPDF, #exportPdfBtn').on('click', exportToPDF);
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // EXPORTACIÓN
    // ═══════════════════════════════════════════════════════════════════════════
    
    function exportToExcel() {
        if (filteredSales.length === 0) {
            MinimarketApp.ui.showToast('No hay datos para exportar', 'warning');
            return;
        }
        
        // Preparar datos para Excel usando ExportManager
        const data = filteredSales.map(sale => {
            const date = new Date(sale.timestamp);
            const paymentMethods = sale.payments.map(p => {
                const methodName = getPaymentMethodName(p.method);
                return `${methodName} (S/ ${p.amount.toFixed(2)})`;
            }).join(', ');
            
            return {
                'Fecha': ExportManager.formatDate(sale.timestamp),
                'Hora': date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
                'Tipo Doc': sale.documentType.toUpperCase(),
                'Comprobante': sale.documentNumber,
                'Cliente': sale.customer.name,
                'Doc. Cliente': `${sale.customer.docType} ${sale.customer.docNumber}`,
                'Items': sale.items.length,
                'Subtotal': sale.totals.subtotal.toFixed(2),
                'Descuento': sale.totals.discount.toFixed(2),
                'IGV': sale.totals.igv.toFixed(2),
                'Total': sale.totals.total.toFixed(2),
                'Forma de Pago': paymentMethods
            };
        });
        
        // Calcular KPIs para el resumen
        const kpis = calculateKPIs();
        const summary = {
            'Total Ventas': ExportManager.formatCurrency(kpis.totalSales),
            'Total Transacciones': kpis.totalTransactions,
            'Ticket Promedio': ExportManager.formatCurrency(kpis.avgTicket),
            'Método más usado': kpis.topMethod,
            'Fecha de exportación': ExportManager.formatDate(new Date(), true)
        };
        
        // Anchos de columna personalizados
        const columnWidths = [
            { wch: 12 },  // Fecha
            { wch: 8 },   // Hora
            { wch: 10 },  // Tipo Doc
            { wch: 18 },  // Comprobante
            { wch: 25 },  // Cliente
            { wch: 18 },  // Doc. Cliente
            { wch: 8 },   // Items
            { wch: 12 },  // Subtotal
            { wch: 12 },  // Descuento
            { wch: 10 },  // IGV
            { wch: 12 },  // Total
            { wch: 30 }   // Forma de Pago
        ];
        
        // Exportar usando ExportManager
        ExportManager.toExcel({
            data: data,
            fileName: 'Historial_Ventas',
            sheetName: 'Historial de Ventas',
            summary: summary,
            columnWidths: columnWidths,
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Exportado ${result.rows} registros a ${result.fileName}`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'error');
            }
        });
    }
    
    function exportToPDF() {
        if (filteredSales.length === 0) {
            MinimarketApp.ui.showToast('No hay datos para exportar', 'warning');
            return;
        }
        
        // Preparar headers
        const headers = ['Fecha', 'Hora', 'Comprobante', 'Cliente', 'Items', 'Total', 'Pago'];
        
        // Preparar datos de la tabla
        const tableData = filteredSales.map(sale => {
            const date = new Date(sale.timestamp);
            const paymentMethods = sale.payments.map(p => {
                const methodName = {
                    'cash': 'Efect.',
                    'card': 'Tarj.',
                    'yape': 'Yape',
                    'plin': 'Plin',
                    'transfer': 'Transf.'
                }[p.method] || p.method;
                return methodName;
            }).join(', ');
            
            return [
                date.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' }),
                date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
                sale.documentNumber,
                ExportManager.truncate(sale.customer.name, 25),
                sale.items.length,
                ExportManager.formatCurrency(sale.totals.total),
                paymentMethods
            ];
        });
        
        // Calcular KPIs
        const kpis = calculateKPIs();
        const kpisForHeader = {
            'Total': ExportManager.formatCurrency(kpis.totalSales),
            'Transacciones': kpis.totalTransactions,
            'Ticket Prom': ExportManager.formatCurrency(kpis.avgTicket)
        };
        
        // Resumen para footer
        const summary = {
            'Total Ventas': ExportManager.formatCurrency(kpis.totalSales),
            'Total Transacciones': kpis.totalTransactions,
            'Ticket Promedio': ExportManager.formatCurrency(kpis.avgTicket),
            'Método más usado': kpis.topMethod
        };
        
        // Estilos de columnas
        const columnStyles = {
            0: { cellWidth: 20, halign: 'center' },  // Fecha
            1: { cellWidth: 18, halign: 'center' },  // Hora
            2: { cellWidth: 35, halign: 'left' },    // Comprobante
            3: { cellWidth: 70, halign: 'left' },    // Cliente
            4: { cellWidth: 15, halign: 'center' },  // Items
            5: { cellWidth: 25, halign: 'right' },   // Total
            6: { cellWidth: 35, halign: 'center' }   // Pago
        };
        
        // Exportar usando ExportManager
        ExportManager.toPDF({
            data: tableData,
            headers: headers,
            title: 'Historial de Ventas',
            fileName: 'Historial_Ventas',
            orientation: 'landscape',
            kpis: kpisForHeader,
            summary: summary,
            columnStyles: columnStyles,
            onSuccess: (result) => {
                MinimarketApp.ui.showToast(
                    `Exportado ${result.rows} registros a ${result.fileName}`, 
                    'success'
                );
            },
            onError: (error) => {
                MinimarketApp.ui.showToast(`Error: ${error}`, 'error');
            }
        });
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // ACCIONES DE VENTAS
    // ═══════════════════════════════════════════════════════════════════════════
    
    function viewSaleDetails(saleId) {
        const sale = allSales.find(s => s.id === saleId);
        
        if (!sale) {
            MinimarketApp.ui.showToast('Venta no encontrada', 'error');
            return;
        }
        
        const date = new Date(sale.timestamp);
        const formattedDate = date.toLocaleDateString('es-PE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        const formattedTime = date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
        
        // Ícono de documento
        const docIcon = sale.documentType === 'boleta' ? '🧾' : '📄';
        
        // Preparar HTML de items con diseño mejorado
        let itemsHtml = '<div class="bg-gray-50 rounded-lg p-4 mb-4">';
        itemsHtml += '<div class="space-y-3">';
        sale.items.forEach((item, index) => {
            itemsHtml += `
                <div class="flex items-start gap-3 ${index > 0 ? 'pt-3 border-t border-gray-200' : ''}">
                    <div class="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                        ${item.quantity}
                    </div>
                    <div class="flex-1 min-w-0">
                        <p class="font-medium text-gray-900">${item.product.name}</p>
                        <p class="text-sm text-gray-500">S/ ${item.unit_price.toFixed(2)} c/u</p>
                    </div>
                    <div class="text-right flex-shrink-0">
                        <p class="font-semibold text-gray-900">S/ ${item.total_price.toFixed(2)}</p>
                    </div>
                </div>
            `;
        });
        itemsHtml += '</div></div>';
        
        // Preparar HTML de pagos mejorado
        let paymentsHtml = '<div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">';
        if (sale.payments.length === 1) {
            const method = sale.payments[0];
            const icon = {
                'cash': '💵',
                'card': '💳',
                'yape': '📱',
                'plin': '📱',
                'transfer': '🏦'
            }[method.method] || '💰';
            const name = getPaymentMethodName(method.method);
            
            paymentsHtml += `
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <span class="text-2xl">${icon}</span>
                        <span class="font-medium text-gray-700">${name}</span>
                    </div>
                    <span class="text-xl font-bold text-blue-600">S/ ${method.amount.toFixed(2)}</span>
                </div>
            `;
        } else {
            paymentsHtml += '<p class="text-sm font-medium text-gray-600 mb-3">Pago Mixto</p>';
            sale.payments.forEach((payment, index) => {
                const icon = {
                    'cash': '💵',
                    'card': '💳',
                    'yape': '📱',
                    'plin': '📱',
                    'transfer': '🏦'
                }[payment.method] || '💰';
                const name = getPaymentMethodName(payment.method);
                
                paymentsHtml += `
                    <div class="flex items-center justify-between ${index > 0 ? 'mt-2 pt-2 border-t border-blue-200' : ''}">
                        <div class="flex items-center gap-2">
                            <span class="text-xl">${icon}</span>
                            <span class="font-medium text-gray-700">${name}</span>
                        </div>
                        <span class="font-semibold text-blue-600">S/ ${payment.amount.toFixed(2)}</span>
                    </div>
                `;
            });
        }
        paymentsHtml += '</div>';
        
        Swal.fire({
            title: `<div class="flex items-center justify-center gap-2">
                        <span class="text-3xl">${docIcon}</span>
                        <span>Detalle de Venta</span>
                    </div>`,
            html: `
                <div class="text-left" style="font-family: system-ui, -apple-system, sans-serif;">
                    <!-- Header Info -->
                    <div class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg p-4 mb-4 shadow-lg">
                        <div class="text-center mb-3">
                            <p class="text-2xl font-bold mb-1">${sale.documentNumber}</p>
                            <p class="text-sm opacity-90 capitalize">${formattedDate}</p>
                            <p class="text-sm opacity-90">${formattedTime}</p>
                        </div>
                        <div class="border-t border-white/20 pt-3">
                            <p class="text-sm font-medium opacity-80 mb-1">Cliente</p>
                            <p class="font-semibold">${sale.customer.name}</p>
                            <p class="text-sm opacity-90">${sale.customer.docType}: ${sale.customer.docNumber}</p>
                        </div>
                    </div>
                    
                    <!-- Items -->
                    <div class="mb-4">
                        <h4 class="font-bold text-gray-700 mb-3 flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                            </svg>
                            Productos (${sale.items.length})
                        </h4>
                        ${itemsHtml}
                    </div>
                    
                    <!-- Totales -->
                    <div class="bg-gray-50 rounded-lg p-4 mb-4">
                        <div class="space-y-2">
                            <div class="flex justify-between text-gray-600">
                                <span>Subtotal:</span>
                                <span class="font-medium">S/ ${sale.totals.subtotal.toFixed(2)}</span>
                            </div>
                            ${sale.totals.discount > 0 ? `
                                <div class="flex justify-between text-green-600">
                                    <span>✨ Descuento:</span>
                                    <span class="font-medium">-S/ ${sale.totals.discount.toFixed(2)}</span>
                                </div>
                            ` : ''}
                            <div class="flex justify-between text-gray-600">
                                <span>IGV (18%):</span>
                                <span class="font-medium">S/ ${sale.totals.igv.toFixed(2)}</span>
                            </div>
                            <div class="flex justify-between items-center pt-3 border-t-2 border-gray-300">
                                <span class="text-lg font-bold text-gray-900">TOTAL:</span>
                                <span class="text-2xl font-bold text-blue-600">S/ ${sale.totals.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Forma de Pago -->
                    <div class="mb-2">
                        <h4 class="font-bold text-gray-700 mb-3 flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                            </svg>
                            Forma de Pago
                        </h4>
                        ${paymentsHtml}
                    </div>
                </div>
            `,
            width: '600px',
            padding: '2rem',
            confirmButtonText: '✓ Cerrar',
            confirmButtonColor: '#3b82f6',
            customClass: {
                popup: 'rounded-xl shadow-2xl',
                confirmButton: 'px-6 py-2 rounded-lg font-medium'
            }
        });
    }
    
    function reprintReceipt(saleId) {
        const sale = allSales.find(s => s.id === saleId);
        
        if (!sale) {
            MinimarketApp.ui.showToast('Venta no encontrada', 'error');
            return;
        }
        
        const date = new Date(sale.timestamp);
        const formattedDate = date.toLocaleDateString('es-PE');
        const formattedTime = date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
        
        // Generar HTML del recibo (formato térmico centrado)
        let receiptHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Recibo - ${sale.documentNumber}</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        font-family: 'Courier New', monospace;
                        display: flex;
                        justify-content: center;
                        align-items: flex-start;
                        min-height: 100vh;
                        padding: 20px;
                        background: #f5f5f5;
                    }
                    .receipt {
                        width: 300px;
                        background: white;
                        padding: 20px;
                        font-size: 12px;
                        box-shadow: 0 0 10px rgba(0,0,0,0.1);
                    }
                    .center { text-align: center; }
                    .right { text-align: right; }
                    .bold { font-weight: bold; }
                    .line { 
                        border-top: 1px dashed #000; 
                        margin: 10px 0; 
                    }
                    table { width: 100%; }
                    .total { font-size: 14px; font-weight: bold; }
                    .item-row td { padding: 2px 0; }
                    @media print {
                        body {
                            background: white;
                            padding: 0;
                        }
                        .receipt {
                            box-shadow: none;
                            margin: 0 auto;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="center bold">
                        MINIMARKET PRO<br>
                        RUC: 20123456789<br>
                        Sucursal Principal
                    </div>
                    <div class="line"></div>
                    <div class="center">
                        ${sale.documentType.toUpperCase()}<br>
                        ${sale.documentNumber}
                    </div>
                    <div class="line"></div>
                    <div>
                        Fecha: ${formattedDate} ${formattedTime}<br>
                        Cliente: ${sale.customer.name}<br>
                        ${sale.customer.docType}: ${sale.customer.docNumber}
                    </div>
                    <div class="line"></div>
                    <table>
                        <tbody>
                            ${sale.items.map(item => `
                                <tr class="item-row">
                                    <td colspan="3">${item.product.name}</td>
                                </tr>
                                <tr class="item-row">
                                    <td>${item.quantity} x S/ ${item.unit_price.toFixed(2)}</td>
                                    <td></td>
                                    <td class="right">S/ ${item.total_price.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <div class="line"></div>
                    <table>
                        <tr>
                            <td>Subtotal:</td>
                            <td class="right">S/ ${sale.totals.subtotal.toFixed(2)}</td>
                        </tr>
                        ${sale.totals.discount > 0 ? `
                        <tr>
                            <td>Descuento:</td>
                            <td class="right">-S/ ${sale.totals.discount.toFixed(2)}</td>
                        </tr>
                        ` : ''}
                        <tr>
                            <td>IGV (18%):</td>
                            <td class="right">S/ ${sale.totals.igv.toFixed(2)}</td>
                        </tr>
                    </table>
                    <div class="line"></div>
                    <table class="total">
                        <tr>
                            <td>TOTAL:</td>
                            <td class="right">S/ ${sale.totals.total.toFixed(2)}</td>
                        </tr>
                    </table>
                    <div class="line"></div>
                    <div>
                        <strong>Forma de Pago:</strong><br>
                        ${sale.payments.map(p => {
                            const methodName = getPaymentMethodName(p.method);
                            return `${methodName}: S/ ${p.amount.toFixed(2)}`;
                        }).join('<br>')}
                    </div>
                    <div class="line"></div>
                    <div class="center">
                        ¡Gracias por su compra!<br>
                        www.minimarketpro.com
                    </div>
                </div>
            </body>
            </html>
        `;
        
        // Abrir ventana de impresión
        const printWindow = window.open('', '_blank', 'width=400,height=600');
        printWindow.document.write(receiptHtml);
        printWindow.document.close();
        printWindow.print();
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // UTILIDADES
    // ═══════════════════════════════════════════════════════════════════════════
    
    function getPaymentMethodName(method) {
        const names = {
            'cash': 'Efectivo',
            'card': 'Tarjeta',
            'yape': 'Yape',
            'plin': 'Plin',
            'transfer': 'Transferencia'
        };
        return names[method] || method;
    }
    
    // ═══════════════════════════════════════════════════════════════════════════
    // EXPORTAR FUNCIONES GLOBALES
    // ═══════════════════════════════════════════════════════════════════════════
    
    window.viewSaleDetails = viewSaleDetails;
    window.reprintReceipt = reprintReceipt;
    
    // ═══════════════════════════════════════════════════════════════════════════
    // INICIALIZAR AL CARGAR
    // ═══════════════════════════════════════════════════════════════════════════
    
    $(document).ready(function() {
        // Esperar a que MinimarketApp esté disponible
        function initWhenReady() {
            if (typeof MinimarketApp !== 'undefined') {
                init();
            } else {
                setTimeout(initWhenReady, 100);
            }
        }
        initWhenReady();
    });
    
})();
