(function () {
    window.TatacoaReviewService = window.TatacoaResourceService.createCrudService({
        collectionName: 'reseña',
        endpoint: 'api/reviews',
        idField: 'id_reseña'
    });
})();
