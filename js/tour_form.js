const STORAGE_KEY = "tours";

const defaultTours = [
    {
        id: "tour-desierto-rojo",
        titulo: "Desierto Rojo - Tour Completo",
        destino: "Tatacoa Roja",
        precio: "250K",
        capacidad: "2-6 personas",
        duracion: "2 días",
        imagen: "/img/fondo.png",
        descripcion: "Sumérgete en la belleza única del desierto rojo de la Tatacoa.",
        inactivo: false
    },
    {
        id: "tour-aventura-cactus",
        titulo: "Aventura en Cactus",
        destino: "Valle de Cactus",
        precio: "180K",
        capacidad: "2-4 personas",
        duracion: "1 día",
        imagen: "/img/foto1.png",
        descripcion: "Recorre senderos naturales entre cactus y paisajes únicos.",
        inactivo: false
    },
    {
        id: "tour-atardecer-magico",
        titulo: "Atardecer Mágico",
        destino: "Mirador Principal",
        precio: "120K",
        capacidad: "2-8 personas",
        duracion: "Medio día",
        imagen: "/img/foto2.png",
        descripcion: "Vive una tarde especial contemplando los colores del desierto.",
        inactivo: false
    }
];

const form = document.querySelector(".tour-form");
const params = new URLSearchParams(window.location.search);
const tourIdentifier = params.get("id") || params.get("edit");
const isEditing = tourIdentifier !== null;
const inputTitle = document.getElementById("input-title");
const inputLocation = document.getElementById("input-location");
const inputPrice = document.getElementById("input-price");
const inputCapacity = document.getElementById("input-capacity");
const inputDuration = document.getElementById("input-duration");
const inputImage = document.getElementById("input-image");
const inputDescription = document.getElementById("input-description");
let tours = AppStorage.loadCollection(STORAGE_KEY, defaultTours, "tour");
let editIndex = isEditing ? AppStorage.findIndex(tours, tourIdentifier) : -1;

if(isEditing){
    const tour = tours[editIndex];

    if(!tour){
        alert("El tour que quieres editar no existe.");
        window.location.href = "gestion_de_tours.html";
    }else{
        inputTitle.value = tour.titulo;
        inputLocation.value = tour.destino;
        inputPrice.value = tour.precio;
        inputCapacity.value = tour.capacidad;
        inputDuration.value = tour.duracion;
        inputImage.value = tour.imagen;
        inputDescription.value = tour.descripcion;
    }
}

form.addEventListener("submit", function(event){
    event.preventDefault();

    const tourData = {
        id: isEditing ? tours[editIndex].id : AppStorage.createId("tour"),
        titulo: inputTitle.value.trim(),
        destino: inputLocation.value.trim(),
        precio: inputPrice.value.trim(),
        capacidad: inputCapacity.value.trim(),
        duracion: inputDuration.value.trim(),
        imagen: inputImage.value.trim(),
        descripcion: inputDescription.value.trim(),
        inactivo: isEditing ? tours[editIndex].inactivo : false
    };

    if(!tourData.titulo || !tourData.destino || !tourData.precio){
        alert("Completa los campos obligatorios.");
        return;
    }

    if(isEditing){
        tours[editIndex] = tourData;
    }else{
        tours.push(tourData);
    }

    AppStorage.saveCollection(STORAGE_KEY, tours);
    window.location.href = "gestion_de_tours.html";
});
