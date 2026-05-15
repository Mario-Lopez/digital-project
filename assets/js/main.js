document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('showcase-container');

    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        // Limpiamos el mensaje de carga
        container.innerHTML = '';

        data.categories.forEach(category => {
            // Crear el título de la sección (Bodas, etc.)
            const section = document.createElement('section');
            section.className = 'category-section';
            
            let templatesHtml = '';
            
            category.templates.forEach(tpl => {
                templatesHtml += `
                    <article class="card ${tpl.isPremium ? 'premium' : ''}">
                        <div class="card-showcase" style="background-image: url('${tpl.img_preview}');">
                            <span class="badge ${tpl.isPremium ? 'premium-badge' : ''}">${tpl.tag}</span>
                        </div>
                        <div class="card-content">
                            <h3>${tpl.title}</h3>
                            <p>${tpl.description}</p>
                            <div class="card-footer">
                                <a href="${tpl.url_demo}" class="btn secondary">Ver Demo</a>
                                <a href="https://wa.me/TU_NUMERO?text=Hola! Me interesa la plantilla ${tpl.title}" class="btn primary" target="_blank">Cotizar</a>
                            </div>
                        </div>
                    </article>
                `;
            });

            section.innerHTML = `
                <h2>${category.name}</h2>
                <div class="grid">${templatesHtml}</div>
            `;

            container.appendChild(section);
        });

    } catch (error) {
        console.error("Error cargando el catálogo:", error);
        container.innerHTML = '<p>Error al cargar las plantillas. Por favor, intenta más tarde.</p>';
    }
});