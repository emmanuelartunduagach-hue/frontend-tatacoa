(function () {
    function getSchemaDB() {
        return window.TatacoaSchemaDB || null;
    }

    function getCategoryName(categories, idCategoria) {
        const category = categories.find((item) => Number(item.id_categoria) === Number(idCategoria));
        return category ? category.nombre : '';
    }

    function getTourImageById(idTour) {
        const map = {
            1: 'assets/img/foto1.png',
            2: 'assets/img/foto2.png',
            3: 'assets/img/foto3.png'
        };

        return map[Number(idTour)] || 'assets/img/logo.png';
    }

    function toUiTour(tour, categoriaNombre) {
        return {
            id: `tour-${tour.id_tour}`,
            id_tour: tour.id_tour,
            id_categoria: tour.id_categoria,
            titulo: tour.nombre,
            nombre: tour.nombre,
            descripcion: tour.descripcion,
            destino: tour.punto_encuentro,
            duracion: tour.duracion,
            capacidad: '2-8 personas',
            categoria: categoriaNombre || 'Sin categoría',
            imagen: getTourImageById(tour.id_tour),
            precio: Number(tour.id_tour === 1 ? 250000 : tour.id_tour === 2 ? 180000 : 150000),
            estado: tour.estado,
            punto_encuentro: tour.punto_encuentro,
            nivel_dificultad: tour.nivel_dificultad,
            requisitos: tour.requisitos,
            incluye: tour.incluye
        };
    }

    function toUiGuide(guide, user) {
        return {
            id: `guia-${guide.id_guia}`,
            id_guia: guide.id_guia,
            id_usuario: guide.id_usuario,
            nombre: user ? user.nombre : `Guía ${guide.id_guia}`,
            correo: user ? user.correo : '',
            especialidad: guide.especialidad,
            idiomas: guide.idiomas ? guide.idiomas.split(',').map((value) => value.trim()).filter(Boolean) : [],
            telefono: guide.telefono,
            tours: [],
            inactivo: false,
            estado: user ? user.estado : 'activo'
        };
    }

    function buildDatabase() {
        const schema = getSchemaDB();

        if (!schema) {
            return {
                usuario: [], guia: [], guia_tour: [], cliente: [], categoria: [], tour: [], disponibilidad: [], opcion_tour: [], reserva: [], pago: [], historial: [], reseña: [], ui: { tours: [], guides: [], categories: [], clients: [], availability: [], options: [], reservations: [], payments: [], history: [], reviews: [] }
            };
        }

        const categoriesById = Object.fromEntries(schema.categoria.map((categoria) => [categoria.id_categoria, categoria]));
        const usuariosById = Object.fromEntries(schema.usuario.map((usuario) => [usuario.id_usuario, usuario]));
        const toursUi = schema.tour.map((tour) => toUiTour(tour, getCategoryName(schema.categoria, tour.id_categoria)));
        const availabilityUi = schema.disponibilidad.map((item) => ({
            id: `disp-${item.id_disponibilidad}`,
            id_disponibilidad: item.id_disponibilidad,
            id_tour: item.id_tour,
            tour: schema.tour.find((tour) => Number(tour.id_tour) === Number(item.id_tour))?.nombre || '',
            fecha: item.fecha_especifica,
            cuposTotales: item.cupo_maximo,
            cuposDisponibles: item.cupo_disponible,
            guia: schema.guia_tour.find((relation) => Number(relation.id_tour) === Number(item.id_tour))?.id_guia || null,
            precioEspecial: item.precio_especial
        }));

        return {
            usuario: schema.usuario,
            guia: schema.guia,
            guia_tour: schema.guia_tour,
            cliente: schema.cliente,
            categoria: schema.categoria,
            tour: toursUi,
            disponibilidad: availabilityUi,
            opcion_tour: schema.opcion_tour,
            reserva: schema.reserva,
            pago: schema.pago,
            historial: schema.historial,
            reseña: schema.reseña,
            ui: {
                tours: toursUi,
                guides: schema.guia.map((guide) => toUiGuide(guide, usuariosById[guide.id_usuario])),
                categories: schema.categoria,
                clients: schema.cliente,
                availability: availabilityUi,
                options: schema.opcion_tour,
                reservations: schema.reserva,
                payments: schema.pago,
                history: schema.historial,
                reviews: schema.reseña,
                categoriesById
            }
        };
    }

    window.TatacoaMockDB = buildDatabase();
})();
