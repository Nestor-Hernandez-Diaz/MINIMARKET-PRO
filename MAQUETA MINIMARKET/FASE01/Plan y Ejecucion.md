🛠️ Documentación de Ejecución - Fase 1 (v0.1.0)

📋 Resumen

Hemos establecido la arquitectura visual base del sistema SaaS. Este layout es "atómico", lo que significa que los componentes (botones, cards, inputs) están diseñados para ser reutilizables en todos los módulos.

🎨 Estilo y UX

Framework: Tailwind CSS (vía CDN para desarrollo rápido).

Paleta de Colores:

brand-dark (#1B2559): Usado en textos principales y sidebar para dar seriedad.

brand-primary (#4318FF): Usado en botones y elementos interactivos para guiar el ojo del usuario.

brand-light (#F4F7FE): Fondo general que reduce la fatiga visual.

Iconografía: Phosphor Icons. Se eligió por su trazo limpio y moderno, ideal para sistemas financieros/administrativos.

🚀 Cómo probar este archivo

Descarga el archivo index.html.

Ábrelo en cualquier navegador moderno (Chrome, Edge, Firefox).

Prueba Responsiva:

Presiona F12 para abrir las herramientas de desarrollador.

Cambia al modo "Dispositivo móvil".

Verifica que el menú lateral desaparece y aparece el botón "Hamburguesa" en el header.

Al hacer clic en el menú, el sidebar debe deslizarse suavemente.

🔜 Próximos Pasos: Fase 2 (Inventario)

Ahora que tenemos el "contenedor", en la siguiente iteración vamos a llenar el contenido con la lógica de negocio real.

Tarea 2.1: Crear la tabla de productos (Datatable) dentro del área <main>.

Tarea 2.2: Diseñar el formulario de creación de producto con las reglas de SUNAT (Afectación IGV).

Nota: Para producción, recomendaremos compilar Tailwind, pero para esta fase de maqueta, el CDN es la herramienta más eficiente.