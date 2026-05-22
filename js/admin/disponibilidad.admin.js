(function(){
    function getId(item){ return item.id_disponibilidad ?? item.id ?? item.idDisponibilidad ?? item.id; }

    async function listItems(){
        if(window.TatacoaAvailabilityService && typeof window.TatacoaAvailabilityService.list === 'function'){
            try{ return await window.TatacoaAvailabilityService.list(); }catch(e){ console.warn('AvailabilityService failed, falling back', e); }
        }
        return Array.isArray(window.TatacoaMockDB?.ui?.disponibilidades) ? window.TatacoaMockDB.ui.disponibilidades : [];
    }

    function format(item){
        return {
            id: getId(item),
            id_tour: item.id_tour ?? item.tour_id ?? null,
            fecha: item.fecha || item.date || '',
            cupos: item.cupos ?? item.cupo ?? 0,
            hora: item.hora || item.time || '',
            inactivo: item.estado === 'inactivo' || item.inactivo === true
        };
    }

    async function renderList(){
        const container = document.querySelector('.availability-list');
        if(!container) return;

        const raw = await listItems();
        const items = raw.map(format);
        container.innerHTML = '';

        if(items.length === 0){ container.innerHTML = '<div class="empty">No hay disponibilidades.</div>'; return; }

        items.forEach(it => {
            const row = document.createElement('div');
            row.className = 'availability-row'+(it.inactivo? ' inactive':'');
            row.innerHTML = `
                <div class="av-left"><strong>${it.fecha}</strong> <small>${it.hora}</small></div>
                <div class="av-right">Cupos: ${it.cupos}</div>
                <div class="av-actions">
                    <a class="edit" href="edit_disponibilidad.html?id=${encodeURIComponent(it.id)}">Editar</a>
                    <button class="delete" data-id="${it.id}">Eliminar</button>
                </div>`;
            container.appendChild(row);
        });

        container.querySelectorAll('button.delete').forEach(b => b.addEventListener('click', async (e)=>{
            const id = b.dataset.id;
            const message = '¿Eliminar disponibilidad?';
            const confirmed = await window.askConfirm(message, { yesText: 'Si', noText: 'No' });
            if(!confirmed) return;
            try{ await window.TatacoaAvailabilityService.remove(id); if(window.showAlert) showAlert('Disponibilidad eliminada','success'); renderList(); }catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible eliminar','error'); }
        }));
    }

    async function initListPage(){ await renderList(); }

    async function initFormPage(){
        const form = document.querySelector('.availability-form');
        if(!form) return;

        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        let editing = false;
        let existing = null;

        try{ const raw = await listItems(); existing = raw.find(r=>String(getId(r))===String(id)); editing = !!existing; }catch(e){}

        if(editing && existing){
            const dateInput = form.querySelector('[name="fecha"]'); if(dateInput) dateInput.value = existing.fecha || '';
            const timeInput = form.querySelector('[name="hora"]'); if(timeInput) timeInput.value = existing.hora || '';
            const cuposInput = form.querySelector('[name="cupos"]'); if(cuposInput) cuposInput.value = existing.cupos || 0;
        }

        form.addEventListener('submit', async (ev)=>{
            ev.preventDefault();
            const date = form.querySelector('[name="fecha"]').value.trim();
            const hora = form.querySelector('[name="hora"]').value.trim();
            const cupos = Number(form.querySelector('[name="cupos"]').value) || 0;

            if(!date){ if(window.showAlert) return showAlert('Fecha requerida','error'); return; }

            const payload = { fecha: date, hora: hora, cupos: cupos, estado: 'activo' };

            try{
                if(editing && existing){ await window.TatacoaAvailabilityService.update(getId(existing), payload); if(window.showAlert) showAlert('Disponibilidad actualizada','success'); }
                else{ await window.TatacoaAvailabilityService.create(payload); if(window.showAlert) showAlert('Disponibilidad creada','success'); }
                window.location.href = 'disponibilidad.html';
            }catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible guardar','error'); }
        });
    }

    document.addEventListener('DOMContentLoaded', ()=>{
        if(document.querySelector('.availability-list')) initListPage();
        if(document.querySelector('.availability-form')) initFormPage();
    });
})();
