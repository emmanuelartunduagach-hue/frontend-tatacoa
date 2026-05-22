(function() {
    const detailSection = document.getElementById('detalle');
    const btnVolver = document.getElementById('btn-volver');
    const hiddenSections = document.querySelectorAll('#home > .hero, #home > .search-box, #home > .cards-section:not(#detalle)');

    const tourDetails = {
        1: {
            title: 'Desierto Rojo - Tour Completo',
            rating: '4.8',
            reviews: '(127 opiniones)',
            location: 'Tatacoa Roja',
            duration: '2 días',
            description: 'Sumérgete en la belleza única del desierto rojo de la Tatacoa. Este tour completo de dos días te llevará a través de las formaciones rocosas más impresionantes, miradores espectaculares y paisajes que parecen de otro planeta.',
            includes: [
                'Guía profesional certificado',
                '3 comidas incluidas',
                'Sesión fotográfica profesional',
                'Horarios flexibles'
            ],
            itinerary: [
                'Día 1 - Mañana: Llegada y recorrido por el desierto rojo',
                'Día 1 - Tarde: Vista al observatorio astronómico',
                'Día 1 - Noche: Camping bajo las estrellas',
                'Día 2 - Mañana: Amanecer en el mirador principal',
                'Día 2 - Tarde: Recorrido por el valle de cactus'
            ],
            price: '$250.000',
            priceBase: 250000,
            priceTransport: 30000,
            rooms: [
                { nombre: 'Habitación Pareja', precio: 50000, descripcion: 'Ideal para dos personas' },
                { nombre: 'Habitación Múltiple', precio: 30000, descripcion: 'Opción compartida' }
            ],
            gallery: [
                'assets/img/foto2.jpg',
                'assets/img/foto6.jpg',
                'assets/img/fondo.png',
                'assets/img/foto10.jpg'
            ],
            reservaLink: 'reserva.html?tour=desierto-rojo'
        },
        2: {
            title: 'Aventura en Cactus',
            rating: '4.6',
            reviews: '(89 opiniones)',
            location: 'Valle de Cactus',
            duration: '1 día',
            description: 'Explora el valle de cactus gigantes en una aventura de un día lleno de naturaleza y paisajes únicos. Camina entre cactus de más de 5 metros de altura y descubre la flora desértica más impresionante de la región.',
            includes: [
                'Guía naturalista experto',
                'Almuerzo típico incluido',
                'Equipo fotográfico disponible',
                'Tour de 8 horas'
            ],
            itinerary: [
                '9:00 AM - Inicio del recorrido',
                '11:00 AM - Observación de flora y fauna',
                '1:00 PM - Almuerzo en zona de descanso',
                '3:00 PM - Sendero de cactus gigantes',
                '5:00 PM - Regreso'
            ],
            price: '$180.000',
            priceBase: 180000,
            priceTransport: 30000,
            rooms: [
                { nombre: 'Habitación Pareja', precio: 40000, descripcion: 'Ideal para dos personas' },
                { nombre: 'Habitación Múltiple', precio: 25000, descripcion: 'Opción compartida' }
            ],
            gallery: [
                'assets/img/foto2.png',
                'assets/img/foto1.png',
                'assets/img/foto3.png',
                'assets/img/fondo.png'
            ],
            reservaLink: 'reserva.html?tour=cactus'
        },
        3: {
            title: 'Atardecer Mágico',
            rating: '4.9',
            reviews: '(203 opiniones)',
            location: 'Mirador Principal',
            duration: 'Medio día',
            description: 'Vive la magia del atardecer desde el mejor mirador del desierto. Los colores del cielo se mezclan con las formaciones rocosas creando un espectáculo visual inolvidable.',
            includes: [
                'Guía fotográfico',
                'Bebidas y snacks',
                'Puntos estratégicos para fotos',
                '4 horas de experiencia'
            ],
            itinerary: [
                '4:00 PM - Llegada al mirador',
                '4:30 PM - Recorrido por puntos fotográficos',
                '6:00 PM - Atardecer espectacular',
                '7:30 PM - Regreso'
            ],
            price: '$150.000',
            priceBase: 150000,
            priceTransport: 30000,
            rooms: [
                { nombre: 'Habitación Pareja', precio: 35000, descripcion: 'Ideal para dos personas' },
                { nombre: 'Habitación Múltiple', precio: 20000, descripcion: 'Opción compartida' }
            ],
            gallery: [
                'assets/img/foto3.png',
                'assets/img/foto2.png',
                'assets/img/foto1.png',
                'assets/img/fondo.png'
            ],
            reservaLink: 'reserva.html?tour=atardecer'
        }
    };

    function getTourData(tourId) {
        return tourDetails[tourId] || null;
    }

    function setActiveGalleryImage(index) {
        const miniaturas = detailSection.querySelectorAll('.miniatura');
        miniaturas.forEach((mini, idx) => {
            const img = mini.querySelector('img');
            if (!img) return;
            if (idx === index) {
                mini.classList.add('activa');
                img.src = img.dataset.src || img.src;
            } else {
                mini.classList.remove('activa');
            }
        });
    }

    function showDetail(tourId) {
        const tourData = getTourData(tourId);
        if (!tourData) return;

        const imagenGrande = document.getElementById('imagenGrande');
        const detalleTitulo = document.getElementById('detalle-titulo');
        const detalleUbicacion = document.getElementById('detalle-ubicacion');
        const detalleDuracion = document.getElementById('detalle-duracion');
        const detalleDescripcion = document.getElementById('detalle-descripcion');
        const detalleIncludes = document.getElementById('detalle-includes');
        const detalleItinerario = document.getElementById('detalle-itinerario');
        const detalleRating = document.getElementById('detalle-rating');
        const detalleReviews = document.getElementById('detalle-reviews');
        const reservaCard = document.querySelector('.reserva-card');
        const reservaLink = document.getElementById('detalle-reserva-link');
        const habitacionNombre = document.getElementById('habitacionNombre');
        const habitacionPrecioB = document.getElementById('habitacionPrecioB');
        const habitacionNombreA = document.getElementById('habitacionNombreA');
        const habitacionDescA = document.getElementById('habitacionDescA');
        const habitacionDescB = document.getElementById('habitacionDescB');
        const detalleTransporteText = document.getElementById('detalle-transporte-text');

        // Hide home sections and show detail section
        hiddenSections.forEach(el => el.classList.add('hidden'));
        detailSection.classList.remove('hidden');

        // Gallery
        imagenGrande.src = tourData.gallery[0];
        imagenGrande.alt = tourData.title;

        const miniaturas = detailSection.querySelectorAll('.miniatura');
        miniaturas.forEach((mini, index) => {
            const img = mini.querySelector('img');
            if (!img) return;
            img.src = tourData.gallery[index] || tourData.gallery[0];
            img.alt = `${tourData.title} imagen ${index + 1}`;
            mini.classList.toggle('activa', index === 0);
            mini.onclick = () => {
                imagenGrande.src = tourData.gallery[index] || tourData.gallery[0];
                miniaturas.forEach(item => item.classList.remove('activa'));
                mini.classList.add('activa');
            };
        });

        // Info general
        detalleTitulo.textContent = tourData.title;
        detalleUbicacion.textContent = tourData.location;
        detalleDuracion.textContent = tourData.duration;
        detalleDescripcion.textContent = tourData.description;
        detalleRating.textContent = tourData.rating;
        detalleReviews.textContent = tourData.reviews;

        detalleIncludes.innerHTML = tourData.includes.map(item => `<div class="incluye-item"><i class="fa-solid fa-check"></i><span>${item}</span></div>`).join('');
        detalleItinerario.innerHTML = tourData.itinerary.map(step => `<div class="paso"><span>•</span>${step}</div>`).join('');

        // Reserva
        if (reservaCard) {
            reservaCard.dataset.precioBase = tourData.priceBase;
            reservaCard.dataset.precioTransporte = tourData.priceTransport;
        }

        document.getElementById('detalle-precio').textContent = tourData.price;
        reservaLink.href = tourData.reservaLink;
        habitacionNombre.textContent = tourData.rooms[0].nombre;
        habitacionPrecioB.textContent = `+${tourData.rooms[1].precio ? '$' + tourData.rooms[1].precio.toLocaleString('es-CO') : '0'}`;
        habitacionNombreA.textContent = tourData.rooms[0].nombre;
        habitacionDescA.textContent = tourData.rooms[0].descripcion;
        habitacionDescB.textContent = tourData.rooms[1].descripcion;

        const habitacionButtons = detailSection.querySelectorAll('.habitacion');
        habitacionButtons.forEach((button, index) => {
            button.dataset.habitacion = tourData.rooms[index].nombre;
            button.dataset.precio = tourData.rooms[index].precio;
            const precioSpan = button.querySelector('.precios span');
            if (precioSpan) {
                precioSpan.textContent = `+${tourData.rooms[index].precio.toLocaleString('es-CO')}`;
            }
            if (index === 0) {
                button.classList.add('activa');
            } else {
                button.classList.remove('activa');
            }
        });

        const personasInput = document.getElementById('personas');
        if (personasInput) {
            personasInput.value = 2;
        }

        const transporteInput = document.getElementById('transporte');
        if (transporteInput) {
            transporteInput.checked = true;
        }

        if (detalleTransporteText) {
            detalleTransporteText.textContent = tourData.transporteText || 'Ida y vuelta desde Neiva';
        }

        if (window && typeof window.actualizarReserva === 'function') {
            window.actualizarReserva();
        }

        detailSection.scrollIntoView({ behavior: 'smooth' });
    }

    function hideDetail() {
        detailSection.classList.add('hidden');
        hiddenSections.forEach(el => el.classList.remove('hidden'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-show-detail]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            showDetail(this.dataset.showDetail);
        });
    });

    if (btnVolver) {
        btnVolver.addEventListener('click', function(e) {
            e.preventDefault();
            hideDetail();
        });
    }
})();
