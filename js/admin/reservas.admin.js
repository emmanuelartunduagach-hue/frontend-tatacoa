(function(){
    function getId(r){ return r.id_reserva ?? r.id ?? r.idReserva ?? r.id; }

    async function listItems(){
        if(window.TatacoaReservationService && typeof window.TatacoaReservationService.list === 'function'){
            try{ return await window.TatacoaReservationService.list(); }catch(e){ console.warn('ReservationService failed', e); }
        }
        return Array.isArray(window.TatacoaMockDB?.ui?.reserva) ? window.TatacoaMockDB.ui.reserva : Array.isArray(window.TatacoaMockDB?.ui?.reservas) ? window.TatacoaMockDB.ui.reservas : [];
    }

    function format(r){
        return {
            id: getId(r),
            id_tour: r.id_tour ?? r.tour_id ?? null,
            cliente: r.cliente ?? r.nombre_cliente ?? r.nombre ?? 'Cliente',
            fecha_reserva: r.fecha_reserva || r.fecha || '',
            personas: r.personas ?? r.cantidad_personas ?? 1,
            monto: Number(r.monto) || Number(r.total) || 0,
            estado: r.estado || 'pendiente'
        };
    }

    async function renderList(){
        const container = document.querySelector('.reservations-list');
        if(!container) return;
        const raw = await listItems();
        const items = raw.map(format);
        container.innerHTML = '';
        if(items.length === 0){ container.innerHTML = '<div class="empty">No hay reservas.</div>'; return; }

        items.forEach(it => {
            const row = document.createElement('div');
            row.className = 'reservation-row';
            row.innerHTML = `
                <div class="res-left"><strong>${it.cliente}</strong><div class="meta">Tour: ${it.id_tour || '-'} · ${it.fecha_reserva}</div></div>
                <div class="res-center">Personas: ${it.personas}</div>
                <div class="res-right">$ ${it.monto.toFixed(2)} <span class="status">${it.estado}</span></div>
                <div class="res-actions">
                    <button class="confirm" data-id="${it.id}">Confirmar</button>
                    <button class="cancel" data-id="${it.id}">Cancelar</button>
                    <button class="delete" data-id="${it.id}">Eliminar</button>
                </div>`;
            container.appendChild(row);
        });

        container.querySelectorAll('button.confirm').forEach(b=> b.addEventListener('click', async ()=>{
            const id = b.dataset.id; try{ const raw = await listItems(); const found = raw.find(r=>String(getId(r))===String(id)); if(!found) throw new Error('no encontrado'); const updated = {...found, estado: 'confirmada'}; await window.TatacoaReservationService.update(getId(found), updated); if(window.showAlert) showAlert('Reserva confirmada','success'); renderList(); }catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible confirmar','error'); }
        }));

        container.querySelectorAll('button.cancel').forEach(b=> b.addEventListener('click', async ()=>{
            const id = b.dataset.id; try{ const raw = await listItems(); const found = raw.find(r=>String(getId(r))===String(id)); if(!found) throw new Error('no encontrado'); const updated = {...found, estado: 'cancelada'}; await window.TatacoaReservationService.update(getId(found), updated); if(window.showAlert) showAlert('Reserva cancelada','success'); renderList(); }catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible cancelar','error'); }
        }));

        container.querySelectorAll('button.delete').forEach(b=> b.addEventListener('click', async ()=>{
            const id = b.dataset.id; const message = '¿Eliminar esta reserva?'; const confirmed = await window.askConfirm(message, { yesText: 'Si', noText: 'No' }); if(!confirmed) return; try{ await window.TatacoaReservationService.remove(id); if(window.showAlert) showAlert('Reserva eliminada','success'); renderList(); }catch(err){ console.error(err); if(window.showAlert) showAlert('No fue posible eliminar','error'); }
        }));
    }

    document.addEventListener('DOMContentLoaded', ()=>{
        if(document.querySelector('.reservations-list')) renderList();
    });
})();
