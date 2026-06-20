export function iniciarSimulacionTrabajo() {
  const canvas = document.getElementById('trabajoCanvas');
  const ctx = canvas.getContext('2d');
  
  // HUD
  const hudEnergia = document.getElementById('hud-energia-trabajo');
  const hudTrabajo = document.getElementById('hud-friccion-trabajo');
  const hudVelocidad = document.getElementById('hud-velocidad-trabajo');
  
  // Elementos para los valores fijos (NUEVO)
  const hudEnergiaInicial = document.getElementById('hud-energia-inicial');
  const hudVelocidadInicial = document.getElementById('hud-velocidad-inicial');

  const sliderFuerza = document.getElementById('slider-fuerza');
  const displayFuerza = document.getElementById('display-fuerza');
  const btnEmpujar = document.getElementById('btn-empujar');

  if (!canvas || !btnEmpujar) return;

  // ==========================================
  // 1. CONSTANTES FÍSICAS Y ESCALA
  // ==========================================
  const PIXELES_POR_METRO = 50; 
  
  const masa = 5.0; 
  const gravedad = 9.81; 
  const coeficienteFriccion = 0.3; 
  
  const fuerzaFriccion = coeficienteFriccion * masa * gravedad; 
  const aceleracionFriccion = -(fuerzaFriccion / masa); 

  let posicionMetros = 0; 
  let velocidad = 0; 
  let trabajoFriccion = 0;
  
  const posicionInicialPx = 50;
  const y = 100;

  let ultimoTiempo = performance.now();
  let animando = false;

  sliderFuerza.addEventListener('input', () => {
    displayFuerza.innerText = `${sliderFuerza.value} N`;
  });

  // ==========================================
  // 2. EL IMPULSO INICIAL (TRABAJO DEL USUARIO)
  // ==========================================
  btnEmpujar.addEventListener('click', () => {
    posicionMetros = 0;
    trabajoFriccion = 0;
    
    const fuerzaEmpuje = parseFloat(sliderFuerza.value);
    
    const distanciaEmpuje = 1.0; 
    const trabajoInicial = fuerzaEmpuje * distanciaEmpuje; 
    
    const energiaCineticaInicial = trabajoInicial;
    velocidad = Math.sqrt((2 * energiaCineticaInicial) / masa);

    // --- CORRECCIÓN INTEGRADA AQUÍ ---
    if(hudEnergiaInicial) hudEnergiaInicial.innerText = `${energiaCineticaInicial.toFixed(2)} J`;
    if(hudVelocidadInicial) hudVelocidadInicial.innerText = `${velocidad.toFixed(2)} m/s`;
    // ---------------------------------

    ultimoTiempo = performance.now(); 
    
    if (!animando) {
      animando = true;
      requestAnimationFrame(animar);
    }
  });

  // ==========================================
  // 3. MOTOR DE FÍSICA
  // ==========================================
  function animar(tiempoActual) {
    let dt = (tiempoActual - ultimoTiempo) / 1000;
    ultimoTiempo = tiempoActual;
    
    if (dt > 0.1) dt = 0.016;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (velocidad > 0 && animando) {
      velocidad += (aceleracionFriccion * dt);
      
      if (velocidad < 0) velocidad = 0; 

      let distanciaFrame = velocidad * dt;
      posicionMetros += distanciaFrame;

      trabajoFriccion -= (fuerzaFriccion * distanciaFrame); 
    } else {
      animando = false; 
    }

    let xCanvas = posicionInicialPx + (posicionMetros * PIXELES_POR_METRO);

    if (xCanvas + 40 > canvas.width) {
      xCanvas = canvas.width - 40;
      posicionMetros = (xCanvas - posicionInicialPx) / PIXELES_POR_METRO;
      
      let energiaRestante = 0.5 * masa * velocidad * velocidad;
      trabajoFriccion -= energiaRestante; 
      velocidad = 0;
      animando = false;
    }

    // ==========================================
    // 4. RENDERIZADO Y HUD
    // ==========================================
    let energiaCineticaActual = 0.5 * masa * velocidad * velocidad;
    if(hudEnergia) hudEnergia.innerText = `${energiaCineticaActual.toFixed(2)} J`;
    if(hudTrabajo) hudTrabajo.innerText = `${trabajoFriccion.toFixed(2)} J`;
    if(hudVelocidad) hudVelocidad.innerText = `${velocidad.toFixed(2)} m/s`;

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y + 40);
    ctx.lineTo(canvas.width, y + 40);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    for (let i = 0; i <= 9; i++) {
      let marcaX = posicionInicialPx + (i * PIXELES_POR_METRO);
      ctx.beginPath();
      ctx.moveTo(marcaX, y + 40);
      ctx.lineTo(marcaX, y + 45);
      ctx.stroke();
      ctx.fillText(`${i}m`, marcaX - 5, y + 55);
    }

    ctx.fillStyle = velocidad > 0 ? '#06b6d4' : '#64748b'; 
    ctx.fillRect(xCanvas, y, 40, 40);

    if (animando) {
      requestAnimationFrame(animar);
    } else {
      requestAnimationFrame(() => {}); 
    }
  }

  animar(performance.now());
}