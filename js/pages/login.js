(function () {

    const form =
        document.querySelector("form");

    const email =
        document.querySelector(
            'input[type="email"]'
        );

    const password =
        document.querySelector(
            'input[type="password"]'
        );

    const eyeIcon =
        document.querySelector(".fa-eye");

    if (
        !form ||
        !email ||
        !password ||
        !eyeIcon
    ) {
        return;
    }

    function showMessage(texto, tipo) {

        if (
            typeof window.showAlert ===
            "function"
        ) {

            window.showAlert(texto, tipo);

            return;
        }

        const alertaExistente =
            document.querySelector(
                ".alerta"
            );

        if (alertaExistente) {

            alertaExistente.remove();
        }

        const alerta =
            document.createElement("div");

        alerta.classList.add("alerta");

        alerta.classList.add(
            tipo === "success"
                ? "success"
                : "error"
        );

        alerta.textContent = texto;

        form.prepend(alerta);

        window.setTimeout(() => {

            alerta.remove();

        }, 3000);
    }

    function getAuth() {

        return window.TatacoaAuth || null;
    }

    eyeIcon.addEventListener("click", () => {

        if (password.type === "password") {

            password.type = "text";

            eyeIcon.classList.remove(
                "fa-eye"
            );

            eyeIcon.classList.add(
                "fa-eye-slash"
            );

        } else {

            password.type = "password";

            eyeIcon.classList.remove(
                "fa-eye-slash"
            );

            eyeIcon.classList.add(
                "fa-eye"
            );
        }
    });

    form.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const correo =
                email.value
                    .trim()
                    .toLowerCase();

            const clave =
                password.value.trim();

            if (!correo || !clave) {

                showMessage(
                    "Todos los campos son obligatorios",
                    "error"
                );

                return;
            }

            try {

                const auth =
                    getAuth();

                const data =
                    await auth.authenticate(
                        correo,
                        clave
                    );

                auth.setSession(data);

                showMessage(
                    "Inicio de sesión exitoso",
                    "success"
                );

                window.setTimeout(() => {

                    window.location.href =
                        "admin/dashboard.html";

                }, 1200);

            } catch (error) {

                showMessage(
                    "Correo o contraseña incorrectos",
                    "error"
                );
            }
        }
    );

})();