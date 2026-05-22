const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async (e) => {

            e.preventDefault();

            const correo =
                document.getElementById("correo").value;

            const contraseña =
                document.getElementById("contraseña").value;

            await login(correo, contraseña);
        }
    );
}

async function cargarUsuarios() {

    const contenedor =
        document.getElementById("usuarios");

    if (!contenedor) return;

    const usuarios =
        await obtenerUsuarios();

    contenedor.innerHTML = "";

    usuarios.forEach(usuario => {

        contenedor.innerHTML += `
            <div class="usuario-card">

                <h3>${usuario.nombre}</h3>

                <p>${usuario.correo}</p>

                <p>${usuario.rol}</p>

            </div>
        `;
    });
}

cargarUsuarios();