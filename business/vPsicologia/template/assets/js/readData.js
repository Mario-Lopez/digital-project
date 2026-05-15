async function loadBusinessData() {
    try {
        // 1. Definir ruta al JSON (al estar en la misma carpeta del index.html)
        const jsonPath = 'data.json';
        
        const response = await fetch(jsonPath);
        const data = await response.json();

        // 2. Título de la pestaña y Configuración de Marca
        if(document.getElementById('dyn-biz-nav-title')) {
            document.title = data.config.nombre_negocio;
        }

        // 3. Llenar Hero Business
        if(data.hero) {
            document.getElementById('dyn-biz-titulo').innerText = data.hero.titulo;
            document.getElementById('dyn-biz-subtitulo').innerText = data.hero.subtitulo;
            document.getElementById('dyn-biz-btn').innerText = data.hero.boton_texto;
            document.getElementById('dyn-biz-hero').style.backgroundImage = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${data.hero.img_fondo})`;
        }

        // 4. Sobre Nosotros
        if(data.sobre_nosotros) {
            document.getElementById('dyn-biz-sobre-titulo').innerText = data.sobre_nosotros.titulo;
            document.getElementById('dyn-biz-sobre-desc').innerText = data.sobre_nosotros.descripcion;
            document.getElementById('dyn-biz-foto').src = data.sobre_nosotros.foto;
        }

        // 5. Servicios (Grid dinámico)
        const servicesGrid = document.getElementById('dyn-biz-servicios-grid');
        if (servicesGrid && data.servicios) {
            servicesGrid.innerHTML = data.servicios.map(s => `
                <div class="service-card shadow-sm">
                    <i class="${s.icono} mb-3"></i>
                    <h3>${s.nombre}</h3>
                    <p>${s.detalle}</p>
                    <span class="price">${s.precio}</span>
                </div>
            `).join('');
        }

        // 6. Testimonios
        const testimoniosGrid = document.getElementById('dyn-biz-testimonios');
        if (testimoniosGrid && data.testimonios) {
            testimoniosGrid.innerHTML = data.testimonios.map(t => `
                <div class="col-md-6 mb-4">
                    <div class="testimonio-box p-4">
                        <p class="fst-italic">"${t.texto}"</p>
                        <span class="fw-bold d-block mt-2">- ${t.cliente}</span>
                    </div>
                </div>
            `).join('');
        }

        // 7. Contacto y WhatsApp Flotante
        const waBtn = document.getElementById('dyn-whatsapp-float');
        if(waBtn && data.contacto) {
            waBtn.href = `https://wa.me/${data.contacto.whatsapp}`;
            document.getElementById('dyn-biz-dir').innerText = data.contacto.direccion;
            document.getElementById('dyn-biz-horario').innerText = data.contacto.horarios;
            document.getElementById('dyn-biz-email').innerText = data.contacto.email;
            document.getElementById('dyn-biz-mapa').src = data.contacto.mapa_embed;
            document.getElementById('dyn-biz-footer-name').innerText = data.config.nombre_negocio;
        }

    } catch (error) {
        console.error("Error cargando los datos del negocio:", error);
    }
}

document.addEventListener('DOMContentLoaded', loadBusinessData);