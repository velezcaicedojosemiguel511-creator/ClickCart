const { DomainError, ROLES, validarSolicitudReembolso, validarRolPermitido } = require("../domain/reglas");

class PedidosService {
  constructor(repositorio, pagosService, notificacionesService) {
    this.repositorio = repositorio;
    this.pagosService = pagosService;
    this.notificacionesService = notificacionesService;
  }

  async listarPedidos(rolUsuario = ROLES.CLIENTE) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR, ROLES.SOPORTE], "listar todos los pedidos");
    return this.repositorio.listarPedidos();
  }

  async obtenerPedido(numeroPedido) {
    const pedido = await this.repositorio.obtenerPedidoPorNumero(numeroPedido);
    if (!pedido) {
      throw new DomainError("Pedido no encontrado", 404, "ORDER_NOT_FOUND");
    }
    return pedido;
  }

  async procesarReembolso(
    numeroPedido,
    { aprobadoPorSoporte = false, motivo = "", simularRechazoReverso = false, rolUsuario = ROLES.CLIENTE } = {}
  ) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR, ROLES.SOPORTE], "procesar reembolsos");

    if (aprobadoPorSoporte !== true) {
      throw new DomainError(
        "El reembolso debe ser aprobado por un agente de soporte (R-03)",
        403,
        "SUPPORT_APPROVAL_REQUIRED"
      );
    }

    const pedido = await this.repositorio.obtenerPedidoPorNumero(numeroPedido);
    validarSolicitudReembolso(pedido);

    const resultadoReverso = await this.pagosService.procesarReembolso({
      numeroPedido: pedido.numeroPedido,
      total: pedido.total,
      metodoPago: pedido.metodoPago,
      simularRechazoReverso: Boolean(simularRechazoReverso)
    });

    for (const item of pedido.items || []) {
      await this.repositorio.restaurarStock(item.productoId, item.cantidad);
    }

    const nuevoEstado = resultadoReverso.reembolsado ? "REEMBOLSADO" : "NOTA_CREDITO_MANUAL";
    const actualizado = await this.repositorio.actualizarPedidoPorNumero(numeroPedido, {
      estado: nuevoEstado,
      referenciaReverso: resultadoReverso.referenciaReverso || resultadoReverso.notaCreditoManual || "",
      motivoReembolso: String(motivo || resultadoReverso.mensaje).trim()
    });

    await this.notificacionesService.enviarConfirmacionReembolso(actualizado);
    return {
      pedido: actualizado,
      notaCreditoManual: resultadoReverso.notaCreditoManual || null,
      detalle: resultadoReverso.mensaje
    };
  }
}

module.exports = PedidosService;