/**
 * ============================================================================
 * MINIMARKET PRO - Sistema de Facturación Electrónica SUNAT
 * ============================================================================
 * Módulo: billing.js
 * Descripción: Gestión completa de comprobantes electrónicos SUNAT
 * Versión: 1.0.0
 * Última actualización: Noviembre 2024
 * ============================================================================
 */

// ============================================================================
// VARIABLES GLOBALES
// ============================================================================

let comprobantesTable = null;
let comprobantesData = [];
let filtrosActivos = {};

// Estados SUNAT permitidos
const ESTADOS_SUNAT = {
    PENDIENTE: 'pendiente',
    ACEPTADO: 'aceptado',
    RECHAZADO: 'rechazado',
    OBSERVADO: 'observado',
    ANULADO: 'anulado'
};

// Tipos de comprobante según SUNAT
const TIPOS_COMPROBANTE = {
    '01': { nombre: 'Factura', codigo: 'F', serie_prefix: 'F', color: 'yellow' },
    '03': { nombre: 'Boleta', codigo: 'B', serie_prefix: 'B', color: 'blue' },
    '07': { nombre: 'Nota de Crédito', codigo: 'NC', serie_prefix: 'NC', color: 'indigo' },
    '08': { nombre: 'Nota de Débito', codigo: 'ND', serie_prefix: 'ND', color: 'pink' }
};

// Motivos de anulación (Notas de Crédito)
const MOTIVOS_ANULACION = {
    '01': 'Anulación de la operación',
    '02': 'Anulación por error en el RUC',
    '03': 'Corrección por error en la descripción',
    '04': 'Descuento global',
    '05': 'Descuento por ítem',
    '06': 'Devolución total',
    '07': 'Devolución por ítem',
    '08': 'Bonificación',
    '09': 'Disminución en el valor',
    '10': 'Otros conceptos'
};

// ============================================================================
// INICIALIZACIÓN
// ============================================================================

/**
 * Genera datos de prueba para el Monitor SUNAT
 */
function generateMockSales() {
    const mockSales = [];
    const today = new Date();
    
    // Clientes de ejemplo
    const customers = [
        { name: 'EMPRESA ABC S.A.C.', docType: 'RUC', docNumber: '20123456789' },
        { name: 'COMERCIAL XYZ E.I.R.L.', docType: 'RUC', docNumber: '20987654321' },
        { name: 'Juan Pérez García', docType: 'DNI', docNumber: '43215678' },
        { name: 'María Torres López', docType: 'DNI', docNumber: '71234567' },
        { name: 'DISTRIBUIDORA NORTE SAC', docType: 'RUC', docNumber: '20456789123' },
        { name: 'Carlos Mendoza Ruiz', docType: 'DNI', docNumber: '08765432' },
        { name: 'INVERSIONES SUR EIRL', docType: 'RUC', docNumber: '20321654987' },
        { name: 'Ana Rodríguez Silva', docType: 'DNI', docNumber: '45678901' }
    ];
    
    // Productos de ejemplo
    const products = [
        { id: 1, name: 'Coca Cola 500ml', price: 3.50 },
        { id: 2, name: 'Papas Lays Original', price: 2.80 },
        { id: 3, name: 'Leche Gloria 1L', price: 4.20 },
        { id: 4, name: 'Pan Integral', price: 5.50 },
        { id: 5, name: 'Aceite Primor 1L', price: 12.90 },
        { id: 6, name: 'Arroz Costeño 1kg', price: 4.80 },
        { id: 7, name: 'Azúcar Rubia 1kg', price: 3.90 },
        { id: 8, name: 'Atún Florida 170g', price: 4.50 }
    ];
    
    // Métodos de pago
    const paymentMethods = ['efectivo', 'tarjeta', 'yape', 'plin'];
    
    // Generar 30 ventas de los últimos 7 días
    for (let i = 0; i < 30; i++) {
        const daysAgo = Math.floor(Math.random() * 7);
        const saleDate = new Date(today);
        saleDate.setDate(saleDate.getDate() - daysAgo);
        saleDate.setHours(Math.floor(Math.random() * 12) + 8, Math.floor(Math.random() * 60), 0);
        
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const numItems = Math.floor(Math.random() * 5) + 1;
        const items = [];
        let subtotal = 0;
        
        for (let j = 0; j < numItems; j++) {
            const product = products[Math.floor(Math.random() * products.length)];
            const quantity = Math.floor(Math.random() * 3) + 1;
            const itemTotal = product.price * quantity;
            
            items.push({
                id: product.id,
                name: product.name,
                quantity: quantity,
                price: product.price,
                total: itemTotal
            });
            
            subtotal += itemTotal;
        }
        
        const igv = subtotal * 0.18;
        const total = subtotal + igv;
        const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
        
        mockSales.push({
            id: Date.now() + i,
            timestamp: saleDate.toISOString(),
            documentType: customer.docType === 'RUC' ? 'factura' : 'boleta',
            documentNumber: `${customer.docType === 'RUC' ? 'F' : 'B'}001-${String(i + 1).padStart(8, '0')}`,
            customer: customer,
            items: items,
            totals: {
                subtotal: subtotal,
                discount: 0,
                igv: igv,
                total: total
            },
            payments: [{
                method: paymentMethod,
                amount: total
            }]
        });
    }
    
    return mockSales;
}

/**
 * Carga inicial de comprobantes
 */
function loadComprobantes() {
    console.log('📋 Cargando comprobantes electrónicos...');
    
    // Obtener ventas del localStorage (usa la misma clave que sales-history.js)
    let ventas = JSON.parse(localStorage.getItem('pos_sales_history') || '[]');
    
    // Si no hay ventas, generar datos de prueba
    if (ventas.length === 0) {
        console.log('⚠️ No hay ventas registradas, generando datos de prueba...');
        ventas = generateMockSales();
        localStorage.setItem('pos_sales_history', JSON.stringify(ventas));
    }
    
    // Transformar ventas a comprobantes
    comprobantesData = ventas.map((venta, index) => {
        // Determinar tipo de comprobante basado en cliente
        const tipoComprobante = venta.customer?.docType === 'RUC' ? '01' : '03'; // Factura si tiene RUC, sino Boleta
        
        // Generar serie y número
        const serie = TIPOS_COMPROBANTE[tipoComprobante].serie_prefix + '001';
        const numero = String(index + 1).padStart(8, '0');
        
        // Simular estado SUNAT (90% aceptado, 5% pendiente, 3% rechazado, 2% observado)
        let estadoSunat = ESTADOS_SUNAT.ACEPTADO;
        const random = Math.random();
        if (random > 0.95) estadoSunat = ESTADOS_SUNAT.PENDIENTE;
        else if (random > 0.92) estadoSunat = ESTADOS_SUNAT.RECHAZADO;
        else if (random > 0.90) estadoSunat = ESTADOS_SUNAT.OBSERVADO;
        
        // Generar respuesta SUNAT
        let respuestaSunat = '';
        let codigoRespuesta = '';
        const nombreComprobante = TIPOS_COMPROBANTE[tipoComprobante].nombre;
        
        switch (estadoSunat) {
            case ESTADOS_SUNAT.ACEPTADO:
                codigoRespuesta = '0';
                respuestaSunat = `La ${nombreComprobante} número ${serie}-${numero}, ha sido aceptada`;
                break;
            case ESTADOS_SUNAT.PENDIENTE:
                codigoRespuesta = '-';
                respuestaSunat = 'Pendiente de envío a SUNAT';
                break;
            case ESTADOS_SUNAT.RECHAZADO:
                const errores = [
                    '2324 - El dato ingresado en el RUC no cumple con el formato establecido',
                    '2335 - El dato ingresado en numero de documento de identidad del receptor no cumple con el formato establecido',
                    '4010 - El contribuyente no está autorizado a emitir comprobantes electrónicos'
                ];
                codigoRespuesta = '4010';
                respuestaSunat = errores[Math.floor(Math.random() * errores.length)];
                break;
            case ESTADOS_SUNAT.OBSERVADO:
                codigoRespuesta = '4000';
                respuestaSunat = '4000 - El comprobante fue aceptado con observaciones';
                break;
        }
        
        return {
            id: venta.id || Date.now() + index,
            fecha_emision: venta.timestamp || new Date().toISOString(),
            tipo_comprobante: tipoComprobante,
            serie: serie,
            numero: numero,
            serie_numero: serie + '-' + numero,
            cliente: {
                nombre: venta.customer?.name || 'Cliente General',
                documento_tipo: venta.customer?.docType || 'DNI',
                documento_numero: venta.customer?.docNumber || '00000000'
            },
            items: venta.items || [],
            subtotal: venta.totals?.subtotal || 0,
            igv: venta.totals?.igv || 0,
            total: venta.totals?.total || 0,
            metodo_pago: venta.payments?.[0]?.method || 'efectivo',
            estado_sunat: estadoSunat,
            codigo_respuesta: codigoRespuesta,
            respuesta_sunat: respuestaSunat,
            fecha_envio_sunat: estadoSunat !== ESTADOS_SUNAT.PENDIENTE ? venta.timestamp : null,
            hash: generateHash(serie + numero),
            xml_generado: estadoSunat !== ESTADOS_SUNAT.PENDIENTE,
            cdr_recibido: estadoSunat === ESTADOS_SUNAT.ACEPTADO,
            pdf_generado: true,
            comprobante_referencia: null, // Para notas de crédito/débito
            motivo_nota: null
        };
    });
    
    // Actualizar KPIs
    updateKPIs();
    
    // Cargar tabla
    loadDataTable();
    
    console.log('✅ Comprobantes cargados:', comprobantesData.length);
    console.log('📊 Muestra de comprobantes:', comprobantesData.slice(0, 3));
}

/**
 * Actualiza los KPIs del dashboard
 */
function updateKPIs() {
    const hoy = new Date().toISOString().split('T')[0];
    const comprobantesHoy = comprobantesData.filter(c => c.fecha_emision.startsWith(hoy));
    
    const total = comprobantesHoy.length;
    const aceptados = comprobantesHoy.filter(c => c.estado_sunat === ESTADOS_SUNAT.ACEPTADO).length;
    const pendientes = comprobantesHoy.filter(c => c.estado_sunat === ESTADOS_SUNAT.PENDIENTE).length;
    const rechazados = comprobantesHoy.filter(c => c.estado_sunat === ESTADOS_SUNAT.RECHAZADO).length;
    const observados = comprobantesHoy.filter(c => c.estado_sunat === ESTADOS_SUNAT.OBSERVADO).length;
    
    // Actualizar KPIs con validación
    const kpiTotal = document.getElementById('kpi-total');
    const kpiAceptados = document.getElementById('kpi-aceptados');
    const kpiPendientes = document.getElementById('kpi-pendientes');
    const kpiRechazados = document.getElementById('kpi-rechazados');
    const kpiObservados = document.getElementById('kpi-observados');
    
    if (kpiTotal) kpiTotal.textContent = total;
    if (kpiAceptados) kpiAceptados.textContent = aceptados;
    if (kpiPendientes) kpiPendientes.textContent = pendientes;
    if (kpiRechazados) kpiRechazados.textContent = rechazados;
    if (kpiObservados) kpiObservados.textContent = observados;
    
    console.log('📊 KPIs actualizados:', { total, aceptados, pendientes, rechazados, observados });
}

/**
 * Inicializa y carga la tabla DataTables
 */
function loadDataTable() {
    console.log('🔄 Inicializando DataTable...');
    
    // Destruir tabla existente si hay
    if (comprobantesTable) {
        comprobantesTable.destroy();
        comprobantesTable = null;
    }
    
    // Aplicar filtros si existen
    let dataFiltrada = [...comprobantesData];
    
    if (Object.keys(filtrosActivos).length > 0) {
        dataFiltrada = applyDataFilters(dataFiltrada);
    }
    
    console.log('📋 Datos filtrados:', dataFiltrada.length, 'de', comprobantesData.length);
    
    // Crear HTML de filas
    const tbody = document.getElementById('comprobantes-tbody');
    if (!tbody) {
        console.error('❌ No se encontró el elemento #comprobantes-tbody');
        return;
    }
    
    tbody.innerHTML = dataFiltrada.map(comprobante => createTableRow(comprobante)).join('');
    
    // Verificar que jQuery y DataTables estén disponibles
    if (typeof $ === 'undefined' || typeof $.fn.DataTable === 'undefined') {
        console.error('❌ jQuery o DataTables no están disponibles');
        return;
    }
    
    // Inicializar DataTable
    try {
        comprobantesTable = $('#comprobantes-table').DataTable({
            responsive: true,
            language: {
                url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            order: [[0, 'desc']], // Ordenar por fecha descendente
            pageLength: 25,
            columnDefs: [
                { targets: [8], orderable: false, className: 'text-center' } // Columna de acciones no ordenable
            ],
            dom: 't<"flex items-center justify-between pt-4"i<"flex items-center gap-2"lp>>'
        });
        
        console.log('✅ DataTable inicializada con', dataFiltrada.length, 'registros');
    } catch (error) {
        console.error('❌ Error al inicializar DataTable:', error);
    }
}

/**
 * Crea una fila de la tabla
 */
function createTableRow(comprobante) {
    const tipo = TIPOS_COMPROBANTE[comprobante.tipo_comprobante];
    const estadoBadge = getEstadoBadge(comprobante.estado_sunat);
    const tipoBadge = getTipoBadge(comprobante.tipo_comprobante);
    
    // Formatear fecha
    const fecha = new Date(comprobante.fecha_emision);
    const fechaFormato = fecha.toLocaleDateString('es-PE', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Formatear monto
    const montoFormato = new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN'
    }).format(comprobante.total);
    
    // Generar botones de acciones según estado
    const acciones = getAccionesBotones(comprobante);
    
    return `
        <tr data-id="${comprobante.id}">
            <td class="whitespace-nowrap">${fechaFormato}</td>
            <td>${tipoBadge}</td>
            <td class="font-mono font-semibold text-brand-dark">${comprobante.serie_numero}</td>
            <td>${comprobante.cliente.nombre}</td>
            <td class="font-mono text-sm">${comprobante.cliente.documento_numero}</td>
            <td class="font-semibold text-brand-dark">${montoFormato}</td>
            <td>${estadoBadge}</td>
            <td class="max-w-xs">
                <div class="text-xs text-gray-600 truncate" title="${comprobante.respuesta_sunat}">
                    ${comprobante.respuesta_sunat}
                </div>
            </td>
            <td>
                <div class="flex items-center gap-2">
                    ${acciones}
                </div>
            </td>
        </tr>
    `;
}

/**
 * Genera badge de estado SUNAT
 */
function getEstadoBadge(estado) {
    const badges = {
        [ESTADOS_SUNAT.ACEPTADO]: `<span class="badge-sunat badge-aceptado">
            <i class="ph-fill ph-check-circle"></i> Aceptado
        </span>`,
        [ESTADOS_SUNAT.PENDIENTE]: `<span class="badge-sunat badge-pendiente">
            <i class="ph-fill ph-clock"></i> Pendiente
        </span>`,
        [ESTADOS_SUNAT.RECHAZADO]: `<span class="badge-sunat badge-rechazado">
            <i class="ph-fill ph-x-circle"></i> Rechazado
        </span>`,
        [ESTADOS_SUNAT.OBSERVADO]: `<span class="badge-sunat badge-observado">
            <i class="ph-fill ph-warning"></i> Observado
        </span>`,
        [ESTADOS_SUNAT.ANULADO]: `<span class="badge-sunat badge-anulado">
            <i class="ph-fill ph-prohibit"></i> Anulado
        </span>`
    };
    return badges[estado] || '';
}

/**
 * Genera badge de tipo de comprobante
 */
function getTipoBadge(tipo) {
    const tipoInfo = TIPOS_COMPROBANTE[tipo];
    const badges = {
        '01': `<span class="badge-tipo badge-factura">${tipoInfo.nombre}</span>`,
        '03': `<span class="badge-tipo badge-boleta">${tipoInfo.nombre}</span>`,
        '07': `<span class="badge-tipo badge-nota-credito">${tipoInfo.nombre}</span>`,
        '08': `<span class="badge-tipo badge-nota-debito">${tipoInfo.nombre}</span>`
    };
    return badges[tipo] || '';
}

/**
 * Genera botones de acciones según estado
 */
function getAccionesBotones(comprobante) {
    let botones = ['<div class="action-icons">'];
    
    // Botón de reenvío (solo si está rechazado, observado o pendiente)
    if ([ESTADOS_SUNAT.RECHAZADO, ESTADOS_SUNAT.OBSERVADO, ESTADOS_SUNAT.PENDIENTE].includes(comprobante.estado_sunat)) {
        botones.push(`
            <button onclick="reenviarSUNAT('${comprobante.id}')" 
                    class="action-icon action-icon-upload" 
                    title="Reenviar a SUNAT">
                <i class="ph ph-cloud-arrow-up text-lg"></i>
            </button>
        `);
    }
    
    // Botón de descarga (XML, PDF, CDR)
    if (comprobante.xml_generado || comprobante.pdf_generado) {
        botones.push(`
            <button onclick="descargarComprobante('${comprobante.id}')" 
                    class="action-icon action-icon-download" 
                    title="Descargar XML/PDF/CDR">
                <i class="ph ph-download-simple text-lg"></i>
            </button>
        `);
    }
    
    // Botón de anulación (solo si está aceptado y no es nota de crédito/débito)
    if (comprobante.estado_sunat === ESTADOS_SUNAT.ACEPTADO && 
        !['07', '08'].includes(comprobante.tipo_comprobante)) {
        botones.push(`
            <button onclick="anularComprobante('${comprobante.id}')" 
                    class="action-icon action-icon-warning" 
                    title="Anular con Nota de Crédito">
                <i class="ph ph-file-minus text-lg"></i>
            </button>
        `);
    }
    
    // Botón de comunicación de baja (solo boletas aceptadas del día anterior)
    const esBoletaAnterior = comprobante.tipo_comprobante === '03' && 
                             !comprobante.fecha_emision.startsWith(new Date().toISOString().split('T')[0]);
    
    if (comprobante.estado_sunat === ESTADOS_SUNAT.ACEPTADO && esBoletaAnterior) {
        botones.push(`
            <button onclick="comunicarBaja('${comprobante.id}')" 
                    class="action-icon action-icon-delete" 
                    title="Comunicar Baja a SUNAT">
                <i class="ph ph-trash text-lg"></i>
            </button>
        `);
    }
    
    botones.push('</div>');
    return botones.join('');
}

// ============================================================================
// GESTIÓN DE FILTROS
// ============================================================================

/**
 * Aplica los filtros seleccionados
 */
function applyFilters() {
    console.log('🔍 Aplicando filtros...');
    
    // Obtener valores de filtros (compatibilidad con ambos IDs)
    const filterTipo = document.getElementById('filterTipo') || document.getElementById('filter-tipo');
    const filterEstado = document.getElementById('filterEstado') || document.getElementById('filter-estado');
    const filterFechaDesde = document.getElementById('filterFechaDesde') || document.getElementById('filter-fecha-desde');
    const filterFechaHasta = document.getElementById('filterFechaHasta') || document.getElementById('filter-fecha-hasta');
    const filterSearch = document.getElementById('filter-search');
    
    filtrosActivos = {
        tipo: filterTipo ? filterTipo.value : '',
        estado: filterEstado ? filterEstado.value : '',
        fechaDesde: filterFechaDesde ? filterFechaDesde.value : '',
        fechaHasta: filterFechaHasta ? filterFechaHasta.value : '',
        search: filterSearch ? filterSearch.value.toLowerCase() : ''
    };
    
    // Recargar tabla con filtros
    loadDataTable();
}

/**
 * Aplica filtros a los datos
 */
function applyDataFilters(data) {
    return data.filter(comprobante => {
        // Filtro por tipo
        if (filtrosActivos.tipo && comprobante.tipo_comprobante !== filtrosActivos.tipo) {
            return false;
        }
        
        // Filtro por estado
        if (filtrosActivos.estado && comprobante.estado_sunat !== filtrosActivos.estado) {
            return false;
        }
        
        // Filtro por fecha desde
        if (filtrosActivos.fechaDesde) {
            const fechaComprobante = comprobante.fecha_emision.split('T')[0];
            if (fechaComprobante < filtrosActivos.fechaDesde) {
                return false;
            }
        }
        
        // Filtro por fecha hasta
        if (filtrosActivos.fechaHasta) {
            const fechaComprobante = comprobante.fecha_emision.split('T')[0];
            if (fechaComprobante > filtrosActivos.fechaHasta) {
                return false;
            }
        }
        
        // Filtro por búsqueda
        if (filtrosActivos.search) {
            const searchTerm = filtrosActivos.search;
            const searchableText = `
                ${comprobante.serie_numero}
                ${comprobante.cliente.nombre}
                ${comprobante.cliente.documento_numero}
            `.toLowerCase();
            
            if (!searchableText.includes(searchTerm)) {
                return false;
            }
        }
        
        return true;
    });
}

/**
 * Limpia todos los filtros
 */
function clearFilters() {
    // Limpiar filtros (compatibilidad con ambos IDs)
    const filterTipo = document.getElementById('filterTipo') || document.getElementById('filter-tipo');
    const filterEstado = document.getElementById('filterEstado') || document.getElementById('filter-estado');
    const filterFechaDesde = document.getElementById('filterFechaDesde') || document.getElementById('filter-fecha-desde');
    const filterFechaHasta = document.getElementById('filterFechaHasta') || document.getElementById('filter-fecha-hasta');
    const filterSearch = document.getElementById('filter-search');
    
    if (filterTipo) filterTipo.value = '';
    if (filterEstado) filterEstado.value = '';
    if (filterFechaDesde) filterFechaDesde.value = '';
    if (filterFechaHasta) filterFechaHasta.value = '';
    if (filterSearch) filterSearch.value = '';
    
    filtrosActivos = {};
    loadDataTable();
    
    Swal.fire({
        icon: 'success',
        title: 'Filtros limpiados',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
    });
}

// ============================================================================
// ACCIONES SUNAT
// ============================================================================

/**
 * Reenvía un comprobante a SUNAT
 */
async function reenviarSUNAT(comprobanteId) {
    const comprobante = comprobantesData.find(c => c.id == comprobanteId);
    if (!comprobante) return;
    
    // Confirmación
    const result = await Swal.fire({
        title: '¿Reenviar a SUNAT?',
        html: `
            <div class="text-left">
                <p class="mb-2">Se reenviará el comprobante:</p>
                <p class="font-mono font-semibold text-brand-primary">${comprobante.serie_numero}</p>
                <p class="text-sm text-gray-600 mt-2">Cliente: ${comprobante.cliente.nombre}</p>
                <p class="text-sm text-gray-600">Monto: S/ ${comprobante.total.toFixed(2)}</p>
            </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: '<i class="ph-fill ph-cloud-arrow-up"></i> Sí, reenviar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#2563EB',
        showLoaderOnConfirm: true,
        preConfirm: async () => {
            return await enviarComprobanteASUNAT(comprobante);
        }
    });
    
    if (result.isConfirmed) {
        const response = result.value;
        
        // Actualizar estado del comprobante
        comprobante.estado_sunat = response.estado;
        comprobante.codigo_respuesta = response.codigo;
        comprobante.respuesta_sunat = response.mensaje;
        comprobante.fecha_envio_sunat = new Date().toISOString();
        comprobante.cdr_recibido = response.estado === ESTADOS_SUNAT.ACEPTADO;
        
        // Guardar cambios
        saveComprobantesChanges();
        
        // Mostrar resultado
        Swal.fire({
            icon: response.estado === ESTADOS_SUNAT.ACEPTADO ? 'success' : 'error',
            title: response.estado === ESTADOS_SUNAT.ACEPTADO ? '¡Comprobante Aceptado!' : 'Comprobante Rechazado',
            html: `
                <div class="text-left">
                    <p class="mb-2"><strong>Código:</strong> ${response.codigo}</p>
                    <p class="mb-2"><strong>Mensaje:</strong></p>
                    <p class="text-sm text-gray-700">${response.mensaje}</p>
                    ${response.hash ? `<p class="mt-2 text-xs font-mono text-gray-500">Hash: ${response.hash}</p>` : ''}
                </div>
            `,
            confirmButtonText: 'Aceptar'
        });
        
        // Recargar tabla
        loadDataTable();
        updateKPIs();
    }
}

/**
 * Simula el envío de comprobante a SUNAT
 */
async function enviarComprobanteASUNAT(comprobante) {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generar XML
    const xml = generateXML(comprobante);
    comprobante.xml_generado = true;
    
    // Simular respuesta de SUNAT (95% aceptado, 5% rechazado)
    const random = Math.random();
    
    if (random > 0.05) {
        // ACEPTADO
        return {
            estado: ESTADOS_SUNAT.ACEPTADO,
            codigo: '0',
            mensaje: `La ${TIPOS_COMPROBANTE[comprobante.tipo_comprobante].nombre} número ${comprobante.serie_numero}, ha sido aceptada`,
            hash: comprobante.hash,
            cdr: generateCDR(comprobante)
        };
    } else {
        // RECHAZADO
        const errores = [
            { codigo: '2324', mensaje: 'El dato ingresado en el RUC no cumple con el formato establecido' },
            { codigo: '2335', mensaje: 'El dato ingresado en numero de documento de identidad del receptor no cumple con el formato establecido' },
            { codigo: '4010', mensaje: 'El contribuyente no está autorizado a emitir comprobantes electrónicos' }
        ];
        const error = errores[Math.floor(Math.random() * errores.length)];
        
        return {
            estado: ESTADOS_SUNAT.RECHAZADO,
            codigo: error.codigo,
            mensaje: `${error.codigo} - ${error.mensaje}`,
            hash: null,
            cdr: null
        };
    }
}

/**
 * Descarga archivos del comprobante (XML, PDF, CDR)
 */
async function descargarComprobante(comprobanteId) {
    const comprobante = comprobantesData.find(c => c.id == comprobanteId);
    if (!comprobante) return;
    
    const opciones = [];
    
    if (comprobante.xml_generado) {
        opciones.push({ value: 'xml', text: 'XML - Comprobante electrónico' });
    }
    if (comprobante.pdf_generado) {
        opciones.push({ value: 'pdf', text: 'PDF - Representación impresa' });
    }
    if (comprobante.cdr_recibido) {
        opciones.push({ value: 'cdr', text: 'CDR - Constancia de recepción SUNAT' });
    }
    
    if (opciones.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Sin archivos disponibles',
            text: 'No hay archivos generados para descargar'
        });
        return;
    }
    
    const { value: tipoDescarga } = await Swal.fire({
        title: 'Seleccionar archivo',
        html: `
            <div class="text-left mb-4">
                <p class="text-sm text-gray-600 mb-2">Comprobante: <span class="font-mono font-semibold">${comprobante.serie_numero}</span></p>
                <p class="text-sm text-gray-600">Cliente: ${comprobante.cliente.nombre}</p>
            </div>
        `,
        input: 'select',
        inputOptions: Object.fromEntries(opciones.map(o => [o.value, o.text])),
        inputPlaceholder: 'Seleccione un archivo',
        showCancelButton: true,
        confirmButtonText: '<i class="ph-fill ph-download-simple"></i> Descargar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#059669',
        inputValidator: (value) => {
            if (!value) {
                return 'Debe seleccionar un archivo';
            }
        }
    });
    
    if (tipoDescarga) {
        downloadFile(comprobante, tipoDescarga);
        
        Swal.fire({
            icon: 'success',
            title: 'Descarga iniciada',
            text: `Descargando ${tipoDescarga.toUpperCase()}...`,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }
}

/**
 * Descarga un archivo específico
 */
function downloadFile(comprobante, tipo) {
    let contenido, nombreArchivo, mimeType;
    
    switch (tipo) {
        case 'xml':
            contenido = generateXML(comprobante);
            nombreArchivo = `${comprobante.serie_numero}.xml`;
            mimeType = 'application/xml';
            break;
        case 'pdf':
            // Aquí se integraría con el sistema de generación de PDFs del proyecto
            Swal.fire({
                icon: 'info',
                title: 'Generando PDF',
                text: 'Esta funcionalidad se integrará con el sistema de exportación',
                timer: 3000
            });
            return;
        case 'cdr':
            contenido = generateCDR(comprobante);
            nombreArchivo = `R-${comprobante.serie_numero}.xml`;
            mimeType = 'application/xml';
            break;
    }
    
    // Crear blob y descargar
    const blob = new Blob([contenido], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Anula un comprobante mediante Nota de Crédito
 */
async function anularComprobante(comprobanteId) {
    const comprobante = comprobantesData.find(c => c.id == comprobanteId);
    if (!comprobante) return;
    
    // Seleccionar motivo de anulación
    const { value: formValues } = await Swal.fire({
        title: 'Anular Comprobante',
        html: `
            <div class="text-left mb-4">
                <p class="text-sm text-gray-600 mb-1">Se generará una Nota de Crédito para anular:</p>
                <p class="font-mono font-semibold text-brand-primary text-lg">${comprobante.serie_numero}</p>
                <p class="text-sm text-gray-600 mt-2">Cliente: ${comprobante.cliente.nombre}</p>
                <p class="text-sm font-semibold text-brand-dark">Monto: S/ ${comprobante.total.toFixed(2)}</p>
            </div>
            <div class="text-left">
                <label class="block text-sm font-medium text-brand-dark mb-2">Motivo de anulación:</label>
                <select id="motivo-anulacion" class="swal2-input w-full p-2 border rounded">
                    ${Object.entries(MOTIVOS_ANULACION).map(([codigo, descripcion]) => 
                        `<option value="${codigo}">${codigo} - ${descripcion}</option>`
                    ).join('')}
                </select>
                
                <label class="block text-sm font-medium text-brand-dark mb-2 mt-3">Observaciones:</label>
                <textarea id="observaciones-anulacion" class="swal2-textarea w-full" placeholder="Ingrese las observaciones..." rows="3"></textarea>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: '<i class="ph-fill ph-file-minus"></i> Generar Nota de Crédito',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#DC2626',
        width: '600px',
        preConfirm: () => {
            const motivo = document.getElementById('motivo-anulacion').value;
            const observaciones = document.getElementById('observaciones-anulacion').value;
            
            if (!observaciones) {
                Swal.showValidationMessage('Debe ingresar las observaciones');
                return false;
            }
            
            return { motivo, observaciones };
        }
    });
    
    if (formValues) {
        // Generar Nota de Crédito
        const notaCredito = {
            id: Date.now(),
            fecha_emision: new Date().toISOString(),
            tipo_comprobante: '07', // Nota de Crédito
            serie: 'NC001',
            numero: String(comprobantesData.filter(c => c.tipo_comprobante === '07').length + 1).padStart(8, '0'),
            serie_numero: '',
            cliente: comprobante.cliente,
            items: comprobante.items,
            subtotal: comprobante.subtotal,
            igv: comprobante.igv,
            total: comprobante.total,
            metodo_pago: comprobante.metodo_pago,
            estado_sunat: ESTADOS_SUNAT.PENDIENTE,
            codigo_respuesta: '-',
            respuesta_sunat: 'Pendiente de envío a SUNAT',
            fecha_envio_sunat: null,
            hash: '',
            xml_generado: false,
            cdr_recibido: false,
            pdf_generado: true,
            comprobante_referencia: {
                tipo: comprobante.tipo_comprobante,
                serie_numero: comprobante.serie_numero,
                fecha: comprobante.fecha_emision
            },
            motivo_nota: {
                codigo: formValues.motivo,
                descripcion: MOTIVOS_ANULACION[formValues.motivo],
                observaciones: formValues.observaciones
            }
        };
        
        notaCredito.serie_numero = notaCredito.serie + '-' + notaCredito.numero;
        notaCredito.hash = generateHash(notaCredito.serie_numero);
        
        // Agregar a la lista
        comprobantesData.unshift(notaCredito);
        
        // Marcar comprobante original como anulado
        comprobante.estado_sunat = ESTADOS_SUNAT.ANULADO;
        comprobante.respuesta_sunat = `Anulado mediante ${notaCredito.serie_numero}`;
        
        // Guardar cambios
        saveComprobantesChanges();
        
        // Mostrar confirmación
        const resultEnvio = await Swal.fire({
            icon: 'success',
            title: 'Nota de Crédito Generada',
            html: `
                <div class="text-left">
                    <p class="mb-2">Se ha generado la Nota de Crédito:</p>
                    <p class="font-mono font-semibold text-brand-primary text-lg">${notaCredito.serie_numero}</p>
                    <p class="text-sm text-gray-600 mt-3">¿Desea enviarla a SUNAT ahora?</p>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: '<i class="ph-fill ph-cloud-arrow-up"></i> Sí, enviar ahora',
            cancelButtonText: 'Enviar después',
            confirmButtonColor: '#2563EB'
        });
        
        if (resultEnvio.isConfirmed) {
            await reenviarSUNAT(notaCredito.id);
        } else {
            // Recargar tabla
            loadDataTable();
            updateKPIs();
        }
    }
}

/**
 * Comunica la baja de un comprobante (solo boletas)
 */
async function comunicarBaja(comprobanteId) {
    const comprobante = comprobantesData.find(c => c.id == comprobanteId);
    if (!comprobante) return;
    
    // Verificar que sea boleta
    if (comprobante.tipo_comprobante !== '03') {
        Swal.fire({
            icon: 'error',
            title: 'Operación no permitida',
            text: 'Solo se pueden dar de baja las boletas. Para facturas use Nota de Crédito.'
        });
        return;
    }
    
    // Confirmación
    const { value: motivo } = await Swal.fire({
        title: 'Comunicar Baja a SUNAT',
        html: `
            <div class="text-left mb-4">
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                    <p class="text-sm text-yellow-800">
                        <i class="ph-fill ph-warning text-lg"></i>
                        <strong>Importante:</strong> La comunicación de baja es irreversible.
                    </p>
                </div>
                <p class="text-sm text-gray-600 mb-1">Comprobante a dar de baja:</p>
                <p class="font-mono font-semibold text-brand-primary text-lg">${comprobante.serie_numero}</p>
                <p class="text-sm text-gray-600 mt-2">Cliente: ${comprobante.cliente.nombre}</p>
                <p class="text-sm font-semibold text-brand-dark">Monto: S/ ${comprobante.total.toFixed(2)}</p>
            </div>
            <div class="text-left">
                <label class="block text-sm font-medium text-brand-dark mb-2">Motivo de la baja:</label>
                <textarea id="motivo-baja" class="swal2-textarea w-full" placeholder="Ejemplo: Error en la emisión, anulación por el cliente, etc." rows="3"></textarea>
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: '<i class="ph-fill ph-trash"></i> Comunicar Baja',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#EA580C',
        width: '600px',
        preConfirm: () => {
            const motivoBaja = document.getElementById('motivo-baja').value;
            
            if (!motivoBaja) {
                Swal.showValidationMessage('Debe ingresar el motivo de la baja');
                return false;
            }
            
            return motivoBaja;
        }
    });
    
    if (motivo) {
        // Simular envío a SUNAT
        Swal.fire({
            title: 'Enviando a SUNAT...',
            html: 'Por favor espere',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Actualizar estado
        comprobante.estado_sunat = ESTADOS_SUNAT.ANULADO;
        comprobante.respuesta_sunat = `Baja comunicada a SUNAT. Motivo: ${motivo}`;
        comprobante.fecha_baja = new Date().toISOString();
        comprobante.motivo_baja = motivo;
        
        // Guardar cambios
        saveComprobantesChanges();
        
        Swal.fire({
            icon: 'success',
            title: 'Baja Comunicada',
            html: `
                <div class="text-left">
                    <p class="mb-2">La baja del comprobante ha sido comunicada exitosamente a SUNAT:</p>
                    <p class="font-mono font-semibold text-brand-primary">${comprobante.serie_numero}</p>
                    <p class="text-sm text-gray-600 mt-3">El comprobante ha sido marcado como anulado.</p>
                </div>
            `,
            confirmButtonText: 'Aceptar'
        });
        
        // Recargar tabla
        loadDataTable();
        updateKPIs();
    }
}

// ============================================================================
// SINCRONIZACIÓN Y ACTUALIZACIÓN
// ============================================================================

/**
 * Sincroniza con SUNAT (obtiene estados actualizados)
 */
async function syncWithSUNAT() {
    Swal.fire({
        title: 'Sincronizando con SUNAT...',
        html: 'Obteniendo estados actualizados de comprobantes',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });
    
    // Simular sincronización
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Contar comprobantes pendientes
    const pendientes = comprobantesData.filter(c => c.estado_sunat === ESTADOS_SUNAT.PENDIENTE);
    
    // Simular actualización de algunos pendientes
    let actualizados = 0;
    for (const comprobante of pendientes) {
        if (Math.random() > 0.5) {
            const response = await enviarComprobanteASUNAT(comprobante);
            comprobante.estado_sunat = response.estado;
            comprobante.codigo_respuesta = response.codigo;
            comprobante.respuesta_sunat = response.mensaje;
            comprobante.fecha_envio_sunat = new Date().toISOString();
            comprobante.cdr_recibido = response.estado === ESTADOS_SUNAT.ACEPTADO;
            actualizados++;
        }
    }
    
    // Guardar cambios
    saveComprobantesChanges();
    
    Swal.fire({
        icon: 'success',
        title: 'Sincronización Completa',
        html: `
            <div class="text-left">
                <p class="mb-2">Se sincronizaron ${comprobantesData.length} comprobantes</p>
                <p class="text-sm text-gray-600">Comprobantes actualizados: ${actualizados}</p>
                <p class="text-sm text-gray-600">Pendientes restantes: ${pendientes.length - actualizados}</p>
            </div>
        `,
        confirmButtonText: 'Aceptar'
    });
    
    // Recargar tabla y KPIs
    loadDataTable();
    updateKPIs();
}

/**
 * Refresca los datos
 */
function refreshData() {
    loadComprobantes();
    
    Swal.fire({
        icon: 'success',
        title: 'Datos actualizados',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
    });
}

// ============================================================================
// EXPORTACIÓN
// ============================================================================

/**
 * Exporta a Excel
 */
function exportToExcel() {
    const dataExport = prepareDataForExport();
    
    if (dataExport.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Sin datos',
            text: 'No hay comprobantes para exportar'
        });
        return;
    }
    
    // Usar ExportManager del proyecto
    if (typeof ExportManager !== 'undefined') {
        const config = {
            filename: `Comprobantes_SUNAT_${new Date().toISOString().split('T')[0]}`,
            sheetName: 'Comprobantes',
            title: 'Monitor SUNAT - Comprobantes Electrónicos',
            company: 'MINIMARKET PRO',
            data: dataExport,
            summary: calculateSummary()
        };
        
        ExportManager.exportToExcel(config);
    } else {
        console.warn('ExportManager no disponible, usando exportación básica');
        exportToExcelBasic(dataExport);
    }
}

/**
 * Exporta a PDF
 */
function exportToPDF() {
    const dataExport = prepareDataForExport();
    
    if (dataExport.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Sin datos',
            text: 'No hay comprobantes para exportar'
        });
        return;
    }
    
    // Usar ExportManager del proyecto
    if (typeof ExportManager !== 'undefined') {
        const config = {
            filename: `Comprobantes_SUNAT_${new Date().toISOString().split('T')[0]}`,
            title: 'Monitor SUNAT - Comprobantes Electrónicos',
            company: 'MINIMARKET PRO',
            orientation: 'landscape',
            data: dataExport,
            summary: calculateSummary()
        };
        
        ExportManager.exportToPDF(config);
    } else {
        console.warn('ExportManager no disponible, usando exportación básica');
        exportToPDFBasic(dataExport);
    }
}

/**
 * Prepara los datos para exportación
 */
function prepareDataForExport() {
    let data = [...comprobantesData];
    
    // Aplicar filtros si existen
    if (Object.keys(filtrosActivos).length > 0) {
        data = applyDataFilters(data);
    }
    
    return data.map(c => ({
        'Fecha Emisión': new Date(c.fecha_emision).toLocaleString('es-PE'),
        'Tipo': TIPOS_COMPROBANTE[c.tipo_comprobante].nombre,
        'Serie-Número': c.serie_numero,
        'Cliente': c.cliente.nombre,
        'Documento': c.cliente.documento_numero,
        'Subtotal': c.subtotal,
        'IGV': c.igv,
        'Total': c.total,
        'Estado SUNAT': c.estado_sunat.toUpperCase(),
        'Código Respuesta': c.codigo_respuesta,
        'Mensaje SUNAT': c.respuesta_sunat,
        'Fecha Envío': c.fecha_envio_sunat ? new Date(c.fecha_envio_sunat).toLocaleString('es-PE') : '-'
    }));
}

/**
 * Calcula resumen para exportación
 */
function calculateSummary() {
    let data = [...comprobantesData];
    
    if (Object.keys(filtrosActivos).length > 0) {
        data = applyDataFilters(data);
    }
    
    return {
        'Total Comprobantes': data.length,
        'Aceptados': data.filter(c => c.estado_sunat === ESTADOS_SUNAT.ACEPTADO).length,
        'Pendientes': data.filter(c => c.estado_sunat === ESTADOS_SUNAT.PENDIENTE).length,
        'Rechazados': data.filter(c => c.estado_sunat === ESTADOS_SUNAT.RECHAZADO).length,
        'Observados': data.filter(c => c.estado_sunat === ESTADOS_SUNAT.OBSERVADO).length,
        'Anulados': data.filter(c => c.estado_sunat === ESTADOS_SUNAT.ANULADO).length,
        'Monto Total': data.reduce((sum, c) => sum + c.total, 0).toFixed(2)
    };
}

// ============================================================================
// UTILIDADES
// ============================================================================

/**
 * Genera un hash para el comprobante
 */
function generateHash(data) {
    let hash = 0;
    const str = data + Date.now();
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(16, '0');
}

/**
 * Genera XML del comprobante
 */
function generateXML(comprobante) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
    <cbc:ID>${comprobante.serie_numero}</cbc:ID>
    <cbc:IssueDate>${comprobante.fecha_emision.split('T')[0]}</cbc:IssueDate>
    <cbc:InvoiceTypeCode>${comprobante.tipo_comprobante}</cbc:InvoiceTypeCode>
    <cac:AccountingCustomerParty>
        <cac:Party>
            <cac:PartyName>
                <cbc:Name>${comprobante.cliente.nombre}</cbc:Name>
            </cac:PartyName>
            <cac:PartyIdentification>
                <cbc:ID>${comprobante.cliente.documento_numero}</cbc:ID>
            </cac:PartyIdentification>
        </cac:Party>
    </cac:AccountingCustomerParty>
    <cac:LegalMonetaryTotal>
        <cbc:PayableAmount currencyID="PEN">${comprobante.total.toFixed(2)}</cbc:PayableAmount>
    </cac:LegalMonetaryTotal>
</Invoice>`;
}

/**
 * Genera CDR (Constancia de Recepción)
 */
function generateCDR(comprobante) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<ApplicationResponse xmlns="urn:oasis:names:specification:ubl:schema:xsd:ApplicationResponse-2">
    <cac:DocumentResponse>
        <cac:Response>
            <cbc:ResponseCode>0</cbc:ResponseCode>
            <cbc:Description>La ${TIPOS_COMPROBANTE[comprobante.tipo_comprobante].nombre} número ${comprobante.serie_numero}, ha sido aceptada</cbc:Description>
        </cac:Response>
        <cac:DocumentReference>
            <cbc:ID>${comprobante.serie_numero}</cbc:ID>
        </cac:DocumentReference>
    </cac:DocumentResponse>
</ApplicationResponse>`;
}

/**
 * Guarda cambios en localStorage
 */
function saveComprobantesChanges() {
    // Aquí se sincronizarían los cambios con las ventas en localStorage
    // Por ahora solo guardamos los comprobantes
    localStorage.setItem('comprobantes_sunat', JSON.stringify(comprobantesData));
    console.log('💾 Cambios guardados en localStorage');
}

/**
 * Exportación básica a Excel (fallback)
 */
function exportToExcelBasic(data) {
    console.log('Exportando a Excel (básico):', data.length, 'registros');
    Swal.fire({
        icon: 'info',
        title: 'Exportación básica',
        text: 'Se utilizará el sistema estándar de exportación',
        timer: 3000
    });
}

/**
 * Exportación básica a PDF (fallback)
 */
function exportToPDFBasic(data) {
    console.log('Exportando a PDF (básico):', data.length, 'registros');
    Swal.fire({
        icon: 'info',
        title: 'Exportación básica',
        text: 'Se utilizará el sistema estándar de exportación',
        timer: 3000
    });
}

// ============================================================================
// INICIALIZACIÓN AUTOMÁTICA
// ============================================================================

console.log('✅ billing.js cargado correctamente');

// Esperar a que el DOM esté listo para agregar event listeners
$(document).ready(function() {
    // Agregar event listeners para los nuevos botones con patrón estándar
    $('#btnApplyFilters').on('click', function() {
        applyFilters();
    });
    
    $('#btnClearFilters').on('click', function() {
        clearFilters();
    });
    
    $('#btnExportExcel').on('click', function() {
        exportToExcel();
    });
    
    $('#btnExportPDF').on('click', function() {
        exportToPDF();
    });
    
    console.log('✅ Event listeners de filtros agregados correctamente');
});
