const { DomainError, ROLES, validarDatosCliente, validarRolPermitido } = require("../domain/reglas");
const { sanitizarTexto } = require("../domain/seguridad");

class ClientesService {
  constructor(repositorio) {
    this.repositorio = repositorio;
  }

  async crearCliente(datos, filename = "") {
    validarDatosCliente(datos, false);

    const emailNormalizado = String(datos.email).toLowerCase().trim();
    const existente = await this.repositorio.obtenerClientePorEmail(emailNormalizado);
    if (existente) {
      throw new DomainError("Ya existe un cliente registrado con ese email", 409, "DUPLICATE_EMAIL");
    }

    return this.repositorio.crearCliente({
      nombre: sanitizarTexto(datos.nombre),
      apellido: sanitizarTexto(datos.apellido),
      empresa: sanitizarTexto(datos.empresa || ""),
      email: emailNormalizado,
      telefono: sanitizarTexto(datos.telefono || ""),
      imagen: filename || sanitizarTexto(datos.imagen || "")
    });
  }

  async listarClientes(rolUsuario = ROLES.CLIENTE) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR], "listar clientes");
    return this.repositorio.listarClientes();
  }

  async obtenerCliente(idcliente) {
    const cliente = await this.repositorio.obtenerClientePorId(idcliente);
    if (!cliente) {
      throw new DomainError("Ese cliente no existe", 404, "CLIENT_NOT_FOUND");
    }
    return cliente;
  }

  async actualizarCliente(idcliente, datos, filename = "") {
    validarDatosCliente(datos, true);
    const cambios = {};

    if (datos.nombre !== undefined) cambios.nombre = sanitizarTexto(datos.nombre);
    if (datos.apellido !== undefined) cambios.apellido = sanitizarTexto(datos.apellido);
    if (datos.empresa !== undefined) cambios.empresa = sanitizarTexto(datos.empresa);
    if (datos.email !== undefined) cambios.email = String(datos.email).toLowerCase().trim();
    if (datos.telefono !== undefined) cambios.telefono = sanitizarTexto(datos.telefono);
    if (filename) {
      cambios.imagen = filename;
    } else if (datos.imagen !== undefined) {
      cambios.imagen = sanitizarTexto(datos.imagen);
    }

    const actualizado = await this.repositorio.actualizarCliente(idcliente, cambios);
    if (!actualizado) {
      throw new DomainError("Ese cliente no existe", 404, "CLIENT_NOT_FOUND");
    }
    return actualizado;
  }

  async eliminarCliente(idcliente, rolUsuario = ROLES.CLIENTE) {
    validarRolPermitido(rolUsuario, [ROLES.ADMINISTRADOR], "eliminar clientes");
    const eliminado = await this.repositorio.eliminarCliente(idcliente);
    if (!eliminado) {
      throw new DomainError("Ese cliente no existe", 404, "CLIENT_NOT_FOUND");
    }
    return eliminado;
  }
}

module.exports = ClientesService;