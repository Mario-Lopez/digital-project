document.addEventListener('DOMContentLoaded', async () => {
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const lastSegment = pathSegments[pathSegments.length - 1];
    
    // Definimos qué nombres de carpetas se consideran subcarpetas
    const subfolderNames = ['gallery', 'invitation'];
    const isSubfolder = subfolderNames.includes(lastSegment);

    // RUTAS DINÁMICAS
    // El JSON siempre está en la raíz de la carpeta actual (o un nivel arriba si es subcarpeta)
    const jsonPath = isSubfolder ? '../data.json' : 'data.json';
    
    // assetsPrefix: Para llegar a los activos globales en /vBasic/assets/
    const assetsPrefix = isSubfolder ? '../../' : '../';
    
    // navPrefix: Para moverse entre páginas del mismo cliente/template
    const navPrefix = isSubfolder ? '../' : '';

    const headerPlaceholder = document.getElementById('header-placeholder');
    if (!headerPlaceholder) return;

    try {
        const response = await fetch(jsonPath);
        const data = await response.json();
        const navItems = data.nav_items || [];

        const navHtml = navItems.map(item => {
            if (item.url.startsWith('http') || item.url.startsWith('#')) {
                return `<a href="${item.url}">${item.label}</a>`;
            }
            // Si es index.html, mandamos al prefijo limpio (./ o ../)
            let finalUrl = (item.url === "index.html") ? navPrefix : `${navPrefix}${item.url}`;
            return `<a href="${finalUrl}">${item.label}</a>`;
        }).join('');

        headerPlaceholder.innerHTML = `
        <div class="header">
          <div class="container nav">
            <a href="${navPrefix}" class="logo" aria-label="Go to homepage">
              <img class="logo" src="https://pub-9015f9ec51274a9893d7c7ec24830dfe.r2.dev/logo.png" alt="logo">
            </a>
            <button class="menu-toggle" data-toggle="menu" aria-controls="menu" aria-expanded="false">☰ Menu</button>
            <div class="menu" id="menu" data-role="menu" data-open="false">
                ${navHtml}
            </div>
          </div>
        </div>
        `;

        // --- Lógica del Menú Móvil ---
        const menuToggle = headerPlaceholder.querySelector('.menu-toggle');
        const menu = headerPlaceholder.querySelector('#menu');
        if (menuToggle && menu) {
            menuToggle.addEventListener('click', () => {
                const isOpen = menu.getAttribute('data-open') === 'true';
                menu.setAttribute('data-open', !isOpen);
                menuToggle.innerText = !isOpen ? '✕ Cerrar' : '☰ Menu';
            });
        }

        // --- Resaltar enlace activo ---
        const links = headerPlaceholder.querySelectorAll('.menu a');
        links.forEach(link => {
            const href = link.getAttribute('href');
            // Si estamos en index y el link es el prefijo, o si el href contiene el segmento actual
            if ((!isSubfolder && (href === '' || href === './')) || (isSubfolder && href.includes(lastSegment))) {
                link.classList.add('active');
            }
        });

    } catch (error) {
        console.error("Error cargando el header dinámico:", error);
    }
});