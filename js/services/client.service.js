(function () {
    window.TatacoaClientService = window.TatacoaResourceService.createCrudService({
        collectionName: 'cliente',
        endpoint: 'api/clients',
        idField: 'id_cliente'
    });
})();
