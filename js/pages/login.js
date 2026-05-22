(function () {

    const form = document.querySelector("form");
    const email = document.querySelector('input[type="email"]');
    const password = document.querySelector('input[type="password"]');
    const eyeIcon = document.querySelector(".fa-eye");

    if (!form || !email || !password || !eyeIcon) {
        return;
    }

    function showMessage(texto, tipo) {
        if (typeof window.showAlert === "function") {
            window.showAlert(texto, tipo);
            return;
        }

        const alertaExistente = document.querySelector(".alerta");
        if (alertaExistente) {
            alertaExistente.remove();
        }

        const alerta = document.createElement("div");
        alerta.classList.add("alerta");
        alerta.classList.add(tipo === "success" ? "success" : "error");
        alerta.textContent = texto;
        form.prepend(alerta);

        window.setTimeout(() => {
            alerta.remove();
        }, 3000);
    }

    function getAuth() {
        return window.TatacoaAuth || null;
    }

    function getDashboardForRole(role) {
        const auth = getAuth();
        if (auth) {
            return auth.getRoute(role);
        }

        const fallbackRoutes = {
            superadmin: "superadmin/dashboard.html",
            admin: "admin/dashboard.html",
            guia: "guia/dashboard.html"
        };

        return fallbackRoutes[role] || "index.html";
    }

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

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const correo = email.value.trim().toLowerCase();
        const clave = password.value.trim();

        if (!correo || !clave) {
            showMessage("Todos los campos son obligatorios", "error");
            return;
        }

        const auth = getAuth();
        const user = auth ? auth.authenticate(correo, clave) : null;

        if (!user) {
            showMessage("Correo o contraseña incorrectos", "error");
            return;
        }

        if (auth) {
            auth.setSession(user);
        } else {
            localStorage.setItem("tatacoa-session", JSON.stringify({
                email: user.email,
                role: user.role,
                name: user.name,
                startedAt: new Date().toISOString()
            }));
        }
        showMessage("Inicio de sesión exitoso", "success");

        window.setTimeout(() => {
            window.location.href = getDashboardForRole(user.role);
        }, 1200);
    });
})();
