class NotificacionesService {
  async enviarConfirmacionPedido(pedido) {
    return {
      enviado: true,
      destinatario: pedido.clienteEmail,
      asunto: `Confirmación de compra - Pedido ${pedido.numeroPedido}`
    };
  }

  async enviarConfirmacionReembolso(pedido) {
    return {
      enviado: true,
      destinatario: pedido.clienteEmail,
      asunto: `Reembolso aprobado - Pedido ${pedido.numeroPedido}`
    };
  }
}

module.exports = NotificacionesService;