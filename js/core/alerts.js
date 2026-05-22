/* Movido desde js/alerts.js */
(function () {

    const ALERT_ROOT_ID = "global-alert-root";
    const VALID_TYPES = new Set(["success", "error", "warning", "info"]);
    const AUTO_CLOSE_MS = 3500;

    function getAlertHost() {
        const formHost = document.querySelector("form");

        if (formHost) {
            return formHost;
        }

        let globalHost = document.getElementById(ALERT_ROOT_ID);

        if (!globalHost) {
            globalHost = document.createElement("div");
            globalHost.id = ALERT_ROOT_ID;
            document.body.prepend(globalHost);
        }

        return globalHost;
    }

    function removeAlert(alertElement) {
        if (!alertElement || !alertElement.isConnected) {
            return;
        }

        alertElement.classList.remove("alerta--visible");

        window.setTimeout(() => {
            if (alertElement.parentNode) {
                alertElement.parentNode.removeChild(alertElement);
            }
        }, 240);
    }

    function showNotification(message, type = "info") {
        const alertType = VALID_TYPES.has(type) ? type : "info";
        const host = getAlertHost();

        host.querySelectorAll(".alerta").forEach((existingAlert) => {
            existingAlert.remove();
        });

        const alertElement = document.createElement("div");
        alertElement.className = `alerta notification notification--${alertType} ${alertType}`;
        alertElement.setAttribute("role", "status");
        alertElement.setAttribute("aria-live", "polite");
        alertElement.textContent = String(message || "");

        host.prepend(alertElement);

        window.requestAnimationFrame(() => {
            alertElement.classList.add("alerta--visible");
        });

        const timerId = window.setTimeout(() => {
            removeAlert(alertElement);
        }, AUTO_CLOSE_MS);

        alertElement.addEventListener("click", () => {
            window.clearTimeout(timerId);
            removeAlert(alertElement);
        });

        return alertElement;
    }

    function showAlert(message, type = "info") {
        return showNotification(message, type);
    }

    function showConfirm(message, options = {}) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'confirm-overlay';
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');

            const box = document.createElement('div');
            box.className = 'confirm-box';

            const text = document.createElement('p');
            text.className = 'confirm-message';
            text.textContent = String(message || '¿Desea continuar?');

            const actions = document.createElement('div');
            actions.className = 'confirm-actions';

            const btnNo = document.createElement('button');
            btnNo.className = 'btn no-btn';
            btnNo.textContent = options.noText || 'No';

            const btnYes = document.createElement('button');
            btnYes.className = 'btn yes-btn';
            btnYes.textContent = options.yesText || 'Si';

            actions.appendChild(btnNo);
            actions.appendChild(btnYes);
            box.appendChild(text);
            box.appendChild(actions);
            overlay.appendChild(box);

            function cleanup(result) {
                if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
                resolve(Boolean(result));
            }

            btnNo.addEventListener('click', () => cleanup(false));
            btnYes.addEventListener('click', () => cleanup(true));

            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) cleanup(false);
            });

            document.body.appendChild(overlay);
            btnNo.focus();
        });
    }

    window.showNotification = showNotification;
    window.showAlert = showAlert;
    window.showConfirm = showConfirm;
    // Central helper to use the custom modal when available, otherwise fall back to native confirm.
    window.askConfirm = async function(message, options = {}) {
        if (typeof window.showConfirm === 'function') {
            return await window.showConfirm(message, options);
        }
        return Promise.resolve(confirm(String(message || '¿Desea continuar?')));
    };
})();
