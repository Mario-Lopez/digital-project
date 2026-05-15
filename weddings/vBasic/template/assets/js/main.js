
  // Countdown
// Cambia la parte del countdown en main.js por esto:
function initCountdown() {
    // Buscamos tanto la clase vieja como la nueva para que no se rompa nada
    const cd = document.querySelector('.countdown-modern, .countdown'); 
    
    if (cd && cd.dataset.date) {
        const target = new Date(cd.dataset.date);
        
        const update = () => {
            const now = new Date();
            let diff = Math.max(0, target - now);
            
            const d = Math.floor(diff / 86400000);
            const h = Math.floor(diff / 3600000) % 24;
            const m = Math.floor(diff / 60000) % 60;
            const s = Math.floor(diff / 1000) % 60;
            
            // Inyectamos la estructura con span para el estilo circular
            cd.innerHTML = `
                <div data-label="Días"><span>${d}</span></div>
                <div data-label="Hrs"><span>${h}</span></div>
                <div data-label="Min"><span>${m}</span></div>
                <div data-label="Seg"><span>${s}</span></div>
            `;
        };

        setInterval(update, 1000);
        update();
    }
}
// En main.js, reemplaza TODO lo relacionado con Accordion/FAQ por esto:
function initFaqEvents() {
  const headers = document.querySelectorAll('.accordion-header');
  
  headers.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement; // El .accordion-item
      
      // 1. (Opcional) Cerrar otros abiertos para un efecto limpio
      document.querySelectorAll('.accordion-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active', 'open');
        }
      });

      // 2. Alternar la clase en el item actual
      // Usaremos 'active' y 'open' para asegurar compatibilidad con tu CSS
      item.classList.toggle('active');
      item.classList.toggle('open');
      
      // 3. Animación del icono (opcional si tu CSS lo requiere en el header)
      header.classList.toggle('active');
    });
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  // Mobile menu
  const toggle=document.querySelector('[data-toggle="menu"]');
  const menu=document.querySelector('[data-role="menu"]');
  if(toggle&&menu){toggle.addEventListener('click',()=>{
    const open=menu.getAttribute('data-open')==='true'; menu.setAttribute('data-open', String(!open));
  });}

  // Theme toggle
  const themeBtn=document.querySelector('[data-toggle="theme"]');
  if(themeBtn){themeBtn.addEventListener('click',()=>{
    document.body.dataset.theme=document.body.dataset.theme==='dark'?'':'dark';
  });}

  // Fade-in on scroll
  const observer=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('is-visible'); });
  },{threshold:.12});
  document.querySelectorAll('.fade-in').forEach(el=>observer.observe(el));

  // Lightbox
  const lb=document.querySelector('.lightbox'); const lbImg=lb?lb.querySelector('img'):null;
  document.querySelectorAll('[data-lightbox]').forEach(img=>img.addEventListener('click',()=>{
    if(lb&&lbImg){ lbImg.src=img.src; lb.style.display='flex'; }
  }));
  if(lb){ lb.addEventListener('click',e=>{ if(e.target===lb) lb.style.display='none'; }); }

  // Slider (testimonials)
  const track=document.querySelector('.slider-track');
  const dots=document.querySelectorAll('[data-dot]');
  let i=0;
  function go(n){ i=n; track && (track.style.transform=`translateX(-${i*100}%)`); dots.forEach((d,idx)=>d.setAttribute('aria-current', idx===i));}
  dots.forEach((d,idx)=>d.addEventListener('click',()=>go(idx)));
  if(track && dots.length){ setInterval(()=>go((i+1)%dots.length), 4500); }

  // Accordion
  // document.querySelectorAll('.accordion-header').forEach(h=>h.addEventListener('click',()=>{
  //   h.parentElement.classList.toggle('active');
  // }));

  // Form validation
  const form=document.querySelector('form[data-validate="contact"]');
  if(form){ form.addEventListener('submit', (e)=>{
    const name=form.querySelector('[name="name"]');
    const email=form.querySelector('[name="email"]');
    const msg=form.querySelector('[name="message"]');
    // if(!name.value.trim()||!email.value.includes('@')||!msg.value.trim()){
    //   e.preventDefault(); alert('Vyplň jméno, platný email a zprávu.'); }
  });}
});

// FAQ
document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', () => {
    const item = header.parentElement;
    const openItem = document.querySelector('.accordion-item.open');

    if (openItem && openItem !== item) {
      openItem.classList.remove('open');
      openItem.querySelector('.accordion-header').classList.remove('active');
    }

    item.classList.toggle('open');
    header.classList.toggle('active');
  });
});
