(function(){
    function getId(it){ return it.id_opcion_tour ?? it.id ?? it.idOpcion ?? it.id; }

    async function listItems(){
        if(window.TatacoaOptionTourService && typeof window.TatacoaOptionTourService.list === 'function'){
            try{ return await window.TatacoaOptionTourService.list(); }catch(e){ console.warn('OptionTourService failed', e); }
        }
        return Array.isArray(window.TatacoaMockDB?.ui?.opcion_tour) ? window.TatacoaMockDB.ui.opcion_tour : [];
    }

    function format(it){
        return {
            id: getId(it),
            id_tour: it.id_tour ?? null,
            nombre: it.nombre || it.tipo || 'Estándar',
            precio: Number(it.precio) || 0,
            cupos: it.cupos ?? 0,
            inactivo: it.estado === 'inactivo' || it.inactivo === true
        };
    }

    async function renderList(){
        const container = document.querySelector('.prices-list');
        if(!container) return;
        const raw = await listItems();
        const items = raw.map(format);
        container.innerHTML = '';
        if(items.length === 0){ container.innerHTML = '<div class="empty">No hay opciones de precio.</div>'; return; }

        items.forEach(it => {
            const card = document.createElement('div');
            card.className = 'price-card'+(it.inactivo? ' inactive':'');
            card.innerHTML = `
                <div class="price-info"><h4>${it.nombre}</h4><div class="price-value">$ ${it.precio}</div><div class="price-cap">Cupos: ${it.cupos}</div></div>
                <div class="price-actions"><a href="edit_precio.html?id=${encodeURIComponent(it.id)}">Editar</a> <button data-id="${it.id}" class="delete">Eliminar</button></div>`;
            container.appendChild(card);
        });

        container.querySelectorAll('button.delete').forEach(b=> b.addEventListener('click', async ()=>{
            const id = b.dataset.id;
            const message = '¿Eliminar esta opción de precio?';
            const confirmed = await window.askConfirm(message, { yesText: 'Si', noText: 'No' });
            if(!confirmed) return;
            try{ await window.TatacoaOptionTourService.remove(id); if(window.showAlert) showAlert('Opción eliminada','success'); renderList(); }
            catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible eliminar','error'); }
        }));
    }

    async function initListPage(){ await renderList(); }

    async function initFormPage(){
        const form = document.querySelector('.price-form'); if(!form) return;
        const params = new URLSearchParams(window.location.search); const id = params.get('id');
        let editing=false; let existing=null;
        try{ const raw = await listItems(); existing = raw.find(r => String(getId(r))===String(id)); editing = !!existing; }catch(e){}

        if(editing && existing){ form.querySelector('[name="nombre"]').value = existing.nombre || ''; form.querySelector('[name="precio"]').value = existing.precio || 0; form.querySelector('[name="cupos"]').value = existing.cupos || 0; }

        form.addEventListener('submit', async (ev)=>{
            ev.preventDefault();
            const nombre = form.querySelector('[name="nombre"]').value.trim();
            const precio = Number(form.querySelector('[name="precio"]').value) || 0;
            const cupos = Number(form.querySelector('[name="cupos"]').value) || 0;
            if(!nombre){ if(window.showAlert) return showAlert('Nombre requerido','error'); return; }
            const payload = { nombre, precio, cupos, estado: 'activo' };
            try{
                if(editing && existing){ await window.TatacoaOptionTourService.update(getId(existing), payload); if(window.showAlert) showAlert('Opción actualizada','success'); }
                else{ await window.TatacoaOptionTourService.create(payload); if(window.showAlert) showAlert('Opción creada','success'); }
                window.location.href = 'precios.html';
            }catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible guardar','error'); }
        });
    }

    document.addEventListener('DOMContentLoaded', ()=>{
        if(document.querySelector('.prices-list')) initListPage();
        if(document.querySelector('.price-form')) initFormPage();
    });
})();
