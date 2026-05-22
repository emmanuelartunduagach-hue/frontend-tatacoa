/* Copiado desde js/reservas.js (movido a js/pages) */
const modal = document.getElementById("modalReserva");

const closeBtn = document.getElementById("cerrarModal");

const modalEditar = document.getElementById("modalEditar");

const abrirEditar = document.getElementById("abrirEditar");

const cerrarEditar = document.getElementById("cerrarEditar");

const cancelarEditar = document.getElementById("cancelarEditar");

function openModal(){
    modal.classList.add("active");
}

function closeModal(){
    modal.classList.remove("active");
}

closeBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
    if(e.target === modal){
        closeModal();
    }
});

abrirEditar.addEventListener("click", () => {
    modalEditar.classList.add("active");
});

cerrarEditar.addEventListener("click", () => {
    modalEditar.classList.remove("active");
});

cancelarEditar.addEventListener("click", () => {
    modalEditar.classList.remove("active");
});

modalEditar.addEventListener("click", (e) => {
    if(e.target === modalEditar){
        modalEditar.classList.remove("active");
    }
});

function guardarCambios(){
    const cliente = document.getElementById("editCliente").value;
    const telefono = document.getElementById("editTelefono").value;
    const personas = document.getElementById("editPersonas").value;
    const monto = document.getElementById("editMonto").value;

    document.getElementById("cardCliente").innerText = cliente;
    document.getElementById("cardTelefono").innerText = telefono;
    document.getElementById("cardPersonas").innerText = personas;
    document.getElementById("cardMonto").innerText = "$" + Number(monto).toLocaleString();

    document.getElementById("reservaCliente").innerText = cliente;
    document.getElementById("reservaPersonas").innerHTML = `<i class="fa-solid fa-user-group"></i> ${personas} personas`;
    document.getElementById("reservaMonto").innerText = "$" + Number(monto).toLocaleString();
    document.getElementById("reservaTelefono").innerText = telefono;

    modalEditar.classList.remove("active");
}

function cambiarEstado(nuevoEstado){
    const estadoModal = document.getElementById("cardEstado");
    const estadoReserva = document.querySelector(".reserva-estado");

    estadoModal.innerText = nuevoEstado;
    estadoReserva.innerText = nuevoEstado;

    estadoModal.className = "status";
    estadoReserva.className = "status reserva-estado";

    if(nuevoEstado === "Confirmada"){
        estadoModal.classList.add("confirmed");
        estadoReserva.classList.add("confirmed");
    }

    if(nuevoEstado === "Completada"){
        estadoModal.classList.add("completed");
        estadoReserva.classList.add("completed");
    }

    if(nuevoEstado === "Pendiente"){
        estadoModal.classList.add("pending");
        estadoReserva.classList.add("pending");
    }

    if(nuevoEstado === "Cancelada"){
        estadoModal.classList.add("cancelled");
        estadoReserva.classList.add("cancelled");
    }

    actualizarContadores();

    const btnWhatsapp = document.getElementById("btnWhatsapp");

    if(nuevoEstado === "Confirmada"){
        btnWhatsapp.style.display = "flex";
    }else{
        btnWhatsapp.style.display = "none";
    }
}

function actualizarContadores(){
    const estados = document.querySelectorAll(".reserva-estado");

    let pendientes = 0;
    let confirmadas = 0;
    let completadas = 0;
    let canceladas = 0;

    estados.forEach((estado) => {
        const texto = estado.innerText.trim();
        if(texto === "Pendiente") pendientes++;
        else if(texto === "Confirmada") confirmadas++;
        else if(texto === "Completada") completadas++;
        else if(texto === "Cancelada") canceladas++;
    });

    document.getElementById("countPendientes").innerText = pendientes;
    document.getElementById("countConfirmadas").innerText = confirmadas;
    document.getElementById("countCompletadas").innerText = completadas;
    document.getElementById("countCanceladas").innerText = canceladas;
}

window.addEventListener("DOMContentLoaded", () => {
    actualizarContadores();

    const estadoActual = document.querySelector(".reserva-estado").innerText.trim();
    const btnWhatsapp = document.getElementById("btnWhatsapp");

    if(estadoActual === "Confirmada"){
        btnWhatsapp.style.display = "flex";
    }else{
        btnWhatsapp.style.display = "none";
    }
});
