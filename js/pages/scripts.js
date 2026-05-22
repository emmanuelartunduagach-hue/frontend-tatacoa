(function () {
    async function fetchTours() {
        if (window.TatacoaTourService && typeof window.TatacoaTourService.list === 'function') {
            try {
                return await window.TatacoaTourService.list();
            } catch (e) {
                console.warn('TatacoaTourService.list failed, falling back to mock', e);
            }
        }
        // fallback to mock DB
        const ui = window.TatacoaMockDB && window.TatacoaMockDB.ui;
        if (ui && Array.isArray(ui.tours)) return ui.tours;
        return [];
    }

    function obtenerElementosDetalle() {
        return {
            homeSection: document.getElementById("home"),
            detalleSection: document.getElementById("detalle"),
            detalleMainImg: document.getElementById("detalle-main-img"),
            detallePrecio: document.getElementById("detalle-precio"),
            detalleDuracion: document.getElementById("detalle-duracion"),
            detalleTitulo: document.getElementById("detalle-titulo"),
            detalleDescripcion: document.getElementById("detalle-descripcion"),
            detalleUbicacion: document.getElementById("detalle-ubicacion"),
            detallePersonas: document.getElementById("detalle-personas")
        };
    }

    function mostrarSeccionDetalle(index) {
        const destino = destinos[index];
        const {
            homeSection,
            detalleSection,
            detalleMainImg,
            detallePrecio,
            detalleDuracion,
            detalleTitulo,
            detalleDescripcion,
            detalleUbicacion,
            detallePersonas
        } = obtenerElementosDetalle();

        if (!destino || !detalleSection || !homeSection) {
            return;
        }

        if (detalleMainImg) {
            detalleMainImg.src = destino.imagen;
            detalleMainImg.alt = destino.nombre;
        }
        if (detallePrecio) detallePrecio.textContent = destino.precio;
        if (detalleDuracion) detalleDuracion.textContent = destino.duracion;
        if (detalleTitulo) detalleTitulo.textContent = destino.nombre;
        if (detalleDescripcion) detalleDescripcion.textContent = destino.descripcion;
        if (detalleUbicacion) detalleUbicacion.textContent = destino.ubicacion;
        if (detallePersonas) detallePersonas.textContent = destino.personas;

        homeSection.style.display = "none";
        detalleSection.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function volverInicio() {
        const { homeSection, detalleSection } = obtenerElementosDetalle();

        if (!detalleSection || !homeSection) {
            return;
        }

        detalleSection.style.display = "none";
        homeSection.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function inicializarEventos() {
        const botonesDetalle = document.querySelectorAll("section.cards-section:not(#detalle) .card .btn-detalles");
        const botonVolver = document.querySelector("#detalle .btn-detalles");

        botonesDetalle.forEach((boton, index) => {
            boton.addEventListener("click", function (event) {
                const href = boton.getAttribute("href");

                if (href && href !== "#") {
                    return;
                }

                event.preventDefault();
                mostrarSeccionDetalle(index);
            });
        });

        if (botonVolver) {
            botonVolver.addEventListener("click", function (event) {
                event.preventDefault();
                volverInicio();
            });
        }
    }

    function renderCards(tours) {
        const container = document.querySelector('.cards');
        if (!container) return;
        container.innerHTML = '';

        const countEl = document.querySelector('.filters .results-count');

        tours.forEach(t => {
            const title = t.nombre || t.titulo || 'Tour';
            const price = (t.precio || t.precio_base || 0);
            const priceLabel = price ? `$${Number(price).toLocaleString()}` : '$0';
            const image = t.imagen || 'assets/img/foto1.png';
            const dur = t.duracion || 'N/A';
            const ubic = t.punto_encuentro || t.destino || 'Tatacoa';
            const personas = t.capacidad || t.personas || '1-8';

            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-img">
                    <img src="${image}" alt="${title}">
                    <span class="price">${priceLabel}</span>
                    <div class="duration"><i class="fa-regular fa-calendar"></i> ${dur}</div>
                </div>
                <div class="card-body">
                    <h3 class="title green">${title}</h3>
                    <p>${t.descripcion || ''}</p>
                    <div class="card-info">
                        <span><i class="fa-solid fa-location-dot"></i> ${ubic}</span>
                        <span><i class="fa-solid fa-users"></i> ${personas}</span>
                    </div>
                    <a href="#" data-show-detail="${encodeURIComponent(t.id_tour ?? t.id ?? '')}" class="btn-detalles">Ver Detalles</a>
                </div>`;

            container.appendChild(card);
        });

        if (countEl) countEl.textContent = `${tours.length} resultados`;
        inicializarEventos();
    }

    function buildFilters(tours) {
        const filtersRoot = document.querySelector('.filters');
        if (!filtersRoot) return;
        const selects = filtersRoot.querySelectorAll('select');
        if (!selects || selects.length < 3) return;

        const priceSelect = selects[0];
        const destSelect = selects[1];
        const peopleSelect = selects[2];

        // populate destinations
        const destinations = Array.from(new Set(tours.map(t => t.punto_encuentro || t.destino || 'Tatacoa'))).sort();
        destSelect.innerHTML = '<option value="">Todos los destinos</option>' + destinations.map(d => `<option value="${d}">${d}</option>`).join('');

        // populate price ranges (static buckets)
        const priceOptions = [
            { val: '', label: 'Todos los precios' },
            { val: '0-100000', label: 'Hasta 100.000' },
            { val: '100000-200000', label: '100.000 - 200.000' },
            { val: '200000-400000', label: '200.000 - 400.000' },
            { val: '400000-', label: 'Más de 400.000' }
        ];
        priceSelect.innerHTML = priceOptions.map(o => `<option value="${o.val}">${o.label}</option>`).join('');

        // populate people ranges
        const peopleOptions = [
            { val: '', label: 'Cualquier grupo' },
            { val: '1-2', label: '1-2 personas' },
            { val: '3-5', label: '3-5 personas' },
            { val: '6-', label: '6 o más' }
        ];
        peopleSelect.innerHTML = peopleOptions.map(o => `<option value="${o.val}">${o.label}</option>`).join('');

        function applyFilters() {
            const priceVal = priceSelect.value;
            const destVal = destSelect.value;
            const peopleVal = peopleSelect.value;

            const filtered = tours.filter(t => {
                let ok = true;
                if (destVal) {
                    ok = ok && (String(t.punto_encuentro || t.destino || '').toLowerCase() === String(destVal).toLowerCase());
                }
                if (priceVal) {
                    const price = Number(t.precio || t.precio_base || 0);
                    const [min, max] = priceVal.split('-').map(s => s ? Number(s) : null);
                    if (min !== null && max !== null) ok = ok && price >= min && price <= max;
                    else if (min !== null && max === null) ok = ok && price >= min;
                    else if (min === 0 && max !== null) ok = ok && price <= max;
                }
                if (peopleVal) {
                    const capacity = Number(t.capacidad || t.max_personas || 0);
                    const [pmin, pmax] = peopleVal.split('-').map(s => s ? Number(s) : null);
                    if (pmin !== null && pmax !== null) ok = ok && capacity >= pmin && capacity <= pmax;
                    else if (pmin !== null && pmax === null) ok = ok && capacity >= pmin;
                }
                return ok;
            });

            renderCards(filtered);
        }

        priceSelect.addEventListener('change', applyFilters);
        destSelect.addEventListener('change', applyFilters);
        peopleSelect.addEventListener('change', applyFilters);
    }

    async function initHome() {
        const tours = await fetchTours();
        renderCards(tours || []);
        buildFilters(tours || []);
    }

    document.addEventListener('DOMContentLoaded', initHome);
})();
