# 🌦️ ChinoLlueve - Trabajo Práctico 3 Redes y Comunicaciones

## Descripción
Sistema que genera temperaturas de 3 ciudades (Río de Janeiro, Shangai y Berlín) desde la api de OpenWeatherMap, las comunica mediante websocket y webhook a una api que guardará estas lecturas en la base de datos MongoDB Atlas.
Además tiene un frontend que mediante una SPA muestra gráficos y tarjetas con respecto a las medidas.

Sistema perteneciente al Trabajo Práctico 3 de Redes y Comunicaciones.

**---**

## ⚙️ Tecnologías utilizadas
- Node.js
- Express.js
- MongoDB Atlas
- WebSocket (ws)
- Axios
- HTML5, CSS3 y JavaScript (SPA)
- Chart.js
- SweetAlert2
- Vercel (despliegue del frontend)

**---**

## Arquitectura de microservicios

El sistema se compone de cinco microservicios principales:

## 1. WS Client
Obtiene las temperaturas desde la API de OpenWeatherMap y las envía al servidor WebSocket.

## 2. WS Server
Recibe las lecturas del cliente WebSocket y las reenvía al microservicio Webhook y al Frontend si está conectado.

## 3. Webhook
Actúa como intermediario entre el WS Server y la API REST.
Recibe las temperaturas y las reenvía mediante peticiones HTTP POST para ser almacenadas en la base de datos.

## 4. API REST
Expone endpoints para guardar y consultar las lecturas de temperatura.
Conecta con MongoDB Atlas y provee los datos al frontend mediante solicitudes GET.
| Estructura interna:
- `api.js`: configuración y servidor principal.
- `db.js`: conexión con MongoDB.
- `routes/temperaturaRoutes.js`: rutas HTTP.
- `models/temperaturaModel.js`: modelo Mongoose.

## 5. SPA (Frontend)
Aplicación web en una sola página que consume la API para mostrar:
- Temperaturas actuales, mínima, máxima y promedio en tarjetas por ciudad.
- Gráfico de temperatura promedio por ciudad.
- Gráfico de evolución de la temperatura (últimas 48 horas).
- Sección de registros filtrable por ciudad.

**---**

## Despliegue

- Frontend: desplegado en Vercel.
  `https://chinollueve.vercel.app/`

**---**

## Modo de uso
## Flujo principal
1. Registrar usuario (pantalla de login).
2. Iniciar sesión.
3. Acceder al Dashboard principal (index.html).
4. Visualizar las temperaturas actuales y los gráficos.
5. Ingresar a Histórico para consultar registros de las últimas 48h filtrables por ciudad.

**---**

## Primeros pasos

1. Clonar el repositorio:
   git clone [URL_DEL_REPOSITORIO]
   cd CHINOLLUEVE

2. Instalar dependencias:
npm install

3. Configurar variables de entorno (.env):
MONGO_URI=tu_conexion_a_mongodb_atlas
API_PORT=4000
PORT_HTTP=4001
WS_PORT=8080
WEBHOOK_PORT=3001

REST_API_URL=http://localhost:4000
WEBHOOK_URL=http://localhost:3001/webhook

JWT_SECRET=miclavesecreta123
WEATHER_API_KEY= KEY_OPENWEATHER

4. Ejecutar los microservicios en diferentes terminales:
node api.js
node webhook.js
node server.js
node client.js (solo si se desea generar temperaturas)

5. Abrir el frontend:
- Local: abrir login.html en el navegador.
- Online: vercel.app `https://chinollueve.vercel.app/`

**---**

## Autores
Desarrollado por Máximo Bergese, Jorge Nicolino y Santiago Lazos
Analista en Sistemas – Instituto Leibnitz (2025)

Proyecto académico - uso educativo.