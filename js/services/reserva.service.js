/* Servicio para reservas */
(function(){
    function mapReserva(r){
        return {
            id: r.id_reserva ?? r.id ?? null,
            id_tour: r.id_tour ?? r.tour_id ?? null,
            cliente: r.cliente ?? r.nombre_cliente ?? r.nombre ?? '',
            fecha_reserva: r.fecha_reserva ?? r.fecha ?? null,
            personas: r.personas ?? r.cantidad_personas ?? 1,
            monto: r.monto ?? r.total ?? 0,
            estado: r.estado ?? (r.cancelada ? 'cancelada' : 'pendiente'),
            metodo_pago: r.metodo_pago ?? r.forma_pago ?? null,
            fecha_creacion: r.fecha_creacion ?? r.created_at ?? null
        };
    }

    window.TatacoaReservationService = window.TatacoaResourceService.createCrudService({
        collectionName: 'reserva',
        endpoint: 'api/reservas',
        idField: 'id_reserva',
        mockAdapter: mapReserva
    });
})();
