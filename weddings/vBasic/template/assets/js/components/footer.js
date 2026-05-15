document.addEventListener('DOMContentLoaded', async () => {
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (!footerPlaceholder) return;

    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const lastSegment = pathSegments[pathSegments.length - 1];
    
    const subfolderNames = ['gallery', 'invitation'];
    const isSubfolder = subfolderNames.includes(lastSegment);

    const jsonPath = isSubfolder ? '../data.json' : 'data.json';
    const navPrefix = isSubfolder ? '../' : '';

    try {
        const response = await fetch(jsonPath);
        const data = await response.json();

        const navItems = data.nav_items || [
            { label: "Inicio", url: "index.html" },
            { label: "Galería", url: "gallery/" }
        ];

        const footerNavHtml = navItems.map(item => {
            if (item.url.startsWith('http') || item.url.startsWith('#')) {
                return `<li><a href="${item.url}">${item.label}</a></li>`;
            }
            let finalUrl = (item.url === "index.html") ? navPrefix : `${navPrefix}${item.url}`;
            return `<li><a href="${finalUrl}">${item.label}</a></li>`;
        }).join('');

        footerPlaceholder.innerHTML = `
        <div class="footer">
          <div class="container cols">
            <div class="footer-section">
              <h3 class="footer-title">© 2026 Mirai Digital Studio</h3>
              <p>${data.boda?.frase_footer || 'Haciendo eternos los momentos más especiales.'}</p>
            </div>

            <div class="footer-section">
              <h4>Navegación</h4>
              <ul class="footer-links">
                ${footerNavHtml}
              </ul>
            </div>

            <div class="footer-section">
              <h4>¿Te gusta esta invitación?</h4>
              <ul class="footer-links">
                <li><a href="https://tu-sitio.com/servicios" target="_blank" class="highlight-link">Cotiza la tuya</a></li>
                <li><a href="../../../../../../">Ver catálogo</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
             <p>Hecho con ♡ para parejas que inspiran.</p>
          </div>
        </div>
        `;
    } catch (error) {
        console.error("Error cargando el footer dinámico:", error);
    }
});