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
async function loadAndPopulate(){
    const lista = await (window.TatacoaTourService && window.TatacoaTourService.list ? window.TatacoaTourService.list() : null);
    let tours = lista ? lista.map(t => ({ id: t.id_tour ?? t.id, titulo: t.nombre ?? t.titulo, destino: t.punto_encuentro ?? t.destino, precio: t.precio || t.precio_base, capacidad: t.capacidad, duracion: t.duracion, imagen: t.imagen, descripcion: t.descripcion, inactivo: t.estado === 'inactivo' })) : AppStorage.loadCollection(STORAGE_KEY, defaultTours, 'tour');
    let editIndex = isEditing ? AppStorage.findIndex(tours, tourIdentifier) : -1;

    if(isEditing){
        const tour = tours[editIndex];

        if(!tour){
            if (window.showAlert) showAlert('El tour que quieres editar no existe.', 'error');
            else alert('El tour que quieres editar no existe.');
            window.location.href = 'gestion_de_tours.html';
            return;
        }else{
            inputTitle.value = tour.titulo;
            inputLocation.value = tour.destino;
            inputPrice.value = Number(tour.precio) || tour.precio || '';
            inputCapacity.value = tour.capacidad;
            inputDuration.value = tour.duracion;
            inputImage.value = tour.imagen;
            inputDescription.value = tour.descripcion;
        }
    }

    form.addEventListener('submit', async function(event){
        event.preventDefault();

        const tourData = {
            nombre: inputTitle.value.trim(),
            punto_encuentro: inputLocation.value.trim(),
            precio: Number(inputPrice.value) || 0,
            capacidad: inputCapacity.value.trim(),
            duracion: inputDuration.value.trim(),
            imagen: inputImage.value.trim(),
            descripcion: inputDescription.value.trim(),
            estado: 'activo'
        };

        if(!tourData.nombre || !tourData.punto_encuentro || !tourData.precio){
            if (window.showAlert) showAlert('Completa los campos obligatorios.', 'error');
            else alert('Completa los campos obligatorios.');
            return;
        }

        try {
            if (isEditing) {
                const id = tourIdentifier;
                await window.TatacoaTourService.update(id, tourData);
                if (window.showAlert) showAlert('Tour actualizado', 'success');
            } else {
                await window.TatacoaTourService.create(tourData);
                if (window.showAlert) showAlert('Tour creado', 'success');
            }
            window.location.href = 'gestion_de_tours.html';
        } catch (err) {
            console.error(err);
            if (window.showAlert) showAlert('No fue posible guardar el tour', 'error');
        }
    });
}

document.addEventListener('DOMContentLoaded', loadAndPopulate);
