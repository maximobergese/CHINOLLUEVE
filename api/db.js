const mongoose = require("mongoose");

// Función que se encarga de conectar la aplicación a MongoDB usando la URI definida en las variables de entorno.
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI); // Conexión a MongoDB.
        console.log("✅ Conectado a MongoDB");
    } catch (err) {
        console.error("❌ Error conectando a MongoDB:", err);
        throw err;
    }
};

module.exports = connectDB;