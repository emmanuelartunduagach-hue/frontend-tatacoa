/* Servicio para opciones de tour (precios) */
(function(){
    function mapOption(o){
        return {
            id: o.id_opcion_tour ?? o.id ?? null,
            id_tour: o.id_tour ?? o.tour_id ?? null,
            nombre: o.nombre ?? o.tipo ?? 'Estándar',
            precio: o.precio ?? o.valor ?? 0,
            cupos: o.cupos ?? o.cupo ?? o.max_personas ?? 0,
            estado: o.estado ?? (o.inactivo? 'inactivo':'activo')
        };
    }

    window.TatacoaOptionTourService = window.TatacoaResourceService.createCrudService({
        collectionName: 'opcion_tour',
        endpoint: 'api/opciones',
        idField: 'id_opcion_tour',
        mockAdapter: mapOption
    });
})();
