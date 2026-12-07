const { test, describe, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const createApp = require("../src/app");
const PagosService = require("../src/application/Pagos");
const NotificacionesService = require("../src/application/Notificaciones");

function createFakeRepositorio() {
  let seq = 1;
  const clientes = [];
  const productos = [
    {
      _id: "prod-1",
      nombre: "Camiseta Oversize",
      categoria: "ropa",
      precio: 25,
      stock: 4,
      activo: true,
      imagen: "camiseta.png"
    }
  ];
  const pedidos = [];

  return {
    async crearCliente(datos) {
      const nuevo = { _id: `cli-${seq++}`, ...datos };
      clientes.push(nuevo);
      return { ...nuevo };
    },
    async listarClientes() {
      return [...clientes];
    },
    async obtenerClientePorId(id) {
      return clientes.find((c) => c._id === id) || null;
    },
    async obtenerClientePorEmail(email) {
      return clientes.find((c) => c.email === email) || null;
    },
    async actualizarCliente(id, cambios) {
      const c = clientes.find((item) => item._id === id);
      if (!c) return null;
      Object.assign(c, cambios);
      return { ...c };
    },
    async eliminarCliente(id) {
      const idx = clientes.findIndex((item) => item._id === id);
      if (idx === -1) return null;
      return clientes.splice(idx, 1)[0];
    },

    async crearProducto(datos) {
      const nuevo = { _id: `prod-${seq++}`, ...datos };
      productos.push(nuevo);
      return { ...nuevo };
    },
    async buscarProductos({ q = "", categoria = "" } = {}) {
      return productos.filter((p) => {
        const okCat = !categoria || String(p.categoria).toLowerCase().includes(String(categoria).toLowerCase());
        const okQ = !q || String(p.nombre).toLowerCase().includes(String(q).toLowerCase());
        return p.activo && okCat && okQ;
      });
    },
    async listarCategoriasActivas() {
      return [...new Set(productos.filter((p) => p.activo).map((p) => p.categoria))];
    },
    async obtenerProductoPorId(id) {
      return productos.find((p) => p._id === id) || null;
    },
    async actualizarProducto(id, cambios) {
      const p = productos.find((item) => item._id === id);
      if (!p) return null;
      Object.assign(p, cambios);
      return { ...p };
    },
    async eliminarProducto(id) {
      const idx = productos.findIndex((item) => item._id === id);
      if (idx === -1) return null;
      return productos.splice(idx, 1)[0];
    },
    async descontarStock(id, cantidad) {
      const p = productos.find((item) => item._id === id && item.stock >= cantidad);
      if (!p) return null;
      p.stock -= cantidad;
      return { ...p };
    },
    async restaurarStock(id, cantidad) {
      const p = productos.find((item) => item._id === id);
      if (p) p.stock += cantidad;
      return p ? { ...p } : null;
    },

    async buscarPedidoPorIdempotencyKey(key) {
      return pedidos.find((ord) => ord.idempotencyKey === key) || null;
    },
    async crearPedido(datos) {
      const nuevo = { _id: `ped-${seq++}`, ...datos };
      pedidos.push(nuevo);
      return { ...nuevo };
    },
    async listarPedidos() {
      return [...pedidos];
    },
    async obtenerPedidoPorNumero(numeroPedido) {
      return pedidos.find((ord) => ord.numeroPedido === numeroPedido) || null;
    },
    async actualizarPedidoPorNumero(numeroPedido, cambios) {
      const ord = pedidos.find((item) => item.numeroPedido === numeroPedido);
      if (!ord) return null;
      Object.assign(ord, cambios);
      return { ...ord };
    }
  };
}

function requestJson(server, method, urlPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: server.address().port,
        path: urlPath,
        method,
        headers: {
          "Content-Type": "application/json",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
          ...headers
        }
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          resolve({ status: res.statusCode, body: JSON.parse(raw || "{}") });
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

describe("ClickCart API - Flujos principales (éxito y error)", () => {
  let server;

  beforeEach(async () => {
    const app = createApp({
      repositorio: createFakeRepositorio(),
      pagosService: new PagosService(),
      notificacionesService: new NotificacionesService()
    });
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  });

  test("CU-02 / CU-04: publica producto, busca y sugiere categorías si no hay resultados", async () => {
    const creado = await requestJson(server, "POST", "/api/productos", {
      nombre: "Gorra Urbana",
      categoria: "accesorios",
      precio: 18,
      stock: 6
    },
    {"x-rol": "administrador"}
    );
    assert.equal(creado.status, 201);

    const buscado = await requestJson(server, "GET", "/api/productos?q=Gorra");
    assert.equal(buscado.status, 200);
    assert.equal(buscado.body.productos.length, 1);

    const sinResultados = await requestJson(server, "GET", "/api/productos?q=Inexistente");
    assert.equal(sinResultados.status, 200);
    assert.equal(sinResultados.body.productos.length, 0);
    assert.ok(sinResultados.body.sugerenciasCategorias.includes("accesorios"));
    server.close();
  });

  test("CU-02 error: rechaza producto con precio 0 o sin stock", async () => {
    const res = await requestJson(server, "POST", "/api/productos", {
      nombre: "Producto Inválido",
      categoria: "ropa",
      precio: 0,
      stock: 0
    },
    {"x-rol": "administrador"}
    );
    assert.equal(res.status, 400);
    server.close();
  });

  test("CU-01 + Idempotencia: descuenta stock, evita duplicados y revierte si pago falla", async () => {
    const headers = { "X-Idempotency-Key": "idem-001" };
    const payload = {
      clienteEmail: "ana@tienda.com",
      direccionEnvio: "Av. Principal 123",
      metodoPago: "tarjeta",
      items: [{ productoId: "prod-1", cantidad: 2 }]
    };

    const r1 = await requestJson(server, "POST", "/api/checkout", payload, headers);
    assert.equal(r1.status, 201);
    assert.equal(r1.body.duplicado, false);

    const r2 = await requestJson(server, "POST", "/api/checkout", payload, headers);
    assert.equal(r2.status, 200);
    assert.equal(r2.body.duplicado, true);
    assert.equal(r2.body.data.numeroPedido, r1.body.data.numeroPedido);

    const rechazo = await requestJson(
      server,
      "POST",
      "/api/checkout",
      {
        clienteEmail: "ana@tienda.com",
        metodoPago: "tarjeta",
        items: [{ productoId: "prod-1", cantidad: 1 }],
        simularRechazo: true
      },
      { "X-Idempotency-Key": "idem-002" }
    );
    assert.equal(rechazo.status, 402);

    const prod = await requestJson(server, "GET", "/api/productos/prod-1");
    assert.equal(prod.body.stock, 2);
    server.close();
  });

  test("CU-03 / R-03: exige aprobación de soporte y soporta nota de crédito manual", async () => {
    const compra = await requestJson(
      server,
      "POST",
      "/api/checkout",
      {
        clienteEmail: "luis@tienda.com",
        metodoPago: "paypal",
        items: [{ productoId: "prod-1", cantidad: 1 }]
      },
      { "X-Idempotency-Key": "idem-003" }
    );
    const numeroPedido = compra.body.data.numeroPedido;

    const sinAprobar = await requestJson(server, "POST", `/api/pedidos/${numeroPedido}/reembolso`, {
      aprobadoPorSoporte: false
    },
    {"x-rol": "soporte"}  
    );
    assert.equal(sinAprobar.status, 403);

    const notaCredito = await requestJson(server, "POST", `/api/pedidos/${numeroPedido}/reembolso`, {
      aprobadoPorSoporte: true,
      simularRechazoReverso: true,
      motivo: "Reverso rechazado por tiempo"
    },
    {"x-rol": "soporte"}  
    );
    assert.equal(notaCredito.status, 200);
    assert.equal(notaCredito.body.data.estado, "NOTA_CREDITO_MANUAL");
    assert.ok(notaCredito.body.notaCreditoManual);

    const prod = await requestJson(server, "GET", "/api/productos/prod-1");
    assert.equal(prod.body.stock, 4);
    server.close();
  });

  test("QA-02: bloquea operadores de inyección NoSQL", async () => {
    const res = await requestJson(server, "POST", "/api/clientes", {
      nombre: { $ne: null },
      apellido: "Test",
      email: "test@correo.com"
    });
    assert.equal(res.status, 400);
    server.close();
  });
});