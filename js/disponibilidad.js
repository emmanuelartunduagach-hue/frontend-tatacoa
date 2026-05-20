const STORAGE_KEY = "disponibilidades";

const defaultAvailability = [
    { id: "disp-rojo-20260424", tour: "Desierto Rojo - Tour Completo", fecha: "2026-04-24", cuposTotales: 6, cuposDisponibles: 4, guia: "Pedro Sánchez" },
    { id: "disp-cactus-20260424", tour: "Aventura en Cactus", fecha: "2026-04-24", cuposTotales: 4, cuposDisponibles: 2, guia: "Carolina Méndez" },
    { id: "disp-atardecer-20260424", tour: "Atardecer Mágico", fecha: "2026-04-24", cuposTotales: 8, cuposDisponibles: 3, guia: "Carolina Méndez" },
    { id: "disp-astro-20260424", tour: "Ruta Astronómica", fecha: "2026-04-24", cuposTotales: 6, cuposDisponibles: 1, guia: "Miguel Torres" },
    { id: "disp-rojo-20260425", tour: "Desierto Rojo - Tour Completo", fecha: "2026-04-25", cuposTotales: 6, cuposDisponibles: 6, guia: "Pedro Sánchez" },
    { id: "disp-cactus-20260425", tour: "Aventura en Cactus", fecha: "2026-04-25", cuposTotales: 4, cuposDisponibles: 4, guia: "Carolina Méndez" },
    { id: "disp-atardecer-20260425", tour: "Atardecer Mágico", fecha: "2026-04-25", cuposTotales: 8, cuposDisponibles: 8, guia: "Carolina Méndez" },
    { id: "disp-astro-20260425", tour: "Ruta Astronómica", fecha: "2026-04-25", cuposTotales: 6, cuposDisponibles: 6, guia: "Miguel Torres" },
    { id: "disp-rojo-20260426", tour: "Desierto Rojo - Tour Completo", fecha: "2026-04-26", cuposTotales: 6, cuposDisponibles: 0, guia: "Pedro Sánchez" }
];

const availabilityList = document.getElementById("availability-list");
const tourFilter = document.getElementById("tour-filter");
let availability = AppStorage.loadCollection(STORAGE_KEY, defaultAvailability, "disp");

function saveAvailability(){
    AppStorage.saveCollection(STORAGE_KEY, availability);
}

function formatDate(dateText){
    const date = new Date(`${dateText}T00:00:00`);
    const parts = new Intl.DateTimeFormat("es-CO", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).formatToParts(date);
    const weekday = parts.find(part => part.type === "weekday").value.replace(".", "");
    const day = parts.find(part => part.type === "day").value;
    const month = parts.find(part => part.type === "month").value.replace(".", "");
    const year = parts.find(part => part.type === "year").value;

    return `${weekday}, ${day} ${month} ${year}`;
}

function getPercent(item){
    if(item.cuposTotales <= 0){
        return 0;
    }

    return Math.round((item.cuposDisponibles / item.cuposTotales) * 100);
}

function getProgressClass(percent){
    return percent >= 60 ? "green-fill" : "yellow-fill";
}

function fillFilter(){
    const tours = [...new Set(availability.map(item => item.tour))];
    const currentValue = tourFilter.value || "Todos los tours";

    tourFilter.innerHTML = `
        <option>Todos los tours</option>
        ${tours.map(tour => `<option>${tour}</option>`).join("")}
    `;

    if([...tourFilter.options].some(option => option.value === currentValue)){
        tourFilter.value = currentValue;
    }
}

function getFilteredItems(){
    const selectedTour = tourFilter.value;

    return availability
        .filter(item => selectedTour === "Todos los tours" || item.tour === selectedTour)
        .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function groupByDate(items){
    return items.reduce((groups, item) => {
        if(!groups[item.fecha]){
            groups[item.fecha] = [];
        }

        groups[item.fecha].push(item);
        return groups;
    }, {});
}

function renderAvailabilityCard(item){
    const percent = getPercent(item);

    return `
        <div class="tour-availability-card">
            <div class="tour-top">
                <div class="tour-info">
                    <h3>${item.tour}</h3>
                </div>
                <div class="tour-actions">
                    <a href="edit_disponibilidad.html?id=${item.id}" class="btn-edit" title="Editar disponibilidad">
                        <i class="fa-regular fa-pen-to-square"></i>
                    </a>
                    <button class="btn-delete" type="button" title="Eliminar disponibilidad" onclick="deleteAvailability('${item.id}')">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>

            <div class="tour-details">
                <div class="tour-cupos">
                    <span class="label">Cupos</span>
                    <strong>${item.cuposDisponibles} / ${item.cuposTotales}</strong>
                </div>
                <div class="tour-guide">
                    <span class="label">Guía</span>
                    <strong>${item.guia || "Sin asignar"}</strong>
                </div>
            </div>

            <div class="progress-bar">
                <div class="progress-fill ${getProgressClass(percent)}" style="width: ${percent}%"></div>
            </div>

            <p class="availability-text">${percent}% disponible</p>
        </div>
    `;
}

function renderAvailability(){
    const groupedItems = groupByDate(getFilteredItems());
    const dates = Object.keys(groupedItems).sort();

    if(dates.length === 0){
        availabilityList.innerHTML = `
            <div class="availability-empty">
                No hay disponibilidad para el filtro seleccionado.
            </div>
        `;
        return;
    }

    availabilityList.innerHTML = dates.map(date => {
        const items = groupedItems[date];
        const countText = items.length === 1 ? "1 tour" : `${items.length} tours`;

        return `
            <div class="calendar-day">
                <div class="calendar-date">
                    <div class="date-badge">${formatDate(date)}</div>
                    <span>${countText}</span>
                </div>
                ${items.map(renderAvailabilityCard).join("")}
            </div>
        `;
    }).join("");
}

function deleteAvailability(identifier){
    const index = AppStorage.findIndex(availability, identifier);

    if(index === -1 || !confirm("¿Eliminar esta disponibilidad?")){
        return;
    }

    availability.splice(index, 1);
    saveAvailability();
    fillFilter();
    renderAvailability();
}

fillFilter();
tourFilter.addEventListener("change", renderAvailability);
renderAvailability();
