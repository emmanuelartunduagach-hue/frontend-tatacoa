/* Copiado desde js/detalle.js — movido a js/pages */
(function () {
    const config = {
        personasMin: 1,
        personasMax: 10,
        mensajeDuracion: 3500,
        carruselIntervalo: 2000
    };

    const estado = {
        personas: 2,
        habitacion: {
            nombre: "Habitación Pareja",
            precio: 50000
        },
        tour: null,
        carruselInterval: null,
        indiceImagenActual: 0
    };

    const formatoPrecio = (valor) => `$${Number(valor || 0).toLocaleString("es-CO")}`;

    function leerNumero(valor, respaldo) {
        const numero = Number(valor);
        return Number.isFinite(numero) ? numero : respaldo;
    }

    function slugify(valor) {
        return String(valor || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }

    function obtenerElementos() {
        return {
            titulo: document.querySelector(".tour-header h1"),
            textoDescripcion: document.querySelector(".card p"),
            metaUbicacion: document.querySelector(".tour-meta span:nth-child(1)"),
            metaDuracion: document.querySelector(".tour-meta span:nth-child(2)"),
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

    async function obtenerTours() {
        if (window.TatacoaTourService && typeof window.TatacoaTourService.list === "function") {
            try {
                return await window.TatacoaTourService.list();
            } catch (error) {
                // Fallback below.
            }
        }

        return Array.isArray(window.TatacoaMockDB?.ui?.tours) ? window.TatacoaMockDB.ui.tours : [];
    }

    function obtenerClaveTour(elementos) {
        const params = new URLSearchParams(window.location.search);
        const queryTour = params.get("tour");

        if (queryTour) {
            return slugify(queryTour);
        }

        if (elementos.titulo) {
            return slugify(elementos.titulo.textContent);
        }

        return "";
    }

    function leerPrecioTour(tour) {
        if (!tour) {
            return null;
        }

        const tourId = Number(tour.id_tour ?? tour.id);
        const precios = Array.isArray(window.TatacoaSchemaDB?.opcion_tour)
            ? window.TatacoaSchemaDB.opcion_tour.filter((item) => Number(item.id_tour) === tourId)
            : [];

        const opcionActiva = precios.find((item) => Number(item.activo) === 1) || precios[0] || null;

        if (!opcionActiva) {
            return null;
        }

        return {
            precioBase: leerNumero(opcionActiva.precio_base, 250000),
            precioTransporte: leerNumero(opcionActiva.precio_transporte, 30000)
        };
    }

    function aplicarTour(elementos, tour) {
        if (!tour) {
            return;
        }

        const slugTour = slugify(tour.nombre);
        const precios = leerPrecioTour(tour);

        estado.tour = tour;

        if (elementos.titulo) {
            elementos.titulo.textContent = tour.nombre;
        }

        if (document.title) {
            document.title = `${tour.nombre} | Tatacoa Verde`;
        }

        if (elementos.textoDescripcion && tour.descripcion) {
            elementos.textoDescripcion.textContent = tour.descripcion;
        }

        if (elementos.metaUbicacion) {
            elementos.metaUbicacion.innerHTML = `<i class="fa-solid fa-location-dot"></i>${tour.punto_encuentro || "Tatacoa"}`;
        }

        if (elementos.metaDuracion) {
            elementos.metaDuracion.innerHTML = `<i class="fa-regular fa-clock"></i>${tour.duracion || ""}`;
        }

        if (elementos.botonReserva) {
            elementos.botonReserva.setAttribute("href", `reserva.html?tour=${encodeURIComponent(slugTour)}`);
        }

        if (precios && elementos.reservaCard) {
            elementos.reservaCard.dataset.precioBase = String(precios.precioBase);
            elementos.reservaCard.dataset.precioTransporte = String(precios.precioTransporte);
        }
    }

    function configurarDesdeHtml(elementos) {
        if (!elementos.reservaCard) {
            return;
        }

        const habitacionActiva = document.querySelector(".habitacion.activa") || document.querySelector(".habitacion");

        estado.personas = leerNumero(elementos.personasInput.value, estado.personas);

        if (habitacionActiva) {
            habitacionActiva.classList.add("activa");
            estado.habitacion = {
                nombre: habitacionActiva.dataset.habitacion,
                precio: leerNumero(habitacionActiva.dataset.precio, estado.habitacion.precio)
            };
        }
    }

    function obtenerPrecioBase(elementos) {
        return leerNumero(elementos.reservaCard?.dataset.precioBase, 250000);
    }

    function obtenerPrecioTransporte(elementos) {
        return leerNumero(elementos.reservaCard?.dataset.precioTransporte, 30000);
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
        const precioBase = obtenerPrecioBase(elementos);
        const precioTransporte = obtenerPrecioTransporte(elementos);
        const transporte = elementos.transporteInput.checked ? precioTransporte : 0;
        const subtotalPorPersona = precioBase + estado.habitacion.precio + transporte;
        const total = subtotalPorPersona * estado.personas;

        return {
            precioBase,
            precioTransporte,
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

        const calculo = calcularReserva(elementos);

        elementos.precioTour.textContent = formatoPrecio(calculo.precioBase);
        elementos.personasInput.value = estado.personas;
        elementos.personasTotal.textContent = `x ${estado.personas}`;
        elementos.habitacionNombre.textContent = estado.habitacion.nombre;
        elementos.habitacionPrecio.textContent = `+${formatoPrecio(estado.habitacion.precio)}`;
        elementos.transportePrecio.textContent = `+${formatoPrecio(calculo.precioTransporte)}`;
        elementos.transporteFila.classList.toggle("hidden", calculo.transporte === 0);
        elementos.totalReserva.textContent = formatoPrecio(calculo.total);

        actualizarBotonesPersonas(elementos);
    }

    function iniciarCarrusel() {
        const { miniaturas } = obtenerElementos();

        if (!miniaturas || miniaturas.length <= 1) {
            return;
        }

        if (estado.carruselInterval) {
            clearInterval(estado.carruselInterval);
        }

        estado.carruselInterval = setInterval(() => {
            estado.indiceImagenActual = (estado.indiceImagenActual + 1) % miniaturas.length;
            const miniaturaSiguiente = miniaturas[estado.indiceImagenActual];
            
            if (miniaturaSiguiente) {
                miniaturaSiguiente.click();
            }
        }, config.carruselIntervalo);
    }

    function detenerCarrusel() {
        if (estado.carruselInterval) {
            clearInterval(estado.carruselInterval);
            estado.carruselInterval = null;
        }
    }

    function inicializarGaleria() {
        const { imagenGrande, miniaturas } = obtenerElementos();

        if (!imagenGrande || miniaturas.length === 0) {
            return;
        }

        miniaturas.forEach((miniatura, indice) => {
            miniatura.addEventListener("click", () => {
                const imagen = miniatura.querySelector("img");

                if (!imagen || imagenGrande.src.includes(imagen.getAttribute("src"))) {
                    return;
                }

                estado.indiceImagenActual = indice;
                
                miniaturas.forEach((item) => item.classList.remove("activa"));
                miniatura.classList.add("activa");
                imagenGrande.classList.add("cambiando");

                setTimeout(() => {
                    imagenGrande.src = imagen.src;
                    imagenGrande.alt = imagen.alt || "Paisaje Tatacoa";
                    imagenGrande.classList.remove("cambiando");
                }, 300);

                detenerCarrusel();
                iniciarCarrusel();
            });
        });

        iniciarCarrusel();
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
        if (window.showAlert) {
            window.showAlert(texto, tipo === 'error' ? 'error' : 'success');
            return;
        }

        const { reservaCard } = obtenerElementos();
        const mensajeAnterior = document.querySelector(".reserva-mensaje");

        if (!reservaCard) {
            alert(texto);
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

    async function inicializarDetalle() {
        const elementos = obtenerElementos();
        const tours = await obtenerTours();
        const claveTour = obtenerClaveTour(elementos);
        const tour = tours.find((item) => slugify(item.nombre) === claveTour) || tours[0] || null;

        configurarDesdeHtml(elementos);
        aplicarTour(elementos, tour);
        inicializarGaleria();
        inicializarFecha();
        inicializarPersonas();
        inicializarHabitaciones();
        inicializarReserva();
        actualizarReserva();
    }

    if (document.readyState === 'loading') {
        document.addEventListener("DOMContentLoaded", inicializarDetalle);
    } else {
        inicializarDetalle();
    }
})();
