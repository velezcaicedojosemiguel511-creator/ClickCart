# Bitácora de Incrementos y Cambios — ClickCart API (Criterio 2, Semana 5)

## 2026-12-06 — Incremento 1: Separación de API REST en capas y flujos principales

- **Flujos / Drivers atendidos:**
  - CU-01: Realizar compra e implementar idempotencia.
  - CU-02: Gestionar catálogo y validar las reglas de precio y stock.
  - CU-03: Procesar reembolsos con aprobación de soporte (R-03).
  - CU-04: Buscar productos.
  - F-01: Control de stock.
  - F-03: Seguridad y pagos.
  - QA-02: Bloqueo de inyección NoSQL.
  - QA-05: Módulo de pagos extensible.
  - **Alcance:** API REST organizada en capas. Se excluyen pruebas de rendimiento/carga, failover de infraestructura y frontend web.

- **Archivos creados/modificados:**
  - `src/app.js`, `src/server.js`.
  - `src/presentation/routes.js`, `src/presentation/controllers.js`, `src/presentation/seguridad.js`.
  - Archivos de `src/application/`, `src/domain/` y `src/persistence/`.
  - `tests/api.test.js`, `docs/openapi.yaml`, `package.json`, `.env.example` y `README.md`.

- **Pruebas ejecutadas:** `npm test`, para validar publicación y búsqueda de productos, rechazo de productos con precio no válido o sin stock, checkout con idempotencia y reversión ante rechazo de pago, reembolsos con regla R-03 y bloqueo de operadores NoSQL.

- **Resultado:** Se verificaron los flujos principales mediante pruebas automatizadas. Se incorporó la carga de imágenes JPEG/PNG mediante Multer y Shortid hacia `uploads/`, y se organizó la API por capas.

- **Pendientes:** Verificar la conexión con MongoDB local o remoto al iniciar con `npm start`, probar los endpoints con un cliente HTTP y confirmar la rama y el commit de GitHub para la entrega en Moodle.

## 2026-12-06 — Incremento 2: Flujos alternos en búsqueda y reembolsos + esquemas OpenAPI

- **Flujos / Drivers atendidos:**
  - CU-03: Flujo alterno de rechazo del reverso por la pasarela y generación de nota de crédito manual (R-03).
  - CU-04: Flujo alterno de búsqueda sin resultados y sugerencias de categorías.
  - Criterio 2: Completitud del contrato OpenAPI y pruebas automatizadas.

- **Archivos creados/modificados:**
  - `src/persistence/models.js`, `src/persistence/MongoRepositorio.js`.
  - `src/application/Catalogo.js`, `src/application/Pagos.js`, `src/application/Pedidos.js`.
  - `src/presentation/controllers.js`, `tests/api.test.js`.
  - `docs/openapi.yaml` y `docs/bitacora.md`.

- **Pruebas ejecutadas:** `npm test`, incluyendo los casos de sugerencias de categorías cuando no hay resultados y emisión de nota de crédito manual ante el rechazo del reverso.

- **Resultado:** Los flujos principales y alternos quedaron cubiertos por las pruebas automatizadas.

- **Pendientes:** Realizar el commit en GitHub y registrar el enlace HTTPS, la rama y el commit o etiqueta en la entrega de Moodle.

## 2026-12-07 — Incremento 3: Corrección de pruebas automatizadas y ampliación de documentación

- **Flujos / Drivers atendidos:**
  - CU-02 y CU-04: Publicación de productos, búsqueda y sugerencias de categorías.
  - CU-01: Compra, descuento de inventario, control de duplicados mediante idempotencia y reversión del stock cuando el pago falla.
  - CU-03 y R-03: Validación de aprobación de soporte y generación de nota de crédito manual.
  - QA-02: Validación del bloqueo de operadores de inyección NoSQL.

- **Archivos modificados o preparados:**
  - `tests/api.test.js`: se ajustaron las solicitudes de las pruebas que requieren permisos para enviar el encabezado `x-rol` correspondiente (administrador o soporte), evitando que los casos se rechacen por falta de autorización antes de comprobar la funcionalidad esperada.
  - `README.md`: se preparó una versión ampliada de la documentación de instalación, configuración, ejecución del servidor, pruebas automatizadas, rutas principales, roles, carga de imágenes y solución de problemas.
  - `docs/bitacora.md`: se registra este incremento y sus resultados.

- **Comandos utilizados:**
  ```bash
  npm install
  npm test
  ```

- **Pruebas ejecutadas y resultado:** Se ejecutó `npm test` después de los ajustes. El resultado mostrado en la terminal fue de **5 pruebas aprobadas y 0 fallidas** (`tests 5`, `pass 5`, `fail 0`). Se verificaron los siguientes casos:
  1. Publicación de productos, búsqueda y sugerencias de categorías cuando no hay resultados.
  2. Rechazo de productos con precio igual a cero o sin stock.
  3. Descuento de stock, prevención de compras duplicadas y restauración del inventario cuando el pago falla.
  4. Requisito de aprobación de soporte y generación de nota de crédito manual.
  5. Bloqueo de operadores de inyección NoSQL.

- **Resultado:** Las cinco pruebas automatizadas finalizaron correctamente. También se amplió la documentación para facilitar la instalación del proyecto y la puesta en marcha del servidor.

- **Pendientes:**
  - Copiar la versión ampliada del README a la raíz del proyecto, si todavía no se ha reemplazado el archivo anterior.
  - Verificar por separado el inicio real del servidor con MongoDB disponible mediante `npm start`.
  - Probar los endpoints principales con un cliente HTTP.
  - Guardar los cambios con Git y subirlos al repositorio remoto de GitHub.
  - Confirmar que el repositorio remoto contenga la versión final de `README.md`, `tests/api.test.js` y `docs/bitacora.md`.
