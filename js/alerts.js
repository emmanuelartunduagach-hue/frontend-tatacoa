/*
========================================
ALERTS.JS
========================================
Componente global de notificaciones reutilizables.
Expone showNotification(message, type) y mantiene showAlert como alias.
========================================
*/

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

    window.showNotification = showNotification;
    window.showAlert = showAlert;
})();
