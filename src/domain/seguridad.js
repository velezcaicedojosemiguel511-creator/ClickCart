const { DomainError } = require("./reglas");

function validarPayloadSeguro(payload) {
  if (!payload || typeof payload !== "object") return;
  const serializado = JSON.stringify(payload);
  // Mitigación de inyección de operadores NoSQL (QA-02 / R-01)
  if (/\$where|\$ne|\$gt|\$gte|\$lt|\$lte|\$regex|\$or|\$and/i.test(serializado)) {
    throw new DomainError("Entrada bloqueada por patrón de consulta no permitido", 400, "NOSQL_INJECTION_BLOCKED");
  }
}

function sanitizarTexto(valor) {
  if (typeof valor !== "string") return "";
  return valor.replace(/[<>]/g, "").trim();
}

module.exports = {
  validarPayloadSeguro,
  sanitizarTexto
};