document.addEventListener('DOMContentLoaded', async () => {
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const lastSegment = pathSegments[pathSegments.length - 1];
    const isSubfolder = ['gallery', 'invitation', 'moments'].includes(lastSegment);

    const jsonPath = isSubfolder ? '../data.json' : 'data.json';
    const assetsPrefix = isSubfolder ? '../../' : '../';

    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (!footerPlaceholder) return;

    try {
        const response = await fetch(jsonPath);
        const data = await response.json();

        // Si no hay datos de footer en el JSON, usamos unos por defecto
        const footerData = data.footer || {
            mensaje: "¡Gracias por ser parte de nuestra historia!",
            copyright: `@2026 Todos los derechos reservados. Diseñado por Mirai Digital Studio`
        };

        footerPlaceholder.innerHTML = `
            <div class="footer-main">
                <div class="container-fluid">
                    <div class="row">
                        <div class="footer-block text-center">
                            <a href="index.html" class="mb-32">
                                <img src="https://pub-9015f9ec51274a9893d7c7ec24830dfe.r2.dev/logo.png" alt="Logo">
                            </a>
                            <h2 class="h1 mb-32">${footerData.mensaje}</h2>
                            <div class="footer-bottom">
                                <p class="accent-dark text-center">${footerData.copyright}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error("Error cargando el footer:", error);
    }
});