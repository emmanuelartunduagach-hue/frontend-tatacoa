(function () {

    function redirectIfMissingAuth() {

        let session = null;

        try {

            const raw =
                localStorage.getItem(
                    'tatacoa-session'
                );

            session = raw
                ? JSON.parse(raw)
                : null;

        } catch (error) {

            session = null;
        }

        // No existe sesión
        if (
            !session ||
            !session.token
        ) {

            window.location.href =
                '../login.html';

            return false;
        }

        return true;
    }

    window.TatacoaGuards = {

        redirectIfMissingAuth
    };

})();