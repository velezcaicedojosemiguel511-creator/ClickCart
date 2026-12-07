const { DomainError, calcularTotalesCarrito } = require("../domain/reglas");

class CheckoutService {
  constructor(repositorio, pagosService, notificacionesService) {
    this.repositorio = repositorio;
    this.pagosService = pagosService;
    this.notificacionesService = notificacionesService;
  }

  async ejecutarCheckout({
    idempotencyKey,
    clienteId = "",
    clienteEmail,
    direccionEnvio = "",
    metodoPago,
    items,
    simularRechazo = false
  }) {
    if (!idempotencyKey || typeof idempotencyKey !== "string" || !idempotencyKey.trim()) {
      throw new DomainError("El encabezado X-Idempotency-Key es obligatorio", 400, "MISSING_IDEMPOTENCY_KEY");
    }

    if (!clienteEmail || !String(clienteEmail).includes("@")) {
      throw new DomainError("clienteEmail válido es obligatorio para el checkout", 400, "INVALID_CLIENT_EMAIL");
    }

    if (!metodoPago) {
      throw new DomainError("metodoPago es obligatorio", 400, "MISSING_PAYMENT_METHOD");
    }

    // Idempotencia: evitar pedidos o cobros duplicados ante reintentos
    const pedidoExistente = await this.repositorio.buscarPedidoPorIdempotencyKey(idempotencyKey.trim());
    if (pedidoExistente) {
      return { pedido: pedidoExistente, duplicado: true };
    }

    const catalogoMap = new Map();
    for (const item of items || []) {
      const id = item && (item.productoId || item.idProducto || item._id);
      if (id) {
        const prod = await this.repositorio.obtenerProductoPorId(String(id));
        if (prod) catalogoMap.set(String(prod._id), prod);
      }
    }

    const { itemsProcesados, total } = calcularTotalesCarrito(items, catalogoMap);

    // Descontar stock en tiempo real (F-01 / CU-01)
    const descontados = [];
    for (const item of itemsProcesados) {
      const actualizado = await this.repositorio.descontarStock(item.productoId, item.cantidad);
      if (!actualizado) {
        for (const prev of descontados) {
          await this.repositorio.restaurarStock(prev.productoId, prev.cantidad);
        }
        throw new DomainError(`Stock insuficiente al confirmar ${item.nombre}`, 409, "STOCK_CONFLICT");
      }
      descontados.push(item);
    }

    // Procesar pago; si es rechazado, restaurar stock y no crear pedido confirmado
    const pago = await this.pagosService.procesarPago({
      metodoPago,
      total,
      simularRechazo
    });

    if (!pago.aprobado) {
      for (const prev of descontados) {
        await this.repositorio.restaurarStock(prev.productoId, prev.cantidad);
      }
      throw new DomainError(pago.mensaje, 402, "PAYMENT_DECLINED");
    }

    const numeroPedido = `PED-${Date.now()}`;
    const pedidoCreado = await this.repositorio.crearPedido({
      numeroPedido,
      idempotencyKey: idempotencyKey.trim(),
      clienteId: String(clienteId || ""),
      clienteEmail: String(clienteEmail).toLowerCase().trim(),
      direccionEnvio: String(direccionEnvio || "").trim(),
      metodoPago,
      referenciaPago: pago.referencia,
      items: itemsProcesados,
      total,
      estado: "CONFIRMADO"
    });

    await this.notificacionesService.enviarConfirmacionPedido(pedidoCreado);

    return { pedido: pedidoCreado, duplicado: false };
  }
}

module.exports = CheckoutService;