(function () {
    window.TatacoaPaymentService = window.TatacoaResourceService.createCrudService({
        collectionName: 'pago',
        endpoint: 'api/payments',
        idField: 'id_pago'
    });
})();
