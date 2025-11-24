📋 Manual de Usuario - Módulo de Inventario (v0.2.0)

1. Descripción

Este archivo inventory.html contiene la interfaz completa para la administración de productos. Está diseñado para cumplir con los requerimientos de SUNAT y la logística de almacén.

2. Características Clave Implementadas

A. Tabla de Datos (Datatable)

Visualización Rápida: Se incluye un icono/emoji como placeholder de la imagen del producto.

Márgenes: Muestra el Costo vs Precio de Venta en la misma celda para que el administrador detecte errores de rentabilidad rápidamente.

Semáforo de Stock:

🟢 Verde: Stock saludable.

🟡 Amarillo: Stock bajo (cerca al mínimo).

🔴 Rojo + Alerta: Stock crítico (requiere reposición inmediata).

B. Formulario de Creación (Modal)

Pestañas (Tabs): Aunque visualmente son botones, la estructura está lista para dividir el formulario en "Datos Generales", "Precios" y "Logística" vía Javascript en la fase de integración.

Lógica SUNAT: El campo "Tipo de Afectación" es crítico. Por defecto está en 10 - Gravado.

Tip: Si el minimarket está en zona de la Amazonía, el backend debería pre-seleccionar 20 - Exonerado.

Unidades de Medida: Se usan los estándares ISO (NIU, KGM) que exige la facturación electrónica.

3. Próximos Pasos Sugeridos

Integración Backend: Conectar el formulario al endpoint POST /api/products.

Interactividad Tabs: Agregar el pequeño script JS para cambiar el contenido del modal al hacer clic en las pestañas superiores.