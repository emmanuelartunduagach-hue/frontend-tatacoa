async function obtenerUsuarios() {

    try {

        const response = await fetch(
            `${API_URL}/api/usuarios`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        if (!response.ok) {
            throw new Error("No autorizado");
        }

        const usuarios = await response.json();

        return usuarios;

    } catch (error) {

        console.error(error);

        return [];
    }
}