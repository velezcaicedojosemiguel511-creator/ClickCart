const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const clienteSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, required: true, trim: true },
    empresa: { type: String, trim: true, default: "" },
    email: { type: String, required: true, trim: true, unique: true, lowercase: true },
    telefono: { type: String, trim: true, default: "" },
    imagen: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

const productoSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    categoria: { type: String, trim: true, default: "general" },
    precio: { type: Number, required: true, min: 0.01 },
    stock: { type: Number, required: true, min: 0, default: 1 },
    activo: { type: Boolean, default: true },
    imagen: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

const pedidoSchema = new Schema(
  {
    numeroPedido: { type: String, required: true, unique: true, trim: true },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    clienteId: { type: String, trim: true, default: "" },
    clienteEmail: { type: String, required: true, trim: true, lowercase: true },
    direccionEnvio: { type: String, trim: true, default: "" },
    metodoPago: {
      type: String,
      required: true,
      enum: ["tarjeta", "paypal", "transferencia"]
    },
    referenciaPago: { type: String, trim: true, default: "" },
    referenciaReverso: { type: String, trim: true, default: "" },
    items: [
      {
        productoId: { type: String, required: true },
        nombre: { type: String, required: true },
        cantidad: { type: Number, required: true, min: 1 },
        precioUnitario: { type: Number, required: true, min: 0.01 },
        subtotal: { type: Number, required: true, min: 0.01 }
      }
    ],
    total: { type: Number, required: true, min: 0.01 },
    estado: {
      type: String,
      required: true,
      enum: [
        "CONFIRMADO",
        "PAGO_RECHAZADO",
        "REEMBOLSO_PENDIENTE",
        "REEMBOLSADO",
        "NOTA_CREDITO_MANUAL"
      ],
      default: "CONFIRMADO"
    },
    motivoReembolso: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

const Clientes = mongoose.models.Clientes || mongoose.model("Clientes", clienteSchema, "clientes");
const Productos = mongoose.models.Productos || mongoose.model("Productos", productoSchema, "productos");
const Pedidos = mongoose.models.Pedidos || mongoose.model("Pedidos", pedidoSchema, "pedidos");

module.exports = { Clientes, Productos, Pedidos };