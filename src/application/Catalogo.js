const {
  DomainError,
  ROLES,
  validarProductoNuevo,
  validarActualizacionProducto,
  validarRolPermitido
} = require("../domain/reglas");
const { sanitizarTexto } = require("../domain/seguridad");

class CatalogoService {
  constructor(repositorio) {
    this.repositorio = repositorio;
  }

  async crearProducto(datos, filename = "", rolUsuario = ROLES.CLIENTE) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR], "publicar productos");

    const normalizado = {
      nombre: sanitizarTexto(datos.nombre),
      categoria: sanitizarTexto(datos.categoria || "general"),
      precio: Number(datos.precio),
      stock: Number(datos.stock !== undefined ? datos.stock : 1),
      imagen: filename || sanitizarTexto(datos.imagen || "")
    };

    validarProductoNuevo(normalizado);

    return this.repositorio.crearProducto({
      ...normalizado,
      activo: true
    });
  }

  async listarOBuscarProductos(filtros = {}) {
    const q = filtros.q || "";
    const categoria = filtros.categoria || "";
    const productos = await this.repositorio.buscarProductos({ q, categoria });

    let sugerenciasCategorias = [];
    if (productos.length === 0 && typeof this.repositorio.listarCategoriasActivas === "function") {
      const todas = await this.repositorio.listarCategoriasActivas();
      sugerenciasCategorias = todas.filter(
        (cat) => !categoria || String(cat).toLowerCase() !== String(categoria).toLowerCase()
      );
    }

    return {
      productos,
      sugerenciasCategorias
    };
  }

  async obtenerProducto(idproducto) {
    const producto = await this.repositorio.obtenerProductoPorId(idproducto);
    if (!producto) {
      throw new DomainError("Ese producto no existe", 404, "PRODUCT_NOT_FOUND");
    }
    return producto;
  }

  async actualizarProducto(idproducto, datos, filename = "", rolUsuario = ROLES.CLIENTE) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR], "actualizar productos");

    const cambios = {};
    if (datos.nombre !== undefined) cambios.nombre = sanitizarTexto(datos.nombre);
    if (datos.categoria !== undefined) cambios.categoria = sanitizarTexto(datos.categoria);
    if (datos.precio !== undefined) cambios.precio = Number(datos.precio);
    if (datos.stock !== undefined) cambios.stock = Number(datos.stock);
    if (datos.activo !== undefined) cambios.activo = Boolean(datos.activo);
    if (filename) {
      cambios.imagen = filename;
    } else if (datos.imagen !== undefined) {
      cambios.imagen = sanitizarTexto(datos.imagen);
    }

    validarActualizacionProducto(cambios);

    const actualizado = await this.repositorio.actualizarProducto(idproducto, cambios);
    if (!actualizado) {
      throw new DomainError("Ese producto no existe", 404, "PRODUCT_NOT_FOUND");
    }
    return actualizado;
  }

  async eliminarProducto(idproducto, rolUsuario = ROLES.CLIENTE) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR], "eliminar productos");

    const eliminado = await this.repositorio.eliminarProducto(idproducto);
    if (!eliminado) {
      throw new DomainError("Ese producto no existe", 404, "PRODUCT_NOT_FOUND");
    }
    return eliminado;
  }
}

module.exports = CatalogoService;