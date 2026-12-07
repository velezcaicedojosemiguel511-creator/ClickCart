# Bitácora de Incrementos y Cambios — ClickCart API (Criterio 2, Semana 5)

## 2026-12-06 — Incremento 1: Separación de API REST en capas y flujos principales
- **Flujos / Drivers atendidos:** 
CU-01 (Realizar Compra + Idempotencia), 
CU-02 (Gestionar Catálogo + regla precio/stock), 
CU-03 (Procesar Reembolso + aprobación soporte R-03), 
CU-04 (Buscar Productos),
F-01 (Control de stock), 
F-03 (Seguridad/pagos), 
QA-02 (Bloqueo de inyección NoSQL), 
QA-05 (Módulo de pagos extensible). 
*(Alcance de esta entrega: monolito API REST en capas; se excluyen pruebas de rendimiento/carga, failover de infraestructura y frontend web).*

- **Archivos creados/modificados:** 
`src/app.js`, 
`src/server.js`,
`src/presentation/routes.js`, 
`src/presentation/controllers.js`, 
`src/presentation/seguridad.js`, 
`src/application/*`, 
`src/domain/*`, 
`src/persistence/*`, 
`tests/api.test.js`, 
`docs/openapi.yaml`,
`package.json`, 
`.env.example`, 
`README.md`.

- **Pruebas ejecutadas:** `npm test` (validación de publicación y búsqueda de productos, rechazo de precio <= 0 o sin stock, checkout con idempotencia y reversión ante rechazo de pago, reembolso con regla R-03 y bloqueo de operadores NoSQL).

- **Resultado:** Pruebas automatizadas en verde; subida de imágenes (`jpeg`/`png` con `multer` + `shortid` hacia `uploads/`) y estructura por capas alineada con el proyecto base.

- **Pendientes:** Verificar conexión con MongoDB local/remoto al arrancar (`npm start`), probar endpoints en cliente HTTP y confirmar rama/commit en GitHub para Moodle.

## 2026-12-06 — Incremento 2: Flujos alternos en búsqueda y reembolsos + esquemas OpenAPI

- **Flujos / Drivers atendidos:** 
CU-03 (alterno de rechazo de reverso por pasarela -> nota de crédito manual / R-03), 
CU-04 (alterno sin resultados -> sugerencias de categorías), Criterio 2 (completitud de contrato OpenAPI y pruebas automatizadas).

- **Archivos creados/modificados:** 
`src/persistence/models.js`, 
`src/persistence/MongoRepositorio.js`, 
`src/application/Catalogo.js`, 
`src/application/Pagos.js`, 
`src/application/Pedidos.js`, 
`src/presentation/controllers.js`, 
`tests/api.test.js`, 
`docs/openapi.yaml`, 
`docs/bitacora.md`.

- **Pruebas ejecutadas:** `npm test` (incluyendo casos de sugerencia de categorías sin resultados y emisión de nota de crédito manual ante rechazo de reverso).

- **Resultado:** Flujos principales y alternos cubiertos y verificados con pruebas automatizadas.

- **Pendientes:** Hacer commit en GitHub y registrar el enlace HTTPS, rama y commit/etiqueta en la entrega de Moodle.