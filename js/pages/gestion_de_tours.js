const STORAGE_KEY = "tours";

const defaultTours = window.TatacoaMockDB && Array.isArray(window.TatacoaMockDB.tour)
    ? window.TatacoaMockDB.tour.map((tour) => ({
        id: tour.id,
        titulo: tour.titulo,
        destino: tour.destino,
        precio: `${Math.round(Number(tour.precio) / 1000)}K`,
        capacidad: tour.capacidad,
        duracion: tour.duracion,
        imagen: tour.imagen,
        descripcion: tour.descripcion,
        inactivo: tour.estado !== "activo"
    }))
    : [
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

const toursContainer = document.getElementById("tours-container");

async function fetchTours() {
    if (window.TatacoaTourService && typeof window.TatacoaTourService.list === 'function') {
        try {
            const list = await window.TatacoaTourService.list();
            return list.map(t => ({
                id: t.id_tour ?? t.id,
                titulo: t.nombre ?? t.titulo,
                destino: t.punto_encuentro ?? t.destino,
                precio: (t.precio || t.precio_base) ? String(Math.round((Number(t.precio || t.precio_base) || 0) / 1000)) + 'K' : '0K',
                capacidad: t.capacidad || '—',
                duracion: t.duracion || '',
                imagen: t.imagen || t.imagen || '/img/fondo.png',
                descripcion: t.descripcion || '',
                inactivo: t.estado === 'inactivo' || t.inactivo === true
            }));
        } catch (err) {
            console.warn('TatacoaTourService.list failed, falling back to storage/mock', err);
        }
    }

    let tours = AppStorage.loadCollection(STORAGE_KEY, defaultTours, 'tour');
    return tours;
}

async function renderTours(){
    const tours = await fetchTours();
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
                    <button class="${tour.inactivo ? "btn-active" : "btn-disable"}" data-action="toggle" data-id="${tour.id}">
                        <i class="fa-regular ${tour.inactivo ? "fa-eye" : "fa-eye-slash"}"></i>
                        ${tour.inactivo ? "Activar" : "Desactivar"}
                    </button>

                    <a href="tour_form.html?id=${tour.id}" class="btn-edit">
                        <i class="fa-regular fa-pen-to-square"></i>
                        Editar
                    </a>

                    <button class="btn-delete" data-action="delete" data-id="${tour.id}">
                        <i class="fa-regular fa-trash-can"></i>
                        Eliminar
                    </button>
                </div>
            </article>
        `;
    });

    // Bind actions
    document.querySelectorAll('button[data-action="toggle"]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            try {
                const record = await (window.TatacoaTourService && window.TatacoaTourService.getById ? window.TatacoaTourService.getById(id) : null);
                if (!record) {
                    let stored = AppStorage.loadCollection(STORAGE_KEY, defaultTours, 'tour');
                    const idx = AppStorage.findIndex(stored, id);
                    if (idx === -1) throw new Error('No encontrado');
                    stored[idx].inactivo = !stored[idx].inactivo;
                    AppStorage.saveCollection(STORAGE_KEY, stored);
                    if (window.showAlert) showAlert('Estado actualizado', 'success');
                    return renderTours();
                }
                const updated = { ...record, estado: (record.estado === 'inactivo' ? 'activo' : 'inactivo') };
                await window.TatacoaTourService.update(id, updated);
                if (window.showAlert) showAlert('Estado actualizado', 'success');
                renderTours();
            } catch (err) {
                console.error(err);
                if (window.showAlert) showAlert('No fue posible actualizar el tour', 'error');
            }
        });
    });

    document.querySelectorAll('button[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            const message = '¿Eliminar este tour?';
            const confirmed = await window.askConfirm(message, { yesText: 'Si', noText: 'No' });
            if (!confirmed) return;
            try {
                if (window.TatacoaTourService && window.TatacoaTourService.remove) {
                    await window.TatacoaTourService.remove(id);
                    if (window.showAlert) showAlert('Tour eliminado', 'success');
                    return renderTours();
                }

                let stored = AppStorage.loadCollection(STORAGE_KEY, defaultTours, 'tour');
                const idx = AppStorage.findIndex(stored, id);
                if (idx !== -1) {
                    stored.splice(idx, 1);
                    AppStorage.saveCollection(STORAGE_KEY, stored);
                }
                if (window.showAlert) showAlert('Tour eliminado', 'success');
                renderTours();
            } catch (err) {
                console.error(err);
                if (window.showAlert) showAlert('No fue posible eliminar el tour', 'error');
            }
        });
    });
}

renderTours();
