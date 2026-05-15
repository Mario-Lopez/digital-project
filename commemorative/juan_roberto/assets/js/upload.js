document.addEventListener('DOMContentLoaded', () => {
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const clientID = pathSegments[pathSegments.length - 2]; 
    
    const fileInput = document.getElementById('file-input');
    const uploadButton = document.getElementById('upload-button');
    const previewContainer = document.getElementById('preview-container');

    console.log(`[Mirai Studio] Modo dinámico activo: ${clientID}`);

    if (clientID) {
        loadSharedGallery(clientID);
    }

    fileInput.addEventListener('change', () => {
        const files = [...fileInput.files];
        if (files.length > 0) {
            if(uploadButton) uploadButton.classList.remove('d-none');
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
                img.classList.add('img-thumbnail', 'm-1');
                img.style.width = '100px';
                img.style.height = '100px';
                img.style.objectFit = 'cover';
                previewContainer.appendChild(img);
            }
            reader.readAsDataURL(file);
        });
    }

    uploadButton.addEventListener('click', async () => {
        const files = fileInput.files;
        uploadButton.innerText = "Compartiendo recuerdo...";
        uploadButton.disabled = true;

        for (let file of files) {
            try {
                await uploadToR2(file, clientID);
            } catch (error) {
                console.error(`Error al subir ${file.name}:`, error);
            }
        }

        alert("El recuerdo se ha compartido correctamente. Gracias por formar parte de este homenaje.");
        location.reload();
    });
});

async function uploadToR2(file, clientID) {
    const workerURL = "https://mirai-moments-uploader.mario-angel99.workers.dev"; 
    const response = await fetch(workerURL, {
        method: 'POST',
        headers: {
            'X-Client-ID': clientID,
            'X-Project-Type': 'memorial',
            'Content-Type': file.type 
        },
        body: file 
    });
    if (!response.ok) throw new Error("Error en el servidor");
    return await response.json();
}

async function loadSharedGallery(clientID) {
    const workerURL = "https://mirai-moments-uploader.mario-angel99.workers.dev";
    const galleryGrid = document.getElementById('shared-gallery-grid');

    try {
        const response = await fetch(workerURL, {
            method: 'GET',
            headers: {
                'X-Client-ID': clientID,
                'X-Project-Type': 'memorial'
            }
        });

        if (!response.ok) throw new Error("Error al obtener la galería");
        const images = await response.json();
        const filteredImages = images.filter(img => !img.url.endsWith('/'));
        
        if (filteredImages.length === 0) {
            galleryGrid.innerHTML = `<p class="opacity-50 text-center w-100">Aún no hay fotos compartidas. ¡Sé el primero!</p>`;
            return;
        }

        galleryGrid.innerHTML = filteredImages.map(img => `
            <div class="gallery-item-v2" onclick="openLightbox('${img.url}')">
                <img src="${img.url}" alt="Momento compartido" loading="lazy">
            </div>
        `).join('');

    } catch (error) {
        console.error("Error cargando galería:", error);
    }
}

// Función para abrir el Lightbox
function openLightbox(url) {
    const overlay = document.getElementById('lightbox-overlay');
    const img = document.getElementById('lightbox-img');
    
    img.src = url;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Evita scroll de fondo
}

// Lógica para cerrar el Lightbox
document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('lightbox-overlay');
    const closeBtn = document.querySelector('.close-lightbox');

    if (overlay) {
        // Cerrar al clickear la X
        closeBtn.onclick = () => {
            overlay.style.display = 'none';
            document.body.style.overflow = 'auto';
        };

        // Cerrar al clickear fuera de la imagen
        overlay.onclick = (e) => {
            if (e.target === overlay) {
                overlay.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        };
    }
});