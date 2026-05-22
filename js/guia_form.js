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

const form = document.querySelector(".edit-guide-form");
const title = document.querySelector(".edit-title");
const inputs = form.querySelectorAll("input");
const nameInput = inputs[0];
const emailInput = inputs[1];
const passwordInput = document.getElementById("password");
const phoneInput = inputs[3];
const specialtyInput = inputs[4];
const languageTags = document.querySelectorAll(".language-tags .tag");
const tourBoxes = document.querySelectorAll(".tour-box");
const params = new URLSearchParams(window.location.search);
const guideId = params.get("id") || params.get("edit");
const isEditing = guideId !== null;
let guides = AppStorage.loadCollection(STORAGE_KEY, defaultGuides, "guia");
let editIndex = isEditing ? AppStorage.findIndex(guides, guideId) : -1;

function getTagValue(tag){
    return tag.textContent.trim();
}

function clearForm(){
    nameInput.value = "";
    emailInput.value = "";
    passwordInput.value = "";
    phoneInput.value = "";
    specialtyInput.value = "";

    languageTags.forEach(tag => tag.classList.remove("active"));
    tourBoxes.forEach(tour => tour.classList.remove("active-tour"));
}

function fillForm(guide){
    nameInput.value = guide.nombre;
    emailInput.value = guide.email;
    passwordInput.value = guide.password;
    phoneInput.value = guide.telefono;
    specialtyInput.value = guide.especialidad;

    languageTags.forEach(tag => {
        tag.classList.toggle("active", guide.idiomas.includes(getTagValue(tag)));
    });

    tourBoxes.forEach(tour => {
        const tourName = tour.querySelector("h4").textContent.trim();
        tour.classList.toggle("active-tour", guide.tours.includes(tourName));
    });
}

if(isEditing){
    const guide = guides[editIndex];

    if(guide){
        title.textContent = "Editar Guía";
        fillForm(guide);
    }else{
        alert("El guía que quieres editar no existe.");
        window.location.href = "guias.html";
    }
}else{
    title.textContent = "Crear Guía";
    clearForm();
}

languageTags.forEach(tag => {
    tag.addEventListener("click", () => tag.classList.toggle("active"));
});

tourBoxes.forEach(tour => {
    tour.addEventListener("click", () => tour.classList.toggle("active-tour"));
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const selectedLanguages = [...languageTags]
        .filter(tag => tag.classList.contains("active"))
        .map(getTagValue);

    const selectedTours = [...tourBoxes]
        .filter(tour => tour.classList.contains("active-tour"))
        .map(tour => tour.querySelector("h4").textContent.trim());

    const guideData = {
        id: isEditing ? guides[editIndex].id : AppStorage.createId("guia"),
        nombre: nameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value.trim(),
        telefono: phoneInput.value.trim(),
        especialidad: specialtyInput.value.trim(),
        idiomas: selectedLanguages,
        tours: selectedTours,
        inactivo: isEditing ? guides[editIndex].inactivo : false
    };

    if(!guideData.nombre || !guideData.email || !guideData.telefono || !guideData.especialidad){
        alert("Completa los campos obligatorios.");
        return;
    }

    if(isEditing){
        guides[editIndex] = guideData;
    }else{
        guides.push(guideData);
    }

    AppStorage.saveCollection(STORAGE_KEY, guides);
    window.location.href = "guias.html";
});

function togglePassword(){
    const icon = document.querySelector(".toggle-password i");

    if(passwordInput.type === "password"){
        passwordInput.type = "text";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
    }else{
        passwordInput.type = "password";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
    }
}
