function createControllers({ clientesService, catalogoService, checkoutService, pedidosService }) {
  return {
    async nuevoCliente(req, res, next) {
      try {
        const filename = req.file ? req.file.filename : "";
        const cliente = await clientesService.crearCliente(req.body, filename);
        res.status(201).json({
          mensaje: "Se agregó un nuevo cliente",
          data: cliente
        });
      } catch (error) {
        next(error);
      }
    },

    async mostrarClientes(req, res, next) {
      try {
        const clientes = await clientesService.listarClientes(req.rolUsuario);
        res.status(200).json(clientes);
      } catch (error) {
        next(error);
      }
    },

    async mostrarClienteId(req, res, next) {
      try {
        const cliente = await clientesService.obtenerCliente(req.params.idcliente);
        res.status(200).json(cliente);
      } catch (error) {
        next(error);
      }
    },

    async actualizarCliente(req, res, next) {
      try {
        const filename = req.file ? req.file.filename : "";
        const cliente = await clientesService.actualizarCliente(req.params.idcliente, req.body, filename);
        res.status(200).json(cliente);
      } catch (error) {
        next(error);
      }
    },

    async eliminarCliente(req, res, next) {
      try {
        await clientesService.eliminarCliente(req.params.idcliente, req.rolUsuario);
        res.status(200).json({ mensaje: "El cliente se ha eliminado para siempre" });
      } catch (error) {
        next(error);
      }
    },

    async nuevoProducto(req, res, next) {
      try {
        const filename = req.file ? req.file.filename : "";
        const producto = await catalogoService.crearProducto(req.body, filename, req.rolUsuario);
        res.status(201).json({
          mensaje: "Se agregó un nuevo producto",
          data: producto
        });
      } catch (error) {
        next(error);
      }
    },

    async mostrarProductos(req, res, next) {
      try {
        const resultado = await catalogoService.listarOBuscarProductos({
          q: req.query.q,
          categoria: req.query.categoria
        });
        res.status(200).json(resultado);
      } catch (error) {
        next(error);
      }
    },

    async mostrarProductoId(req, res, next) {
      try {
        const producto = await catalogoService.obtenerProducto(req.params.idproducto);
        res.status(200).json(producto);
      } catch (error) {
        next(error);
      }
    },

    async actualizarProducto(req, res, next) {
      try {
        const filename = req.file ? req.file.filename : "";
        const producto = await catalogoService.actualizarProducto(
          req.params.idproducto,
          req.body,
          filename,
          req.rolUsuario
        );
        res.status(200).json(producto);
      } catch (error) {
        next(error);
      }
    },

    async eliminarProducto(req, res, next) {
      try {
        await catalogoService.eliminarProducto(req.params.idproducto, req.rolUsuario);
        res.status(200).json({ mensaje: "El producto se ha eliminado para siempre" });
      } catch (error) {
        next(error);
      }
    },

    async realizarCheckout(req, res, next) {
      try {
        const idempotencyKey = req.header("X-Idempotency-Key") || req.body.idempotencyKey;
        const resultado = await checkoutService.ejecutarCheckout({
          idempotencyKey,
          clienteId: req.body.clienteId,
          clienteEmail: req.body.clienteEmail,
          direccionEnvio: req.body.direccionEnvio,
          metodoPago: req.body.metodoPago,
          items: req.body.items,
          simularRechazo: Boolean(req.body.simularRechazo)
        });

        res.status(resultado.duplicado ? 200 : 201).json({
          duplicado: resultado.duplicado,
          data: resultado.pedido
        });
      } catch (error) {
        next(error);
      }
    },

    async mostrarPedidos(req, res, next) {
      try {
        const pedidos = await pedidosService.listarPedidos(req.rolUsuario);
        res.status(200).json(pedidos);
      } catch (error) {
        next(error);
      }
    },

    async mostrarPedidoNumero(req, res, next) {
      try {
        const pedido = await pedidosService.obtenerPedido(req.params.numeroPedido);
        res.status(200).json(pedido);
      } catch (error) {
        next(error);
      }
    },

    async procesarReembolso(req, res, next) {
      try {
        const resultado = await pedidosService.procesarReembolso(req.params.numeroPedido, {
          aprobadoPorSoporte: Boolean(req.body.aprobadoPorSoporte),
          motivo: req.body.motivo,
          simularRechazoReverso: Boolean(req.body.simularRechazoReverso),
          rolUsuario: req.rolUsuario
        });
        res.status(200).json({
          mensaje: resultado.detalle,
          notaCreditoManual: resultado.notaCreditoManual,
          data: resultado.pedido
        });
      } catch (error) {
        next(error);
      }
    }
  };
}

module.exports = createControllers;