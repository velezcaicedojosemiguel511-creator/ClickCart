const path = require("path");
const multer = require("multer");
const shortid = require("shortid");
const { ROLES, normalizarRol, validarRolPermitido } = require("../domain/reglas");
const { validarPayloadSeguro } = require("../domain/seguridad");

const uploadsPath = path.join(__dirname, "..", "..", "uploads");

const configurationMulter = {
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadsPath);
    },
    filename: function (req, file, cb) {
      const extension = file.mimetype.split("/")[1];
      cb(null, `${shortid.generate()}.${extension}`);
    }
  }),
  fileFilter(req, file, cb) {
    if (file.mimetype === "image/jpeg" || file.mimetype === "image/png") {
      cb(null, true);
    } else {
      const err = new Error("Formato no válido");
      err.statusCode = 400;
      err.code = "INVALID_FILE_FORMAT";
      cb(err);
    }
  }
};

const uploadSingleImage = multer(configurationMulter).single("imagen");

function subirArchivo(req, res, next) {
  uploadSingleImage(req, res, function (error) {
    if (error) {
      return res.status(error.statusCode || 400).json({
        error: error.code || "UPLOAD_ERROR",
        mensaje: error.message || "Error al subir el archivo"
      });
    }
    return next();
  });
}

function resolverContextoUsuario(req, res, next) {
  req.rolUsuario = normalizarRol(req.header("x-rol") || ROLES.CLIENTE);
  next();
}

function exigirRol(...rolesPermitidos) {
  return (req, res, next) => {
    try {
      const rol = normalizarRol(req.rolUsuario || req.header("x-rol") || ROLES.CLIENTE);
      req.rolUsuario = rol;
      validarRolPermitido(rol, rolesPermitidos, "acceder a este recurso");
      next();
    } catch (err) {
      next(err);
    }
  };
}

function securityGuard(req, res, next) {
  try {
    validarPayloadSeguro(req.body);
    validarPayloadSeguro(req.query);
    validarPayloadSeguro(req.params);
    next();
  } catch (err) {
    next(err);
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: "NOT_FOUND",
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, next) {
  if (err && err.code === 11000) {
    return res.status(409).json({
      error: "DUPLICATE_KEY",
      mensaje: "Ya existe un registro con ese valor único"
    });
  }

  const status = err && err.statusCode ? err.statusCode : 500;
  const code = err && err.code ? err.code : "INTERNAL_SERVER_ERROR";
  const mensaje = status === 500 ? "Error interno del servidor" : err.message;

  res.status(status).json({
    error: code,
    mensaje
  });
}

module.exports = {
  subirArchivo,
  resolverContextoUsuario,
  exigirRol,
  securityGuard,
  notFoundHandler,
  errorHandler
};