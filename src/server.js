const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const createApp = require("./app");

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/clickcart_api";

mongoose.Promise = global.Promise;

async function startServer() {
  try {
    const uploadsDir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    await mongoose.connect(MONGODB_URI);
    console.log("Conexión exitosa a Mongo.db");

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`El servidor se está ejecutando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error en la conexión: " + error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };