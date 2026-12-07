# ClickCart API

API REST para la gestión de una tienda en línea. El proyecto está desarrollado con **Node.js**, **Express** y **MongoDB/Mongoose**, y está organizado en capas para separar la presentación, la lógica de aplicación, las reglas del dominio y la persistencia.

## Contenido

- [Tecnologías](#tecnologías)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración del entorno](#configuración-del-entorno)
- [Ejecutar el servidor](#ejecutar-el-servidor)
- [Ejecutar las pruebas automatizadas](#ejecutar-las-pruebas-automatizadas)
- [Rutas principales de la API](#rutas-principales-de-la-api)
- [Roles y encabezados](#roles-y-encabezados)
- [Subida de imágenes](#subida-de-imágenes)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Solución de problemas](#solución-de-problemas)

## Tecnologías

- **Node.js**: entorno de ejecución de JavaScript.
- **Express 5**: creación de la API REST.
- **MongoDB y Mongoose**: almacenamiento y modelado de datos.
- **Multer**: recepción de imágenes.
- **Shortid**: generación de identificadores para nombres de archivos.
- **Node.js Test Runner**: ejecución de las pruebas automatizadas integradas.

## Requisitos previos

Antes de instalar el proyecto, asegúrate de tener:

1. **Node.js y npm** instalados. Se recomienda una versión LTS compatible con las dependencias del proyecto.
2. **MongoDB** instalado y ejecutándose localmente, o una instancia de MongoDB disponible.
3. **Git** (opcional, si vas a clonar el repositorio).

Comprueba las instalaciones desde una terminal:

```bash
node --version
npm --version
git --version
```

## Instalación

### 1. Descargar el proyecto

Clona el repositorio:

```bash
git clone URL_DEL_REPOSITORIO
```

O descarga el ZIP del proyecto desde GitHub y descomprímelo.

### 2. Entrar a la carpeta

```bash
cd ClickCart_primera_entrega
```

Si la carpeta tiene otro nombre en tu equipo, utiliza ese nombre en el comando `cd`.

### 3. Instalar dependencias

```bash
npm install
```

Este comando instala las dependencias definidas en `package.json`.

## Configuración del entorno

El servidor utiliza estas variables de entorno:

| Variable | Descripción | Valor local predeterminado |
|---|---|---|
| `PORT` | Puerto donde se ejecuta la API | `5000` |
| `MONGODB_URI` | Dirección de conexión a MongoDB | `mongodb://localhost:27017/clickcart_api` |

Crea un archivo llamado **`.env`** en la raíz del proyecto (al mismo nivel que `package.json`) y agrega:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/clickcart_api
```

> Si utilizas una base de datos remota, reemplaza `MONGODB_URI` por la cadena de conexión correspondiente. No publiques contraseñas, tokens ni cadenas privadas en GitHub.

**Importante:** el código del servidor lee `process.env`. Para que las variables de `.env` se carguen automáticamente, el proyecto debe contar con un cargador de variables como `dotenv` y ejecutarlo al iniciar. Si tu versión actual no lo tiene configurado, define `PORT` y `MONGODB_URI` en el entorno del sistema o incorpora `dotenv` antes de depender de este archivo. En Windows PowerShell puedes establecerlas temporalmente para la sesión:

```powershell
$env:PORT="5000"
$env:MONGODB_URI="mongodb://localhost:27017/clickcart_api"
```

## Ejecutar el servidor

### 1. Iniciar MongoDB

Asegúrate de que el servicio de MongoDB esté iniciado antes de levantar la API. En Windows puedes iniciarlo desde **Servicios** buscando el servicio de MongoDB, si fue instalado como servicio.

Si MongoDB se ejecuta manualmente, inicia el proceso `mongod` con la configuración correspondiente.

### 2. Iniciar la API

Modo normal:

```bash
npm start
```

Modo desarrollo (reinicia el servidor cuando detecta cambios):

```bash
npm run dev
```

Cuando la conexión con MongoDB sea exitosa, la terminal mostrará un mensaje de conexión y la dirección del servidor:

```text
http://localhost:5000
```

Para comprobar que la API está activa, abre en el navegador:

```text
http://localhost:5000/
```

La respuesta esperada es similar a:

```json
{
  "mensaje": "API ClickCart activa",
  "version": "1.0.0"
}
```

Para detener el servidor, presiona `Ctrl + C` en la terminal.

## Ejecutar las pruebas automatizadas

Las pruebas están ubicadas en `tests/api.test.js` y utilizan un repositorio simulado. Por eso, **no necesitan conectarse a MongoDB**.

Ejecuta todas las pruebas:

```bash
npm test
```

También puedes ejecutar directamente el archivo:

```bash
node --test tests/api.test.js
```

Las pruebas verifican estos escenarios:

1. Publicación de productos, búsqueda y sugerencias de categorías.
2. Rechazo de productos con precio inválido o sin stock.
3. Descuento de inventario, prevención de pedidos duplicados y restauración de stock cuando falla el pago.
4. Aprobación de soporte para reembolsos y generación de nota de crédito manual.
5. Bloqueo de operadores de inyección NoSQL.

Un resultado exitoso debe mostrar:

```text
tests 5
pass 5
fail 0
```

## Rutas principales de la API

Todas las rutas funcionales utilizan el prefijo `/api`.

| Método | Ruta | Función | Acceso requerido |
|---|---|---|---|
| `POST` | `/api/clientes` | Registrar un cliente | Cliente |
| `GET` | `/api/clientes` | Listar clientes | Administrador |
| `GET` | `/api/clientes/:idcliente` | Consultar un cliente | Según configuración de la ruta |
| `PUT` | `/api/clientes/:idcliente` | Actualizar un cliente | Según configuración de la ruta |
| `DELETE` | `/api/clientes/:idcliente` | Eliminar un cliente | Administrador |
| `POST` | `/api/productos` | Crear un producto | Administrador |
| `GET` | `/api/productos` | Listar o buscar productos | Público/cliente |
| `GET` | `/api/productos/:idproducto` | Consultar un producto | Público/cliente |
| `PUT` | `/api/productos/:idproducto` | Actualizar un producto | Administrador |
| `DELETE` | `/api/productos/:idproducto` | Eliminar un producto | Administrador |
| `POST` | `/api/checkout` | Procesar una compra | Cliente o administrador |
| `GET` | `/api/pedidos` | Listar pedidos | Administrador o soporte |
| `GET` | `/api/pedidos/:numeroPedido` | Consultar un pedido | Según configuración de la ruta |
| `POST` | `/api/pedidos/:numeroPedido/reembolso` | Procesar reembolso | Administrador o soporte |

### Ejemplos de uso

Buscar productos por texto:

```text
GET http://localhost:5000/api/productos?q=camiseta
```

Filtrar productos por categoría:

```text
GET http://localhost:5000/api/productos?categoria=ropa
```

Consultar un producto por su identificador:

```text
GET http://localhost:5000/api/productos/ID_DEL_PRODUCTO
```

Para crear una compra, envía una solicitud `POST` a `/api/checkout` con un cuerpo JSON. También debes incluir una clave de idempotencia:

```http
X-Idempotency-Key: compra-001
```

Ejemplo de cuerpo:

```json
{
  "clienteEmail": "cliente@correo.com",
  "direccionEnvio": "Av. Principal 123",
  "metodoPago": "tarjeta",
  "items": [
    {
      "productoId": "ID_DEL_PRODUCTO",
      "cantidad": 1
    }
  ]
}
```

Los métodos de pago contemplados por la API son `tarjeta`, `paypal` y `transferencia`.

## Roles y encabezados

La API obtiene el rol desde el encabezado HTTP `x-rol`. Si no se envía, se considera el rol `cliente`.

Ejemplos:

```http
x-rol: cliente
```

```http
x-rol: administrador
```

```http
x-rol: soporte
```

Para operaciones protegidas, envía el encabezado correspondiente. Por ejemplo, para crear un producto:

```http
POST /api/productos
x-rol: administrador
```

> **Nota de seguridad:** en esta entrega el rol se recibe directamente desde el encabezado `x-rol`. Este mecanismo sirve para probar el control de acceso del proyecto, pero no sustituye un sistema real de autenticación y autorización. En un entorno de producción se debe validar la identidad del usuario y su rol mediante un mecanismo seguro, por ejemplo, sesiones o tokens verificados en el servidor.

## Subida de imágenes

Los endpoints de registro y actualización de clientes y productos aceptan una imagen opcional mediante `multipart/form-data`.

- Nombre del campo: `imagen`.
- Formatos permitidos: JPEG y PNG.
- Las imágenes se guardan en la carpeta `uploads/`.
- La API sirve los archivos guardados desde la raíz del servidor.

## Estructura del proyecto

```text
ClickCart_primera_entrega/
├── docs/
│   ├── bitacora.md
│   └── openapi.yaml
├── src/
│   ├── application/       # Casos de uso y servicios
│   ├── domain/            # Reglas y validaciones del dominio
│   ├── persistence/       # Modelos y repositorio MongoDB
│   ├── presentation/      # Rutas, controladores y seguridad
│   ├── app.js             # Configuración de Express
│   └── server.js          # Conexión a MongoDB e inicio del servidor
├── tests/
│   └── api.test.js        # Pruebas automatizadas de la API
├── uploads/               # Imágenes cargadas
├── .env                   # Variables locales (no publicar)
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Solución de problemas

### Error de conexión con MongoDB

- Comprueba que MongoDB esté instalado y en ejecución.
- Verifica que `MONGODB_URI` apunte a la instancia correcta.
- Comprueba que el puerto y la dirección de MongoDB sean accesibles.

### El puerto 5000 está ocupado

Configura otro puerto antes de iniciar la API. En Windows PowerShell:

```powershell
$env:PORT="5001"
npm start
```

Después, utiliza `http://localhost:5001`.

### Error `Cannot find module`

Instala las dependencias desde la carpeta raíz:

```bash
npm install
```

### Las pruebas no se ejecutan

Comprueba que estás en la carpeta que contiene `package.json` y ejecuta:

```bash
npm test
```

### Acceso denegado (403)

Revisa si la ruta requiere un rol específico y envía el encabezado `x-rol` correspondiente.

---

**Proyecto académico: ClickCart API.**
