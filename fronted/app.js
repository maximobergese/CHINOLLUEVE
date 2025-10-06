// URL de la API que provee los datos de temperaturas.
const API_URL = "http://localhost:4000/api/temperaturas"; // Cambiar si se despliega en un servidor distinto.

// Convertir timestamp a Date
function toDate(val) {
    if (!val) return null;
    const n = Number(val);
    if (!Number.isNaN(n)) return new Date(n);
    return new Date(val);
}

async function fetchData() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } catch (error) {
        console.error("Error cargando datos:", error);
        return [];
    }
}

// Función que filtra los registros para quedarse solo con los de las últimos 48 horas.
function filterLast48h(data) {
    const ahora = Date.now();
    const dosDias = 48 * 60 * 60 * 1000;
    return data.filter(item => {
        const t = toDate(item.timestamp);
        if (!t || isNaN(t.getTime())) return false;
        return (ahora - t.getTime()) <= dosDias;
    });
}

// Función que agrupa los datos por ciudad.
function groupByCity(data) {
    const byCity = {};
    data.forEach(item => {
        const ciudad = item.ciudad || "Sin nombre";
        if (!byCity[ciudad]) byCity[ciudad] = [];
        const x = toDate(item.timestamp);
        if (x && !isNaN(x.getTime())) {
            byCity[ciudad].push({ x, y: Number(item.temperatura) });
        }
    });
    // Ordena cada ciudad por fecha ascendente.
    Object.keys(byCity).forEach(ciudad => {
        byCity[ciudad].sort((a, b) => a.x - b.x);
    });
    return byCity;
}

// Función que muestra tarjetas con el resumen de cada ciudad: temperatura actual, máxima, mínima y promedio.
function renderCards(data) {
    const cardsContainer = document.getElementById("cards");
    cardsContainer.innerHTML = "";

    const ciudades = {};
    data.forEach(item => {
        const ciudad = item.ciudad || "Sin nombre";
        if (!ciudades[ciudad]) ciudades[ciudad] = [];
        ciudades[ciudad].push(item);
    });

    if (Object.keys(ciudades).length === 0) {
        cardsContainer.innerHTML = '<div class="card">No hay datos para mostrar</div>';
        return;
    }

    Object.keys(ciudades).forEach(ciudad => {
        const registros = ciudades[ciudad];
        const temps = registros.map(r => Number(r.temperatura));

        const max = Math.max(...temps);
        const min = Math.min(...temps);
        const avg = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);

        // Última temperatura (ordenamos por timestamp y tomamos la más reciente)
        const ultima = registros.reduce((a, b) => 
            new Date(a.timestamp) > new Date(b.timestamp) ? a : b
        );
        const tempActual = ultima ? ultima.temperatura : "N/A";

        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <h3>${ciudad}</h3>
            <p>🌡️ Temperatura más reciente: <strong>${tempActual}°C</strong></p>
            <p>🔺 Máxima: ${max}°C</p>
            <p>🔻 Mínima: ${min}°C</p>
            <p>📊 Promedio: ${avg}°C</p>
        `;
        cardsContainer.appendChild(card);
    });
}


// Función que muestra un gráfico de barras con la temperatura promedio por ciudad.
function renderBarChart(data) {
    const ctx = document.getElementById("tempChart").getContext("2d");

    const ciudades = {};
    data.forEach(item => {
        const ciudad = item.ciudad || "Sin nombre";
        if (!ciudades[ciudad]) ciudades[ciudad] = [];
        ciudades[ciudad].push(Number(item.temperatura));
    });

    const labels = Object.keys(ciudades);
    const datasets = [
        {
            label: "Temperatura promedio",
            data: labels.map(c => {
                const arr = ciudades[c];
                return arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
            }),
            backgroundColor: "#31416cbd",
            borderColor: "#31416c",
            borderWidth: 1
        }
    ];

    if (window._barChart) {
        window._barChart.destroy();
    }

    window._barChart = new Chart(ctx, {
        type: "bar",
        data: { labels, datasets },
        options: {
            responsive: true,
            plugins: { legend: { position: "top" } }
        }
    });
}

// Función que muestra un gráfico de líneas con la evolución temporal de las temperaturas para cada ciudad en las últimas 48 horas.
function renderLineChart(data) {
    const ctx = document.getElementById("lineChart").getContext("2d");
    const noDataMessage = document.getElementById("noDataMessage");
    const ciudades = groupByCity(data);

    const cityKeys = Object.keys(ciudades);
    if (cityKeys.length === 0 || cityKeys.every(k => ciudades[k].length === 0)) {
        // Mostrar mensaje si no hay datos.
        noDataMessage.style.display = "flex";
        if (window._lineChart) { window._lineChart.destroy(); window._lineChart = null; }
        return;
    } else {
        noDataMessage.style.display = "none";
    }
    // Colores para las ciudades.
    const colors = ["#e74c3c", "#2980b9", "#27ae60", "#8e44ad", "#f39c12"];

    const datasets = cityKeys.map((ciudad, index) => ({
        label: ciudad,
        data: ciudades[ciudad],
        borderColor: colors[index % colors.length],
        backgroundColor: colors[index % colors.length] + "55",
        tension: 0.2,
        pointRadius: 2
    }));

    if (window._lineChart) {
        window._lineChart.destroy();
    }

    window._lineChart = new Chart(ctx, {
        type: "line",
        data: { datasets },
        options: {
            responsive: true,
            scales: {
                x: {
                    type: "time",
                    time: { unit: "hour", tooltipFormat: "dd/MM/yyyy HH:mm" },
                    title: { display: true, text: "Tiempo" }
                },
                y: {
                    title: { display: true, text: "°C" }
                }
            },
            plugins: {
                tooltip: {
                    mode: 'nearest',
                    intersect: false
                }
            }
        }
    });
}

// Función principal que arranca la aplicación.
async function boot() {
    const raw = await fetchData();
    console.log("Datos totales recibidos:", raw.length);
    // Filtrar últimas 48 horas.
    const ahora = Date.now();
    const dosDias = 48 * 60 * 60 * 1000;
    const data48 = raw.filter(item => {
        const t = toDate(item.timestamp);
        return t && !isNaN(t.getTime()) && (ahora - t.getTime()) <= dosDias;
    });

    console.log("Datos de las últimas 48hs:", data48.length, data48.slice(0, 3));
    renderCards(raw);
    renderBarChart(raw);
    renderLineChart(data48);
}


document.addEventListener("DOMContentLoaded", () => {
    boot();

    // Logout con confirmación de sweetalert.
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            Swal.fire({
                title: "¿Cerrar sesión?",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#e90d0dff",
                cancelButtonColor: "#777777ff",
                confirmButtonText: "Sí, cerrar sesión",
                cancelButtonText: "Cancelar"
            }).then((result) => {
                if (result.isConfirmed) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("username");
                    window.location.href = "login.html";
                }
            });
        });
    }
});




document.addEventListener("DOMContentLoaded", boot);