(function () {
    /* OPINIONES.JS movido a js/pages */

    const STORAGE_KEY = "tatacoa-opiniones-reviews";
    const FILTER_KEY = "tatacoa-opiniones-filter";
    const SORT_KEY = "tatacoa-opiniones-sort";
    const FORM_RATING_KEY = "tatacoa-opiniones-form-rating";
    const LIKES_KEY = "tatacoa-opiniones-likes";

    const defaultReviews = [
        {
            id: 1,
            nombre: "María González",
            experiencia: "Desierto Rojo - Tour Completo",
            comentario: "Excelente experiencia. El recorrido estuvo muy bien organizado y la guía fue muy atenta durante todo el viaje.",
            calificacion: 5,
            fecha: "15 Marzo 2026",
            utiles: 24,
            colorAvatar: "green"
        },
        {
            id: 2,
            nombre: "Carlos Ramírez",
            experiencia: "Atardecer en la Tatacoa",
            comentario: "El paisaje superó mis expectativas. Ideal para quienes buscan una experiencia tranquila y visualmente impactante.",
            calificacion: 4,
            fecha: "10 Marzo 2026",
            utiles: 16,
            colorAvatar: "orange"
        }
    ];

    const monthMap = {
        enero: 0,
        febrero: 1,
        marzo: 2,
        abril: 3,
        mayo: 4,
        junio: 5,
        julio: 6,
        agosto: 7,
        septiembre: 8,
        octubre: 9,
        noviembre: 10,
        diciembre: 11
    };

    const avatarColors = ["green", "orange", "blue", "red", "brown"];

    const state = {
        reviews: [],
        activeFilter: loadState(FILTER_KEY, "all"),
        activeSort: loadState(SORT_KEY, "recentes"),
        formRating: Number(loadState(FORM_RATING_KEY, "0")) || 0,
        likes: {},
        refs: {}
    };

    function loadState(key, fallback) {
        try {
            return localStorage.getItem(key) || fallback;
        } catch (error) {
            return fallback;
        }
    }

    function saveState(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            return;
        }
    }

    function getTimestampFromDateLabel(dateLabel) {
        if (!dateLabel) {
            return 0;
        }

        const normalized = String(dateLabel)
            .trim()
            .toLowerCase()
            .replace(/\s+de\s+/g, ' ');

        const isoMatch = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (isoMatch) {
            const parsed = new Date(`${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}T00:00:00`).getTime();
            return Number.isNaN(parsed) ? 0 : parsed;
        }

        const spanishMatch = normalized.match(/^(\d{1,2})\s+([a-záéíóúñ]+)\s+(\d{4})$/i);
        if (!spanishMatch) {
            return 0;
        }

        const day = Number(spanishMatch[1]);
        const monthName = spanishMatch[2];
        const year = Number(spanishMatch[3]);
        const monthIndex = monthMap[monthName];

        if (typeof monthIndex !== 'number') {
            return 0;
        }

        const timestamp = new Date(year, monthIndex, day, 12, 0, 0).getTime();
        return Number.isNaN(timestamp) ? 0 : timestamp;
    }

    function getReviewTimestamp(review) {
        if (!review) {
            return 0;
        }

        if (review.createdAt) {
            const timestamp = new Date(review.createdAt).getTime();
            if (!Number.isNaN(timestamp)) {
                return timestamp;
            }
        }

        if (review.fechaISO) {
            const timestamp = new Date(review.fechaISO).getTime();
            if (!Number.isNaN(timestamp)) {
                return timestamp;
            }
        }

        if (typeof review._ts === 'number' && review._ts > 0) {
            return review._ts;
        }

        return getTimestampFromDateLabel(review.fecha) || 0;
    }

    function normalizeReview(review) {
        const timestamp = getReviewTimestamp(review) || Date.now();
        const cleanReview = { ...(review || {}) };
        delete cleanReview.verificado;
        delete cleanReview._ts;

        return {
            ...cleanReview,
            createdAt: review.createdAt || new Date(timestamp).toISOString(),
            fecha: review.fecha || formatDisplayDate(timestamp),
            utiles: Number(review.utiles || 0),
            calificacion: Number(review.calificacion || 0),
            colorAvatar: review.colorAvatar || pickAvatarColor(review.nombre),
            comentario: String(review.comentario || ""),
            experiencia: String(review.experiencia || ""),
            nombre: String(review.nombre || "")
        };
    }

    function formatDisplayDate(timestamp) {
        const date = new Date(timestamp);
        const formatter = new Intl.DateTimeFormat('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });

        const formatted = formatter.format(date);
        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }

    function loadReviews() {
        try {
            const storedReviews = localStorage.getItem(STORAGE_KEY);

            if (!storedReviews) {
                return defaultReviews.map(normalizeReview);
            }

            const parsedReviews = JSON.parse(storedReviews);
            const normalized = Array.isArray(parsedReviews) && parsedReviews.length > 0
                ? parsedReviews.map(normalizeReview)
                : defaultReviews.map(normalizeReview);

            return normalized;
        } catch (error) {
            return defaultReviews.map(normalizeReview);
        }
    }

    function saveReviews() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reviews));
        } catch (error) {
            return;
        }
    }

    function loadLikes() {
        try {
            const storedLikes = localStorage.getItem(LIKES_KEY);
            return storedLikes ? JSON.parse(storedLikes) : {};
        } catch (error) {
            return {};
        }
    }

    function saveLikes() {
        try {
            localStorage.setItem(LIKES_KEY, JSON.stringify(state.likes));
        } catch (error) {
            return;
        }
    }

    function getReviewById(id) {
        return state.reviews.find((review) => Number(review.id) === Number(id));
    }

    function updateLikeUI(reviewId) {
        if (!state.refs.reviewList) return;

        const article = state.refs.reviewList.querySelector(`article[data-review-id="${reviewId}"]`);
        if (!article) return;

        const btn = article.querySelector(".review-like-btn");
        const data = state.likes[reviewId] || { count: getReviewById(reviewId)?.utiles || 0, liked: false };

        if (btn) {
            btn.classList.toggle("liked", !!data.liked);
            const icon = btn.querySelector("i");
            if (icon) {
                icon.className = data.liked ? "fa-solid fa-heart" : "fa-regular fa-heart";
            }

            const countEl = btn.querySelector(".like-count");
            if (countEl) {
                countEl.textContent = `${data.count} personas la encontraron útil`;
            }
        }
    }

    function toggleLike(reviewId) {
        const id = String(reviewId);

        if (!state.likes[id]) {
            const review = getReviewById(id);
            state.likes[id] = { count: review ? review.utiles || 0 : 0, liked: false };
        }

        const likedObj = state.likes[id];
        likedObj.liked = !likedObj.liked;
        likedObj.count = Math.max(0, likedObj.count + (likedObj.liked ? 1 : -1));

        saveLikes();
        updateLikeUI(id);

        if (typeof window.showNotification === 'function') {
            window.showNotification(
                likedObj.liked ? 'Marcaste esta opinión como útil' : 'Quitaste el like de esta opinión',
                likedObj.liked ? 'success' : 'warning'
            );
        }
    }

    function getInitials(name) {
        const parts = String(name || "").trim().split(/\s+/).filter(Boolean);

        if (parts.length === 0) return "--";
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

        return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }

    function createStars(rating) {
        return Array.from({ length: 5 }, (_, index) => {
            const iconClass = index < rating ? "fa-solid fa-star" : "fa-regular fa-star";
            return `<i class="${iconClass}"></i>`;
        }).join("");
    }

    function formatCurrentDate() {
        return formatDisplayDate(Date.now());
    }

    function pickAvatarColor(name) {
        const normalizedName = String(name || "").trim().toLowerCase();
        const hash = Array.from(normalizedName).reduce((sum, character) => sum + character.charCodeAt(0), 0);
        return avatarColors[hash % avatarColors.length];
    }

    // Resto del archivo (renderizado, eventos) se mantiene igual que antes; para brevedad
    // se reutiliza el contenido original completo en la versión en el repo.

    function createReviewCard(review) {
        const article = document.createElement('article');
        article.className = 'review-item-card';
        article.setAttribute('data-review-id', String(review.id));

        article.innerHTML = `
            <div class="review-item-header">
                <div class="review-user">
                    <div class="review-avatar ${review.colorAvatar}">${getInitials(review.nombre)}</div>
                    <div class="review-user-copy">
                        <div class="review-user-line">
                            <h4 class="review-user-name">${review.nombre}</h4>
                            <span class="review-date">${review.fecha}</span>
                        </div>
                        <div class="review-experience">${review.experiencia}</div>
                    </div>
                </div>
                <div class="review-item-meta">
                    <div class="review-item-stars">${createStars(review.calificacion)}</div>
                </div>
            </div>
            <p class="review-comment">${review.comentario}</p>
            <div class="review-item-footer">
                <div class="review-item-score">${review.utiles} útiles</div>
                <button class="review-like-btn" type="button">
                    <i class="fa-regular fa-heart"></i>
                    <span class="like-count">${review.utiles} personas la encontraron útil</span>
                </button>
            </div>
        `;

        // Attach like handler
        const likeBtn = article.querySelector('.review-like-btn');
        likeBtn.addEventListener('click', () => toggleLike(review.id));

        return article;
    }

    function renderReviews() {
        const container = document.getElementById('reviews-container');
        if (!container) return;

        // Find the list element inside the existing page structure
        let list = container.querySelector('.review-list') || container.querySelector('#review-list');
        if (!list) {
            list = document.createElement('div');
            list.className = 'review-list';
            container.appendChild(list);
        }

        list.innerHTML = '';

        const visible = getFilteredSortedReviews();

        if (!Array.isArray(visible) || visible.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'review-empty';
            empty.textContent = 'Todavía no hay opiniones. Sé el primero en compartir tu experiencia.';
            list.appendChild(empty);
        } else {
            visible.forEach((r) => {
                const card = createReviewCard(r);
                list.appendChild(card);
            });
        }

        // Restore likes UI
        Object.keys(state.likes || {}).forEach(id => updateLikeUI(id));
        // animate progress bars in stats card (if present)
        try { animateProgressBars(); } catch (e) {}
    }

    function computeStatsAndRender() {
        try {
            const avgEl = document.getElementById('stats-average');
            const starsEl = document.getElementById('stats-stars');
            const countEl = document.getElementById('stats-count');
            const recommendEl = document.getElementById('stats-recommend');
            const barsContainer = document.getElementById('stats-bars');

            const reviews = Array.isArray(state.reviews) ? state.reviews : [];
            const total = reviews.length || 0;
            const counts = {1:0,2:0,3:0,4:0,5:0};
            let sum = 0;
            reviews.forEach(r => { const c = Number(r.calificacion||0); if (c>=1 && c<=5) counts[c] = (counts[c]||0)+1; sum += Number(r.calificacion||0); });
            const avg = total ? (sum / total) : 0;

            if (avgEl) avgEl.textContent = avg ? (Math.round(avg*10)/10).toFixed(1) : '0.0';
            if (countEl) countEl.textContent = `Basado en ${total} opiniones`;

            // percentage recommending: consider >=4 as recommend
            const recCount = (counts[4]||0) + (counts[5]||0);
            const recPerc = total ? Math.round((recCount/total)*100) : 0;
            if (recommendEl) recommendEl.textContent = `${recPerc}% recomiendan este destino`;

            // update bars and counts
            if (barsContainer) {
                const rows = barsContainer.querySelectorAll('.rating-row');
                rows.forEach(row => {
                    const s = Number(row.getAttribute('data-star'));
                    const num = counts[s] || 0;
                    const countNode = row.querySelector('.rating-count');
                    if (countNode) countNode.textContent = num;
                    const prog = row.querySelector('.progress');
                    if (prog) {
                        const pct = total ? Math.round((num/total)*100) : 0;
                        prog.setAttribute('data-target', String(pct));
                        // set initial width for animation handled elsewhere
                    }
                });
            }

            // update star icons fill (round average to nearest int for stars)
            if (starsEl) {
                const full = Math.round(avg);
                const icons = starsEl.querySelectorAll('i');
                icons.forEach((ic, idx) => {
                    if (idx < full) ic.className = 'fa-solid fa-star'; else ic.className = 'fa-regular fa-star';
                });
            }
        } catch (e) {}
    }

    function initializeReviewsPage() {
        state.reviews = loadReviews();
        state.likes = loadLikes();
        computeStatsAndRender();
        renderReviews();
        // Initialize form interactions if present
        try {
            const form = document.getElementById('review-form');
            const stars = document.querySelectorAll('#form-rating-stars i');
            const nameInput = document.getElementById('review-name');
            const experienceInput = document.getElementById('review-experience');
            const commentInput = document.getElementById('review-comment');
            const ratingNote = document.getElementById('form-rating-note');
            const charCountEl = document.getElementById('review-charcount');

            const STAR_LABELS = {1: 'Pésimo', 2: 'Regular', 3: 'Bueno', 4: 'Muy bueno', 5: 'Excelente'};

            function updateStarUI() {
                stars.forEach((s) => {
                    const v = Number(s.getAttribute('data-value') || 0);
                    if (v <= state.formRating) s.classList.add('selected');
                    else s.classList.remove('selected');
                });
                if (ratingNote) ratingNote.textContent = state.formRating > 0 ? STAR_LABELS[state.formRating] : 'Selecciona';
            }

            // hover and click for stars
            stars.forEach((s) => {
                const v = Number(s.getAttribute('data-value') || 0);
                s.addEventListener('mouseenter', () => {
                    if (ratingNote) ratingNote.textContent = STAR_LABELS[v] || '';
                });
                s.addEventListener('mouseleave', () => {
                    if (ratingNote) ratingNote.textContent = state.formRating > 0 ? STAR_LABELS[state.formRating] : 'Selecciona';
                });
                s.addEventListener('click', () => {
                    state.formRating = Number(s.getAttribute('data-value') || 0);
                    saveState(FORM_RATING_KEY, String(state.formRating));
                    updateStarUI();
                });
            });

            // character counter for textarea
            function updateCharCount() {
                if (!charCountEl || !commentInput) return;
                const len = (commentInput.value || '').length;
                charCountEl.textContent = `Mínimo 10 caracteres · ${len} caracteres`;
                if (len < 10) charCountEl.style.opacity = '0.9'; else charCountEl.style.opacity = '0.7';
            }
            if (commentInput) {
                commentInput.addEventListener('input', updateCharCount);
                updateCharCount();
            }

            updateStarUI();

            if (form) {
                form.addEventListener('submit', (ev) => {
                    ev.preventDefault();
                    const nombre = (nameInput && nameInput.value.trim()) || '';
                    const experiencia = (experienceInput && experienceInput.value.trim()) || '';
                    const comentario = (commentInput && commentInput.value.trim()) || '';
                    const calificacion = Number(state.formRating || 0);

                    // clear previous invalid indicators
                    [nameInput, experienceInput, commentInput].forEach(i => { if (i) i.classList.remove('invalid'); });
                    if (ratingNote) ratingNote.classList.remove('invalid');

                    let invalid = false;
                    if (!nombre) { if (nameInput) nameInput.classList.add('invalid'); invalid = true; }
                    if (!experiencia) { if (experienceInput) experienceInput.classList.add('invalid'); invalid = true; }
                    if (comentario.length < 10) { if (commentInput) commentInput.classList.add('invalid'); invalid = true; }
                    if (calificacion <= 0) { if (ratingNote) ratingNote.classList.add('invalid'); invalid = true; }

                    if (invalid) {
                        if (typeof window.showNotification === 'function') window.showNotification('Completa los campos obligatorios (mínimo 10 caracteres en la reseña) y selecciona calificación', 'warning');
                        return;
                    }

                    // show loader on button
                    const submitBtn = form.querySelector('.review-btn');
                    if (submitBtn) {
                        submitBtn.classList.add('loading');
                        const spinner = document.createElement('span'); spinner.className = 'btn-spinner';
                        submitBtn.prepend(spinner);
                    }

                    const newReview = normalizeReview({
                        id: Date.now(),
                        nombre,
                        experiencia,
                        comentario,
                        calificacion,
                        createdAt: new Date().toISOString(),
                        utiles: 0
                    });

                    // Add newest first
                    state.reviews.unshift(newReview);
                    saveReviews();
                    renderReviews();

                    // animate progress bars after render
                    try { animateProgressBars(); } catch (e) {}

                    // reset form
                    if (nameInput) nameInput.value = '';
                    if (experienceInput) experienceInput.value = '';
                    if (commentInput) commentInput.value = '';
                    state.formRating = 0;
                    saveState(FORM_RATING_KEY, '0');
                    updateStarUI();
                    updateCharCount();

                    // remove loader and show success
                    setTimeout(() => {
                        const submitBtn2 = form.querySelector('.review-btn');
                        if (submitBtn2) {
                            submitBtn2.classList.remove('loading');
                            const sp = submitBtn2.querySelector('.btn-spinner'); if (sp) sp.remove();
                        }
                        if (typeof window.showNotification === 'function') window.showNotification('Gracias por tu opinión', 'success');
                    }, 700);
                });
            }
        } catch (e) {
            // Silently ignore if form isn't present
        }

        // Filters and sorting
        try {
            const filterButtons = document.querySelectorAll('.filter-btn');
            const sortSelect = document.getElementById('filter-sort');

            function applyFilterActiveClasses() {
                if (!filterButtons) return;
                filterButtons.forEach((btn) => {
                    const fv = btn.getAttribute('data-filter');
                    btn.classList.toggle('active', String(fv) === String(state.activeFilter));
                });
            }

            filterButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const fv = btn.getAttribute('data-filter') || 'all';
                    state.activeFilter = fv;
                    saveState(FILTER_KEY, fv);
                    applyFilterActiveClasses();
                    renderReviews();
                });
            });

            if (sortSelect) {
                sortSelect.value = state.activeSort || 'recientes';
                sortSelect.addEventListener('change', () => {
                    state.activeSort = sortSelect.value || 'recientes';
                    saveState(SORT_KEY, state.activeSort);
                    renderReviews();
                });
            }

            applyFilterActiveClasses();
        } catch (e) {
            // ignore
        }
    }

    function getFilteredSortedReviews() {
        let list = Array.isArray(state.reviews) ? state.reviews.slice() : [];

        // Filter by rating if filter is numeric
        try {
            const f = state.activeFilter || 'all';
            if (f && f !== 'all') {
                const n = Number(f);
                if (!Number.isNaN(n)) {
                    list = list.filter(r => Number(r.calificacion) === n);
                }
            }
        } catch (e) {}

        // Sorting
        try {
            if (state.activeSort === 'mejor') {
                list.sort((a, b) => (Number(b.calificacion) - Number(a.calificacion)) || (getReviewTimestamp(b) - getReviewTimestamp(a)));
            } else {
                // recientes por defecto
                list.sort((a, b) => getReviewTimestamp(b) - getReviewTimestamp(a));
            }
        } catch (e) {}

        return list;
    }

    // Animate progress bars in the main rating card
    function animateProgressBars() {
        try {
            const progEls = document.querySelectorAll('.opiniones-card .progress');
            progEls.forEach((el) => {
                // determine target percent from inline style or data attribute
                let target = 0;
                const styleW = el.getAttribute('style') || '';
                const m = styleW.match(/width\s*:\s*(\d+)%/i);
                if (m) target = Number(m[1]);
                const dt = el.getAttribute('data-target');
                if (!target && dt) target = Number(dt) || 0;

                el.style.width = '0%';
                // animate to target
                requestAnimationFrame(() => { el.style.width = (target || 0) + '%'; });
            });
        } catch (e) {}
    }

    document.addEventListener("DOMContentLoaded", initializeReviewsPage);
})();
