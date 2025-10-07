// Cargar variables de entorno desde la carpeta raíz.
require("dotenv").config({ path: __dirname + "/../.env" });
console.log("MONGO_URI leído:", process.env.MONGO_URI);

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const WebSocket = require("ws");
const axios = require("axios");

const app = express();

// Middleware
app.use(bodyParser.json()); // Permite recibir datos JSON.
// Configura cors para recibir solicitudes desde cualq origen.
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
    })
);

const PORT_HTTP = process.env.PORT_HTTP || 4001;
const PORT_WS = process.env.WS_PORT || 8080;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

// Conexión a MongoDB.
mongoose
    .connect(MONGO_URI)
    .then(() => console.log("✅ Conectado a MongoDB Atlas"))
    .catch((err) => console.error("❌ Error al conectar a MongoDB:", err));

// Modelo de usuario, esquema del usuario para registro y login.
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
const User = mongoose.model("user", userSchema);

// Servir SPA de temperaturas desde la carpeta frontend.
app.use(
    "/temperaturas",
    express.static(path.join(__dirname, "../proyecto-temperaturas/frontend"))
);

// Registrar usuario.
app.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password)
            return res.status(400).json({ message: "Todos los campos son obligatorios" });

        const userExists = await User.findOne({ $or: [{ username }, { email }] });
        if (userExists)
            return res.status(400).json({ message: "El usuario o email ya está registrado" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ username, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: "Usuario registrado con éxito" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error en el servidor" });
    }
});

// Login.
app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ message: "Usuario no encontrado" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Contraseña incorrecta" });

        const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, {
            expiresIn: "1h",
        });

        res.json({
            message: "Login exitoso",
            token,
            redirect: "/temperaturas/index.html",
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error en el servidor" });
    }
});

// Middleware de autenticación.
function authMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(403).json({ message: "Token requerido" });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ message: "Token inválido o expirado" });
        req.user = decoded;
        next();
    });
}

// Ruta protegida de prueba.
app.get("/index", authMiddleware, (req, res) => {
    res.json({
        message: `Bienvenido ${req.user.username}, esta es una ruta protegida.`,
    });
});

// Iniciar servidor HTTP (Express).
app.listen(PORT_HTTP, () =>
    console.log(`🚀 Servidor HTTP corriendo en http://localhost:${PORT_HTTP}`)
);

// Iniciar servidor WebSocket independiente.
const wss = new WebSocket.Server({ port: PORT_WS });
console.log(`✅ WebSocket Server escuchando en ws://localhost:${PORT_WS}`);

wss.on("connection", (ws) => {
    console.log("WS Client conectado");

    ws.on("message", async (msg) => {
        try {
            const data = JSON.parse(msg);
            console.log("📥 Dato recibido del WS Client:", data);

            // Reenviar los datos al Webhook.
            try {
                const response = await axios.post(
                    process.env.WEBHOOK_URL || "http://localhost:3001/webhook",
                    data
                );
                console.log("WS Server -> Webhook:", response.data || response.status);
            } catch (err) {
                console.error("❌ Error enviando al Webhook:", err.response?.data || err.message);
            }

            // Confirmación al cliente.
            ws.send(JSON.stringify({ status: "OK", recibido: data }));
        } catch (err) {
            console.error("❌ Error procesando mensaje:", err.message);
        }
    });
// Evento cuando el WS client se desconecta.
    ws.on("close", () => {
        console.log("WS Client desconectado");
    });
});