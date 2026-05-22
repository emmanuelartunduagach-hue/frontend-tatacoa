(function () {
    window.TatacoaReservationService = window.TatacoaResourceService.createCrudService({
        collectionName: 'reserva',
        endpoint: 'api/reservations',
        idField: 'id_reserva'
    });
})();
