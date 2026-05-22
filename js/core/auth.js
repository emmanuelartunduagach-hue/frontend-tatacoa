(function () {
    const SESSION_KEY = 'tatacoa-session';
    const USERS = [
        { email: 'superadmin@tatacoa.com', password: 'superadmin123', role: 'superadmin', name: 'Carlos Administrador' },
        { email: 'admin@tatacoa.com', password: 'admin123', role: 'admin', name: 'María Administradora' },
        { email: 'guia@tatacoa.com', password: 'guia123', role: 'guia', name: 'Luis Guía' }
    ];

    const ROUTES = {
        superadmin: 'superadmin/dashboard.html',
        admin: 'admin/dashboard.html',
        guia: 'guia/dashboard.html'
    };

    function authenticate(email, password) {
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const normalizedPassword = String(password || '').trim();
        return USERS.find((user) => user.email === normalizedEmail && user.password === normalizedPassword) || null;
    }

    function getSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    function setSession(user) {
        const session = {
            email: user.email,
            role: user.role,
            name: user.name,
            startedAt: new Date().toISOString()
        };

        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
    }

    function getRoute(role) {
        return ROUTES[role] || 'index.html';
    }

    function hasRole(session, roles) {
        if (!session || !session.role) {
            return false;
        }

        return roles.includes(session.role);
    }

    window.TatacoaAuth = {
        authenticate,
        getSession,
        setSession,
        clearSession,
        getRoute,
        hasRole,
        routes: ROUTES,
        users: USERS
    };
})();
