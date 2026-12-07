const express = require("express");
const { ROLES } = require("../domain/reglas");
const MongoRepositorio = require("../persistence/MongoRepositorio");
const ClientesService = require("../application/Clientes");
const CatalogoService = require("../application/Catalogo");
const PagosService = require("../application/Pagos");
const NotificacionesService = require("../application/Notificaciones");
const CheckoutService = require("../application/Checkout");
const PedidosService = require("../application/Pedidos");
const createControllers = require("./controllers");
const { subirArchivo, resolverContextoUsuario, exigirRol, securityGuard } = require("./seguridad");

function createApiRoutes(customDeps = {}) {
  const router = express.Router();

  const repositorio = customDeps.repositorio || new MongoRepositorio();
  const pagosService = customDeps.pagosService || new PagosService();
  const notificacionesService = customDeps.notificacionesService || new NotificacionesService();

  const clientesService = customDeps.clientesService || new ClientesService(repositorio);
  const catalogoService = customDeps.catalogoService || new CatalogoService(repositorio);
  const checkoutService =
    customDeps.checkoutService || new CheckoutService(repositorio, pagosService, notificacionesService);
  const pedidosService =
    customDeps.pedidosService || new PedidosService(repositorio, pagosService, notificacionesService);

  const controllers = createControllers({
    clientesService,
    catalogoService,
    checkoutService,
    pedidosService
  });

  router.use(resolverContextoUsuario);
  router.use(securityGuard);

  router.post("/clientes", subirArchivo, controllers.nuevoCliente);
  router.get("/clientes", exigirRol(ROLES.ADMINISTRADOR), controllers.mostrarClientes);
  router.get("/clientes/:idcliente", controllers.mostrarClienteId);
  router.put("/clientes/:idcliente", subirArchivo, controllers.actualizarCliente);
  router.delete("/clientes/:idcliente", exigirRol(ROLES.ADMINISTRADOR), controllers.eliminarCliente);

  router.post("/productos", exigirRol(ROLES.ADMINISTRADOR), subirArchivo, controllers.nuevoProducto);
  router.get("/productos", controllers.mostrarProductos);
  router.get("/productos/:idproducto", controllers.mostrarProductoId);
  router.put("/productos/:idproducto", exigirRol(ROLES.ADMINISTRADOR), subirArchivo, controllers.actualizarProducto);
  router.delete("/productos/:idproducto", exigirRol(ROLES.ADMINISTRADOR), controllers.eliminarProducto);

  router.post("/checkout", exigirRol(ROLES.CLIENTE, ROLES.ADMINISTRADOR), controllers.realizarCheckout);

  router.get("/pedidos", exigirRol(ROLES.ADMINISTRADOR, ROLES.SOPORTE), controllers.mostrarPedidos);
  router.get("/pedidos/:numeroPedido", controllers.mostrarPedidoNumero);
  router.post(
    "/pedidos/:numeroPedido/reembolso",
    exigirRol(ROLES.ADMINISTRADOR, ROLES.SOPORTE),
    controllers.procesarReembolso
  );

  return router;
}

module.exports = createApiRoutes;