(function () {
    function getSchemaCollection(name) {
        const schema = window.TatacoaSchemaDB || {};
        return Array.isArray(schema[name]) ? schema[name] : [];
    }

    function getStorageCollection(name) {
        return window.AppStorage ? window.AppStorage.getJSON(name, null) : null;
    }

    function setStorageCollection(name, items) {
        if (window.AppStorage) {
            window.AppStorage.setJSON(name, items);
            return;
        }

        localStorage.setItem(name, JSON.stringify(items));
    }

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function createCrudService({ collectionName, endpoint, idField, mockAdapter }) {
        const key = String(collectionName);
        const primaryKey = idField || `id_${key}`;
        const adapter = typeof mockAdapter === 'function' ? mockAdapter : clone;

        function readLocal() {
            const stored = getStorageCollection(key);
            if (Array.isArray(stored) && stored.length > 0) {
                return stored;
            }

            const fallback = getSchemaCollection(key);
            setStorageCollection(key, fallback);
            return fallback;
        }

        async function list() {
            if (window.TatacoaApi && endpoint) {
                return window.TatacoaApi.request(endpoint, { method: 'GET', allowFallback: true }, readLocal());
            }

            return clone(readLocal());
        }

        async function getById(identifier) {
            const items = await list();
            return items.find((item) => String(item[primaryKey]) === String(identifier)) || null;
        }

        async function create(payload) {
            const items = readLocal();
            const nextId = items.length > 0 ? Math.max(...items.map((item) => Number(item[primaryKey]) || 0)) + 1 : 1;
            const record = adapter({ ...payload, [primaryKey]: nextId }, 'create');
            const nextItems = [...items, record];
            setStorageCollection(key, nextItems);
            return record;
        }

        async function update(identifier, payload) {
            const items = readLocal();
            const index = items.findIndex((item) => String(item[primaryKey]) === String(identifier));
            if (index === -1) {
                throw new Error(`No se encontró un registro en ${key} con identificador ${identifier}`);
            }

            const updated = adapter({ ...items[index], ...payload }, 'update');
            items[index] = updated;
            setStorageCollection(key, items);
            return updated;
        }

        async function remove(identifier) {
            const items = readLocal();
            const nextItems = items.filter((item) => String(item[primaryKey]) !== String(identifier));
            setStorageCollection(key, nextItems);
            return true;
        }

        return {
            list,
            getById,
            create,
            update,
            remove
        };
    }

    window.TatacoaResourceService = {
        createCrudService
    };
})();
