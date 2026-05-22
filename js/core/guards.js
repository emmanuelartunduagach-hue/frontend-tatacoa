(function () {
    function redirectIfMissingAuth(allowedRoles = []) {
        let session = window.TatacoaAuth ? window.TatacoaAuth.getSession() : null;

        if (!session) {
            try {
                const raw = localStorage.getItem('tatacoa-session');
                session = raw ? JSON.parse(raw) : null;
            } catch (error) {
                session = null;
            }
        }

        if (!session) {
            window.location.href = '../login.html';
            return false;
        }

        if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
            const auth = window.TatacoaAuth;
            window.location.href = auth ? auth.getRoute(session.role) : (session.role === 'cliente' ? '../index.html' : `../${session.role}/dashboard.html`);
            return false;
        }

        return true;
    }

    window.TatacoaGuards = {
        redirectIfMissingAuth
    };
})();
