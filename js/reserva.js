(function () {
    const tours = {
        "desierto-rojo": {
            titulo: "Desierto Rojo - Tour Completo",
            ubicacion: "Tatacoa Roja",
            duracion: "2 días",
            imagen: "assets/img/foto1.png",
            precio: 250000
        },
        cactus: {
            titulo: "Aventura en Cactus",
            ubicacion: "Valle de Cactus",
            duracion: "1 día",
            imagen: "assets/img/foto2.png",
            precio: 180000
        },
        atardecer: {
            titulo: "Atardecer Mágico",
            ubicacion: "Mirador Principal",
            duracion: "Medio día",
            imagen: "assets/img/foto3.png",
            precio: 150000
        }
    };

    let precioPorPersona = tours.atardecer.precio;
    const duracionAlerta = 3200;

    const formatoPrecio = (valor) => `$${valor.toLocaleString("es-CO")}`;

    function obtenerElementos() {
        return {
            form: document.getElementById("formReserva"),
            nombre: document.getElementById("nombre"),
            correo: document.getElementById("correo"),
            telefono: document.getElementById("telefono"),
            fecha: document.getElementById("fechaTour"),
            personas: document.getElementById("personasReserva"),
            tourImagen: document.getElementById("tourImagen"),
            tourTitulo: document.getElementById("tourTitulo"),
            tourUbicacion: document.getElementById("tourUbicacion"),
            tourDuracion: document.getElementById("tourDuracion"),
            precioPersona: document.getElementById("precioPersona"),
            resumenPersonas: document.getElementById("resumenPersonas"),
            resumenTotal: document.getElementById("resumenTotal"),
            boton: document.querySelector(".btn-confirmar")
        };
    }

    function aplicarTourDesdeUrl() {
        const elementos = obtenerElementos();
        const parametros = new URLSearchParams(window.location.search);
        const tourId = parametros.get("tour") || "atardecer";
        const personasUrl = Number(parametros.get("personas"));
        const tour = tours[tourId] || tours.atardecer;


        if (Number.isFinite(personasUrl) && personasUrl > 0) {
            elementos.personas.value = Math.min(personasUrl, Number(elementos.personas.max) || personasUrl);
        }
    }

    function crearAlerta() {
        let alerta = document.querySelector(".alerta-reserva");

        if (!alerta) {
            alerta = document.createElement("div");
            alerta.className = "alerta-reserva";
            document.body.appendChild(alerta);
        }

        return alerta;
    }

    function mostrarAlerta(mensaje, tipo = "error") {
        const alerta = crearAlerta();

        alerta.textContent = mensaje;
        alerta.classList.toggle("success", tipo === "success");
        alerta.classList.add("visible");

        clearTimeout(alerta.dataset.timer);
        alerta.dataset.timer = setTimeout(() => {
            alerta.classList.remove("visible");
        }, duracionAlerta);
    }

    function mostrarEstadoReserva(texto) {
        const { form } = obtenerElementos();
        let estado = document.querySelector(".estado-reserva");

        if (!estado) {
            estado = document.createElement("div");
            estado.className = "estado-reserva";
            form.querySelector(".nota").before(estado);
        }

        estado.textContent = texto;
        requestAnimationFrame(() => {
            estado.classList.add("visible");
        });
    }

    function actualizarResumen() {
        const { personas, precioPersona, resumenPersonas, resumenTotal } = obtenerElementos();
        const cantidad = Math.max(Number(personas.value) || 1, 1);
        const total = precioPorPersona * cantidad;

        personas.value = cantidad;
        precioPersona.textContent = formatoPrecio(precioPorPersona);
        resumenPersonas.textContent = cantidad;
        resumenTotal.textContent = formatoPrecio(total);
    }

    function configurarFechaMinima() {
        const { fecha } = obtenerElementos();
        const hoy = new Date();
        const zonaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
        const fechaMinima = zonaLocal.toISOString().split("T")[0];

        fecha.min = fechaMinima;
    }

    function obtenerGrupo(campo) {
        return campo.closest(".input-group");
    }

    function limpiarError(campo) {
        const grupo = obtenerGrupo(campo);
        const mensaje = grupo ? grupo.querySelector(".mensaje-campo") : null;

        campo.classList.remove("campo-error");
        if (grupo) {
            grupo.classList.remove("tiene-error");
        }
        if (mensaje) {
            mensaje.remove();
        }
    }

    function marcarError(campo, texto) {
        const grupo = obtenerGrupo(campo);

        campo.classList.add("campo-error");
        if (!grupo) {
            return;
        }

        const mensajeAnterior = grupo.querySelector(".mensaje-campo");

        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        const mensaje = document.createElement("p");
        mensaje.className = "mensaje-campo";
        mensaje.textContent = texto;

        grupo.classList.add("tiene-error");
        grupo.insertBefore(mensaje, campo);
    }

    function validarFormulario() {
        const { nombre, correo, telefono, fecha, personas } = obtenerElementos();
        const campos = [nombre, correo, telefono, fecha, personas];
        const campoVacio = campos.find((campo) => !campo.value.trim());

        campos.forEach(limpiarError);

        if (campoVacio) {
            marcarError(campoVacio, "Este campo es obligatorio.");
            campoVacio.focus();
            return false;
        }

        if (!correo.checkValidity()) {
            marcarError(correo, "Ingresa un correo electrónico válido.");
            correo.focus();
            return false;
        }

        if (Number(personas.value) < 1) {
            marcarError(personas, "El número de personas debe ser mínimo 1.");
            personas.focus();
            return false;
        }

        return true;
    }

    function crearMensajeWhatsApp() {
        const elementos = obtenerElementos();
        const solicitudes = document.getElementById("solicitudes");
        const lineas = [
            "Hola, quiero confirmar mi reserva en Tatacoa Verde.",
            "",
            `Tour: ${elementos.tourTitulo.textContent}`,
            `Ubicación: ${elementos.tourUbicacion.textContent}`,
            `Duración: ${elementos.tourDuracion.textContent}`,
            `Fecha: ${elementos.fecha.value}`,
            `Personas: ${elementos.personas.value}`,
            `Total: ${elementos.resumenTotal.textContent}`,
            "",
            `Nombre: ${elementos.nombre.value.trim()}`,
            `Correo: ${elementos.correo.value.trim()}`,
            `Teléfono: ${elementos.telefono.value.trim()}`
        ];

        if (solicitudes && solicitudes.value.trim()) {
            lineas.push("", `Solicitudes especiales: ${solicitudes.value.trim()}`);
        }

        return lineas.join("\n");
    }

    function abrirWhatsApp() {
        const numeroWhatsApp = "573213046405";
        const mensaje = encodeURIComponent(crearMensajeWhatsApp());

        window.location.href = `https://wa.me/${numeroWhatsApp}?text=${mensaje}`;
    }

    function inicializarEventos() {
        const elementos = obtenerElementos();

        if (!elementos.form) {
            return;
        }

        aplicarTourDesdeUrl();
        configurarFechaMinima();
        actualizarResumen();

        elementos.personas.addEventListener("input", actualizarResumen);

        [elementos.nombre, elementos.correo, elementos.telefono, elementos.fecha, elementos.personas].forEach((campo) => {
            campo.addEventListener("input", () => limpiarError(campo));
        });

        elementos.form.addEventListener("submit", (event) => {
            event.preventDefault();

            if (!validarFormulario()) {
                return;
            }

            elementos.boton.disabled = true;
            elementos.boton.textContent = "Preparando reserva";
            mostrarEstadoReserva("Reserva lista. Te estamos llevando a WhatsApp...");

            setTimeout(() => {
                abrirWhatsApp();
            }, 900);
        });
    }

    document.addEventListener("DOMContentLoaded", inicializarEventos);
})();
