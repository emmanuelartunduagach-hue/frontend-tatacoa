const API_URL = "http://localhost:8080";

(function () {
  const SESSION_KEY = "tatacoa-session";

  const ROUTES = {
    superadmin: "superadmin/dashboard.html",

    admin: "admin/dashboard.html",

    guia: "guia/dashboard.html",
  };

  async function authenticate(email, password) {
    const response = await fetch(`${API_URL}/api/usuarios/login`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        correo: email,
        contraseña: password,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    const session = {
      email: email,

      role: "superadmin",

      token: data.token,

      startedAt: new Date().toISOString(),
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return session;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);

      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getRoute(role) {
    return ROUTES[role] || "index.html";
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

    clearSession,

    getRoute,

    hasRole,
  };
})();
