const form = document.querySelector("form");

const email = document.querySelector('input[type="email"]');

const password = document.querySelector('input[type="password"]');

const eyeIcon = document.querySelector(".fa-eye");

/* MOSTRAR / OCULTAR CONTRASEÑA */

eyeIcon.addEventListener("click", () => {
  if (password.type === "password") {
    password.type = "text";

    eyeIcon.classList.remove("fa-eye");

    eyeIcon.classList.add("fa-eye-slash");
  } else {
    password.type = "password";

    eyeIcon.classList.remove("fa-eye-slash");

    eyeIcon.classList.add("fa-eye");
  }
});

/* LOGIN */

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const correo = email.value.trim();

  const clave = password.value.trim();

  /* VALIDAR CAMPOS */

  if (correo === "" || clave === "") {
    mostrarMensaje("Todos los campos son obligatorios", "error");

    return;
  }

  try {
    const auth = window.TatacoaAuth;

    const user = await auth.authenticate(correo, clave);

    if (!user) {
      mostrarMensaje("Correo o contraseña incorrectos", "error");

      return;
    }

    mostrarMensaje("Inicio de sesión exitoso", "success");

    setTimeout(() => {
      window.location.href = auth.getRoute(user.role);
    }, 1500);
  } catch (error) {
    console.error(error);

    mostrarMensaje("Error al iniciar sesión", "error");
  }
});

/* FUNCION MENSAJES */

function mostrarMensaje(texto, tipo) {
  const alertaExistente = document.querySelector(".alerta");

  if (alertaExistente) {
    alertaExistente.remove();
  }

  const alerta = document.createElement("div");

  alerta.classList.add("alerta");

  if (tipo === "success") {
    alerta.classList.add("success");
  } else {
    alerta.classList.add("error");
  }

  alerta.textContent = texto;

  form.prepend(alerta);

  setTimeout(() => {
    alerta.remove();
  }, 3000);
}
