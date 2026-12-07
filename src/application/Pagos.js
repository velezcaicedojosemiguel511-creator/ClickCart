const { DomainError } = require("../domain/reglas");

class PagosService {
  constructor(metodosSoportados = ["tarjeta", "paypal", "transferencia"]) {
    this.metodosSoportados = metodosSoportados;
  }

  async procesarPago({ metodoPago, total, simularRechazo = false }) {
    if (!this.metodosSoportados.includes(metodoPago)) {
      throw new DomainError(`Método de pago no soportado: ${metodoPago}`, 400, "UNSUPPORTED_PAYMENT_METHOD");
    }

    if (simularRechazo || total <= 0) {
      return {
        aprobado: false,
        referencia: null,
        mensaje: "Pago rechazado por la pasarela"
      };
    }

    return {
      aprobado: true,
      referencia: `PAY-${Date.now()}-${String(metodoPago).toUpperCase()}`,
      mensaje: "Pago aprobado"
    };
  }

  async procesarReembolso({ numeroPedido, total, metodoPago, simularRechazoReverso = false }) {
    if (simularRechazoReverso) {
      return {
        reembolsado: false,
        notaCreditoManual: `NC-${Date.now()}-${numeroPedido}`,
        monto: total,
        metodoPago,
        mensaje: "Pasarela rechazó el reverso por tiempo; se genera nota de crédito manual"
      };
    }

    return {
      reembolsado: true,
      referenciaReverso: `REF-${Date.now()}-${numeroPedido}`,
      notaCreditoManual: null,
      monto: total,
      metodoPago,
      mensaje: "Reverso procesado en pasarela"
    };
  }
}

module.exports = PagosService;