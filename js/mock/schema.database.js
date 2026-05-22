(function () {
    const database = {
        categoria: [
            { id_categoria: 1, nombre: 'Aventura', descripcion: 'Tours de experiencia y adrenalina.' },
            { id_categoria: 2, nombre: 'Familiar', descripcion: 'Tours para grupos y familias.' },
            { id_categoria: 3, nombre: 'Nocturno', descripcion: 'Tours y experiencias de noche.' }
        ],
        usuario: [
            { id_usuario: 1, nombre: 'Carlos Administrador', correo: 'superadmin@tatacoa.com', contraseña: 'superadmin123', rol: 'superadmin', estado: 'activo', fecha_creacion: '2026-04-01 08:00:00' },
            { id_usuario: 2, nombre: 'María Administradora', correo: 'admin@tatacoa.com', contraseña: 'admin123', rol: 'admin', estado: 'activo', fecha_creacion: '2026-04-01 08:05:00' },
            { id_usuario: 3, nombre: 'Luis Guía', correo: 'guia@tatacoa.com', contraseña: 'guia123', rol: 'guia', estado: 'activo', fecha_creacion: '2026-04-01 08:10:00' }
        ],
        guia: [
            { id_guia: 1, id_usuario: 3, especialidad: 'Astronomía y Caminatas Nocturnas', idiomas: 'Español, Portugués', telefono: '+57 312 333 4444' }
        ],
        tour: [
            { id_tour: 1, id_categoria: 1, nombre: 'Desierto Rojo - Tour Completo', descripcion: 'Sumérgete en la belleza única del desierto rojo de la Tatacoa.', duracion: '2 días', punto_encuentro: 'Tatacoa Roja', nivel_dificultad: 'medio', requisitos: 'Bloqueador, agua y calzado cómodo', incluye: 'Guía, hidratación y seguro básico', estado: 'activo', fecha_creacion: '2026-04-01 08:15:00' },
            { id_tour: 2, id_categoria: 2, nombre: 'Aventura en Cactus', descripcion: 'Recorre senderos naturales entre cactus y paisajes únicos.', duracion: '1 día', punto_encuentro: 'Valle de Cactus', nivel_dificultad: 'bajo', requisitos: 'Ropa liviana, gorra y agua', incluye: 'Guía, hidratación y transporte', estado: 'activo', fecha_creacion: '2026-04-01 08:20:00' },
            { id_tour: 3, id_categoria: 1, nombre: 'Atardecer Mágico', descripcion: 'Vive una tarde especial contemplando los colores del desierto.', duracion: 'Medio día', punto_encuentro: 'Mirador Principal', nivel_dificultad: 'bajo', requisitos: 'Bloqueador y cámara', incluye: 'Guía e hidratación', estado: 'activo', fecha_creacion: '2026-04-01 08:25:00' }
        ],
        guia_tour: [
            { id_guia_tour: 1, id_guia: 1, id_tour: 1, fecha_asignacion: '2026-04-01', disponible: 1, descripcion: 'Asignación principal', agencia: 'Tatacoa Verde' }
        ],
        cliente: [
            { id_cliente: 1, nombre: 'Ana Rojas', correo: 'ana@correo.com', telefono: '3001234567', documento: '1234567890', nacionalidad: 'Colombiana', fecha_nacimiento: '1998-05-12', contacto_emergencia: 'Juan Rojas', fecha_registro: '2026-05-01 10:00:00' }
        ],
        disponibilidad: [
            { id_disponibilidad: 1, id_tour: 1, fecha_especifica: '2026-05-01', cupo_maximo: 6, cupo_disponible: 4, precio_especial: 250000.00 },
            { id_disponibilidad: 2, id_tour: 2, fecha_especifica: '2026-05-01', cupo_maximo: 4, cupo_disponible: 2, precio_especial: 180000.00 },
            { id_disponibilidad: 3, id_tour: 3, fecha_especifica: '2026-05-01', cupo_maximo: 8, cupo_disponible: 6, precio_especial: 150000.00 }
        ],
        opcion_tour: [
            { id_opcion: 1, id_tour: 1, tipo_acomodacion: 'pareja', precio_base: 250000.00, precio_transporte: 30000.00, activo: 1 },
            { id_opcion: 2, id_tour: 1, tipo_acomodacion: 'multiple', precio_base: 250000.00, precio_transporte: 30000.00, activo: 1 },
            { id_opcion: 3, id_tour: 2, tipo_acomodacion: 'pareja', precio_base: 180000.00, precio_transporte: 30000.00, activo: 1 },
            { id_opcion: 4, id_tour: 3, tipo_acomodacion: 'pareja', precio_base: 150000.00, precio_transporte: 30000.00, activo: 1 }
        ],
        reserva: [
            { id_reserva: 1, codigo_reserva: 'RES-001', id_cliente: 1, id_disponibilidad: 1, id_opcion: 1, fecha_reserva: '2026-05-01 12:00:00', hora_tour: '08:00:00', cantidad_personas: 2, precio_total: 660000.00, descuento: 0.00, estado: 'pendiente', notas: 'Reserva de ejemplo', creado_por: 2 }
        ],
        pago: [
            { id_pago: 1, metodo_pago: 'transferencia', monto: 660000.00, estado_pago: 'pendiente', referencia_pago: 'TRX-001', fecha_transaccion: '2026-05-01 12:05:00' }
        ],
        historial: [
            { id_historial: 1, id_reserva: 1, id_usuario: 2, accion: 'creación', descripcion: 'Creó reserva de ejemplo', fecha_cambio: '2026-05-01 12:00:00' }
        ],
        reseña: [
            { id_reseña: 1, id_cliente: 1, id_tour: 1, puntuacion: 5, comentario: 'Excelente experiencia', fecha: '2026-05-03 09:00:00' }
        ]
    };

    window.TatacoaSchemaDB = database;
})();
