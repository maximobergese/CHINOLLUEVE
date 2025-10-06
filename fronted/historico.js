const API_URL = "http://localhost:4000/api/temperaturas";
let allData = [];

// Función que obtiene todos los registros desde la API y los filtra para quedarse solo con las últimas 48 horas.
async function fetchData() {
    const res = await fetch(API_URL);
    let data = await res.json();

    // Filtrar últimas 48 horas.
    const now = Date.now();
    const cutoff = now - 48 * 60 * 60 * 1000;
    data = data.filter(d => new Date(d.timestamp).getTime() >= cutoff);

    allData = data;
    fillCityFilter(allData);
    applyFilters();
}

// Función que rellena el filtro de ciudades dinámicamente según las ciudades que aparecen en los datos.
function fillCityFilter(data) {
    const cities = [...new Set(data.map(d => d.ciudad))];
    const select = document.getElementById("cityFilterTable");
    // Opción inicial para mostrar todas.
    select.innerHTML = `<option value="all">Todas</option>`;
    // Agregar opciones por ciudad.
    cities.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
    });
}

// Función que aplica los filtros seleccionados.
function applyFilters() {
    const city = document.getElementById("cityFilterTable").value;

    // Si no se elije una ciudad, se muestran todos los datos.
    let filtered = [...allData];
    if (city !== "all") {
        filtered = filtered.filter(d => d.ciudad === city);
    }

    const tbody = document.querySelector("#tempTable tbody");
    tbody.innerHTML = "";
    filtered.forEach(d => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${d.ciudad}</td>
            <td>${d.temperatura}</td>
            <td>${new Date(d.timestamp).toLocaleString("es-AR", { hour12: false })}</td>
        `;
        tbody.appendChild(row);
    });
}

// Botón de volver arriba.
document.getElementById("backToTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Botón de aplicar los filtros.
document.getElementById("applyFiltersTable").addEventListener("click", applyFilters);

fetchData();