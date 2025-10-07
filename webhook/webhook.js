require('dotenv').config({ path: '../.env' });

const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
app.use(bodyParser.json());

// Health check.
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

// Webhook.
app.post('/webhook', async (req, res) => {
    console.log('Webhook recibió datos:', req.body);

    try {
        const url = `${process.env.REST_API_URL}/api/temperaturas`;
        console.log("Enviando a:", url);

        // Esperar la respuesta.
        const response = await axios.post(url, req.body);
        console.log('Webhook -> API REST:', response.data || response.status);

        res.status(200).json({ message: '✅ Webhook procesó los datos correctamente' });
    } catch (err) {
        console.error('Error reenviando a API REST:', err.response?.data || err.message);
        res.status(500).json({
            error: 'Error al reenviar a API REST',
            details: err.message
        });
    }
});

// Usar el puerto del .env
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`✅ Webhook escuchando en http://localhost:${PORT}/webhook`);
});
