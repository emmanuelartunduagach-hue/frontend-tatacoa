const STORAGE_KEY = "preciosAcomodaciones";

const defaultPrices = [
    {
        nombre: "Desierto Rojo - Tour Completo",
        destino: "Tatacoa Roja",
        duracion: "2 días",
        editando: false,
        acomodaciones: [
            {
                nombre: "Habitación Pareja",
                activa: false,
                sinTransporte: 50000,
                conTransporte: 80000
            },
            {
                nombre: "Habitación Múltiple",
                activa: true,
                sinTransporte: 30000,
                conTransporte: 60000
            }
        ]
    },
    {
        nombre: "Aventura en Cactus",
        destino: "Valle de Cactus",
        duracion: "1 día",
        editando: false,
        acomodaciones: [
            {
                nombre: "Habitación Pareja",
                activa: true,
                sinTransporte: 40000,
                conTransporte: 70000
            },
            {
                nombre: "Habitación Múltiple",
                activa: true,
                sinTransporte: 25000,
                conTransporte: 55000
            }
        ]
    },
    {
        nombre: "Atardecer Mágico",
        destino: "Mirador Principal",
        duracion: "Medio día",
        editando: false,
        acomodaciones: [
            {
                nombre: "Habitación Pareja",
                activa: true,
                sinTransporte: 35000,
                conTransporte: 65000
            },
            {
                nombre: "Habitación Múltiple",
                activa: true,
                sinTransporte: 20000,
                conTransporte: 50000
            }
        ]
    }
];

const pricesContainer = document.getElementById("prices-container");
let pricesData = loadPrices();
let draftData = null;
let editingIndex = null;

function loadPrices(){
    const savedPrices = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if(!savedPrices || savedPrices.length === 0){
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultPrices));
        return defaultPrices;
    }

    return savedPrices;
}

function savePrices(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pricesData));
}

function formatPrice(value){
    return Number(value || 0).toLocaleString("es-CO");
}

function cloneData(data){
    return JSON.parse(JSON.stringify(data));
}

function setEditing(index){
    editingIndex = index;
    draftData = cloneData(pricesData);
    renderPrices();
}

function cancelEditing(){
    editingIndex = null;
    draftData = null;
    renderPrices();
}

function saveEditing(){
    if(draftData === null || editingIndex === null){
        return;
    }

    pricesData[editingIndex] = draftData[editingIndex];
    savePrices();
    editingIndex = null;
    draftData = null;
    renderPrices();
}

function updateDraft(tourIndex, accommodationIndex, field, value){
    draftData[tourIndex].acomodaciones[accommodationIndex][field] = Number(value || 0);
}

function toggleAccommodation(tourIndex, accommodationIndex){
    const dataSource = editingIndex === tourIndex && draftData ? draftData : pricesData;
    const accommodation = dataSource[tourIndex].acomodaciones[accommodationIndex];

    accommodation.activa = !accommodation.activa;

    if(editingIndex !== tourIndex){
        pricesData = dataSource;
        savePrices();
    }

    renderPrices();
}

function renderAccommodation(accommodation, tourIndex, accommodationIndex, isEditing){
    return `
        <div class="accommodation-card ${accommodation.activa ? "" : "inactive-accommodation"}">
            <div class="room-header">
                <div class="room-icon">
                    <i class="fa-solid fa-house"></i>
                </div>
                <div>
                    <h3>${accommodation.nombre}</h3>
                    <span>${accommodation.activa ? "Activa" : "Inactiva"}</span>
                </div>
                <button
                    type="button"
                    class="hide-price-btn"
                    title="${accommodation.activa ? "Ocultar precios" : "Mostrar precios"}"
                    onclick="toggleAccommodation(${tourIndex}, ${accommodationIndex})"
                >
                    <i class="fa-regular ${accommodation.activa ? "fa-eye-slash" : "fa-eye"}"></i>
                </button>
            </div>

            <div class="price-box">
                <div class="price-label">
                    <div class="price-mini-icon">
                        <i class="fa-solid fa-dollar-sign"></i>
                    </div>
                    <span>Sin transporte</span>
                </div>
                ${isEditing
                    ? `<input class="price-input" type="number" min="0" value="${accommodation.sinTransporte}" oninput="updateDraft(${tourIndex}, ${accommodationIndex}, 'sinTransporte', this.value)">`
                    : `<h4>$${formatPrice(accommodation.sinTransporte)}</h4>`
                }
            </div>

            <div class="price-box transport-box">
                <div class="price-label">
                    <div class="price-mini-icon transport-icon">
                        <i class="fa-solid fa-car-side"></i>
                    </div>
                    <span>Con transporte</span>
                </div>
                ${isEditing
                    ? `<input class="price-input transport-input" type="number" min="0" value="${accommodation.conTransporte}" oninput="updateDraft(${tourIndex}, ${accommodationIndex}, 'conTransporte', this.value)">`
                    : `<h4 class="transport-price">$${formatPrice(accommodation.conTransporte)}</h4>`
                }
            </div>
        </div>
    `;
}

function renderTour(tour, tourIndex){
    const isEditing = editingIndex === tourIndex;

    return `
        <div class="tour-price-card ${isEditing ? "editing-card" : ""}">
            <div class="tour-header">
                <div class="tour-heading">
                    <div class="tour-icon">
                        <i class="fa-solid fa-location-dot"></i>
                    </div>
                    <div class="tour-header-info">
                        <h2>${tour.nombre}</h2>
                        <p>${tour.destino} • ${tour.duracion}</p>
                    </div>
                </div>

                ${isEditing
                    ? ""
                    : `<button type="button" class="edit-prices-btn" onclick="setEditing(${tourIndex})">
                            <i class="fa-regular fa-pen-to-square"></i>
                            Editar Precios
                       </button>`
                }
            </div>

            <div class="accommodation-grid">
                ${tour.acomodaciones.map((accommodation, accommodationIndex) =>
                    renderAccommodation(accommodation, tourIndex, accommodationIndex, isEditing)
                ).join("")}
            </div>

            ${isEditing
                ? `<div class="price-form-actions">
                        <button type="button" class="save-prices-btn" onclick="saveEditing()">
                            <i class="fa-regular fa-floppy-disk"></i>
                            Guardar Cambios
                        </button>
                        <button type="button" class="cancel-prices-btn" onclick="cancelEditing()">
                            <i class="fa-solid fa-xmark"></i>
                            Cancelar
                        </button>
                   </div>`
                : ""
            }
        </div>
    `;
}

function renderInfoBox(){
    return `
        <section class="important-info">
            <h3>
                <i class="fa-solid fa-dollar-sign"></i>
                Información Importante
            </h3>
            <p>• Los cambios se reflejan automáticamente en la vista del cliente</p>
            <p>• Las opciones inactivas no se muestran al cliente</p>
            <p>• Solo usuarios con rol Superadmin pueden modificar precios</p>
            <p>• Los precios mostrados son por persona y se multiplican por el número de viajeros</p>
        </section>
    `;
}

function renderPrices(){
    const dataSource = draftData || pricesData;

    pricesContainer.innerHTML = `
        ${dataSource.map((tour, index) => renderTour(tour, index)).join("")}
        ${renderInfoBox()}
    `;
}

renderPrices();

