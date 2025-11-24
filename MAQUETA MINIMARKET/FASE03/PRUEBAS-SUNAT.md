# 🧾 Pruebas - Integración SUNAT y Comprobantes

## ✅ IMPLEMENTADO - TASK 5

### Funcionalidades Agregadas

1. **Selector de Comprobante**
   - Al completar el pago (F9/F10/F11/F12), se abre modal de selección
   - Opciones: 🧾 Boleta | 📋 Factura
   - Botón "← Volver" para regresar al checkout

2. **Boleta de Venta**
   - Click en "Boleta" → Genera directamente
   - Serie: B001
   - Números correlativos desde B001-00000001
   - Cliente: "CLIENTE VARIOS"

3. **Factura Electrónica**
   - Click en "Factura" → Solicita RUC
   - Validación: 11 dígitos numéricos obligatorios
   - Auto-consulta SUNAT al completar 11 dígitos
   - Serie: F001
   - Números correlativos desde F001-00000001

4. **Consulta SUNAT (Mock)**
   - RUCs de prueba:
     * `20123456789` → EJEMPLO COMERCIAL S.A.C.
     * `20987654321` → NEGOCIOS MODERNOS E.I.R.L.
   - Cualquier otro RUC válido generará datos genéricos
   - Delay simulado de 500ms para realismo

5. **Comprobante Final**
   - Modal de confirmación muestra:
     * Tipo y número de comprobante (B001-00000001 o F001-00000001)
     * RUC y razón social (si es factura)
     * Vuelto (si aplica)
     * Total cobrado
     * Métodos de pago utilizados
   - Opciones: "🖨️ Imprimir Comprobante" | "🔄 Nueva Venta"

6. **Impresión de Ticket**
   - Genera HTML en ventana emergente (80mm térmico)
   - Diseño formato ticket:
     * Encabezado con datos del negocio
     * Tipo y número de comprobante
     * Fecha/hora
     * Datos del cliente (RUC si es factura)
     * Detalle de productos (nombre, cantidad, precio, subtotal)
     * Total general
     * Formas de pago y vuelto
     * Pie de página con agradecimiento
   - Auto-impresión al abrir ventana

---

## 🧪 CASOS DE PRUEBA

### Test 1: Boleta Simple (F9 - Efectivo)
1. Agregar productos al carrito (total ej: S/ 50.00)
2. Presionar **F9** (Pago Rápido - Efectivo)
3. Ingresar monto: `100` (con vuelto)
4. Click en "💵 Pagar con Efectivo"
5. **Modal de comprobante aparece**
6. Seleccionar "🧾 Boleta"
7. **Resultado esperado:**
   - Muestra: "BOLETA ELECTRÓNICA B001-00000001"
   - Cliente: CLIENTE VARIOS
   - Vuelto: S/ 50.00
   - Opciones: Imprimir o Nueva Venta

### Test 2: Factura con RUC (F12 - Checkout Completo)
1. Agregar productos (total ej: S/ 85.00)
2. Presionar **F12** (Checkout Completo)
3. Click en "📋 FACTURA"
4. Ingresar RUC: `20123456789`
5. **Auto-consulta SUNAT** (esperar 0.5s)
6. Verificar datos: "EJEMPLO COMERCIAL S.A.C."
7. Agregar pago: Efectivo S/ 50, Yape S/ 35
8. Click "✓ Completar Venta"
9. **Modal de comprobante aparece**
10. Seleccionar "📋 Factura"
11. **Resultado esperado:**
    - Muestra: "FACTURA ELECTRÓNICA F001-00000001"
    - RUC: 20123456789
    - Razón Social: EJEMPLO COMERCIAL S.A.C.
    - Métodos: Efectivo + Yape
    - Opciones: Imprimir o Nueva Venta

### Test 3: RUC Inválido (Validación)
1. Realizar venta (F12)
2. Completar pago
3. Seleccionar "📋 Factura"
4. Ingresar RUC: `12345` (menos de 11 dígitos)
5. Click "✓ Generar Factura"
6. **Resultado esperado:**
   - Error: "El RUC debe tener 11 dígitos numéricos"
   - No permite continuar

### Test 4: Intentar Generar sin Consultar
1. Realizar venta (F12)
2. Completar pago
3. Seleccionar "📋 Factura"
4. Ingresar RUC: `20123456789`
5. **Borrar el RUC antes de que consulte**
6. Escribir otro RUC pero NO esperar consulta
7. Click "✓ Generar Factura" inmediatamente
8. **Resultado esperado:**
   - Error: "Debe consultar el RUC primero"
   - No permite continuar sin datos de SUNAT

### Test 5: Volver al Selector
1. Realizar venta
2. Completar pago
3. Modal de comprobante aparece
4. Seleccionar "📋 Factura"
5. En modal de RUC, click "← Volver"
6. **Resultado esperado:**
   - Regresa al selector Boleta/Factura
   - Puede cambiar de opinión y elegir Boleta

### Test 6: Imprimir Ticket
1. Completar venta con Boleta (Test 1)
2. Click "🖨️ Imprimir Comprobante"
3. **Resultado esperado:**
   - Abre ventana emergente con ticket HTML
   - Formato 80mm térmico
   - Encabezado: MINIMARKET PRO
   - Comprobante: B001-00000001
   - Detalle completo de productos
   - Total y formas de pago
   - Vuelto si aplica
   - Pie: "¡Gracias por su compra!"
   - Abre diálogo de impresión automáticamente

### Test 7: Números Correlativos
1. Realizar 3 ventas con Boleta
2. Verificar serie/números:
   - Venta 1: B001-00000001
   - Venta 2: B001-00000002
   - Venta 3: B001-00000003
3. Realizar 2 ventas con Factura
4. Verificar serie/números:
   - Venta 1: F001-00000001
   - Venta 2: F001-00000002
5. **Resultado esperado:**
   - Cada tipo tiene su propia secuencia independiente
   - Números incrementan automáticamente
   - Se almacenan en localStorage

### Test 8: RUC Genérico
1. Realizar venta con Factura
2. Ingresar RUC: `20555666777` (no está en mock)
3. Esperar auto-consulta
4. **Resultado esperado:**
   - Muestra: "EMPRESA CON RUC 20555666777"
   - Dirección: "DIRECCIÓN NO DISPONIBLE"
   - Permite generar factura igual

---

## 🔧 DATOS DE PRUEBA

### RUCs Mock Disponibles
```
20123456789 → EJEMPLO COMERCIAL S.A.C.
              AV. PRINCIPAL 123, LIMA - LIMA - MIRAFLORES

20987654321 → NEGOCIOS MODERNOS E.I.R.L.
              JR. COMERCIO 456, LIMA - LIMA - SAN ISIDRO
```

### Series de Comprobantes
- Boletas: `B001`
- Facturas: `F001`

### Números Correlativos
- Almacenados en localStorage:
  * `last_boleta_number`
  * `last_factura_number`
- Formato: 8 dígitos con ceros a la izquierda
- Ejemplo: 00000001, 00000002, etc.

---

## 📝 NOTAS TÉCNICAS

### Funciones Implementadas

1. **showVoucherSelector(paymentState)**
   - Modal de selección Boleta/Factura
   - Handlers para cada opción
   - Botón volver

2. **handleVoucherSelection(type, paymentState)**
   - Boleta → finalizeSale directamente
   - Factura → showRucInput

3. **showRucInput(paymentState)**
   - Input RUC con validación 11 dígitos
   - Auto-consulta SUNAT al completar
   - Muestra razón social y dirección
   - Validación pre-confirm
   - Botón volver al selector

4. **consultaSunat(ruc)**
   - Mock de API SUNAT
   - Delay 500ms simulado
   - 2 RUCs predefinidos + genérico
   - Actualiza UI con datos

5. **generateCorrelativeNumber(type)**
   - B o F según tipo
   - Lee último número de localStorage
   - Incrementa +1
   - Formatea 8 dígitos (padStart)
   - Guarda nuevo número

6. **finalizeSale(paymentState, voucherData)**
   - Recibe datos del comprobante
   - Genera HTML con info del voucher
   - Modal de confirmación final
   - Limpia carrito al finalizar

7. **printTicket(paymentState, voucherData)**
   - Genera HTML completo del ticket
   - Formato 80mm térmico
   - Estilos CSS para impresión
   - Abre ventana emergente
   - Auto-imprime con delay 250ms

### Flujo Completo
```
completeSale(paymentState)
  ↓
showVoucherSelector(paymentState)
  ↓
handleVoucherSelection(type, paymentState)
  ├─ Boleta → finalizeSale(paymentState, voucherData)
  └─ Factura → showRucInput(paymentState)
       ↓
     consultaSunat(ruc) [auto al escribir 11 dígitos]
       ↓
     [Usuario confirma]
       ↓
     finalizeSale(paymentState, voucherData)
  ↓
[Modal confirmación con datos del comprobante]
  ↓
printTicket(paymentState, voucherData) [si usuario elige imprimir]
```

---

## 🎯 PRÓXIMOS PASOS

### Task 7: Stock Control & FEFO
- Validación de lotes por vencimiento
- Selección automática FEFO (First Expired, First Out)
- Alertas de productos próximos a vencer
- Bloqueo de lotes vencidos

### Task 8: Sales History & Suspended Sales
- Historial de ventas con DataTables
- Búsqueda y filtros
- Suspender venta actual (F7)
- Recuperar ventas suspendidas (F8)
- Almacenamiento en localStorage

---

**Fecha de implementación:** Fase 3 - Task 5  
**Archivos modificados:** `pos.js` (+300 líneas)  
**Estado:** ✅ COMPLETO - Listo para pruebas
