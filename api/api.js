require("dotenv").config({ path: "../.env" });

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const connectDB = require("./db");
const temperaturaRoutes = require("./routes/temperaturaRoutes");

const app = express();
const PORT = process.env.API_PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

// Rutas
app.use("/api/temperaturas", temperaturaRoutes);

// Conectar a DB y levantar servidor.
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`🚀 API escuchando en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("❌ Error al conectar a la base de datos:", err);
    });