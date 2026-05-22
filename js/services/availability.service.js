(function () {
    window.TatacoaAvailabilityService = window.TatacoaResourceService.createCrudService({
        collectionName: 'disponibilidad',
        endpoint: 'api/availability',
        idField: 'id_disponibilidad'
    });
})();
