document.addEventListener('DOMContentLoaded', async () => {
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const lastSegment = pathSegments[pathSegments.length - 1];
    const isSubfolder = ['gallery', 'invitation'].includes(lastSegment);

    const jsonPath = isSubfolder ? '../data.json' : 'data.json';
    const assetsPrefix = isSubfolder ? '../../' : '../';

    try {
        const response = await fetch(jsonPath);
        const data = await response.json();

        // 1. Llenar Hero
        const names = document.getElementById('dyn-hero-names');
        if (names) {
            names.innerHTML = `${data.sec_hero.novio} <span class="font-sec-2 color-primary">Weds</span> <br>${data.sec_hero.novia}`;
            document.getElementById('dyn-hero-flower').src = `https://pub-9015f9ec51274a9893d7c7ec24830dfe.r2.dev/vPremium/template/flower-text.png`;
            document.getElementById('dyn-hero-date').innerText = data.sec_hero.fecha_display;
            document.getElementById('dyn-hero-desc').innerText = data.sec_hero.descripcion;
            document.getElementById('dyn-hero-img').src = data.sec_hero.img;
        }

        // 2. Llenar Pareja (About)
        if (document.getElementById('dyn-groom-name')) {
            document.getElementById('dyn-groom-name').innerText = data.sec_pareja.novio.nombre;
            document.getElementById('dyn-groom-desc').innerText = data.sec_pareja.novio.descripcion;
            document.getElementById('dyn-groom-img').src = data.sec_pareja.novio.foto;
            
            document.getElementById('dyn-bride-name').innerText = data.sec_pareja.novia.nombre;
            document.getElementById('dyn-bride-desc').innerText = data.sec_pareja.novia.descripcion;
            document.getElementById('dyn-bride-img').src = data.sec_pareja.novia.foto;
        }

        // 3. Llenar Contador
        const countdownUl = document.getElementById('dyn-countdown-ul');
        if (countdownUl && data.sec_cuenta_regresiva) {
            const section = data.sec_cuenta_regresiva;

            // Llenar textos estáticos del banner
            if(document.getElementById('dyn-counter-date')) 
                document.getElementById('dyn-counter-date').innerText = section.fecha;
            if(document.getElementById('dyn-counter-location')) 
                document.getElementById('dyn-counter-location').innerText = section.lugar;
            if(document.getElementById('dyn-counter-img')) 
                document.getElementById('dyn-counter-img').src = section.img;

            // Limpieza de fecha: 2026-05-12T14:00:00 -> 2026/05/12 14:00:00
            const targetDate = section.cuenta_regresiva.replace(/-/g, '/').replace('T', ' ');

            setTimeout(() => {
                const $el = $(countdownUl);
                
                // --- SOLUCIÓN SIN DESTROY ---
                // En lugar de destroy, simplemente vaciamos el HTML y removemos los datos previos
                $el.empty(); 
                $el.removeData('countdown'); 

                if ($.fn.countdown) {
                    $el.countdown(targetDate, function(event) {
                        $(this).html(event.strftime(`
                            <li><h2>%D</h2><h6>Días</h6></li>
                            <li><h2>%H</h2><h6>Hrs</h6></li>
                            <li><h2>%M</h2><h6>Min</h6></li>
                            <li><h2>%S</h2><h6>Seg</h6></li>
                        `));
                    });
                    console.log("Contador reiniciado manualmente:", targetDate);
                }
            }, 300); 
        }

        // 4. Llenar Historia (Única parte con innerHTML masivo por ser lista dinámica)
        const storyRow = document.getElementById('dyn-story-row');
        if (storyRow && data.sec_historia) {
            storyRow.innerHTML = data.sec_historia.map((item, index) => {
                const isEven = index % 2 === 0;
                return `
                    <div class="col-xl-12 mb-48">
                        <div class="block ${isEven ? '' : 'st-2'}">
                            <img src="https://pub-9015f9ec51274a9893d7c7ec24830dfe.r2.dev/vPremium/template/heart.png" class="heart-icon" alt="heart">
                            <div class="row align-items-center">
                                <div class="col-md-6 ${isEven ? '' : 'order-md-2'}">
                                    <div class="story-image text-center"><img src="${item.img}" class="img-fluid br-10"></div>
                                </div>
                                <div class="col-md-6 ${isEven ? '' : 'order-md-1'}">
                                    <div class="text-block ${isEven ? '' : 'v-2'}">
                                        <h6 class="color-primary mb-8">${item.fecha}</h6>
                                        <h4 class="mb-24">${item.titulo}</h4>
                                        <p>${item.descripcion}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;
            }).join('');
        }

        // 5. GALERÍA PREVIEW (Destacados) ---
        const galleryPreview = document.getElementById('dyn-gallery-preview');
        if (galleryPreview && data.sec_galeria_destacada) {
            const imgs = data.sec_galeria_destacada;

            // Inyectamos la estructura fija de columnas de la template
            galleryPreview.innerHTML = `
                <div class="col-xl-3 col-lg-3 col-md-4 col-sm-4 col-6 wow zoomIn" data-wow-delay="300ms">
                    <img src="${imgs[0] || ''}" alt="" class="w-100 br-10">
                </div>

                <div class="col-xl-3 col-lg-3 col-md-4 col-sm-4 col-6 wow zoomIn" data-wow-delay="500ms">
                    <img src="${imgs[1] || ''}" alt="" class="mb-24 w-100 br-10">
                    <img src="${imgs[2] || ''}" alt="" class="w-100 br-10">
                </div>

                <div class="col-xl-3 col-lg-3 col-md-4 col-sm-4 d-sm-block d-none wow zoomIn" data-wow-delay="700ms">
                    <img src="${imgs[3] || ''}" alt="" class="w-100 br-10">
                </div>

                <div class="col-xl-3 col-lg-3 col-md-4 d-lg-block d-none wow zoomIn" data-wow-delay="900ms">
                    <img src="${imgs[4] || ''}" alt="" class="mb-24 w-100 br-10">
                    <img src="${imgs[5] || ''}" alt="" class="w-100 br-10">
                </div>
            `;
        }

        // 6. RSVP DEADLINE ---
        const rsvpDeadline = document.getElementById('dyn-rsvp-deadline');
        const rsvpBgImg = document.getElementById('dyn-contact-bgimg');
        if (rsvpDeadline && data.email_config) {
            rsvpDeadline.innerText = data.email_config.limite_rsvp;
        }
        rsvpBgImg.style.backgroundImage = `url(${data.email_config.img})`;

        // 7. Llenar Ceremonia
        if (document.getElementById('dyn-ceremony-date')) {
            document.getElementById('dyn-ceremony-date').innerText = data.sec_ceremonia.fecha;
            document.getElementById('dyn-ceremony-time').innerText = data.sec_ceremonia.horario;
            document.getElementById('dyn-ceremony-phone').innerText = data.sec_ceremonia.telefono;
            document.getElementById('dyn-ceremony-location').innerText = data.sec_ceremonia.lugar;
            document.getElementById('dyn-ceremony-maps').href = data.sec_ceremonia.mapa_link;
            document.getElementById('dyn-ceremony-imgbg').style.backgroundImage = `url(${data.sec_ceremonia.img})`;
        }

        // Activar WOW
        if (typeof WOW !== 'undefined') new WOW().init();

    } catch (error) {
        console.error("Error en readData:", error);
    }
});