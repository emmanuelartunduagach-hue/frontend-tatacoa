const STORAGE_KEY = "disponibilidades";
const GUIDES_KEY = "guias";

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

const defaultGuides = [
    { id: "guia-pedro-sanchez", nombre: "Pedro Sánchez", especialidad: "Geología y Formaciones Rocosas", inactivo: false },
    { id: "guia-carolina-mendez", nombre: "Carolina Méndez", especialidad: "Botánica y Flora Desértica", inactivo: false },
    { id: "guia-miguel-torres", nombre: "Miguel Torres", especialidad: "Astronomía", inactivo: false }
];

const tours = [
    "Desierto Rojo - Tour Completo",
    "Aventura en Cactus",
    "Atardecer Mágico",
    "Ruta Astronómica"
];

const form = document.getElementById("availability-form");
const title = document.getElementById("availability-title");
const tourInput = document.getElementById("availability-tour");
const dateInput = document.getElementById("availability-date");
const totalInput = document.getElementById("availability-total");
const availableInput = document.getElementById("availability-available");
const guideInput = document.getElementById("availability-guide");
const saveText = document.getElementById("availability-save-text");
const params = new URLSearchParams(window.location.search);
const availabilityId = params.get("id") || params.get("edit");
const isEditing = availabilityId !== null;
let availability = AppStorage.loadCollection(STORAGE_KEY, defaultAvailability, "disp");
let editIndex = isEditing ? AppStorage.findIndex(availability, availabilityId) : -1;

function fillSelect(select, values){
    select.innerHTML = values.map(value => `<option>${value}</option>`).join("");
}

function loadGuideOptions(currentGuide = ""){
    const savedGuides = JSON.parse(localStorage.getItem(GUIDES_KEY));
    const sourceGuides = savedGuides && savedGuides.length > 0 ? savedGuides : defaultGuides;
    const activeGuides = sourceGuides.filter(guide => !guide.inactivo);
    const options = [{ value: "Sin asignar", label: "Sin asignar" }];

    activeGuides.forEach(guide => {
        options.push({
            value: guide.nombre,
            label: guide.especialidad ? `${guide.nombre} - ${guide.especialidad}` : guide.nombre
        });
    });

    if(currentGuide && currentGuide !== "Sin asignar" && !options.some(option => option.value === currentGuide)){
        options.push({ value: currentGuide, label: currentGuide });
    }

    guideInput.innerHTML = options
        .map(option => `<option value="${option.value}">${option.label}</option>`)
        .join("");
}

function todayISO(){
    return new Date().toISOString().slice(0, 10);
}

function fillForm(item){
    tourInput.value = item.tour;
    dateInput.value = item.fecha;
    totalInput.value = item.cuposTotales;
    availableInput.value = item.cuposDisponibles;
    guideInput.value = item.guia || "Sin asignar";
}

fillSelect(tourInput, tours);
loadGuideOptions();

if(isEditing){
    const item = availability[editIndex];

    if(!item){
        alert("La disponibilidad que quieres editar no existe.");
        window.location.href = "disponibilidad.html";
    }else{
        title.textContent = "Editar Disponibilidad";
        saveText.textContent = "Guardar Cambios";
        loadGuideOptions(item.guia);
        fillForm(item);
    }
}else{
    title.textContent = "Agregar Disponibilidad";
    saveText.textContent = "Crear";
    dateInput.value = todayISO();
    totalInput.value = 6;
    availableInput.value = 6;
    guideInput.value = "Sin asignar";
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const total = Number(totalInput.value);
    const available = Number(availableInput.value);

    if(!tourInput.value || !dateInput.value || total <= 0 || available < 0){
        alert("Completa los campos obligatorios correctamente.");
        return;
    }

    if(available > total){
        alert("Los cupos disponibles no pueden ser mayores que los cupos totales.");
        return;
    }

    const data = {
        id: isEditing ? availability[editIndex].id : AppStorage.createId("disp"),
        tour: tourInput.value,
        fecha: dateInput.value,
        cuposTotales: total,
        cuposDisponibles: available,
        guia: guideInput.value
    };

    if(isEditing){
        availability[editIndex] = data;
    }else{
        availability.push(data);
    }

    AppStorage.saveCollection(STORAGE_KEY, availability);
    window.location.href = "disponibilidad.html";
});
