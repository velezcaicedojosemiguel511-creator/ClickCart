const { Clientes, Productos, Pedidos } = require("./models");

class MongoRepositorio {
  async crearCliente(datos) {
    const doc = new Clientes(datos);
    await doc.save();
    return doc.toObject();
  }

  async listarClientes() {
    return Clientes.find({}).sort({ createdAt: -1 }).lean();
  }

  async obtenerClientePorId(id) {
    return Clientes.findById(id).lean();
  }

  async obtenerClientePorEmail(email) {
    return Clientes.findOne({ email: String(email || "").toLowerCase().trim() }).lean();
  }

  async actualizarCliente(id, cambios) {
    return Clientes.findByIdAndUpdate(id, { $set: cambios }, { new: true, runValidators: true }).lean();
  }

  async eliminarCliente(id) {
    return Clientes.findByIdAndDelete(id).lean();
  }

  async crearProducto(datos) {
    const doc = new Productos(datos);
    await doc.save();
    return doc.toObject();
  }

  async buscarProductos({ q = "", categoria = "" } = {}) {
    const filtro = { activo: true };

    if (categoria && String(categoria).trim() !== "") {
      filtro.categoria = new RegExp(String(categoria).trim(), "i");
    }

    if (q && String(q).trim() !== "") {
      const regex = new RegExp(String(q).trim(), "i");
      filtro.$or = [{ nombre: regex }, { categoria: regex }];
    }

    return Productos.find(filtro).sort({ createdAt: -1 }).lean();
  }

  async listarCategoriasActivas() {
    return Productos.distinct("categoria", { activo: true });
  }

  async obtenerProductoPorId(id) {
    return Productos.findById(id).lean();
  }

  async actualizarProducto(id, cambios) {
    return Productos.findByIdAndUpdate(id, { $set: cambios }, { new: true, runValidators: true }).lean();
  }

  async eliminarProducto(id) {
    return Productos.findByIdAndDelete(id).lean();
  }

  async descontarStock(id, cantidad) {
    return Productos.findOneAndUpdate(
      { _id: id, activo: true, stock: { $gte: cantidad } },
      { $inc: { stock: -cantidad } },
      { new: true }
    ).lean();
  }

  async restaurarStock(id, cantidad) {
    return Productos.findByIdAndUpdate(id, { $inc: { stock: cantidad } }, { new: true }).lean();
  }

  async buscarPedidoPorIdempotencyKey(idempotencyKey) {
    return Pedidos.findOne({ idempotencyKey }).lean();
  }

  async crearPedido(datos) {
    const doc = new Pedidos(datos);
    await doc.save();
    return doc.toObject();
  }

  async listarPedidos() {
    return Pedidos.find({}).sort({ createdAt: -1 }).lean();
  }

  async obtenerPedidoPorNumero(numeroPedido) {
    return Pedidos.findOne({ numeroPedido }).lean();
  }

  async actualizarPedidoPorNumero(numeroPedido, cambios) {
    return Pedidos.findOneAndUpdate(
      { numeroPedido },
      { $set: cambios },
      { new: true, runValidators: true }
    ).lean();
  }
}

module.exports = MongoRepositorio;