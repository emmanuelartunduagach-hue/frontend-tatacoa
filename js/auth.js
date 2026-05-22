async function login(correo, contraseña) {

    try {

        const response = await fetch(
            `${API_URL}/api/usuarios/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    correo,
                    contraseña
                })
            }
        );

        if (!response.ok) {
            throw new Error("Error login");
        }

        const data = await response.json();

        localStorage.setItem(
            "token",
            data.token
        );

        alert("Login correcto");

        window.location.href =
            "pages/dashboard.html";

    } catch (error) {

        console.error(error);

        alert("Credenciales incorrectas");
    }
}