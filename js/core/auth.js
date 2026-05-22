(function () {

    const API_URL =
        'http://localhost:8080';

    const SESSION_KEY =
        'tatacoa-session';

    async function authenticate(
        email,
        password
    ) {

        try {

            const response = await fetch(
                `${API_URL}/api/usuarios/login`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type':
                            'application/json'
                    },

                    body: JSON.stringify({
                        correo: email,
                        contraseña: password
                    })
                }
            );

            if (!response.ok) {

                throw new Error(
                    'Credenciales incorrectas'
                );
            }

            const data =
                await response.json();

            return data;

        } catch (error) {

            console.error(error);

            throw error;
        }
    }

    function setSession(data) {

        localStorage.setItem(
            SESSION_KEY,
            JSON.stringify(data)
        );
    }

    function getSession() {

        try {

            const raw =
                localStorage.getItem(
                    SESSION_KEY
                );

            return raw
                ? JSON.parse(raw)
                : null;

        } catch (error) {

            return null;
        }
    }

    function clearSession() {

        localStorage.removeItem(
            SESSION_KEY
        );
    }

    function getToken() {

        const session =
            getSession();

        return session?.token || null;
    }

    window.TatacoaAuth = {

        authenticate,

        setSession,

        getSession,

        clearSession,

        getToken
    };

})();