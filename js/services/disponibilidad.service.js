/* Disponibilidad service: CRUD con adaptador al mock/schema */
(function () {
    function mapDisponibilidad(d) {
        return {
            id: d.id_disponibilidad ?? d.id ?? null,
            id_tour: d.id_tour ?? d.tour_id ?? null,
            fecha: d.fecha ?? d.date ?? null,
            cupos: d.cupos ?? d.cupo ?? 0,
            hora: d.hora ?? d.time ?? '',
            estado: d.estado ?? (d.inactivo ? 'inactivo' : 'activo')
        };
    }

    window.TatacoaAvailabilityService = window.TatacoaResourceService.createCrudService({
        collectionName: 'disponibilidad',
        endpoint: 'api/disponibilidades',
        idField: 'id_disponibilidad',
        mockAdapter: mapDisponibilidad
    });
})();
