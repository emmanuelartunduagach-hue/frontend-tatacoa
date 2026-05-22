(function () {
    window.TatacoaHistoryService = window.TatacoaResourceService.createCrudService({
        collectionName: 'historial',
        endpoint: 'api/history',
        idField: 'id_historial'
    });
})();
