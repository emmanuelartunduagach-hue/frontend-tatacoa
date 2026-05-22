(function () {
    function slugify(valor) {
        return String(valor || "").toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    }

    function getId(guide) {
        return guide.id_guia ?? guide.id ?? guide.id_cli ?? guide.id;
    }

    async function listGuides() {
        if (window.TatacoaGuideService && typeof window.TatacoaGuideService.list === 'function') {
            try {
                return await window.TatacoaGuideService.list();
            } catch (e) {
                console.warn('GuideService list failed, falling back to mock', e);
            }
        }

        return Array.isArray(window.TatacoaMockDB?.ui?.guides) ? window.TatacoaMockDB.ui.guides : [];
    }

    function formatGuide(guide) {
        return {
            id: getId(guide),
            nombre: guide.nombre || guide.nombre || guide.nombre || '',
            telefono: guide.telefono || guide.telefono || '',
            especialidad: guide.especialidad || guide.especialidad || '',
            idiomas: Array.isArray(guide.idiomas) ? guide.idiomas : (String(guide.idiomas || '')).split(',').map(s => s.trim()).filter(Boolean),
            tours: guide.tours || [] ,
            inactivo: guide.estado === 'inactivo' || guide.inactivo === true || guide.inactivo === 1
        };
    }

    async function renderList() {
        const container = document.querySelector('.guides-list');
        if (!container) return;

        const raw = await listGuides();
        const guides = raw.map(formatGuide);

        container.innerHTML = '';

        if (guides.length === 0) {
            container.innerHTML = '<div class="guides-empty">No hay guías registrados.</div>';
            return;
        }

        guides.forEach(guide => {
            const card = document.createElement('div');
            card.className = `guide-profile-card ${guide.inactivo ? 'inactive-guide' : ''}`;

            const initials = (guide.nombre || 'G').split(' ').map(p => p[0]).slice(0,1).join('').toUpperCase();

            card.innerHTML = `
                <div class="guide-profile-left">
                    <div class="guide-avatar">${initials}</div>
                    <div class="guide-info">
                        <div class="guide-title-row"><h3>${guide.nombre}</h3>${guide.inactivo?'<span class="inactive-label">Inactivo</span>':''}</div>
                        <p class="guide-specialty">${guide.especialidad}</p>
                        <div class="guide-contact">
                            <span><i class="fa-regular fa-envelope"></i> ${guide.nombre.toLowerCase().replace(/\s+/g,'.')}@tatacoa.com</span>
                            <span><i class="fa-solid fa-phone"></i> ${guide.telefono}</span>
                            <span><i class="fa-solid fa-globe"></i> ${guide.idiomas.join(', ')}</span>
                        </div>
                        <div class="guide-tours"><h4>Tours Asignados:</h4><div class="tour-tags">${(guide.tours||[]).map(t=>`<span>${t}</span>`).join('')||'<span>Sin tours asignados</span>'}</div></div>
                    </div>
                </div>
                <div class="guide-actions">
                    <button class="view-btn" data-action="toggle" data-id="${getId(guide)}" title="${guide.inactivo? 'Activar guía' : 'Desactivar guía'}"><i class="fa-regular ${guide.inactivo? 'fa-eye' : 'fa-eye-slash'}"></i></button>
                    <a href="editar_guia.html?id=${encodeURIComponent(getId(guide))}" class="edit-btn" title="Editar guía"><i class="fa-regular fa-pen-to-square"></i></a>
                    <button class="delete-btn" data-action="delete" data-id="${getId(guide)}" title="Eliminar guía"><i class="fa-regular fa-trash-can"></i></button>
                </div>`;

            container.appendChild(card);
        });

        container.querySelectorAll('button[data-action="toggle"]').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = btn.dataset.id;
                try {
                    const rawList = await listGuides();
                    const found = rawList.find(r => String(getId(r)) === String(id));
                    if (!found) throw new Error('No encontrado');
                    const updated = { ...(found), inactivo: !((found.inactivo === true) || (found.estado === 'inactivo')) };
                    await window.TatacoaGuideService.update(getId(found), updated);
                    if (window.showAlert) showAlert('Estado actualizado', 'success');
                    renderList();
                } catch (err) {
                    console.error(err);
                    if (window.showAlert) showAlert('No fue posible actualizar el guía', 'error');
                }
            });
        });

        container.querySelectorAll('button[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                const message = '¿Eliminar este guía?';
                const confirmed = await window.askConfirm(message, { yesText: 'Si', noText: 'No' });
                if (!confirmed) return;
                try {
                    await window.TatacoaGuideService.remove(id);
                    if (window.showAlert) showAlert('Guía eliminado', 'success');
                    renderList();
                } catch (err) {
                    console.error(err);
                    if (window.showAlert) showAlert('No fue posible eliminar el guía', 'error');
                }
            });
        });
    }

    async function initListPage() {
        await renderList();
        const search = document.querySelector('.guides-search input') || document.querySelector('.guides-search');
        if (search && search.addEventListener) search.addEventListener('input', renderList);
    }

    async function initFormPage() {
        const form = document.querySelector('.edit-guide-form');
        if (!form) return;

        const params = new URLSearchParams(window.location.search);
        const id = params.get('id') || params.get('edit') || null;
        let editing = false;
        let existing = null;

        try {
            const raw = await listGuides();
            existing = raw.find(r => String(getId(r)) === String(id));
            editing = !!existing;
        } catch (e) {
            // ignore
        }

        // populate if editing
        if (editing && existing) {
            // map fields if present
            const inputs = form.querySelectorAll('input');
            if (inputs[0]) inputs[0].value = existing.nombre || '';
            if (inputs[1]) inputs[1].value = (existing.email) || '';
            const pwd = form.querySelector('#password'); if (pwd) pwd.value = existing.password || '';
            if (inputs[3]) inputs[3].value = existing.telefono || '';
            if (inputs[4]) inputs[4].value = existing.especialidad || '';
            // toggle tags and tour boxes
            const tags = form.querySelectorAll('.language-tags .tag');
            tags.forEach(tag => tag.classList.toggle('active', (existing.idiomas || []).includes(tag.textContent.trim())));
            const tourBoxes = form.querySelectorAll('.tour-box');
            tourBoxes.forEach(box => {
                const title = box.querySelector('h4')?.textContent?.trim();
                if (title && (existing.tours || []).includes(title)) box.classList.add('active-tour');
            });
        }

        form.addEventListener('submit', async (ev) => {
            ev.preventDefault();

            const inputs = form.querySelectorAll('input');
            const name = inputs[0]?.value.trim();
            const email = inputs[1]?.value.trim();
            const password = (form.querySelector('#password')?.value) || '';
            const phone = inputs[3]?.value.trim();
            const specialty = inputs[4]?.value.trim();
            const idiomas = Array.from(form.querySelectorAll('.language-tags .tag.active')).map(t=>t.textContent.trim());
            const tours = Array.from(form.querySelectorAll('.tour-box.active-tour')).map(b=>b.querySelector('h4')?.textContent.trim()).filter(Boolean);

            if (!name || !email) {
                if (window.showAlert) return showAlert('Completa los campos obligatorios', 'error');
                return alert('Completa los campos obligatorios');
            }

            const payload = {
                nombre: name,
                correo: email,
                password: password,
                telefono: phone,
                especialidad: specialty,
                idiomas: idiomas.join(', '),
                tours,
                estado: 'activo'
            };

            try {
                if (editing && existing) {
                    await window.TatacoaGuideService.update(getId(existing), payload);
                    if (window.showAlert) showAlert('Guía actualizado', 'success');
                } else {
                    await window.TatacoaGuideService.create(payload);
                    if (window.showAlert) showAlert('Guía creado', 'success');
                }
                window.location.href = 'guias.html';
            } catch (err) {
                console.error(err);
                if (window.showAlert) showAlert('No fue posible guardar el guía', 'error');
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        // decide which page we're on
        if (document.querySelector('.guides-list')) {
            initListPage();
        }

        if (document.querySelector('.edit-guide-form')) {
            initFormPage();
        }
    });

})();
