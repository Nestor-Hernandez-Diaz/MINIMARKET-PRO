/**
 * ═══════════════════════════════════════════════════════════════════════════
 * EXPORT MANAGER - MÓDULO ESTÁNDAR DE EXPORTACIÓN
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Sistema unificado para exportación de datos a Excel y PDF
 * Mantiene consistencia visual y funcional en todo el proyecto
 * 
 * Uso:
 *   ExportManager.toExcel(config)
 *   ExportManager.toPDF(config)
 * 
 * @requires SheetJS (xlsx.full.min.js)
 * @requires jsPDF (jspdf.umd.min.js)
 * @requires jsPDF-AutoTable (jspdf.plugin.autotable.min.js)
 * 
 * @version 1.0.0
 * @author Minimarket Pro Team
 */

const ExportManager = {
    
    // ═══════════════════════════════════════════════════════════════════════════
    // CONFIGURACIÓN GLOBAL
    // ═══════════════════════════════════════════════════════════════════════════
    
    config: {
        company: {
            name: 'MINIMARKET PRO',
            ruc: '20123456789',
            address: 'Jr. Los Comerciantes 123',
            phone: '01-234-5678',
            website: 'www.minimarketpro.com'
        },
        styles: {
            primaryColor: '#3b82f6',      // Blue-600
            secondaryColor: '#6366f1',    // Indigo-600
            successColor: '#10b981',      // Green-500
            warningColor: '#f59e0b',      // Amber-500
            dangerColor: '#ef4444',       // Red-500
            grayColor: '#6b7280',         // Gray-500
            lightGray: '#f3f4f6'          // Gray-100
        }
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // EXPORTACIÓN A EXCEL
    // ═══════════════════════════════════════════════════════════════════════════
    
    /**
     * Exportar datos a Excel con formato profesional
     * 
     * @param {Object} options - Configuración de exportación
     * @param {Array} options.data - Datos a exportar (array de objetos)
     * @param {String} options.fileName - Nombre del archivo (sin extensión)
     * @param {String} options.sheetName - Nombre de la hoja principal
     * @param {Object} options.summary - Datos de resumen (opcional)
     * @param {Array} options.columnWidths - Anchos de columnas (opcional)
     * @param {Function} options.onSuccess - Callback de éxito (opcional)
     * @param {Function} options.onError - Callback de error (opcional)
     */
    toExcel(options) {
        try {
            // Validar dependencias
            if (typeof XLSX === 'undefined') {
                throw new Error('SheetJS (XLSX) no está cargado. Incluye xlsx.full.min.js');
            }

            // Validar datos requeridos
            if (!options.data || !Array.isArray(options.data)) {
                throw new Error('Se requiere un array de datos para exportar');
            }

            if (options.data.length === 0) {
                if (options.onError) {
                    options.onError('No hay datos para exportar');
                }
                return;
            }

            // Configuración por defecto
            const config = {
                fileName: options.fileName || 'Exportacion',
                sheetName: options.sheetName || 'Datos',
                data: options.data,
                summary: options.summary || null,
                columnWidths: options.columnWidths || null,
                summarySheetName: 'Resumen'
            };

            // Crear hoja principal con los datos
            const ws = XLSX.utils.json_to_sheet(config.data);

            // Aplicar anchos de columna personalizados
            if (config.columnWidths && Array.isArray(config.columnWidths)) {
                ws['!cols'] = config.columnWidths;
            } else {
                // Auto-ajustar anchos basados en el contenido
                const cols = this._calculateColumnWidths(config.data);
                ws['!cols'] = cols;
            }

            // Crear libro de trabajo
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, config.sheetName);

            // Agregar hoja de resumen si existe
            if (config.summary) {
                const summaryData = Array.isArray(config.summary) 
                    ? config.summary 
                    : this._objectToSummaryArray(config.summary);
                
                const wsSummary = XLSX.utils.json_to_sheet(summaryData);
                wsSummary['!cols'] = [{ wch: 30 }, { wch: 25 }];
                XLSX.utils.book_append_sheet(wb, wsSummary, config.summarySheetName);
            }

            // Generar nombre de archivo con fecha
            const timestamp = new Date().toISOString().split('T')[0];
            const fullFileName = `${config.fileName}_${timestamp}.xlsx`;

            // Descargar archivo
            XLSX.writeFile(wb, fullFileName);

            // Callback de éxito
            if (options.onSuccess) {
                options.onSuccess({
                    fileName: fullFileName,
                    rows: config.data.length,
                    sheets: config.summary ? 2 : 1
                });
            }

        } catch (error) {
            console.error('Error en exportación Excel:', error);
            if (options.onError) {
                options.onError(error.message);
            }
        }
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // EXPORTACIÓN A PDF
    // ═══════════════════════════════════════════════════════════════════════════
    
    /**
     * Exportar datos a PDF con formato profesional
     * 
     * @param {Object} options - Configuración de exportación
     * @param {Array} options.data - Datos para la tabla (array de arrays)
     * @param {Array} options.headers - Encabezados de columnas
     * @param {String} options.title - Título del documento
     * @param {String} options.fileName - Nombre del archivo (sin extensión)
     * @param {String} options.orientation - 'portrait' o 'landscape' (default: landscape)
     * @param {Object} options.kpis - KPIs para mostrar en header (opcional)
     * @param {Object} options.summary - Resumen para footer (opcional)
     * @param {Array} options.columnStyles - Estilos de columnas (opcional)
     * @param {Function} options.onSuccess - Callback de éxito (opcional)
     * @param {Function} options.onError - Callback de error (opcional)
     */
    toPDF(options) {
        try {
            // Validar dependencias
            if (typeof window.jspdf === 'undefined') {
                throw new Error('jsPDF no está cargado. Incluye jspdf.umd.min.js');
            }

            // Validar datos requeridos
            if (!options.data || !Array.isArray(options.data)) {
                throw new Error('Se requiere un array de datos para exportar');
            }

            if (!options.headers || !Array.isArray(options.headers)) {
                throw new Error('Se requieren encabezados para la tabla');
            }

            if (options.data.length === 0) {
                if (options.onError) {
                    options.onError('No hay datos para exportar');
                }
                return;
            }

            // Configuración por defecto
            const config = {
                title: options.title || 'Reporte',
                fileName: options.fileName || 'Reporte',
                orientation: options.orientation || 'landscape',
                headers: options.headers,
                data: options.data,
                kpis: options.kpis || null,
                summary: options.summary || null,
                columnStyles: options.columnStyles || {}
            };

            // Crear documento PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF(config.orientation);

            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 15;

            // ═══════════════════════════════════════════════════════════════════
            // HEADER
            // ═══════════════════════════════════════════════════════════════════
            
            // Fondo del header
            doc.setFillColor(59, 130, 246); // primaryColor
            doc.rect(0, 0, pageWidth, 35, 'F');

            // Logo y título de la empresa
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.setFont(undefined, 'bold');
            doc.text(this.config.company.name, margin, 15);

            // Título del reporte
            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.text(config.title, margin, 23);

            // Fecha de generación
            const now = new Date();
            const dateStr = now.toLocaleDateString('es-PE', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric' 
            });
            const timeStr = now.toLocaleTimeString('es-PE', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            doc.text(`Generado: ${dateStr} ${timeStr}`, margin, 30);

            // KPIs en el header (si existen)
            if (config.kpis) {
                doc.setFontSize(10);
                const kpiX = pageWidth - margin - 80;
                let kpiY = 12;
                
                for (const [key, value] of Object.entries(config.kpis)) {
                    doc.text(`${key}: ${value}`, kpiX, kpiY);
                    kpiY += 7;
                }
            }

            // ═══════════════════════════════════════════════════════════════════
            // TABLA
            // ═══════════════════════════════════════════════════════════════════
            
            doc.autoTable({
                startY: 40,
                head: [config.headers],
                body: config.data,
                margin: { left: margin, right: margin },
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                    overflow: 'linebreak'
                },
                headStyles: {
                    fillColor: [59, 130, 246], // primaryColor
                    textColor: 255,
                    fontStyle: 'bold',
                    halign: 'center'
                },
                columnStyles: config.columnStyles,
                alternateRowStyles: {
                    fillColor: [245, 247, 250] // lightGray
                },
                didDrawPage: (data) => {
                    // Pie de página con numeración
                    const pageCount = doc.internal.getNumberOfPages();
                    const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
                    
                    doc.setFontSize(8);
                    doc.setTextColor(128);
                    doc.text(
                        `Página ${currentPage} de ${pageCount}`,
                        pageWidth / 2,
                        pageHeight - 10,
                        { align: 'center' }
                    );
                    
                    // Footer con info de empresa
                    doc.text(
                        this.config.company.name,
                        margin,
                        pageHeight - 10
                    );
                    
                    doc.text(
                        this.config.company.website,
                        pageWidth - margin,
                        pageHeight - 10,
                        { align: 'right' }
                    );
                }
            });

            // ═══════════════════════════════════════════════════════════════════
            // RESUMEN FINAL (si existe)
            // ═══════════════════════════════════════════════════════════════════
            
            if (config.summary && Object.keys(config.summary).length > 0) {
                // Calcular altura necesaria para el resumen
                const summaryEntries = Object.entries(config.summary);
                const rowsNeeded = Math.ceil(summaryEntries.length / 3);
                const summaryHeight = 20 + (rowsNeeded * 8); // Título + filas
                
                let finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) 
                    ? doc.lastAutoTable.finalY + 15 
                    : 100;
                
                // Si no hay espacio, añadir nueva página
                if (finalY + summaryHeight > pageHeight - 20) {
                    doc.addPage();
                    finalY = 20;
                }
                
                // Fondo del resumen
                doc.setFillColor(249, 250, 251);
                doc.rect(margin, finalY, pageWidth - (margin * 2), summaryHeight, 'F');
                
                // Borde del resumen
                doc.setDrawColor(229, 231, 235);
                doc.rect(margin, finalY, pageWidth - (margin * 2), summaryHeight, 'S');
                
                // Título del resumen
                doc.setTextColor(59, 130, 246); // primaryColor
                doc.setFontSize(11);
                doc.setFont(undefined, 'bold');
                doc.text('RESUMEN', margin + 5, finalY + 10);
                
                // Línea divisoria
                doc.setDrawColor(59, 130, 246);
                doc.line(margin + 5, finalY + 13, margin + 50, finalY + 13);
                
                // Datos del resumen
                doc.setFontSize(9);
                
                let summaryX = margin + 8;
                let summaryY = finalY + 22;
                let column = 0;
                const columnWidth = (pageWidth - (margin * 2) - 10) / 3;
                
                for (const [key, value] of summaryEntries) {
                    // Clave en negrita gris
                    doc.setFont(undefined, 'bold');
                    doc.setTextColor(107, 114, 128); // gray-500
                    const keyText = `${key}: `;
                    doc.text(keyText, summaryX, summaryY);
                    
                    // Valor en negro
                    const keyWidth = doc.getTextWidth(keyText);
                    doc.setFont(undefined, 'normal');
                    doc.setTextColor(17, 24, 39); // gray-900
                    doc.text(String(value), summaryX + keyWidth, summaryY);
                    
                    column++;
                    if (column >= 3) {
                        column = 0;
                        summaryX = margin + 8;
                        summaryY += 8;
                    } else {
                        summaryX += columnWidth;
                    }
                }
            }

            // ═══════════════════════════════════════════════════════════════════
            // GUARDAR ARCHIVO
            // ═══════════════════════════════════════════════════════════════════
            
            const timestamp = new Date().toISOString().split('T')[0];
            const fullFileName = `${config.fileName}_${timestamp}.pdf`;
            
            doc.save(fullFileName);

            // Callback de éxito
            if (options.onSuccess) {
                options.onSuccess({
                    fileName: fullFileName,
                    rows: config.data.length,
                    pages: doc.internal.getNumberOfPages()
                });
            }

        } catch (error) {
            console.error('Error en exportación PDF:', error);
            if (options.onError) {
                options.onError(error.message);
            }
        }
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // UTILIDADES PRIVADAS
    // ═══════════════════════════════════════════════════════════════════════════
    
    /**
     * Calcular anchos de columna automáticamente
     * @private
     */
    _calculateColumnWidths(data) {
        if (!data || data.length === 0) return [];
        
        const firstRow = data[0];
        const columns = Object.keys(firstRow);
        
        return columns.map(col => {
            // Calcular ancho basado en el nombre de la columna
            let maxLength = col.length;
            
            // Revisar los primeros 10 registros para estimar ancho
            const sample = data.slice(0, 10);
            sample.forEach(row => {
                const value = String(row[col] || '');
                if (value.length > maxLength) {
                    maxLength = value.length;
                }
            });
            
            // Limitar ancho entre 10 y 50 caracteres
            const width = Math.min(Math.max(maxLength, 10), 50);
            return { wch: width };
        });
    },

    /**
     * Convertir objeto a array para resumen
     * @private
     */
    _objectToSummaryArray(obj) {
        return Object.entries(obj).map(([key, value]) => ({
            'Métrica': key,
            'Valor': value
        }));
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // HELPERS PARA PREPARACIÓN DE DATOS
    // ═══════════════════════════════════════════════════════════════════════════
    
    /**
     * Formatear moneda peruana
     */
    formatCurrency(amount) {
        return `S/ ${parseFloat(amount).toFixed(2)}`;
    },

    /**
     * Formatear fecha
     */
    formatDate(date, includeTime = false) {
        const d = new Date(date);
        const dateStr = d.toLocaleDateString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        if (includeTime) {
            const timeStr = d.toLocaleTimeString('es-PE', {
                hour: '2-digit',
                minute: '2-digit'
            });
            return `${dateStr} ${timeStr}`;
        }
        
        return dateStr;
    },

    /**
     * Truncar texto largo
     */
    truncate(text, maxLength = 50) {
        if (!text) return '';
        const str = String(text);
        return str.length > maxLength 
            ? str.substring(0, maxLength - 3) + '...' 
            : str;
    },

    /**
     * Validar que las bibliotecas estén cargadas
     */
    checkDependencies() {
        const missing = [];
        
        if (typeof XLSX === 'undefined') {
            missing.push('SheetJS (xlsx.full.min.js)');
        }
        
        if (typeof window.jspdf === 'undefined') {
            missing.push('jsPDF (jspdf.umd.min.js)');
        }
        
        if (missing.length > 0) {
            console.error('Dependencias faltantes:', missing.join(', '));
            return false;
        }
        
        return true;
    }
};

// Hacer disponible globalmente
window.ExportManager = ExportManager;

// Mensaje de inicialización
console.log('✅ ExportManager v1.0.0 cargado correctamente');
