document.querySelector('[data-validate="contact"]').addEventListener('submit', async function(event) {
    event.preventDefault();

    const btn = this.querySelector('button');
    const originalText = btn.innerHTML;
    
    // --- NUEVA LÓGICA DE RUTA PARA EL JSON ---
    const pathSegments = window.location.pathname.split('/').filter(s => s !== '');
    const clientIndex = pathSegments.findIndex(s => s.startsWith('c_'));
    const isClient = clientIndex !== -1;
    const isSubfolder = isClient && pathSegments.length > (clientIndex + 1);

    // Si estamos en /invitation/, el JSON está un nivel arriba (../data.json)
    const jsonPath = isClient ? (isSubfolder ? '../data.json' : 'data.json') : 'assets/data.json';
    // -----------------------------------------

    btn.innerText = 'Enviando... ⏳';
    btn.disabled = true;

    try {
        const response = await fetch(jsonPath);
        const data = await response.json();
        const config = data.email_config;

        // Inicializar con la llave pública del cliente antes de enviar
        emailjs.init(config.public_key);

        const nameVal = document.getElementById('name').value;
        const emailVal = document.getElementById('email').value;
        const attendanceVal = document.getElementById('attendance').value;

        const isConfirmed = (attendanceVal === "Confirmado");
        const customMessage = isConfirmed 
            ? "¡Estaremos encantados de celebrarlo con ustedes!" 
            : "Lamentamos no formar parte del festejo, esperemos lo disfruten.";
        const statusEmoji = isConfirmed ? "💍" : "✉️";

        const templateParams = {
            name: nameVal,
            email: emailVal,
            attendance: attendanceVal,
            emoji_asistencia: statusEmoji,
            mensaje_dinamico: customMessage,
            time: new Date().toLocaleString('es-MX')
        };

        await emailjs.send(config.service_id, config.template_id, templateParams);

        alert('¡Respuesta enviada con éxito! ✨');
        this.reset();

    } catch (error) {
        console.error('Error:', error);
        alert('Hubo un problema al enviar tu respuesta. Por favor intenta de nuevo.');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
});