(function () {
    const config = {
        precioBase: 250000,
        precioTransporte: 30000,
        personasMin: 1,
        personasMax: 10,
        mensajeDuracion: 3500
    };

    const estado = {
        personas: 2,
        habitacion: {
            nombre: "Habitación Pareja",
            precio: 50000
        }
    };

    const formatoPrecio = (valor) => `$${valor.toLocaleString("es-CO")}`;

    function leerNumero(valor, respaldo) {
        const numero = Number(valor);
        return Number.isFinite(numero) ? numero : respaldo;
    }

    function obtenerElementos() {
        return {
            imagenGrande: document.getElementById("imagenGrande"),
            miniaturas: document.querySelectorAll(".miniatura"),
            fecha: document.querySelector('.reserva-card input[type="date"]'),
            personasInput: document.getElementById("personas"),
            personasBotones: document.querySelectorAll(".persona-btn"),
            habitaciones: document.querySelectorAll(".habitacion"),
            transporteInput: document.getElementById("transporte"),
            transporteFila: document.getElementById("transporteFila"),
            transportePrecio: document.getElementById("transportePrecio"),
            habitacionNombre: document.getElementById("habitacionNombre"),
            habitacionPrecio: document.getElementById("habitacionPrecio"),
            personasTotal: document.getElementById("personasTotal"),
            precioTour: document.getElementById("precioTour"),
            totalReserva: document.getElementById("totalReserva"),
            botonReserva: document.querySelector(".btn-reserva"),
            reservaCard: document.querySelector(".reserva-card")
        };
    }

    function configurarDesdeHtml(elementos) {
        if (!elementos.reservaCard) {
            return;
        }

        const habitacionActiva = document.querySelector(".habitacion.activa") || document.querySelector(".habitacion");

        config.precioBase = leerNumero(elementos.reservaCard.dataset.precioBase, config.precioBase);
        config.precioTransporte = leerNumero(elementos.reservaCard.dataset.precioTransporte, config.precioTransporte);
        estado.personas = leerNumero(elementos.personasInput.value, estado.personas);

        if (habitacionActiva) {
            habitacionActiva.classList.add("activa");
            estado.habitacion = {
                nombre: habitacionActiva.dataset.habitacion,
                precio: leerNumero(habitacionActiva.dataset.precio, estado.habitacion.precio)
            };
        }
    }

    function actualizarBotonesPersonas(elementos) {
        elementos.personasBotones.forEach((boton) => {
            const accion = boton.dataset.action;
            boton.disabled =
                (accion === "restar" && estado.personas === config.personasMin) ||
                (accion === "sumar" && estado.personas === config.personasMax);
        });
    }

    function calcularReserva(elementos) {
        const transporte = elementos.transporteInput.checked ? config.precioTransporte : 0;
        const subtotalPorPersona = config.precioBase + estado.habitacion.precio + transporte;
        const total = subtotalPorPersona * estado.personas;

        return {
            transporte,
            subtotalPorPersona,
            total
        };
    }

    function actualizarReserva() {
        const elementos = obtenerElementos();

        if (!elementos.reservaCard) {
            return;
        }

        config.precioBase = leerNumero(elementos.reservaCard.dataset.precioBase, config.precioBase);
        config.precioTransporte = leerNumero(elementos.reservaCard.dataset.precioTransporte, config.precioTransporte);

        const personasValor = Number(elementos.personasInput.value);
        if (Number.isFinite(personasValor)) {
            estado.personas = personasValor;
        }

        const habitacionActiva = document.querySelector('.habitacion.activa');
        if (habitacionActiva) {
            estado.habitacion = {
                nombre: habitacionActiva.dataset.habitacion,
                precio: leerNumero(habitacionActiva.dataset.precio, estado.habitacion.precio)
            };
        }

        const calculo = calcularReserva(elementos);

        elementos.precioTour.textContent = formatoPrecio(config.precioBase);
        elementos.personasInput.value = estado.personas;
        elementos.personasTotal.textContent = `x ${estado.personas}`;
        elementos.habitacionNombre.textContent = estado.habitacion.nombre;
        elementos.habitacionPrecio.textContent = `+${formatoPrecio(estado.habitacion.precio)}`;
        elementos.transportePrecio.textContent = `+${formatoPrecio(config.precioTransporte)}`;
        elementos.transporteFila.classList.toggle("hidden", calculo.transporte === 0);
        elementos.totalReserva.textContent = formatoPrecio(calculo.total);

        actualizarBotonesPersonas(elementos);
    }

    function inicializarGaleria() {
        const { imagenGrande, miniaturas } = obtenerElementos();

        if (!imagenGrande || miniaturas.length === 0) {
            return;
        }

        miniaturas.forEach((miniatura) => {
            miniatura.addEventListener("click", () => {
                const imagen = miniatura.querySelector("img");

                if (!imagen || imagenGrande.src.includes(imagen.getAttribute("src"))) {
                    return;
                }

                miniaturas.forEach((item) => item.classList.remove("activa"));
                miniatura.classList.add("activa");
                imagenGrande.classList.add("cambiando");

                setTimeout(() => {
                    imagenGrande.src = imagen.src;
                    imagenGrande.alt = imagen.alt || "Paisaje Tatacoa";
                    imagenGrande.classList.remove("cambiando");
                }, 160);
            });
        });
    }

    function inicializarFecha() {
        const { fecha } = obtenerElementos();

        if (!fecha) {
            return;
        }

        const hoy = new Date();
        const zonaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
        const fechaMinima = zonaLocal.toISOString().split("T")[0];

        fecha.min = fechaMinima;
        if (!fecha.value) {
            fecha.value = fechaMinima;
        }
    }

    function inicializarPersonas() {
        const { personasBotones } = obtenerElementos();

        personasBotones.forEach((boton) => {
            boton.addEventListener("click", () => {
                const suma = boton.dataset.action === "sumar" ? 1 : -1;
                const siguienteValor = estado.personas + suma;

                estado.personas = Math.min(
                    Math.max(siguienteValor, config.personasMin),
                    config.personasMax
                );

                actualizarReserva();
            });
        });
    }

    function inicializarHabitaciones() {
        const { habitaciones } = obtenerElementos();

        habitaciones.forEach((opcion) => {
            opcion.addEventListener("click", () => {
                habitaciones.forEach((item) => item.classList.remove("activa"));
                opcion.classList.add("activa");

                estado.habitacion = {
                    nombre: opcion.dataset.habitacion,
                    precio: Number(opcion.dataset.precio)
                };

                actualizarReserva();
            });
        });
    }

    function mostrarMensajeReserva(texto, tipo = "success") {
        const { reservaCard } = obtenerElementos();
        const mensajeAnterior = document.querySelector(".reserva-mensaje");

        if (!reservaCard) {
            return;
        }

        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        const mensaje = document.createElement("div");
        mensaje.className = tipo === "error" ? "reserva-mensaje error" : "reserva-mensaje";
        mensaje.textContent = texto;
        reservaCard.appendChild(mensaje);

        setTimeout(() => {
            mensaje.remove();
        }, config.mensajeDuracion);
    }

    function inicializarReserva() {
        const { transporteInput, botonReserva, fecha } = obtenerElementos();

        if (transporteInput) {
            transporteInput.addEventListener("change", actualizarReserva);
        }

        if (botonReserva && botonReserva.matches("a[href]")) {
            botonReserva.addEventListener("click", () => {
                const url = new URL(botonReserva.getAttribute("href"), window.location.href);
                url.searchParams.set("personas", estado.personas);
                botonReserva.href = url.pathname.split("/").pop() + url.search;
            });
            return;
        }

        if (botonReserva) {
            botonReserva.addEventListener("click", () => {
                if (!fecha.value) {
                    mostrarMensajeReserva("Selecciona una fecha para continuar.", "error");
                    fecha.focus();
                    return;
                }

                botonReserva.disabled = true;
                botonReserva.textContent = "Reserva lista";

                mostrarMensajeReserva(
                    `Reserva preparada para ${estado.personas} persona(s). Total: ${obtenerElementos().totalReserva.textContent}`
                );

                setTimeout(() => {
                    botonReserva.disabled = false;
                    botonReserva.textContent = "Reservar Ahora";
                }, 1800);
            });
        }
    }

    function inicializarDetalle() {
        const elementos = obtenerElementos();

        configurarDesdeHtml(elementos);
        inicializarGaleria();
        inicializarFecha();
        inicializarPersonas();
        inicializarHabitaciones();
        inicializarReserva();
        actualizarReserva();
    }

    window.actualizarReserva = actualizarReserva;

    if (document.readyState === 'loading') {
        document.addEventListener("DOMContentLoaded", inicializarDetalle);
    } else {
        inicializarDetalle();
    }
})();
