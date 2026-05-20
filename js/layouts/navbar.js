/*
========================================
NAVBAR.JS
========================================
Barra superior reutilizable para páginas públicas.
Controla:
- navbar fija/sticky
- reducción suave al hacer scroll
- logo más grande en estado normal
- ocultar texto cuando hay mucho scroll en escritorio
- mantener accesibilidad y navegación limpia
========================================
*/
(function () {
    const SCROLL_THRESHOLD = 30;
    const ICONS_ONLY_THRESHOLD = 30;
    const DESKTOP_MIN_WIDTH = 992;

    function setupNavbar() {
        const navbar = document.querySelector('.navbar');
        if (!navbar || window.__tatacoaNavbarReady) return;

        window.__tatacoaNavbarReady = true;

        const navTexts = navbar.querySelectorAll('.nav-text');
        const logoLink = navbar.querySelector('.logo a');
        const body = document.body;

        function updateBodyPadding() {
            const numericH = Math.round(navbar.offsetHeight || 0);
            const h = `${numericH}px`;
            body.style.paddingTop = h;
            try {
                document.documentElement.style.setProperty('--navbar-height', h);
            } catch (e) {}

            // Also set inline padding-top for reserva-page elements to ensure titles
            // don't get hidden under the fixed navbar in all browsers/contexts.
            try {
                const extra = 12; // spacing below navbar
                const nodes = document.querySelectorAll('.reserva-page');
                nodes.forEach((n) => {
                    n.style.paddingTop = `${numericH + extra}px`;
                });
            } catch (e) {
                // silently ignore
            }
            // Additionally ensure the main title in .reserva-page is not hidden under the navbar
            try {
                const heading = document.querySelector('.reserva-page h1');
                if (heading) {
                    // prefer non-destructive: set scrollMarginTop and a small margin if overlap
                    heading.style.scrollMarginTop = `${numericH + 12}px`;

                    const rect = heading.getBoundingClientRect();
                    const navH = numericH;
                    if (rect.top < navH + 6) {
                        // Add a small top margin so it becomes visible
                        heading.style.marginTop = `${numericH + 8}px`;
                        // If still overlapped, nudge the viewport
                        const newRect = heading.getBoundingClientRect();
                        if (newRect.top < navH) {
                            window.scrollBy({ top: newRect.top - (navH + 8), behavior: 'smooth' });
                        }
                    }
                }
            } catch (e) {}
        }

        function updateNavbarState(evt) {
            let scrollTop = 0;

            if (evt && evt.target && typeof evt.target.scrollTop === 'number' && evt.target !== document && evt.target !== document.documentElement && evt.target !== window) {
                scrollTop = evt.target.scrollTop;
            } else {
                scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
            }

            const canHideText = window.innerWidth >= DESKTOP_MIN_WIDTH;
            const isScrolled = scrollTop > SCROLL_THRESHOLD;
            // Si hay scroll hacia abajo (cualquier cantidad > umbral mínimo), mostrar solo iconos
            const useIconsOnly = canHideText && scrollTop > ICONS_ONLY_THRESHOLD;

            navbar.classList.toggle('navbar--scrolled', isScrolled);
            navbar.classList.toggle('navbar--icons-only', useIconsOnly);

            navTexts.forEach((text) => {
                text.setAttribute('aria-hidden', useIconsOnly ? 'true' : 'false');
            });

            // Ajustar el padding superior del documento según la altura actual de la navbar
            // para evitar que títulos/quienquiera contenido quede oculto debajo.
            try {
                updateBodyPadding();
            } catch (e) {
                // si por alguna razón no está disponible, no interrumpir
            }
        }

        updateBodyPadding();
        updateNavbarState();

        window.addEventListener('scroll', updateNavbarState, { passive: true });
        // Escuchar scrolls en contenedores internos relevantes (p. ej. panel de reserva)
        const extraScrollContainers = document.querySelectorAll('.cards-section, .galeria, .tour-section, .reserva-card, .resumen-card, .reserva-container, .reserva-page');
        extraScrollContainers.forEach((el) => {
            try {
                el.addEventListener('scroll', updateNavbarState, { passive: true });
            } catch (e) {
                // algunos elementos pueden no permitir listeners en ciertos navegadores; silenciar
            }
        });
        // Además, escuchar eventos de rueda y touch dentro de contenedores para detectar scrolls internos
        function containerScrollHandler(e) {
            const container = e.target.closest('.reserva-card, .resumen-card, .reserva-container, .reserva-page, .tour-section, .galeria, .cards-section');
            if (container) {
                // Forzar recalculo usando la posición del documento (si el contenedor no es scrollable)
                updateNavbarState({ target: container });
            } else {
                updateNavbarState();
            }
        }

        document.addEventListener('wheel', containerScrollHandler, { passive: true });
        document.addEventListener('touchmove', containerScrollHandler, { passive: true });
        window.addEventListener('resize', () => {
            updateBodyPadding();
            updateNavbarState();
        });

        if (logoLink) {
            logoLink.setAttribute('href', 'index.html');
            logoLink.setAttribute('aria-label', 'Ir al inicio');
        }
    }

    window.setupNavbar = setupNavbar;

    document.addEventListener('DOMContentLoaded', setupNavbar);
})();
