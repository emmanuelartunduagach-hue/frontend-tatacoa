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

const toursContainer = document.getElementById("tours-container");
let tours = AppStorage.loadCollection(STORAGE_KEY, defaultTours, "tour");

function saveTours(){
    AppStorage.saveCollection(STORAGE_KEY, tours);
}

function renderTours(){
    toursContainer.innerHTML = "";

    if(tours.length === 0){
        toursContainer.innerHTML = `
            <div class="tour-empty">
                No hay tours registrados.
            </div>
        `;
        return;
    }

    tours.forEach(tour => {
        toursContainer.innerHTML += `
            <article class="tour-card ${tour.inactivo ? "inactive" : ""}">
                <div class="tour-image">
                    ${tour.inactivo ? '<div class="inactive-badge">Inactivo</div>' : ""}
                    <img src="${tour.imagen}" alt="${tour.titulo}">
                    <span class="tour-price">$${tour.precio}</span>
                </div>

                <div class="tour-info">
                    <h3>${tour.titulo}</h3>
                    <p>${tour.descripcion}</p>
                    <div class="tour-details">
                        <span><i class="fa-solid fa-location-dot"></i>${tour.destino}</span>
                        <span><i class="fa-regular fa-clock"></i>${tour.duracion}</span>
                        <span><i class="fa-solid fa-users"></i>${tour.capacidad}</span>
                    </div>
                </div>

                <div class="tour-actions">
                    <button class="${tour.inactivo ? "btn-active" : "btn-disable"}" onclick="toggleTour('${tour.id}')">
                        <i class="fa-regular ${tour.inactivo ? "fa-eye" : "fa-eye-slash"}"></i>
                        ${tour.inactivo ? "Activar" : "Desactivar"}
                    </button>

                    <a href="tour_form.html?id=${tour.id}" class="btn-edit">
                        <i class="fa-regular fa-pen-to-square"></i>
                        Editar
                    </a>

                    <button class="btn-delete" onclick="eliminarTour('${tour.id}')">
                        <i class="fa-regular fa-trash-can"></i>
                        Eliminar
                    </button>
                </div>
            </article>
        `;
    });
}

function eliminarTour(identifier){
    const index = AppStorage.findIndex(tours, identifier);

    if(index === -1 || !confirm("¿Eliminar este tour?")){
        return;
    }

    tours.splice(index, 1);
    saveTours();
    renderTours();
}

function toggleTour(identifier){
    const index = AppStorage.findIndex(tours, identifier);

    if(index === -1){
        return;
    }

    tours[index].inactivo = !tours[index].inactivo;
    saveTours();
    renderTours();
}

renderTours();
