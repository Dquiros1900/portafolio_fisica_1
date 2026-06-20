export function iniciarSimulacionPropulsion() {
  const canvas = document.getElementById('coheteCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controles y HUD
  const sliderCombustible = document.getElementById('slider-combustible');
  const displayCombustible = document.getElementById('display-combustible');
  const btnIgnicion = document.getElementById('btn-ignicion');

  const hudMasa = document.getElementById('hud-cohete-masa');
  const hudTanque = document.getElementById('hud-cohete-tanque');
  const hudAcel = document.getElementById('hud-cohete-acel');
  const hudVel = document.getElementById('hud-cohete-vel');

  // Variables Físicas del Cohete
  const MASA_VACIA = 1000; // kg del chasis del cohete
  const FUERZA_EMPUJE = 25000; // N (Newtons) constantes
  const TASA_CONSUMO = 500; // kg/s de combustible quemado
  
  // Estado Dinámico
  let masaCombustibleInicial = parseFloat(sliderCombustible.value);
  let masaCombustibleActual = masaCombustibleInicial;
  let velocidad = 0; // m/s
  let aceleracion = 0; // m/s²
  
  let animando = false;
  let ultimoTiempo = performance.now();
  let fondoOffset = 0; // Para el efecto visual de movimiento

  // Actualización de UI: Forzar detención y reseteo al mover el slider
  sliderCombustible.addEventListener('input', () => {
    displayCombustible.innerText = `${sliderCombustible.value}kg`;
    animando = false; // Detiene el bucle de animación inmediatamente
    resetearSimulacion();
  });

  // Botón Inteligente: Ignición o Reinicio
  btnIgnicion.addEventListener('click', () => {
    // Si el tanque está vacío, el botón funciona como un "Recargar"
    if (masaCombustibleActual <= 0) {
      animando = false;
      resetearSimulacion();
      return;
    }

    // Si tiene combustible y está detenido, arranca el motor
    if (!animando && masaCombustibleActual > 0) {
      animando = true;
      btnIgnicion.innerText = "En vuelo..."; // Feedback visual
      ultimoTiempo = performance.now();
      requestAnimationFrame(animar);
    }
  });

  function resetearSimulacion() {
    masaCombustibleInicial = parseFloat(sliderCombustible.value);
    masaCombustibleActual = masaCombustibleInicial;
    velocidad = 0;
    aceleracion = 0;
    fondoOffset = 0;
    btnIgnicion.innerText = "Ignición"; // Restaura el texto del botón
    actualizarHUD();
    render();
  }

  function actualizarHUD() {
    const masaTotal = MASA_VACIA + masaCombustibleActual;
    const porcentajeTanque = ((masaCombustibleActual / masaCombustibleInicial) * 100).toFixed(1);
    
    if (hudMasa) hudMasa.innerText = `${masaTotal.toFixed(0)} kg`;
    if (hudTanque) hudTanque.innerText = `${Math.max(0, porcentajeTanque)}%`;
    if (hudAcel) hudAcel.innerText = `${aceleracion.toFixed(2)} m/s²`;
    if (hudVel) hudVel.innerText = `${velocidad.toFixed(1)} m/s`;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Dibujar el Espacio (Estrellas en movimiento relativo)
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 20; i++) {
      let starX = ((i * 47 + fondoOffset * (i % 3 + 1) * 0.1) % canvas.width);
      let starY = (i * 31) % canvas.height;
      if (starX < 0) starX += canvas.width;
      
      ctx.beginPath();
      ctx.arc(starX, starY, (i % 2 === 0 ? 1 : 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Dibujar Flamas si los motores están encendidos
    if (animando && masaCombustibleActual > 0) {
      ctx.fillStyle = '#f59e0b'; // Naranja/Ambar
      ctx.beginPath();
      ctx.moveTo(80, 100);
      ctx.lineTo(80 - (30 + Math.random() * 30), 100 - 5);
      ctx.lineTo(80 - (30 + Math.random() * 30), 100 + 5);
      ctx.fill();
    }

    // 3. Dibujar el Cohete (Fijo en X=80)
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(140, 100); // Punta
    ctx.lineTo(80, 85);   // Cola arriba
    ctx.lineTo(80, 115);  // Cola abajo
    ctx.fill();
    
    // Ventana del cohete
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(110, 100, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function animar(tiempoActual) {
    if (!animando) return; // Evita frames fantasma si el usuario resetea a medio vuelo

    let dt = (tiempoActual - ultimoTiempo) / 1000;
    ultimoTiempo = tiempoActual;
    if (dt > 0.1) dt = 0.016;

    // FÍSICA: Consumo de masa
    if (masaCombustibleActual > 0) {
      masaCombustibleActual -= TASA_CONSUMO * dt;
      
      // Control para cuando se apaga el motor
      if (masaCombustibleActual <= 0) {
        masaCombustibleActual = 0;
        btnIgnicion.innerText = "Reiniciar"; // Avisa al usuario que puede reiniciar
      }
      
      // FÍSICA: Segunda Ley de Newton Dinámica (a = F / m)
      const masaTotalActual = MASA_VACIA + masaCombustibleActual;
      aceleracion = FUERZA_EMPUJE / masaTotalActual;
    } else {
      aceleracion = 0; // Se acabó el combustible, viaje por inercia
    }

    // Cinemática
    velocidad += aceleracion * dt;
    fondoOffset -= velocidad * dt * 5; // Factor de escala para el dibujo

    actualizarHUD();
    render();

    // Bucle recursivo
    if (animando) {
      requestAnimationFrame(animar);
    }
  }

  // Inicialización
  resetearSimulacion();
}