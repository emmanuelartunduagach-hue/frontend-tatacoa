(function () {
    const Storage = {
        createId(prefix) {
            return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        },

        clone(data) {
            return JSON.parse(JSON.stringify(data));
        },

        ensureIds(items, prefix) {
            return items.map((item) => ({
                ...item,
                id: item.id || this.createId(prefix)
            }));
        },

        loadCollection(key, defaults, prefix) {
            try {
                const saved = JSON.parse(localStorage.getItem(key));
                const source = saved && saved.length > 0 ? saved : this.clone(defaults);
                const withIds = this.ensureIds(source, prefix);

                localStorage.setItem(key, JSON.stringify(withIds));
                return withIds;
            } catch (error) {
                const withIds = this.ensureIds(this.clone(defaults), prefix);
                localStorage.setItem(key, JSON.stringify(withIds));
                return withIds;
            }
        },

        saveCollection(key, items) {
            localStorage.setItem(key, JSON.stringify(items));
        },

        findIndex(items, identifier) {
            const byId = items.findIndex((item) => item.id === identifier);

            if (byId !== -1) {
                return byId;
            }

            const numericIndex = Number(identifier);
            return Number.isInteger(numericIndex) ? numericIndex : -1;
        },

        getJSON(key, fallback = null) {
            try {
                const raw = localStorage.getItem(key);
                return raw ? JSON.parse(raw) : fallback;
            } catch (error) {
                return fallback;
            }
        },

        setJSON(key, value) {
            localStorage.setItem(key, JSON.stringify(value));
        },

        remove(key) {
            localStorage.removeItem(key);
        }
    };

    window.AppStorage = Storage;
})();
