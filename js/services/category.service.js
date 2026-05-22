(function () {
    window.TatacoaCategoryService = window.TatacoaResourceService.createCrudService({
        collectionName: 'categoria',
        endpoint: 'api/categories',
        idField: 'id_categoria'
    });
})();
