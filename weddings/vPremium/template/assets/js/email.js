document.addEventListener('submit', async (event) => {
    // Verificamos que el evento venga del formulario RSVP
    if (event.target && event.target.id === 'rsvp-form') {
        event.preventDefault();

        const form = event.target;
        const btn = form.querySelector('button');
        const originalText = btn.innerHTML;
        
        // Al estar el index.html y el data.json en la misma carpeta del cliente,
        // la ruta siempre es 'data.json' sin importar dónde viva este JS.
        const jsonPath = 'data.json';

        btn.innerText = 'Enviando... ⏳';
        btn.disabled = true;

        try {
            const response = await fetch(jsonPath);
            if (!response.ok) throw new Error("No se pudo cargar el data.json");
            
            const data = await response.json();
            const config = data.email_config;

            // Inicializar EmailJS con la llave del cliente
            emailjs.init(config.public_key);

            // Captura de valores por ID
            const nameVal = document.getElementById('fullName').value;
            const emailVal = document.getElementById('eMail').value;
            const guestsVal = document.getElementById('selectGuest').value;
            
            // Captura del Radio Button (Asistencia)
            const attendanceRadio = form.querySelector('input[name="attendance"]:checked');
            const attendanceVal = attendanceRadio ? attendanceRadio.value : "No especificado";

            const isConfirmed = (attendanceVal === "Confirmado");
            const customMessage = isConfirmed 
                ? "¡Estaremos encantados de celebrarlo con ustedes!" 
                : "Lamentamos no formar parte del festejo, esperemos lo disfruten.";

            const templateParams = {
                name: nameVal,
                email: emailVal,
                attendance: attendanceVal,
                guests: guestsVal,
                emoji_asistencia: isConfirmed ? "💍" : "✉️",
                mensaje_dinamico: customMessage,
                time: new Date().toLocaleString('es-MX')
            };

            await emailjs.send(config.service_id, config.template_id, templateParams);

            alert('¡Respuesta enviada con éxito! ✨');
            form.reset();

        } catch (error) {
            console.error('Error en el proceso de RSVP:', error);
            alert('Hubo un problema al enviar tu respuesta. Por favor intenta de nuevo.');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    }
});