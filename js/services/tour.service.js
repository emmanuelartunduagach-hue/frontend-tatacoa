(function () {
    function mapTour(tour) {
        return {
            id: tour.id_tour,
            id_categoria: tour.id_categoria,
            nombre: tour.nombre,
            descripcion: tour.descripcion,
            duracion: tour.duracion,
            punto_encuentro: tour.punto_encuentro,
            nivel_dificultad: tour.nivel_dificultad,
            requisitos: tour.requisitos,
            incluye: tour.incluye,
            estado: tour.estado,
            fecha_creacion: tour.fecha_creacion
        };
    }

    window.TatacoaTourService = window.TatacoaResourceService.createCrudService({
        collectionName: 'tour',
        endpoint: 'api/tours',
        idField: 'id_tour',
        mockAdapter: mapTour
    });
})();
