const STORAGE_KEY = "preciosAcomodaciones";

const defaultPrices = window.TatacoaMockDB && Array.isArray(window.TatacoaMockDB.tour)
    ? window.TatacoaMockDB.tour.map((tour) => ({
        nombre: tour.titulo,
        destino: tour.destino,
        duracion: tour.duracion,
        editando: false,
        acomodaciones: [
            {
                nombre: "Habitación Pareja",
                activa: true,
                sinTransporte: Math.round(Number(tour.precio) * 0.2),
                conTransporte: Math.round(Number(tour.precio) * 0.32)
            }
        ]
    }))
    : [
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
    return `...`;
}

function renderPrices(){
    const dataSource = draftData || pricesData;

    pricesContainer.innerHTML = `
        ${dataSource.map((tour, index) => renderTour(tour, index)).join("")}
    `;
}

renderPrices();
