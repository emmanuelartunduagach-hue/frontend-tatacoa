const STORAGE_KEY = "guias";

const defaultGuides = [
    {
        id: "guia-pedro-sanchez",
        nombre: "Pedro Sánchez",
        email: "pedro.guide@tatacoa.com",
        password: "12345678",
        telefono: "+57 310 111 2222",
        especialidad: "Geología y Formaciones Rocosas",
        idiomas: ["Español", "Inglés"],
        tours: ["Desierto Rojo - Tour Completo"],
        inactivo: false
    },
    {
        id: "guia-carolina-mendez",
        nombre: "Carolina Méndez",
        email: "carolina.guide@tatacoa.com",
        password: "12345678",
        telefono: "+57 311 222 3333",
        especialidad: "Botánica y Flora Desértica",
        idiomas: ["Español", "Inglés", "Francés"],
        tours: ["Aventura en Cactus", "Atardecer Mágico"],
        inactivo: false
    },
    {
        id: "guia-andres-rojas",
        nombre: "Andrés Rojas",
        email: "andres.guide@tatacoa.com",
        password: "12345678",
        telefono: "+57 312 333 4444",
        especialidad: "Astronomía y Caminatas Nocturnas",
        idiomas: ["Español", "Portugués"],
        tours: ["Expedición Nocturna", "Ruta de Globos", "Desierto Rojo - Tour Completo"],
        inactivo: false
    }
];

const guidesList = document.getElementById("guides-list");
const searchInput = document.getElementById("guide-search");
const languageFilter = document.getElementById("language-filter");
const activeGuidesNumber = document.getElementById("active-guides-number");
const assignedToursNumber = document.getElementById("assigned-tours-number");
const languagesNumber = document.getElementById("languages-number");
let guides = AppStorage.loadCollection(STORAGE_KEY, defaultGuides, "guia");

function saveGuides(){
    AppStorage.saveCollection(STORAGE_KEY, guides);
}

function getInitials(name){
    return name
        .trim()
        .split(" ")
        .filter(Boolean)
        .map(part => part[0])
        .slice(0, 1)
        .join("")
        .toUpperCase() || "G";
}

function renderStats(){
    const activeGuides = guides.filter(guide => !guide.inactivo).length;
    const assignedTours = guides.reduce((total, guide) => total + guide.tours.length, 0);
    const languages = new Set(guides.flatMap(guide => guide.idiomas));

    activeGuidesNumber.textContent = activeGuides;
    assignedToursNumber.textContent = assignedTours;
    languagesNumber.textContent = languages.size;
}

function getFilteredGuides(){
    const search = searchInput.value.trim().toLowerCase();
    const selectedLanguage = languageFilter.value;

    return guides.filter(guide => {
        const matchesSearch =
            guide.nombre.toLowerCase().includes(search) ||
            guide.especialidad.toLowerCase().includes(search) ||
            guide.idiomas.join(" ").toLowerCase().includes(search);

        const matchesLanguage =
            selectedLanguage === "Todos los idiomas" ||
            guide.idiomas.includes(selectedLanguage);

        return matchesSearch && matchesLanguage;
    });
}

function renderGuides(){
    guidesList.innerHTML = "";

    const filteredGuides = getFilteredGuides();

    if(filteredGuides.length === 0){
        guidesList.innerHTML = `
            <div class="guides-empty">
                No hay guías que coincidan con la búsqueda.
            </div>
        `;
        renderStats();
        return;
    }

    filteredGuides.forEach(guide => {
        const guideCard = document.createElement("div");
        guideCard.className = `guide-profile-card ${guide.inactivo ? "inactive-guide" : ""}`;

        guideCard.innerHTML = `
            <div class="guide-profile-left">
                <div class="guide-avatar">${getInitials(guide.nombre)}</div>
                <div class="guide-info">
                    <div class="guide-title-row">
                        <h3>${guide.nombre}</h3>
                        ${guide.inactivo ? '<span class="inactive-label">Inactivo</span>' : ""}
                    </div>
                    <p class="guide-specialty">${guide.especialidad}</p>
                    <div class="guide-contact">
                        <span><i class="fa-regular fa-envelope"></i>${guide.email}</span>
                        <span><i class="fa-solid fa-phone"></i>${guide.telefono}</span>
                        <span><i class="fa-solid fa-globe"></i>${guide.idiomas.join(", ")}</span>
                    </div>
                    <div class="guide-tours">
                        <h4>Tours Asignados:</h4>
                        <div class="tour-tags">
                            ${guide.tours.map(tour => `<span>${tour}</span>`).join("") || "<span>Sin tours asignados</span>"}
                        </div>
                    </div>
                </div>
            </div>
            <div class="guide-actions">
                <button class="view-btn" type="button" title="${guide.inactivo ? "Activar guía" : "Desactivar guía"}" onclick="toggleGuide('${guide.id}')">
                    <i class="fa-regular ${guide.inactivo ? "fa-eye" : "fa-eye-slash"}"></i>
                </button>
                <a href="edit_guia.html?id=${guide.id}" class="edit-btn" title="Editar guía">
                    <i class="fa-regular fa-pen-to-square"></i>
                </a>
                <button class="delete-btn" type="button" title="Eliminar guía" onclick="deleteGuide('${guide.id}')">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;

        guidesList.appendChild(guideCard);
    });

    renderStats();
}

function toggleGuide(identifier){
    const index = AppStorage.findIndex(guides, identifier);

    if(index === -1){
        return;
    }

    guides[index].inactivo = !guides[index].inactivo;
    saveGuides();
    renderGuides();
}

function deleteGuide(identifier){
    const index = AppStorage.findIndex(guides, identifier);

    if(index === -1 || !confirm("¿Eliminar este guía?")){
        return;
    }

    guides.splice(index, 1);
    saveGuides();
    renderGuides();
}

searchInput.addEventListener("input", renderGuides);
languageFilter.addEventListener("change", renderGuides);

renderGuides();
