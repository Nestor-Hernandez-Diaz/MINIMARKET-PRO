# 📦 Pruebas - Control de Stock y FEFO

## ✅ IMPLEMENTADO - TASK 7

### Funcionalidades Agregadas

1. **Selección Automática FEFO (First Expired, First Out)**
   - Al agregar productos al carrito, se selecciona automáticamente el lote que vence primero
   - Ordenamiento por días restantes (ascendente)
   - Solo lotes activos con stock > 0

2. **Validación de Vencimiento**
   - Bloqueo de lotes vencidos (días <= 0)
   - Alertas de lotes críticos (1-7 días) - ROJO
   - Advertencias de lotes próximos (8-15 días) - AMARILLO
   - Información de lotes en precaución (16-30 días) - AZUL
   - Normal (31+ días) - GRIS

3. **Indicadores Visuales en Carrito**
   - Badge de lote con código y días restantes
   - Colores alineados con Control de Lotes:
     * 🔴 Rojo: 1-7 días (CRÍTICO)
     * 🟡 Amarillo: 8-15 días (ADVERTENCIA)
     * 🔵 Azul: 16-30 días (PRECAUCIÓN)
     * ⚪ Gris: 31+ días (NORMAL)

4. **Control de Stock por Lote**
   - Validación de stock disponible del lote asignado
   - Límite máximo = stock del lote
   - Mensaje específico indicando lote y disponibilidad

5. **Descuento Automático de Stock**
   - Al completar venta, descuenta del lote correspondiente
   - Actualiza estado del lote si llega a 0
   - Log en consola de actualizaciones de lotes

---

## 🧪 CASOS DE PRUEBA

### Test 1: Agregar Producto con Lote Crítico (1-7 días)
**Objetivo:** Verificar alerta de lote próximo a vencer

1. Abrir Terminal POS
2. Buscar producto "Leche Gloria Entera 1L" (tiene lote que vence en 4 días)
3. Click para agregar al carrito
4. **Resultado esperado:**
   - Toast ROJO: "⚠️ Lote LOT-2025-001 vence en 4 día(s) - CRÍTICO"
   - Producto agregado al carrito
   - Badge ROJO en item del carrito: "Lote LOT-2025-001 (4d)"
   - Ícono de advertencia (⚠️)

### Test 2: Intentar Agregar Producto con Lote Vencido
**Objetivo:** Verificar bloqueo de lotes vencidos

1. Modificar fecha de vencimiento en `batches.js` de un lote a fecha pasada (ej: '2025-11-20')
2. Intentar agregar ese producto al carrito
3. **Resultado esperado:**
   - Toast de error: "🚫 Lote XXX VENCIDO - No se puede vender"
   - Producto NO se agrega al carrito
   - No se permite la venta

### Test 3: FEFO Automático (Múltiples Lotes)
**Objetivo:** Verificar que selecciona el lote que vence primero

**Setup previo:** Asegurar que en `batches.js` existan 2+ lotes del mismo producto con diferentes fechas

1. Agregar producto con múltiples lotes al carrito
2. Verificar en badge qué lote se seleccionó
3. **Resultado esperado:**
   - Se selecciona el lote con menos días restantes
   - Badge muestra el código correcto
   - Al agregar más unidades, sigue usando el mismo lote

### Test 4: Validación de Stock del Lote
**Objetivo:** Verificar límite de stock por lote

1. Agregar producto al carrito (ej: Leche Gloria con 48 unidades en lote)
2. Incrementar cantidad hasta superar el stock del lote
3. Intentar poner cantidad = 50 (si lote tiene 48)
4. **Resultado esperado:**
   - Toast de advertencia: "Stock máximo: 48 (Lote LOT-2025-001)"
   - No permite exceder el stock del lote
   - Cantidad se mantiene en máximo permitido

### Test 5: Descuento de Stock al Completar Venta
**Objetivo:** Verificar actualización de lotes después de venta

1. Abrir consola del navegador (F12)
2. Agregar 5 unidades de "Leche Gloria Entera 1L" al carrito
3. Completar pago (F9 - Efectivo rápido)
4. Generar boleta
5. Confirmar venta
6. **Resultado esperado:**
   - En consola: "📦 Lotes actualizados: [...]"
   - Ver objeto con:
     ```javascript
     {
       productName: "Leche Gloria Entera 1L",
       batchCode: "LOT-2025-001",
       quantity: 5,
       success: true
     }
     ```
   - Si abres módulo de Lotes, el stock debe haber disminuido de 48 a 43

### Test 6: Badge Visual en Carrito - Colores
**Objetivo:** Verificar códigos de color según días (ALINEADO CON batches.js)

**Productos de prueba:**
- Leche Gloria (4 días) → Badge ROJO (Crítico 1-7 días)
- Yogurt Laive (6 días) → Badge ROJO (Crítico 1-7 días)
- Queso Fresco (10 días) → Badge AMARILLO (Advertencia 8-15 días)
- Jamón del País (23 días) → Badge AZUL (Precaución 16-30 días)
- Mantequilla Gloria (80 días) → Badge GRIS (Normal 31+ días)

1. Agregar cada producto al carrito
2. Verificar color del badge en cada item
3. **Resultado esperado:**
   - Cada badge tiene el color correcto según rangos de batches.js
   - Ícono apropiado (⚠️ rojo, 🕐 amarillo, ℹ️ azul, 📦 gris)

### Test 7: Producto Sin Lotes Disponibles
**Objetivo:** Verificar manejo de productos sin stock en lotes

1. Intentar agregar "Pan Integral Bimbo" (lote vencido/sin stock)
2. **Resultado esperado:**
   - Toast de advertencia: "No hay lotes disponibles para este producto"
   - Producto NO se agrega al carrito

### Test 8: Incrementar Cantidad con Validación de Lote
**Objetivo:** Verificar que al cambiar cantidad se valide contra el lote

1. Agregar producto al carrito (ej: 2 unidades)
2. Cambiar cantidad manualmente en input a 100
3. **Resultado esperado:**
   - Si lote tiene < 100: Toast "Stock máximo: X (Lote XXX)"
   - Cantidad se ajusta al máximo del lote
   - Badge actualizado con información correcta

### Test 9: Múltiples Productos - Descuento Correcto
**Objetivo:** Verificar que cada producto descuenta de su lote correspondiente

1. Agregar 3 productos diferentes al carrito:
   - Leche Gloria (3 unidades)
   - Yogurt Laive (2 unidades)
   - Queso Fresco (1 unidad)
2. Completar venta
3. Verificar en consola el array `batchUpdates`
4. **Resultado esperado:**
   - Array con 3 objetos, uno por cada producto
   - Cada uno con su lote y cantidad correspondiente
   - Todos con `success: true`

### Test 10: Producto con Lote en Precaución (16-30 días)
**Objetivo:** Verificar badge azul y toast informativo

1. Agregar "Jamón del País La Preferida" (vence en 23 días)
2. **Resultado esperado:**
   - Toast AZUL: "ℹ️ Lote LOT-2025-006 vence en 23 días - Precaución"
   - Badge AZUL en carrito: "Lote LOT-2025-006 (23d)"
   - Ícono ℹ️ (información)
   - NO es alerta crítica ni advertencia

---

## 🔧 DATOS DE PRUEBA (batches.js)

### Lotes Mock Disponibles

```javascript
// CRÍTICO - ROJO (1-7 días)
Leche Gloria Entera 1L - LOT-2025-001 (4 días, 48 unidades)
Yogurt Laive Fresa 1kg - LOT-2025-002 (6 días, 24 unidades)

// VENCIDO
Pan Integral Bimbo 500g - LOT-2025-003 (VENCIDO, 0 unidades)

// ADVERTENCIA - AMARILLO (8-15 días)
Queso Fresco Laive 500g - LOT-2025-005 (10 días, 15 unidades)

// PRECAUCIÓN - AZUL (16-30 días)
Jamón del País La Preferida 250g - LOT-2025-006 (23 días, 18 unidades)

// NORMAL - GRIS (31+ días)
Mantequilla Gloria 200g - LOT-2025-004 (80 días, 36 unidades)
```

### Modificar Fechas para Pruebas

Para simular diferentes escenarios, puedes editar `batches.js` líneas 30-130:

```javascript
// Hacer que un lote venza HOY (prueba bloqueo)
expiryDate: '2025-11-23'

// Hacer que un lote venza en 2 días (prueba crítico)
expiryDate: '2025-11-25'

// Hacer que un lote venza en 5 días (prueba advertencia)
expiryDate: '2025-11-28'
```

---

## 📝 NOTAS TÉCNICAS

### Funciones Implementadas en pos.js

1. **getAvailableBatches(productId)**
   - Consulta lotes desde `batches.js` usando `window.getBatchesForProduct()`
   - Fallback a mock si batches.js no está disponible
   - Retorna array ordenado por FEFO

2. **calculateDaysRemaining(expiryDate)**
   - Calcula días entre hoy y fecha de vencimiento
   - Retorna número entero (Math.ceil)

3. **validateBatchExpiry(batch)**
   - Valida si lote está vencido
   - Rangos alineados con batches.js:
     * 0 días: error (bloquea venta)
     * 1-7 días: critical (toast rojo)
     * 8-15 días: warning (toast amarillo)
     * 16-30 días: caution (toast azul)
     * 31+ días: ok (sin alerta)
   - Retorna objeto con:
     * `valid`: boolean
     * `level`: 'error' | 'critical' | 'warning' | 'caution' | 'ok'
     * `message`: texto para mostrar

4. **addToCart(productId)** - MODIFICADO
   - Integra lógica FEFO
   - Selecciona lote automáticamente
   - Valida vencimiento antes de agregar
   - Guarda referencia del lote en item: `item.batch = {...}`

5. **updateCartItemQuantity(index, quantity)** - MODIFICADO
   - Valida contra stock del lote asignado
   - Considera otros items del mismo producto
   - Calcula disponibilidad real del lote

6. **renderCartItems()** - MODIFICADO
   - Genera HTML de badge del lote
   - Aplica colores según días restantes
   - Muestra íconos según criticidad

7. **finalizeSale(paymentState, voucherData)** - MODIFICADO
   - Descuenta stock de lotes usando `window.decreaseBatchStock()`
   - Log de actualizaciones en consola
   - Envía `batchUpdates` al backend (futuro)

### Funciones Públicas en batches.js

1. **window.getBatchesForProduct(productId)**
   - Filtra lotes por productId
   - Solo activos con stock > 0
   - Ordena por daysRemaining (FEFO)
   - Retorna array de objetos batch simplificados

2. **window.decreaseBatchStock(batchId, quantity)**
   - Descuenta stock del lote especificado
   - Valida stock suficiente
   - Actualiza estado a 'disposed' si llega a 0
   - Actualiza DataTable si está visible
   - Retorna boolean de éxito

### Flujo FEFO Completo

```
Usuario agrega producto al carrito
  ↓
getAvailableBatches(productId)
  ↓
getBatchesForProduct() [desde batches.js]
  ↓
Filtrar: status='active' && quantity>0
  ↓
Ordenar: por daysRemaining ASC (FEFO)
  ↓
Seleccionar batch[0] (el que vence primero)
  ↓
validateBatchExpiry(batch)
  ├─ VENCIDO → Bloquear venta
  ├─ CRÍTICO → Mostrar alerta + permitir
  └─ OK → Continuar normal
  ↓
Agregar item al carrito con batch asignado
  ↓
Renderizar badge en UI con color según días
  ↓
[Usuario completa venta]
  ↓
finalizeSale()
  ↓
Para cada item.batch:
  decreaseBatchStock(batch.id, quantity)
  ↓
Actualizar lotes en batches.js
  ↓
Log en consola de actualizaciones
```

---

## 🎯 PRÓXIMOS PASOS

### Task 8: Sales History & Suspended Sales
- Historial de ventas con DataTables
- Búsqueda y filtros avanzados
- Suspender venta actual (F7) → localStorage
- Recuperar ventas suspendidas (F8)
- Ver detalle de venta histórica
- Reimpresión de comprobantes

---

**Fecha de implementación:** Fase 3 - Task 7  
**Archivos modificados:**
- `pos.js` (+150 líneas de lógica FEFO)
- `batches.js` (+45 líneas de funciones públicas)

**Estado:** ✅ COMPLETO - Listo para pruebas

---

## 🚀 CÓMO PROBAR

1. Abrir `terminal.html` en navegador
2. Asegurarse que `batches.js` esté cargado (verificar en DevTools → Sources)
3. Abrir consola (F12) para ver logs
4. Seguir casos de prueba secuencialmente
5. Verificar badges, toasts y actualizaciones de stock
6. Opcional: Abrir módulo de Lotes en otra pestaña para ver cambios en tiempo real
