/*
// client.js
const WebSocket = require("ws");

const ws = new WebSocket("ws://localhost:8080");

// Lista de ciudades
const ciudades = ["Shangai", "Berlin", "Rio de Janeiro"];

// Función para generar temperaturas random según ciudad
function generarTemperatura(ciudad) {
    // Simulamos rangos distintos por ciudad (opcional)
    let baseTemp;
    switch (ciudad) {
        case "Shangai":
            baseTemp = 20 + Math.random() * 15; // 20-35°C
            break;
        case "Berlin":
            baseTemp = 5 + Math.random() * 20; // 5-25°C
            break;
        case "Rio de Janeiro":
            baseTemp = 22 + Math.random() * 10; // 22-32°C
            break;
        default:
            baseTemp = 15 + Math.random() * 10;
    }

    return {
        ciudad,
        timestamp: Date.now(),
        temperatura: parseFloat(baseTemp.toFixed(2)),
    };
}

ws.on("open", () => {
    console.log("Cliente conectado al servidor WebSocket...");

    // Cada 5 segundos se envía un dato por ciudad
    setInterval(() => {
        ciudades.forEach((ciudad) => {
            const data = generarTemperatura(ciudad);
            ws.send(JSON.stringify(data));
            console.log("Enviado:", data);
        });
    }, 5000);
});

ws.on("message", (message) => {
    console.log("Mensaje recibido del servidor:", message.toString());
});
*/

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const WebSocket = require("ws");
const axios = require("axios");

const ws = new WebSocket("ws://localhost:8080");

// Ciudades con sus códigos para OpenWeatherMap.
const ciudades = [
    { nombre: "Shangai", query: "Shanghai,cn" },
    { nombre: "Berlin", query: "Berlin,de" },
    { nombre: "Rio de Janeiro", query: "Rio de Janeiro,br" },
];

// Función para obtener timestamp legible en hora Argentina (UTC-3).
function obtenerTimestampArgentina() {
    const fecha = new Date();
    const opciones = {
        timeZone: 'America/Argentina/Buenos_Aires',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    // Se formatea la fecha usando Intl.DateTimeFormat para obtener partes individuales.
    const partes = new Intl.DateTimeFormat('sv', opciones).formatToParts(fecha);
    const yyyy = partes.find(p => p.type === 'year').value;
    const mm = partes.find(p => p.type === 'month').value;
    const dd = partes.find(p => p.type === 'day').value;
    const hh = partes.find(p => p.type === 'hour').value;
    const min = partes.find(p => p.type === 'minute').value;
    const ss = partes.find(p => p.type === 'second').value;

    // Se devuelve la fecha en formato ISO-8601 con offset -03:00 (hora Arg).
    return `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}.000-03:00`;
}

// Función para obtener la temperatura real desde la api OpenWeatherMap. 
async function obtenerTemperatura(ciudad) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${ciudad.query}&appid=${process.env.WEATHER_API_KEY}&units=metric`;
        const response = await axios.get(url); // Petición HTTP a la api.
        return {
            ciudad: ciudad.nombre,
            timestamp: obtenerTimestampArgentina(),
            temperatura: response.data.main.temp, // Temperatura en °C.
        };
    } catch (err) {
        console.error(`Error obteniendo datos para ${ciudad.nombre}:`, err.message);
        return null;
    }
}

// Evento cuando el WS cliente se conecta al servidor.
ws.on("open", () => {
    console.log("✅ Cliente conectado al servidor WebSocket...");
    // Cada 15 minutos se envía un dato real por ciudad.
    setInterval(async () => {
        for (const ciudad of ciudades) {
            const data = await obtenerTemperatura(ciudad);
            if (data) {
                ws.send(JSON.stringify(data));
                console.log("Enviado:", data);
            }
        }
    }, 1800000); // (1800000 ms = 30 min)
});

// Evento cuando el cliente recibe un mensaje del servidor.
ws.on("message", (message) => {
    console.log("Mensaje recibido del servidor:", message.toString());
});