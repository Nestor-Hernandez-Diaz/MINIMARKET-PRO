# 📊 Guía de Uso: ExportManager

Sistema unificado de exportación para Excel y PDF en todo el proyecto Minimarket Pro.

## 📦 Requisitos

Incluir en el HTML antes de `export-manager.js`:

```html
<!-- SheetJS para Excel -->
<script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>

<!-- jsPDF para PDF -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>

<!-- ExportManager -->
<script src="../../../js/utils/export-manager.js"></script>
```

---

## 🟢 EXPORTAR A EXCEL

### Ejemplo Básico

```javascript
// Datos de productos
const productos = [
    { codigo: 'P001', nombre: 'Coca Cola 500ml', categoria: 'Bebidas', precio: 2.50, stock: 150 },
    { codigo: 'P002', nombre: 'Pan Integral', categoria: 'Panadería', precio: 3.00, stock: 80 },
    { codigo: 'P003', nombre: 'Leche Gloria 1L', categoria: 'Lácteos', precio: 4.50, stock: 200 }
];

// Preparar datos para Excel
const excelData = productos.map(p => ({
    'Código': p.codigo,
    'Nombre': p.nombre,
    'Categoría': p.categoria,
    'Precio': ExportManager.formatCurrency(p.precio),
    'Stock': p.stock
}));

// Exportar
ExportManager.toExcel({
    data: excelData,
    fileName: 'Catalogo_Productos',
    sheetName: 'Productos',
    onSuccess: (result) => {
        console.log(`✅ Exportado: ${result.fileName} (${result.rows} registros)`);
    },
    onError: (error) => {
        console.error(`❌ Error: ${error}`);
    }
});
```

### Ejemplo con Resumen

```javascript
// Calcular totales
const totalProductos = productos.length;
const valorInventario = productos.reduce((sum, p) => sum + (p.precio * p.stock), 0);

// Resumen
const summary = {
    'Total Productos': totalProductos,
    'Valor Inventario': ExportManager.formatCurrency(valorInventario),
    'Categorías': '3',
    'Fecha Reporte': ExportManager.formatDate(new Date(), true)
};

ExportManager.toExcel({
    data: excelData,
    fileName: 'Catalogo_Productos',
    sheetName: 'Productos',
    summary: summary,  // ✅ Crea hoja "Resumen" adicional
    columnWidths: [
        { wch: 12 },  // Código
        { wch: 30 },  // Nombre
        { wch: 15 },  // Categoría
        { wch: 12 },  // Precio
        { wch: 10 }   // Stock
    ],
    onSuccess: (result) => {
        MinimarketApp.ui.showToast(
            `Exportado ${result.rows} productos a Excel`, 
            'success'
        );
    }
});
```

---

## 🔴 EXPORTAR A PDF

### Ejemplo Básico

```javascript
// Preparar headers
const headers = ['Código', 'Nombre', 'Categoría', 'Precio', 'Stock'];

// Preparar datos (array de arrays)
const pdfData = productos.map(p => [
    p.codigo,
    ExportManager.truncate(p.nombre, 30),
    p.categoria,
    ExportManager.formatCurrency(p.precio),
    p.stock
]);

// Exportar
ExportManager.toPDF({
    data: pdfData,
    headers: headers,
    title: 'Catálogo de Productos',
    fileName: 'Catalogo_Productos',
    orientation: 'portrait',  // o 'landscape'
    onSuccess: (result) => {
        console.log(`✅ PDF generado: ${result.fileName} (${result.pages} páginas)`);
    }
});
```

### Ejemplo Completo con KPIs y Resumen

```javascript
// KPIs para header
const kpis = {
    'Total Productos': totalProductos,
    'Valor Total': ExportManager.formatCurrency(valorInventario),
    'Categorías': '3'
};

// Resumen para footer
const summary = {
    'Total Items': totalProductos,
    'Valor Inventario': ExportManager.formatCurrency(valorInventario),
    'Stock Promedio': Math.round(productos.reduce((sum, p) => sum + p.stock, 0) / totalProductos)
};

// Estilos de columnas
const columnStyles = {
    0: { cellWidth: 25, halign: 'center' },  // Código
    1: { cellWidth: 80, halign: 'left' },    // Nombre
    2: { cellWidth: 30, halign: 'center' },  // Categoría
    3: { cellWidth: 25, halign: 'right' },   // Precio
    4: { cellWidth: 20, halign: 'center' }   // Stock
};

ExportManager.toPDF({
    data: pdfData,
    headers: headers,
    title: 'Catálogo de Productos',
    fileName: 'Catalogo_Productos',
    orientation: 'portrait',
    kpis: kpis,           // ✅ Muestra en header
    summary: summary,     // ✅ Muestra en footer
    columnStyles: columnStyles,
    onSuccess: (result) => {
        MinimarketApp.ui.showToast(
            `Generado PDF con ${result.rows} productos`, 
            'success'
        );
    }
});
```

---

## 🛠️ Métodos Helper

### formatCurrency(amount)
```javascript
ExportManager.formatCurrency(12.50);  // "S/ 12.50"
```

### formatDate(date, includeTime)
```javascript
ExportManager.formatDate(new Date());           // "24/11/2025"
ExportManager.formatDate(new Date(), true);     // "24/11/2025 10:30"
```

### truncate(text, maxLength)
```javascript
ExportManager.truncate('Texto muy largo que necesita recorte', 20);  
// "Texto muy largo q..."
```

### checkDependencies()
```javascript
if (ExportManager.checkDependencies()) {
    console.log('✅ Todas las bibliotecas cargadas');
}
```

---

## 📋 Ejemplos por Módulo

### 1️⃣ Productos (Inventario)

```javascript
function exportarProductos() {
    const productos = obtenerProductosFiltrados();
    
    // EXCEL
    const excelData = productos.map(p => ({
        'Código': p.codigo,
        'Nombre': p.nombre,
        'Categoría': p.categoria,
        'Marca': p.marca,
        'Precio Compra': p.precioCompra.toFixed(2),
        'Precio Venta': p.precioVenta.toFixed(2),
        'Stock': p.stock,
        'Stock Mínimo': p.stockMinimo,
        'Estado': p.activo ? 'Activo' : 'Inactivo'
    }));
    
    ExportManager.toExcel({
        data: excelData,
        fileName: 'Inventario_Productos',
        sheetName: 'Productos',
        summary: {
            'Total Productos': productos.length,
            'Productos Activos': productos.filter(p => p.activo).length,
            'Valor Inventario': ExportManager.formatCurrency(
                productos.reduce((sum, p) => sum + (p.precioVenta * p.stock), 0)
            )
        }
    });
    
    // PDF
    const pdfData = productos.map(p => [
        p.codigo,
        ExportManager.truncate(p.nombre, 30),
        p.categoria,
        ExportManager.formatCurrency(p.precioVenta),
        p.stock,
        p.activo ? 'Sí' : 'No'
    ]);
    
    ExportManager.toPDF({
        data: pdfData,
        headers: ['Código', 'Nombre', 'Categoría', 'Precio', 'Stock', 'Activo'],
        title: 'Inventario de Productos',
        fileName: 'Inventario_Productos',
        orientation: 'landscape'
    });
}
```

### 2️⃣ Categorías

```javascript
function exportarCategorias() {
    const categorias = obtenerCategorias();
    
    // EXCEL
    const excelData = categorias.map(c => ({
        'ID': c.id,
        'Nombre': c.nombre,
        'Descripción': c.descripcion,
        'Total Productos': c.totalProductos,
        'Estado': c.activo ? 'Activo' : 'Inactivo'
    }));
    
    ExportManager.toExcel({
        data: excelData,
        fileName: 'Listado_Categorias',
        sheetName: 'Categorías'
    });
    
    // PDF
    const pdfData = categorias.map(c => [
        c.id,
        c.nombre,
        ExportManager.truncate(c.descripcion, 50),
        c.totalProductos,
        c.activo ? 'Activo' : 'Inactivo'
    ]);
    
    ExportManager.toPDF({
        data: pdfData,
        headers: ['ID', 'Nombre', 'Descripción', 'Productos', 'Estado'],
        title: 'Listado de Categorías',
        fileName: 'Listado_Categorias',
        orientation: 'portrait'
    });
}
```

### 3️⃣ Listas de Precios

```javascript
function exportarListaPrecios(listaId) {
    const items = obtenerItemsListaPrecios(listaId);
    
    // EXCEL
    const excelData = items.map(item => ({
        'Producto': item.nombreProducto,
        'Código': item.codigoProducto,
        'Precio Base': item.precioBase.toFixed(2),
        'Descuento %': item.descuentoPorcentaje,
        'Precio Final': item.precioFinal.toFixed(2),
        'Margen %': item.margenPorcentaje
    }));
    
    ExportManager.toExcel({
        data: excelData,
        fileName: `Lista_Precios_${listaId}`,
        sheetName: 'Precios',
        summary: {
            'Total Items': items.length,
            'Descuento Promedio': `${calcularDescuentoPromedio(items)}%`,
            'Margen Promedio': `${calcularMargenPromedio(items)}%`
        }
    });
}
```

### 4️⃣ Control de Lotes

```javascript
function exportarLotes() {
    const lotes = obtenerLotesFiltrados();
    
    // EXCEL
    const excelData = lotes.map(lote => ({
        'Lote': lote.numeroLote,
        'Producto': lote.nombreProducto,
        'Fecha Ingreso': ExportManager.formatDate(lote.fechaIngreso),
        'Fecha Vencimiento': ExportManager.formatDate(lote.fechaVencimiento),
        'Stock Inicial': lote.stockInicial,
        'Stock Actual': lote.stockActual,
        'Precio Compra': lote.precioCompra.toFixed(2),
        'Estado': lote.estado
    }));
    
    ExportManager.toExcel({
        data: excelData,
        fileName: 'Control_Lotes',
        sheetName: 'Lotes',
        columnWidths: [
            { wch: 15 },  // Lote
            { wch: 30 },  // Producto
            { wch: 15 },  // Fecha Ingreso
            { wch: 15 },  // Fecha Vencimiento
            { wch: 12 },  // Stock Inicial
            { wch: 12 },  // Stock Actual
            { wch: 15 },  // Precio Compra
            { wch: 12 }   // Estado
        ]
    });
    
    // PDF
    const pdfData = lotes.map(lote => [
        lote.numeroLote,
        ExportManager.truncate(lote.nombreProducto, 25),
        ExportManager.formatDate(lote.fechaVencimiento),
        lote.stockActual,
        lote.estado
    ]);
    
    ExportManager.toPDF({
        data: pdfData,
        headers: ['Lote', 'Producto', 'Vencimiento', 'Stock', 'Estado'],
        title: 'Control de Lotes',
        fileName: 'Control_Lotes',
        orientation: 'landscape',
        kpis: {
            'Total Lotes': lotes.length,
            'Por Vencer': lotes.filter(l => l.diasVencimiento <= 30).length
        }
    });
}
```

---

## ⚙️ Configuración Global

Puedes personalizar la configuración en `export-manager.js`:

```javascript
ExportManager.config = {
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
};
```

---

## ✅ Ventajas del Estándar

1. **Consistencia Visual**: Todos los reportes tienen el mismo look & feel
2. **Mantenibilidad**: Cambios en un solo lugar afectan todo el proyecto
3. **Reutilización**: Código limpio y DRY (Don't Repeat Yourself)
4. **Profesionalismo**: Headers, footers, KPIs automáticos
5. **Validaciones**: Manejo de errores incorporado
6. **Callbacks**: Feedback al usuario automático

---

## 🎯 Mejores Prácticas

1. ✅ Siempre validar datos antes de exportar
2. ✅ Usar helpers de formato (formatCurrency, formatDate, truncate)
3. ✅ Incluir KPIs relevantes en PDF
4. ✅ Agregar hojas de resumen en Excel
5. ✅ Nombres de archivo descriptivos con timestamp
6. ✅ Callbacks para feedback al usuario
7. ✅ Truncar textos largos en PDF
8. ✅ Definir anchos de columna apropiados

---

## 📞 Soporte

Para preguntas o mejoras del ExportManager:
- Ver código fuente: `/js/utils/export-manager.js`
- Ejemplo implementado: `/js/sucursal/sales-history.js`
- Versión actual: **1.0.0**

---

**Última actualización:** Noviembre 2025  
**Autor:** Minimarket Pro Team
