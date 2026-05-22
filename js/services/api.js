(function () {
    let baseUrl = '';

    function setBaseUrl(nextBaseUrl) {
        baseUrl = String(nextBaseUrl || '').trim().replace(/\/$/, '');
    }

    function buildUrl(path) {
        const normalizedPath = String(path || '').trim().replace(/^\//, '');
        return baseUrl ? `${baseUrl}/${normalizedPath}` : normalizedPath;
    }

    async function fetchJson(path, options = {}) {
        try {
            const response = await fetch(buildUrl(path), {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    ...(options.headers || {})
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            throw new Error(error.message || 'No fue posible completar la solicitud.');
        }
    }

    function asyncMock(result, delay = 250) {
        return new Promise((resolve) => {
            window.setTimeout(() => resolve(JSON.parse(JSON.stringify(result))), delay);
        });
    }

    async function request(path, options = {}, fallbackValue = null) {
        if (baseUrl) {
            try {
                return await fetchJson(path, options);
            } catch (error) {
                if (!options.allowFallback) {
                    throw error;
                }
            }
        }

        return asyncMock(fallbackValue);
    }

    window.TatacoaApi = {
        fetchJson,
        asyncMock
        ,
        request,
        setBaseUrl,
        buildUrl
    };
})();
