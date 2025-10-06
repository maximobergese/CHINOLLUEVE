const express = require("express");
const router = express.Router();
const Temperatura = require("../models/temperaturaModel");

// Guardar una nueva temperatura.
router.post("/", async (req, res) => {
    try {
        const nuevaTemp = new Temperatura(req.body);
        await nuevaTemp.save();
        res.status(201).json({ message: "✅ Temperatura guardada", data: nuevaTemp });
    } catch (error) {
        res.status(400).json({ error: "❌ Error guardando temperatura", details: error.message });
    }
});

// Obtener todas las temperaturas.
router.get("/", async (req, res) => {
    try {
        const temperaturas = await Temperatura.find().sort({ timestamp: -1 });
        res.json(temperaturas);
    } catch (error) {
        res.status(500).json({ error: "❌ Error obteniendo temperaturas" });
    }
});

module.exports = router;