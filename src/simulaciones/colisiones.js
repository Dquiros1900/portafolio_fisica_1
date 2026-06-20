export function iniciarSimulacionColision() {
  const canvas = document.getElementById('colisionCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controles
  const sliderMasaA = document.getElementById('slider-masa-a');
  const displayMasaA = document.getElementById('display-masa-a');
  const sliderVelA = document.getElementById('slider-vel-a');
  const displayVelA = document.getElementById('display-vel-a');
  
  const sliderMasaB = document.getElementById('slider-masa-b');
  const displayMasaB = document.getElementById('display-masa-b');
  
  const btnChocar = document.getElementById('btn-chocar');

  // HUD
  const hudMomento = document.getElementById('hud-choque-momento');
  const hudVf = document.getElementById('hud-choque-vf');
  const hudKi = document.getElementById('hud-choque-ki');
  const hudKp = document.getElementById('hud-choque-kp');

  // Estado del Sistema
  let mA, vA, mB, vB; // Variables físicas
  let xA, xB; // Posiciones en el canvas
  let animando = false;
  let chocado = false;
  let velocidadActualA = 0;
  let velocidadActualB = 0;
  let ultimoTiempo = performance.now();

  const ESCALA = 10; // 10 píxeles = 1 metro

  function leerSliders() {
    mA = parseFloat(sliderMasaA.value);
    vA = parseFloat(sliderVelA.value);
    mB = parseFloat(sliderMasaB.value);
    vB = 0; // El objetivo siempre inicia en reposo para esta prueba
    
    displayMasaA.innerText = mA;
    displayVelA.innerText = vA;
    displayMasaB.innerText = mB;
  }

  function calcularEnergiaCinetica(masa, velocidad) {
    return 0.5 * masa * Math.pow(velocidad, 2);
  }

  function actualizarHUD() {
    // Momento = p = m * v
    const momentoA = mA * vA;
    const momentoB = mB * vB;
    const momentoTotal = momentoA + momentoB;

    // Cálculo de Energía
    const ki = calcularEnergiaCinetica(mA, vA) + calcularEnergiaCinetica(mB, vB);
    
    // Si ya chocaron, mostramos la final
    let vf = chocado ? velocidadActualA : 0;
    let kf = chocado ? calcularEnergiaCinetica(mA + mB, vf) : ki;
    let deltaK = ki - kf;

    if (hudMomento) hudMomento.innerText = `${momentoTotal.toFixed(1)} kg·m/s`;
    if (hudVf) hudVf.innerText = `${vf.toFixed(2)} m/s`;
    if (hudKi) hudKi.innerText = `${ki.toFixed(1)} J`;
    if (hudKp) hudKp.innerText = `${Math.abs(deltaK).toFixed(1)} J`;
  }

  function resetearSimulacion() {
    leerSliders();
    animando = false;
    chocado = false;
    
    // Reseteamos posiciones y velocidades
    xA = 20; 
    xB = canvas.width / 2; // Bloque B en el medio
    velocidadActualA = 0;
    velocidadActualB = 0;
    
    actualizarHUD();
    render();
  }

  // Event Listeners
  [sliderMasaA, sliderVelA, sliderMasaB].forEach(slider => {
    slider.addEventListener('input', () => {
      if (!animando) resetearSimulacion();
    });
  });

  btnChocar.addEventListener('click', () => {
    resetearSimulacion(); // Forzar lectura limpia
    velocidadActualA = vA; // Dispara al bloque A
    animando = true;
    ultimoTiempo = performance.now();
    requestAnimationFrame(animar);
  });

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar Suelo
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.lineTo(canvas.width, 120);
    ctx.stroke();

    // Tamaños visuales basados en la masa (para pedagogía visual)
    const sizeA = 20 + (mA * 0.3);
    const sizeB = 20 + (mB * 0.3);

    // Dibujar Bloque B (Ámbar)
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(xB, 120 - sizeB, sizeB, sizeB);

    // Dibujar Bloque A (Cian)
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(xA, 120 - sizeA, sizeA, sizeA);
  }

  function animar(tiempoActual) {
    let dt = (tiempoActual - ultimoTiempo) / 1000;
    ultimoTiempo = tiempoActual;
    if (dt > 0.1) dt = 0.016;

    if (animando) {
      // Mover los bloques según su velocidad instantánea
      xA += velocidadActualA * ESCALA * dt;
      xB += velocidadActualB * ESCALA * dt;

      // Tamaños físicos
      const sizeA = 20 + (mA * 0.3);

      // FÍSICA: Detección de Colisión (AABB - Axis-Aligned Bounding Box)
      if (!chocado && (xA + sizeA) >= xB) {
        chocado = true;
        xA = xB - sizeA; // Evita que se superpongan o traspasen (Clipping fix)
        
        // FÍSICA: Resolución Inelástica (Conservación del Momento Lineal)
        // m1*v1 + m2*v2 = (m1+m2)*Vf  => Vf = (m1*v1 + m2*v2) / (m1+m2)
        const vFinalCompartida = ((mA * vA) + (mB * vB)) / (mA + mB);
        
        // Ambos objetos adquieren la nueva velocidad fusionada
        velocidadActualA = vFinalCompartida;
        velocidadActualB = vFinalCompartida;
        
        actualizarHUD(); // Actualizamos el panel con la energía perdida
      }

      // Detener si salen de la pantalla
      if (xA > canvas.width || xB > canvas.width) {
        animando = false;
      }

      render();
      if (animando) requestAnimationFrame(animar);
    }
  }

  resetearSimulacion();
}