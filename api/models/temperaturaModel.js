// Mediciones simuladas por el client.js (randoms)
/*
const mongoose = require("mongoose");

const temperaturaSchema = new mongoose.Schema({
    ciudad: { type: String, required: true },
    temperatura: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
}, { collection: "mediciones" }); //La coleccion se va a llamar Mediciones

module.exports = mongoose.model("Temperatura", temperaturaSchema);
*/

// Mediciones reales con api de clima. 
const mongoose = require("mongoose");

// Define la estructura de los documentos que se guardarán en la colección de MongoDB. Cada documento es una medición de una ciudad.
const temperaturaSchema = new mongoose.Schema({
    ciudad: { type: String, required: true },
    temperatura: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
}, { collection: "medicionesReales" }); //La coleccion se va a llamar Mediciones

module.exports = mongoose.model("Temperatura", temperaturaSchema);