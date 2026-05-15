document.addEventListener('DOMContentLoaded', async () => {
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const lastSegment = pathSegments[pathSegments.length - 1];
    const subfolderNames = ['gallery', 'invitation', 'moments'];
    const isSubfolder = subfolderNames.includes(lastSegment);

    const jsonPath = isSubfolder ? '../data.json' : 'data.json';
    const assetsPrefix = isSubfolder ? '../../' : '../';
    const navPrefix = isSubfolder ? '../' : '';

    const headerPlaceholder = document.getElementById('header-placeholder');
    // Buscamos el contenedor del menú móvil en el index.html
    const mobileNavContainer = document.querySelector('.mobile-nav__container');
    
    if (!headerPlaceholder) return;

    try {
        const response = await fetch(jsonPath);
        const data = await response.json();
        const navItems = data.nav_items || [];

        // Generar los <li> del menú
        const navHtml = navItems.map(item => {
            // 1. Si es un link externo o un ancla, lo dejamos tal cual
            if (item.url.startsWith('http') || item.url.startsWith('#')) {
                return `<li><a href="${item.url}">${item.label}</a></li>`;
            }

            // 2. Lógica para "Home" o "index.html"
            let finalUrl;
            if (item.url === "index.html") {
                // Si navPrefix está vacío (estamos en la raíz), usamos './'
                // Si navPrefix tiene '../', lo usamos para subir de nivel
                finalUrl = navPrefix === "" ? "./" : navPrefix;
            } else {
                finalUrl = `${navPrefix}${item.url}`;
            }

            return `<li><a href="${finalUrl}">${item.label}</a></li>`;
        }).join('');

        // 1. Inyectar en el Header de escritorio
        headerPlaceholder.innerHTML = `
            <nav class="main-menu">
                <div class="container-fluid">
                    <div class="main-menu__block">
                        <div class="main-menu__left">
                            <div class="main-menu__logo">
                                <a href="${navPrefix}" class="logo">
                                    <img src="https://pub-9015f9ec51274a9893d7c7ec24830dfe.r2.dev/logo.png" alt="Mirai Logo">
                                </a>
                            </div>
                        </div>
                        <div class="main-menu__nav">
                            <ul class="main-menu__list">
                                ${navHtml}
                            </ul>
                        </div>
                        <div class="main-menu__right">

                            <a href="#" class="main-menu__toggler mobile-nav__toggler">
                                <i class="fa fa-bars"></i>
                            </a>
                        </div>
                    </div>
                </div>
            </nav>
        `;

        // 2. Inyectar en el Menú Móvil (Sincronización)
        if (mobileNavContainer) {
            mobileNavContainer.innerHTML = `
                <ul class="main-menu__list">
                    ${navHtml}
                </ul>
            `;
        }

        // --- Lógica del Menú Móvil Mejorada ---
        const mobileNavToggler = document.querySelectorAll('.mobile-nav__toggler');
        const mobileNavWrapper = document.querySelector('.mobile-nav__wrapper');
        const body = document.body;

        if (mobileNavToggler && mobileNavWrapper) {
            mobileNavToggler.forEach(toggler => {
                toggler.addEventListener('click', (e) => {
                    e.preventDefault();
                    const isExpanding = !mobileNavWrapper.classList.contains('expanded');
                    mobileNavWrapper.classList.toggle('expanded');
                    body.style.overflow = isExpanding ? 'hidden' : 'auto';
                });
            });

            const overlay = document.querySelector('.mobile-nav__overlay');
            if (overlay) {
                overlay.addEventListener('click', () => {
                    mobileNavWrapper.classList.remove('expanded');
                    body.style.overflow = 'auto';
                    body.classList.remove('locked', 'overflow-hidden', 'mobile-menu-open');
                });
            }

            // IMPORTANTE: Cerrar menú al hacer clic en un link (para anchors #)
            const mobileLinks = mobileNavWrapper.querySelectorAll('a');
            mobileLinks.forEach(link => {
                link.addEventListener('click', () => {
                    mobileNavWrapper.classList.remove('expanded');
                    body.style.overflow = 'auto';
                });
            });
        }

        // --- Lógica del Estado Activo ---
        const allLinks = document.querySelectorAll('.main-menu__list a');
        allLinks.forEach(link => {
            const href = link.getAttribute('href');
            if ((!isSubfolder && (href === '' || href === './')) || (isSubfolder && href.includes(lastSegment))) {
                link.classList.add('active');
            }
        });

    } catch (error) {
        console.error("Error cargando el header premium:", error);
    }
});