const ROLES = Object.freeze({
  CLIENTE: "cliente",
  ADMINISTRADOR: "administrador",
  SOPORTE: "soporte"
});

class DomainError extends Error {
  constructor(message, statusCode = 400, code = "DOMAIN_ERROR") {
    super(message);
    this.name = "DomainError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function normalizarRol(rol) {
  const limpio = String(rol || ROLES.CLIENTE).toLowerCase().trim();
  if ([ROLES.CLIENTE, ROLES.ADMINISTRADOR, ROLES.SOPORTE].includes(limpio)) {
    return limpio;
  }
  return ROLES.CLIENTE;
}

function validarRolPermitido(rolUsuario, rolesPermitidos, accionDescripcion = "esta acción") {
  const rol = normalizarRol(rolUsuario);
  if (!rolesPermitidos.includes(rol)) {
    throw new DomainError(
      `Acceso denegado para realizar ${accionDescripcion}. Se requiere rol: ${rolesPermitidos.join(" o ")}`,
      403,
      "FORBIDDEN_ROLE"
    );
  }
}

function validarDatosCliente(datos, esActualizacion = false) {
  if (!esActualizacion) {
    if (!datos.nombre || !String(datos.nombre).trim()) {
      throw new DomainError("El nombre del cliente es obligatorio", 400, "INVALID_CLIENT_NAME");
    }
    if (!datos.apellido || !String(datos.apellido).trim()) {
      throw new DomainError("El apellido del cliente es obligatorio", 400, "INVALID_CLIENT_LASTNAME");
    }
    if (!datos.email || !String(datos.email).trim() || !String(datos.email).includes("@")) {
      throw new DomainError("Debe proporcionar un email válido", 400, "INVALID_CLIENT_EMAIL");
    }
  } else if (datos.email !== undefined && (!String(datos.email).trim() || !String(datos.email).includes("@"))) {
    throw new DomainError("Debe proporcionar un email válido", 400, "INVALID_CLIENT_EMAIL");
  }
}

function validarProductoNuevo(datos) {
  if (!datos || !datos.nombre || !String(datos.nombre).trim()) {
    throw new DomainError("El nombre del producto es obligatorio", 400, "INVALID_PRODUCT_NAME");
  }

  const precio = Number(datos.precio);
  if (Number.isNaN(precio) || precio <= 0) {
    throw new DomainError("No se puede publicar un producto con precio 0 o menor", 400, "INVALID_PRICE");
  }

  const stock = Number(datos.stock);
  if (!Number.isInteger(stock) || stock <= 0) {
    throw new DomainError("No se puede publicar un producto sin stock", 400, "INVALID_STOCK");
  }
}

function validarActualizacionProducto(cambios) {
  if (cambios.precio !== undefined) {
    const precio = Number(cambios.precio);
    if (Number.isNaN(precio) || precio <= 0) {
      throw new DomainError("El precio del producto debe ser mayor a 0", 400, "INVALID_PRICE");
    }
  }
  if (cambios.stock !== undefined) {
    const stock = Number(cambios.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new DomainError("El stock no puede ser negativo", 400, "INVALID_STOCK");
    }
  }
}

function calcularTotalesCarrito(itemsSolicitados, catalogoMap) {
  if (!Array.isArray(itemsSolicitados) || itemsSolicitados.length === 0) {
    throw new DomainError("El carrito debe contener al menos un producto", 400, "EMPTY_CART");
  }

  let total = 0;
  const itemsProcesados = itemsSolicitados.map((item) => {
    const productoId = item.productoId || item.idProducto || item._id;
    const cantidad = Number(item.cantidad);

    if (!productoId || !Number.isInteger(cantidad) || cantidad <= 0) {
      throw new DomainError("Cada ítem requiere productoId y cantidad entera mayor a 0", 400, "INVALID_ITEM");
    }

    const producto = catalogoMap.get(String(productoId));
    if (!producto || producto.activo === false) {
      throw new DomainError(`Producto no encontrado o inactivo: ${productoId}`, 404, "PRODUCT_NOT_FOUND");
    }

    if (Number(producto.stock) < cantidad) {
      throw new DomainError(`Stock insuficiente para el producto ${producto.nombre}`, 409, "INSUFFICIENT_STOCK");
    }

    const precioUnitario = Number(producto.precio);
    const subtotal = Number((precioUnitario * cantidad).toFixed(2));
    total = Number((total + subtotal).toFixed(2));

    return {
      productoId: String(producto._id),
      nombre: producto.nombre,
      cantidad,
      precioUnitario,
      subtotal
    };
  });

  return { itemsProcesados, total };
}

function validarSolicitudReembolso(pedido) {
  if (!pedido) {
    throw new DomainError("Pedido no encontrado", 404, "ORDER_NOT_FOUND");
  }
  if (pedido.estado === "REEMBOLSADO" || pedido.estado === "NOTA_CREDITO_MANUAL") {
    throw new DomainError("El pedido ya fue reembolsado o compensado", 409, "ALREADY_REFUNDED");
  }
  if (pedido.estado === "PAGO_RECHAZADO") {
    throw new DomainError("No se puede reembolsar un pedido con pago rechazado", 400, "INVALID_ORDER_STATE");
  }
}

module.exports = {
  ROLES,
  DomainError,
  normalizarRol,
  validarRolPermitido,
  validarDatosCliente,
  validarProductoNuevo,
  validarActualizacionProducto,
  calcularTotalesCarrito,
  validarSolicitudReembolso
};