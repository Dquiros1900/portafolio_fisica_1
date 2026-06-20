// src/simulaciones/leyHooke.js

export function iniciarSimulacionHooke() {
  const canvas = document.getElementById('hookeCanvas');
  const sliderElasticidad = document.getElementById('slider-elasticidad');
  const displayElasticidad = document.getElementById('display-elasticidad');
  
  // Capturar los nuevos elementos del HUD externo
  const hudEstiramiento = document.getElementById('hud-estiramiento');
  const hudFuerza = document.getElementById('hud-fuerza');
  const hudVelocidad = document.getElementById('hud-velocidad');

  if (!canvas || !sliderElasticidad) return;

  const ctx = canvas.getContext('2d');

  // 1. VARIABLES DEL ENTORNO FÍSICO
  const posicionOriginalY = 40; // Ajustado un poco más arriba para ganar espacio visual
  let cajaY = posicionOriginalY; 
  let velocidadY = 0;           
  let amortiguamiento = 0.88;   

  let estaArrastrando = false;
  let mouseOffsetY = 0;

  // 2. DETECTAR CLIC Y ARRASTRE
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;

    if (mouseY >= cajaY && mouseY <= cajaY + 100) {
      estaArrastrando = true;
      mouseOffsetY = mouseY - cajaY;
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!estaArrastrando) return;
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    cajaY = mouseY - mouseOffsetY;

    // Límite superior preventivo
    if (cajaY < posicionOriginalY - 20) cajaY = posicionOriginalY - 20;
  });

  window.addEventListener('mouseup', () => {
    estaArrastrando = false;
  });

  // 3. BUCLE DE ANIMACIÓN
  function animar() {
    const k = parseFloat(sliderElasticidad.value);
    displayElasticidad.innerText = k.toFixed(2);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const elongacionActual = (cajaY - posicionOriginalY);
    let fuerzaResorte = -k * elongacionActual;

    // FÍSICA APLICADA
    if (!estaArrastrando) {
      velocidadY += fuerzaResorte; 
      velocidadY *= amortiguamiento; 
      cajaY += velocidadY; 
    } else {
      velocidadY = 0; // Mientras se arrastra, la velocidad física es cero
    }

    // =================================================================
    // MEJORA 2: ACTUALIZACIÓN DEL HUD EN HTML (Cero temblores, cero colisiones)
    // =================================================================
    if (hudEstiramiento) hudEstiramiento.innerText = `${elongacionActual.toFixed(1)} px`;
    if (hudFuerza) hudFuerza.innerText = `${fuerzaResorte.toFixed(2)} N`;
    if (hudVelocidad) hudVelocidad.innerText = `${velocidadY.toFixed(2)} px/f`;

    // DIBUJAR EL RESORTE VIRTUAL
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, posicionOriginalY);
    ctx.lineTo(canvas.width / 2, cajaY);
    ctx.strokeStyle = estaArrastrando ? '#f59e0b' : '#334155'; 
    ctx.lineWidth = 4;
    ctx.setLineDash([5, 5]); 
    ctx.stroke();
    ctx.setLineDash([]); 

    // DIBUJAR LA TARJETA DE INTERFAZ (UI)
    const anchoTarjeta = 260;
    const altoTarjeta = 120;
    const tarjetaX = (canvas.width - anchoTarjeta) / 2;

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(tarjetaX, cajaY, anchoTarjeta, altoTarjeta, 12);
    ctx.fill();
    ctx.strokeStyle = estaArrastrando ? '#f59e0b' : '#06b6d4'; 
    ctx.lineWidth = 2;
    ctx.stroke();

    // Líneas internas del mensaje simulado
    ctx.fillStyle = '#06b6d4'; 
    ctx.fillRect(tarjetaX + 20, cajaY + 20, 80, 12);
    ctx.fillStyle = '#64748b'; 
    ctx.fillRect(tarjetaX + 20, cajaY + 45, 220, 8);
    ctx.fillRect(tarjetaX + 20, cajaY + 65, 180, 8);
    ctx.fillRect(tarjetaX + 20, cajaY + 85, 140, 8);

    requestAnimationFrame(animar);
  }

  animar();
}