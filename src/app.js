const path = require("path");
const express = require("express");
const cors = require("cors");
const createApiRoutes = require("./presentation/routes");
const { notFoundHandler, errorHandler } = require("./presentation/seguridad");

function createApp(dependencies = {}) {
  const app = express();

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cors());

  app.get("/", (req, res) => {
    res.status(200).json({ mensaje: "API ClickCart activa", version: "1.0.0" });
  });

  app.use("/api", createApiRoutes(dependencies));
  app.use(express.static(path.join(__dirname, "..", "uploads")));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;