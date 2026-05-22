(function () {
    const SESSION_KEY = 'tatacoa-session';
    const USERS = [
        {
            email: 'superadmin@tatacoa.com',
            password: 'superadmin123',
            role: 'superadmin',
            name: 'Carlos Administrador'
        },
        {
            email: 'admin@tatacoa.com',
            password: 'admin123',
            role: 'admin',
            name: 'María Administradora'
        },
        {
            email: 'guia@tatacoa.com',
            password: 'guia123',
            role: 'guia',
            name: 'Luis Guía'
        }
    ];

    const ROUTES_BY_ROLE = {
        superadmin: 'superadmin/dashboard.html',
        admin: 'admin/dashboard.html',
        guia: 'guia/dashboard.html'
    };

    function getStorage() {
        return window.TatacoaStorage || null;
    }

    function authenticate(email, password) {
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const normalizedPassword = String(password || '').trim();
        return USERS.find((user) => user.email === normalizedEmail && user.password === normalizedPassword) || null;
    }

    function getSession() {
        const storage = getStorage();
        if (storage) {
            return storage.getJSON(SESSION_KEY, null);
        }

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

        const storage = getStorage();
        if (storage) {
            storage.setJSON(SESSION_KEY, session);
            return session;
        }

        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
    }

    function clearSession() {
        const storage = getStorage();
        if (storage) {
            storage.remove(SESSION_KEY);
            return;
        }

        localStorage.removeItem(SESSION_KEY);
    }

    function getDashboardRoute(role) {
        return ROUTES_BY_ROLE[role] || 'index.html';
    }

    window.TatacoaAuth = {
        authenticate,
        getSession,
        setSession,
        clearSession,
        getDashboardRoute,
        routesByRole: ROUTES_BY_ROLE
    };
})();
