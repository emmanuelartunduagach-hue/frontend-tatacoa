(function () {
    const sidebar = document.querySelector(".sidebar");
    const mainContent = document.querySelector(".main-content");
    const toggleSidebarButton = document.getElementById("toggleSidebar");
    const logoutLinks = document.querySelectorAll('.logout a');
    const userName = document.querySelector('.user-text h3');
    const userRole = document.querySelector('.user-text span');
    const userAvatar = document.querySelector('.user-info .avatar');

    function formatRole(role) {
        if (role === 'superadmin') return 'Superadmin';
        if (role === 'admin') return 'Administrador';
        if (role === 'guia') return 'Guía';
        return 'Usuario';
    }

    function readFallbackSession() {
        try {
            const raw = localStorage.getItem('tatacoa-session');
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    const auth = window.TatacoaAuth || null;
    const session = auth ? auth.getSession() : readFallbackSession();

    if (session) {
        if (userName && session.name) {
            userName.textContent = session.name;
        }
        if (userRole) {
            userRole.textContent = formatRole(session.role);
        }
        if (userAvatar && session.name) {
            userAvatar.textContent = session.name.trim().charAt(0).toUpperCase();
        }
    }

    if (toggleSidebarButton && sidebar) {
        toggleSidebarButton.addEventListener("click", () => {
            sidebar.classList.toggle("collapsed");

            if (mainContent) {
                mainContent.classList.toggle("expanded");
            }
        });
    }

    logoutLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (auth) {
                auth.clearSession();
            } else {
                localStorage.removeItem('tatacoa-session');
            }
        });
    });
})();
