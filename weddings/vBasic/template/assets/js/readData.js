async function loadWeddingData() {
    try {
        // 1. Obtener los segmentos de la URL
        const pathSegments = window.location.pathname.split('/').filter(s => s !== '');

        // 2. Determinar si estamos en una subcarpeta (gallery, invitation, etc.)
        // Revisamos el último segmento: si es 'gallery' o 'invitation', somos subcarpeta.
        const lastSegment = pathSegments[pathSegments.length - 1];
        const subfolders = ['gallery', 'invitation']; // Agrega aquí si creas más secciones
        const isSubfolder = subfolders.includes(lastSegment);

        // 3. Definir rutas
        // Como el JSON siempre vive en la raíz del proyecto (sea cliente o template)
        const jsonPath = isSubfolder ? '../data.json' : 'data.json';

        // assetsPrefix: Para llegar a la carpeta 'assets' que está en la raíz de la versión (vBasic)
        // Si es subcarpeta (ej. /gallery/), sube 2 niveles. Si es raíz (ej. /template/), sube 1.
        const assetsPrefix = isSubfolder ? '../../' : '../';

        // navPrefix: Para moverse entre páginas del mismo cliente/template
        const navPrefix = isSubfolder ? '../' : '';
        
        const response = await fetch(jsonPath);
        const data = await response.json();

        // 1. Llenar Hero
        if(document.getElementById('dyn-hero-title')) {
            document.getElementById('dyn-hero-title').innerText = data.hero.nombres;
            document.getElementById('dyn-hero-img').src = data.hero.img; // Nueva ruta en JSON
            document.getElementById('dyn-hero-date').innerText = data.hero.fecha; // Ej: "Sábado, 20 de Diciembre 2028"
            document.getElementById('dyn-hero-place').innerText = data.hero.lugar; // Ej: "Torreón, Coahuila"
        }
        // 2. Countdown y Calendario
        const countdownEl = document.getElementById('dyn-countdown');
        if(countdownEl) {
            const weddingDate = data.countdown.fecha_iso;
            
            // Función para actualizar el DOM (esto depende de cómo funcione tu initCountdown)
            document.getElementById('dyn-countdown-note').innerText = data.countdown.frase_countdown;
            document.getElementById('dyn-calendar-link').href = data.hero.google_calendar_link;

            if (typeof initCountdown === "function") {
                countdownEl.setAttribute('data-date', weddingDate);
                initCountdown(); 
            }
        }

        // 3. Línea de tiempo / Itinerario Horizontal
        const timelineEl = document.getElementById('dyn-timeline');
        if(timelineEl && data.linea_tiempo) {
            timelineEl.innerHTML = data.linea_tiempo.map(item => `
                <div class="timeline-card">
                    <div class="time-badge">${item.hora}</div>
                    <div class="event-icon">
                        <i class="${item.icon || 'fas fa-star'}"></i> 
                    </div>
                    <h3 class="event-title">${item.evento}</h3>
                    <p class="event-desc">${item.descripcion || ''}</p>
                </div>
            `).join('');
        }

        // 4. Galería (Validación de límite según la página)
        const galleryContainer = document.getElementById('gallery-container');

        if (galleryContainer && data.galeria) {
            // Si isSubfolder es falso, estamos en el index.html (raíz), limitamos a 6.
            // Si es verdadero, estamos en /gallery/ (u otra subcarpeta), mostramos todo.
            const imagesToShow = isSubfolder ? data.galeria : data.galeria.slice(0, 6);

            galleryContainer.innerHTML = imagesToShow.map(item => `
                <img class="card" 
                    src="${item.url}" 
                    alt="${item.descripcion}" 
                    data-lightbox 
                    loading="lazy">
            `).join('');

            // Reiniciamos el Lightbox para que reconozca las nuevas imágenes
            if (typeof initCustomLightbox === "function") {
                initCustomLightbox();
            }
        }

        // 5. FAQ
        const faqContainer = document.getElementById('dyn-faq-container');
        if (faqContainer && data.faq) {
            faqContainer.innerHTML = data.faq.map(item => `
                <div class="accordion-item">
                    <button class="accordion-header" type="button">
                        ${item.pregunta}
                        <span class="icon">+</span>
                    </button>
                    <div class="accordion-content">
                        <p>${item.respuesta}</p>
                    </div>
                </div>
            `).join('');

            // ¡Aquí es donde ocurre la magia!
            initFaqEvents(); 
        }

        // 6. Mesa de Regalos
        const regalosContainer = document.getElementById('regalos-container');
        if (regalosContainer && data.mesa_regalos) {
            // Título y mensaje principal de la sección
            if(document.getElementById('dyn-regalos-title')) {
                document.getElementById('dyn-regalos-title').innerText = data.mesa_regalos.titulo;
            }
            if(document.getElementById('dyn-regalos-desc')) {
                document.getElementById('dyn-regalos-desc').innerText = data.mesa_regalos.mensaje;
            }

            regalosContainer.innerHTML = data.mesa_regalos.opciones.map(opcion => {
                let content = "";

                if (opcion.tipo === 'enlace') {
                    content = `
                        <i class="${opcion.icon || 'fas fa-gift'} fa-2x mb-3 color-gold"></i>
                        <h5 class="font-sec-1">${opcion.tienda}</h5>
                        <a href="${opcion.url}" target="_blank" class="btn-regalo">Ver Mesa</a>
                    `;
                } 
                else if (opcion.tipo === 'efectivo') {
                    content = `
                        <i class="${opcion.icon || 'fas fa-university'} fa-2x mb-3 color-gold"></i>
                        <h5 class="font-sec-1">${opcion.tienda}</h5>
                        <p class="mb-1 text-uppercase"><strong>${opcion.banco}</strong></p>
                        <p class="small mb-1">CLABE: <br><strong>${opcion.clabe}</strong></p>
                        <p class="small opacity-75">${opcion.titular}</p>
                    `;
                } 
                else if (opcion.tipo === 'frase') {
                    content = `
                        <i class="${opcion.icon || 'fas fa-envelope-open-text'} fa-2x mb-3 color-gold"></i>
                        <h5 class="font-sec-1">${opcion.tienda}</h5>
                        <p class="small px-2">${opcion.descripcion}</p>
                    `;
                }

                return `<div class="gift-card">${content}</div>`;
            }).join('');
        }

    } catch (error) {
        console.error("Error cargando los datos de la boda:", error);
    }
}

document.addEventListener('DOMContentLoaded', loadWeddingData);