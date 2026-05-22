const STORAGE_KEY = "disponibilidades";

const defaultAvailability = [
    { id: "disp-rojo-20260424", tour: "Desierto Rojo - Tour Completo", fecha: "2026-04-24", cuposTotales: 6, cuposDisponibles: 4, guia: "Pedro Sánchez" }
];

const availabilityList = document.getElementById("availability-list");
const tourFilter = document.getElementById("tour-filter");
let availability = AppStorage.loadCollection(STORAGE_KEY, defaultAvailability, "disp");

function saveAvailability(){
    AppStorage.saveCollection(STORAGE_KEY, availability);
}

function formatDate(dateText){
    const date = new Date(`${dateText}T00:00:00`);
    return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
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

async function deleteAvailability(identifier){
    const index = AppStorage.findIndex(availability, identifier);

    if(index === -1){
        return;
    }

    const message = "¿Eliminar esta disponibilidad?";
    const confirmed = await window.askConfirm(message, { yesText: 'Si', noText: 'No' });
    if(!confirmed) return;

    availability.splice(index, 1);
    saveAvailability();
    fillFilter();
    renderAvailability();
}

fillFilter();
tourFilter.addEventListener("change", renderAvailability);
renderAvailability();
