document.addEventListener('DOMContentLoaded', () => {
    // 1. Detectar el ID del cliente automáticamente desde la URL
    // Si la URL es: miraistudio.com/weddings/c_carlos_y_juana/moments/
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const clientID = pathSegments[pathSegments.length - 2]; // El penúltimo segmento es el cliente

    const fileInput = document.getElementById('file-input');
    const uploadButton = document.getElementById('upload-button');
    const previewContainer = document.getElementById('preview-container');

    console.log(`Modo dinámico activo para el cliente: ${clientID}`);

    if (clientID) {
        loadSharedGallery(clientID);
    }

    fileInput.addEventListener('change', () => {
        const files = [...fileInput.files];
        if (files.length > 0) {
            uploadButton.classList.remove('d-none');
            renderPreviews(files);
        }
    });

    function renderPreviews(files) {
        previewContainer.innerHTML = '';
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                previewContainer.appendChild(img);
            }
            reader.readAsDataURL(file);
        });
    }

    uploadButton.addEventListener('click', async () => {
        const files = fileInput.files;
        uploadButton.innerText = "Subiendo momentos...";
        uploadButton.disabled = true;

        for (let file of files) {
            try {
                // Aquí llamarías a tu Worker pasándole el clientID
                // El Worker debería recibir: bucket="weddings", key=`${clientID}/moments/${file.name}`
                await uploadToR2(file, clientID);
            } catch (error) {
                console.error(`Error al subir ${file.name}:`, error);
            }
        }

        alert("¡Tus fotos se han compartido con los novios! Gracias.");
        location.reload();
    });
});

// Función para subir a R2 a través de tu Worker, usando el clientID dinámico
async function uploadToR2(file, clientID) {
    // La URL de tu Worker que vimos en la captura anterior
    const workerURL = "https://mirai-moments-uploader.mario-angel99.workers.dev"; 

    console.log(`Subiendo: ${file.name} para el cliente: ${clientID}`);

    const response = await fetch(workerURL, {
        method: 'POST',
        headers: {
            'X-Client-ID': clientID, // El ID dinámico (c_carlos_y_juana)
            'Content-Type': file.type // El tipo de imagen (image/jpeg, etc)
        },
        body: file // El archivo binario directo
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error en el servidor: ${errorText}`);
    }

    const result = await response.json();
    console.log("Subida exitosa:", result);
    return result;
}

// Función para cargar la galería compartida, también usando el clientID dinámico
async function loadSharedGallery(clientID) {
    const workerURL = "https://mirai-moments-uploader.mario-angel99.workers.dev";
    const galleryGrid = document.getElementById('shared-gallery-grid');

    try {
        // Hacemos el GET al Worker enviando el ID del cliente
        const response = await fetch(workerURL, {
            method: 'GET',
            headers: {
                'X-Client-ID': clientID
            }
        });

        if (!response.ok) throw new Error("Error al obtener la galería");

        const images = await response.json();
        
        // Si no hay fotos, mostramos un mensaje amigable
        if (images.length === 0) {
            galleryGrid.innerHTML = `
                <div class="col-12 text-center p-5">
                    <p class="opacity-50">Aún no hay fotos compartidas. ¡Sé el primero!</p>
                </div>`;
            return;
        }

        // Pintamos las imágenes en el contenedor
        galleryGrid.innerHTML = images.map(img => `
            <div class="gallery-item-v2">
                <a href="${img.url}" data-lightbox="moments">
                    <img src="${img.url}" alt="Momento compartido" loading="lazy" class="card shadow-sm">
                </a>
            </div>
        `).join('');

        // Si tienes una función para inicializar el Lightbox (como en el index), llámala aquí
        if (typeof initCustomLightbox === "function") {
            initCustomLightbox();
        }

    } catch (error) {
        console.error("Error cargando galería:", error);
        galleryGrid.innerHTML = "<p>Error al cargar los momentos. Intenta más tarde.</p>";
    }
}

function initCustomLightbox() {
    const lb = document.querySelector('.lightbox');
    const lbImg = lb ? lb.querySelector('img') : null;
    const closeBtn = document.querySelector('.close-lightbox');

    // Seleccionamos todos los elementos con data-lightbox (incluyendo los nuevos)
    document.querySelectorAll('[data-lightbox]').forEach(img => {
        // Quitamos cualquier listener previo para no duplicar eventos
        img.removeEventListener('click', openLightbox);
        img.addEventListener('click', openLightbox);
    });

    function openLightbox(e) {
        e.preventDefault();
        if (lb && lbImg) {
            // Si el elemento es un <a>, buscamos el src de la imagen hija o el href
            const source = e.currentTarget.src || e.currentTarget.href || e.currentTarget.querySelector('img')?.src;
            lbImg.src = source;
            lb.style.display = 'flex';
            document.body.style.overflow = 'hidden'; // Bloquea el scroll al abrir
        }
    }

    // Cerrar al hacer clic en el fondo o en la X
    if (lb) {
        lb.onclick = (e) => {
            if (e.target === lb || e.target === closeBtn) {
                lb.style.display = 'none';
                document.body.style.overflow = 'auto'; // Devuelve el scroll
            }
        };
    }
}