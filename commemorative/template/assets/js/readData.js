async function loadMemorialData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();

        // Título de pestaña
        document.title = data.config.nombre_completo;

        // Hero
        if (data.hero) {
            document.getElementById('dyn-mem-frase').innerText = data.hero.frase_principal;
            document.getElementById('dyn-mem-nombre').innerText = data.hero.nombre;
            document.getElementById('dyn-mem-fechas').innerText = data.hero.fechas;
            document.getElementById('dyn-mem-despedida').innerText = data.hero.frase_despedida;
            
            // El retrato principal ahora se llena aquí (asegúrate de que el JSON lo tenga)
            document.getElementById('dyn-mem-perfil-hero').src = data.hero.foto_principal;
            
            // (Opcional) Si quieres un fondo sutil:
            if(data.hero.foto_fondo) {
                document.getElementById('dyn-mem-hero-bg').style.backgroundImage = `url(${data.hero.foto_fondo})`;
            }
        }

        // Historia
        if (data.linea_de_vida) {
            document.getElementById('dyn-vida-titulo').innerText = data.linea_de_vida.titulo;
            const container = document.getElementById('dyn-timeline-vida');
            
            container.innerHTML = data.linea_de_vida.hitos.map(hito => `
                <div class="timeline-life-item reveal">
                    <div class="timeline-content">
                        <h4 class="playfair-display" style="font-size: 1.3rem">${hito.evento}</h4>
                        <p class="mb-0 text-muted">${hito.descripcion}</p>
                    </div>
                    <div class="timeline-year">${hito.año}</div>
                    <div style="width: 45%;"></div> </div>
            `).join('');
        }

        // Timeline
        const timeline = document.getElementById('dyn-timeline');
        if (timeline && data.itinerario) {
            document.getElementById('dyn-mem-servicios-titulo').innerText = data.itinerario.titulo;
            document.getElementById('dyn-mem-servicios-mensaje').innerText = data.itinerario.mensaje;
            timeline.innerHTML = data.itinerario.eventos.map(item => `
                <div class="timeline-item">
                    <i class="${item.icon}"></i>
                    <h4 class="playfair-display" style="font-size: 1.5rem">${item.evento}</h4>
                    <p class="mb-1 text-muted">${item.fecha} - ${item.hora}</p>
                    <p><strong>${item.lugar}</strong></p>
                </div>
            `).join('');
        }

        // Galería
        const gallery = document.getElementById('gallery-container');
        if (gallery && data.galeria) {
            gallery.innerHTML = data.galeria.map(img => `
                <div class="gallery-item" data-desc="${img.descripcion}">
                    <img src="${img.url}" alt="${img.descripcion}">
                </div>
            `).join('');
        }

        // Pésame
        const waBtn = document.getElementById('dyn-whatsapp-pesame');
        if (waBtn && data.contacto) {
            waBtn.href = `https://wa.me/${data.contacto.whatsapp_pesame}`;
        }

        // INICIAR ANIMACIONES DE SCROLL
        initScrollReveal();

    } catch (error) {
        console.error("Error:", error);
    }
}

function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    reveals.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', loadMemorialData);