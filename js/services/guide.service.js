(function () {
    window.TatacoaGuideService = window.TatacoaResourceService.createCrudService({
        collectionName: 'guia',
        endpoint: 'api/guides',
        idField: 'id_guia'
    });
})();
