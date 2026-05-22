(function () {
    // Obtener datos reales de las tarjetas
    function obtenerToursDelDOM() {
        const tours = [];
        const cards = document.querySelectorAll('.card');
        
        cards.forEach(card => {
            const titulo = card.querySelector('.title')?.textContent || '';
            const descripcion = card.querySelector('.card-body > p')?.textContent || '';
            const precio = card.querySelector('.price')?.textContent || '';
            const duracion = card.querySelector('.duration')?.textContent || '';
            const ubicacion = card.querySelector('.card-info span:first-child')?.textContent || '';
            const personas = card.querySelector('.card-info span:last-child')?.textContent || '';
            
            tours.push({
                titulo,
                descripcion,
                precio,
                duracion,
                ubicacion,
                personas,
                elemento: card
            });
        });
        
        return tours;
    }

    let toursOriginales = [];

    function inicializarFiltros() {
        toursOriginales = obtenerToursDelDOM();
        
        const precios = new Set();
        const ubicaciones = new Set();
        const personas = new Set();

        toursOriginales.forEach(tour => {
            if (tour.precio) precios.add(tour.precio.trim());
            if (tour.ubicacion) ubicaciones.add(tour.ubicacion.replace(/.*Villavieja|.*Valle de Cactus|.*Tatacoa/g, match => match).trim());
            if (tour.personas) personas.add(tour.personas.trim());
        });

        // Obtener selects
        const filtros = document.querySelectorAll('.filter');
        
        filtros.forEach(filter => {
            const label = filter.querySelector('label')?.textContent || '';
            const select = filter.querySelector('select');
            
            if (!select) return;

            if (label.includes('Precio')) {
                precios.forEach(precio => {
                    const option = document.createElement('option');
                    option.value = precio;
                    option.textContent = precio;
                    select.appendChild(option);
                });
                
                select.addEventListener('change', aplicarFiltros);
            } else if (label.includes('Destino')) {
                ubicaciones.forEach(ubicacion => {
                    const option = document.createElement('option');
                    option.value = ubicacion;
                    option.textContent = ubicacion;
                    select.appendChild(option);
                });
                
                select.addEventListener('change', aplicarFiltros);
            } else if (label.includes('Personas')) {
                personas.forEach(persona => {
                    const option = document.createElement('option');
                    option.value = persona;
                    option.textContent = persona;
                    select.appendChild(option);
                });
                
                select.addEventListener('change', aplicarFiltros);
            }
        });
    }

    function aplicarFiltros() {
        const filtros = document.querySelectorAll('.filter select');
        const precioSeleccionado = filtros[0]?.value || 'Todos los precios';
        const destinoSeleccionado = filtros[1]?.value || 'Todos los destinos';
        const personasSeleccionadas = filtros[2]?.value || 'Cualquier grupo';

        toursOriginales.forEach(tour => {
            let mostrar = true;

            // Filtro de precio
            if (precioSeleccionado !== 'Todos los precios' && tour.precio?.trim() !== precioSeleccionado) {
                mostrar = false;
            }

            // Filtro de ubicación
            if (destinoSeleccionado !== 'Todos los destinos' && !tour.ubicacion?.includes(destinoSeleccionado)) {
                mostrar = false;
            }

            // Filtro de personas
            if (personasSeleccionadas !== 'Cualquier grupo' && tour.personas?.trim() !== personasSeleccionadas) {
                mostrar = false;
            }

            tour.elemento.style.display = mostrar ? 'block' : 'none';
        });
    }

    function inicializarEventos() {
        // Los eventos de detalles ahora se manejan en detail-handler.js
        // Esta función se mantiene para compatibilidad futura
    }

    document.addEventListener("DOMContentLoaded", function() {
        inicializarFiltros();
        inicializarEventos();
    });
})();
