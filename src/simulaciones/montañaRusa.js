/*export function iniciarSimulacionMontanaRusa() {
  const canvas = document.getElementById('montanaCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Captura de HUD y Controles
  const hudTotal = document.getElementById('hud-energia-total');
  const hudPotencial = document.getElementById('hud-energia-potencial');
  const hudCinetica = document.getElementById('hud-energia-cinetica-mr');
  const hudVelocidad = document.getElementById('hud-velocidad-mr');
  const sliderAltura = document.getElementById('slider-altura');
  const displayAltura = document.getElementById('display-altura');
  const btnSoltar = document.getElementById('btn-soltar');

  // Constantes Físicas
  const masa = 2.0; // Carrito de 2 kg
  const gravedad = 9.81;
  const ESCALA_METROS = 50; // 50 píxeles = 1 metro

  // Definición geométrica de la pista (Una curva sinusoidal suave)
  // El suelo o altura cero de la física estará en Y = 200px
  const Y_SUELO = 200; 

  // Estado del carrito
  let carritoX = 50; // Posición horizontal inicial en píxeles
  let velocidad = 0;
  let animando = false;
  let ultimoTiempo = performance.now();

  // Función matemática que devuelve la altura de la pista (Y en píxeles) para cualquier X
  function obtenerY_Pista(x) {
    // Es una curva que baja y vuelve a subir suavemente
    return Y_SUELO - 40 - Math.sin(x * 0.015) * 60;
  }

  // Actualizar indicador del slider
  sliderAltura.addEventListener('input', () => {
    displayAltura.innerText = `${sliderAltura.value}px`;
    if (!animando) renderEstatico(); // Repintar para ver el cambio de altura inicial
  });

  // Evento para soltar el carrito
  btnSoltar.addEventListener('click', () => {
    carritoX = 50; // Reiniciar al inicio de la pista
    velocidad = 0;
    ultimoTiempo = performance.now();
    
    if (!animando) {
      animando = true;
      requestAnimationFrame(animar);
    }
  });

  function animar(tiempoActual) {
    let dt = (tiempoActual - ultimoTiempo) / 1000;
    ultimoTiempo = tiempoActual;
    if (dt > 0.1) dt = 0.016;

    // 1. OBTENER ALTURAS (En píxeles y metros)
    const alturaInicialPx = parseFloat(sliderAltura.value);
    const yActualPx = obtenerY_Pista(carritoX);
    
    // Convertimos las alturas a metros reales midiendo desde el Y_SUELO hacia arriba
    const hInicialMetros = (Y_SUELO - (Y_SUELO - alturaInicialPx)) / ESCALA_METROS; 
    const hActualMetros = (Y_SUELO - yActualPx) / ESCALA_METROS;

    // 2. CÁLCULOS ENERGÉTICOS (Leyes físicas de conservación)
    const energiaMecanicaTotal = masa * gravedad * (alturaInicialPx / ESCALA_METROS);
    let energiaPotencial = masa * gravedad * hActualMetros;
    
    // Evitar desbordamientos de energía por aproximaciones numéricas
    if (energiaPotencial > energiaMecanicaTotal) energiaPotencial = energiaMecanicaTotal;
    
    // K = E_total - U
    const energiaCinetica = energiaMecanicaTotal - energiaPotencial;
    
    // v = sqrt(2K / m)
    velocidad = Math.sqrt((2 * energiaCinetica) / masa);

    // 3. ACTUALIZAR POSICIÓN HORIZONTAL
    if (animando) {
      // Avanzamos en X proporcional a la velocidad real (convertida a píxeles/segundo)
      // Usamos un multiplicador para que visualmente corresponda a la inclinación
      carritoX += velocidad * ESCALA_METROS * dt;
    }

    // Terminar simulación si llega al final del canvas
    if (carritoX > canvas.width - 20) {
      carritoX = canvas.width - 20;
      animando = false;
    }

    // 4. ACTUALIZAR HUD
    if (hudTotal) hudTotal.innerText = `${energiaMecanicaTotal.toFixed(2)} J`;
    if (hudPotencial) hudPotencial.innerText = `${energiaPotencial.toFixed(2)} J`;
    if (hudCinetica) hudCinetica.innerText = `${energiaCinetica.toFixed(2)} J`;
    if (hudVelocidad) hudVelocidad.innerText = `${velocidad.toFixed(2)} m/s`;

    // 5. RENDERIZADO DEL CANVAS
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujar la Pista (Línea continua)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      if (x === 0) ctx.moveTo(x, obtenerY_Pista(x));
      else ctx.lineTo(x, obtenerY_Pista(x));
    }
    ctx.stroke();

    // Dibujar el Suelo de Referencia (Línea punteada)
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, Y_SUELO);
    ctx.lineTo(canvas.width, Y_SUELO);
    ctx.stroke();
    ctx.setLineDash([]); // Quitar el punteado para los demás dibujos

    // Dibujar el Carrito (Círculo o bloque sobre la pista)
    ctx.fillStyle = animando ? '#06b6d4' : '#64748b';
    ctx.beginPath();
    // Centramos el carrito en su X e Y actuales de la curva de la pista
    ctx.arc(carritoX, yActualPx - 8, 8, 0, Math.PI * 2);
    ctx.fill();

    if (animando) {
      requestAnimationFrame(animar);
    }
  }

  // Permite ver la pista y el carrito posicionado antes de darle "Soltar"
  function renderEstatico() {
    ultimoTiempo = performance.now();
    animar(ultimoTiempo);
  }

  renderEstatico();
}
  */
export function iniciarSimulacionMontanaRusa() {
  const canvas = document.getElementById('montanaCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // ==========================================
  // 1. CAPTURA DE COMPONENTES DEL DOM
  // ==========================================
  const hudTotal = document.getElementById('hud-energia-total');
  const hudPotencial = document.getElementById('hud-energia-potencial');
  const hudCinetica = document.getElementById('hud-energia-cinetica-mr');
  const hudVelocidad = document.getElementById('hud-velocidad-mr');
  const sliderAltura = document.getElementById('slider-altura');
  const displayAltura = document.getElementById('display-altura');
  const btnSoltar = document.getElementById('btn-soltar');

  // ==========================================
  // 2. CONSTANTES FÍSICAS Y GEOMETRÍA
  // ==========================================
  const masa = 2.0; // Carrito de 2.0 kg
  const gravedad = 9.81;
  const ESCALA_METROS = 50; // Escalado: 50 píxeles equivalen a 1 metro real
  const Y_SUELO = 200; // Altura cero de la física situada a 200px del techo del canvas

  // REGLA DE NEGOCIO CRÍTICA: Umbral estricto definido para superar la colina
  const ALTURA_CRITICA_METROS = 2.1; 

  // ==========================================
  // 3. ESTADO DINÁMICO DEL SISTEMA
  // ==========================================
  let carritoX = 50; // Posición horizontal inicial fija
  let velocidad = 0; // Velocidad inicial en m/s
  let animando = false; // Bandera de control del bucle de física
  let ultimoTiempo = performance.now(); // Rastreador de Delta Time

  // Función matemática que modela el relieve de la pista (onda sinusoidal)
  function obtenerY_Pista(x) {
    return Y_SUELO - 40 - Math.sin(x * 0.015) * 60;
  }

  // Traductor de coordenadas: Convierte metros reales a su posición Y en el canvas
  function metrosAPixeles(metros) {
    return Y_SUELO - (metros * ESCALA_METROS);
  }

  // ==========================================
  // 4. LÓGICA DE VALIDACIÓN Y CONTROL (UX/UI)
  // ==========================================
  function actualizarEstadoInteractivo() {
    const alturaSeleccionada = parseFloat(sliderAltura.value);
    
    // Condición estricta: Solo es válido si iguala o supera el umbral físico de 2.1m
    const esSuficiente = alturaSeleccionada >= ALTURA_CRITICA_METROS;
    
    // Sincronización de la interfaz: Bloquea o libera el disparo de la animación
    btnSoltar.disabled = !esSuficiente;
    btnSoltar.style.opacity = esSuficiente ? "1" : "0.5";
    btnSoltar.style.cursor = esSuficiente ? "pointer" : "not-allowed";
    
    return esSuficiente;
  }

  // Escuchador del slider: Actualiza texto, valida interfaz y redibuja la cota estática
  sliderAltura.addEventListener('input', () => {
    displayAltura.innerText = `${sliderAltura.value} m`;
    actualizarEstadoInteractivo();
    if (!animando) renderEstatico();
  });

  // Escuchador del botón: Dispara el movimiento si la validación física es correcta
  btnSoltar.addEventListener('click', () => {
    if (!actualizarEstadoInteractivo()) return; // Freno de mano algorítmico
    
    carritoX = 50; // Resetea el carrito al inicio de la colina
    velocidad = 0;
    ultimoTiempo = performance.now();
    
    if (!animando) {
      animando = true;
      requestAnimationFrame(animar);
    }
  });

  // ==========================================
  // 5. MOTOR FÍSICO Y RENDERIZADO (LOOP)
  // ==========================================
  function animar(tiempoActual) {
    let dt = (tiempoActual - ultimoTiempo) / 1000;
    ultimoTiempo = tiempoActual;
    if (dt > 0.1) dt = 0.016; // Seguro contra congelamientos del navegador

    // Captura de variables físicas instantáneas
    const hInicialMetros = parseFloat(sliderAltura.value);
    const yActualPx = obtenerY_Pista(carritoX);
    // Calcula la altura del frame actual midiendo hacia arriba desde el suelo establecido
    const hActualMetros = Math.max(0, (Y_SUELO - yActualPx) / ESCALA_METROS);

    // Ley de Conservación: Em = m * g * h_inicial
    const energiaMecanicaTotal = masa * gravedad * hInicialMetros;
    // Energía Potencial instantánea: U = m * g * h_actual
    let energiaPotencial = masa * gravedad * hActualMetros;
    
    // Salvaguarda matemática contra desbordamientos numéricos por redondeo
    if (energiaPotencial > energiaMecanicaTotal) energiaPotencial = energiaMecanicaTotal;
    
    // Energía Cinética por sustracción limpia: K = Em - U
    const energiaCinetica = Math.max(0, energiaMecanicaTotal - energiaPotencial);
    // Despeje cinemático directo de la velocidad: v = sqrt(2K / m)
    velocidad = Math.sqrt((2 * energiaCinetica) / masa);

    // Integración por tiempo: Desplaza el carrito en el eje X si la animación sigue activa
    if (animando) {
      carritoX += velocidad * ESCALA_METROS * dt;
    }

    // Condición de parada: Si el carrito alcanza el borde derecho del lienzo, frena
    if (carritoX > canvas.width - 20) {
      carritoX = canvas.width - 20;
      animando = false;
    }

    // Actualización del HUD numérico en tiempo real
    if (hudTotal) hudTotal.innerText = `${energiaMecanicaTotal.toFixed(2)} J`;
    if (hudPotencial) hudPotencial.innerText = `${energiaPotencial.toFixed(2)} J`;
    if (hudCinetica) hudCinetica.innerText = `${energiaCinetica.toFixed(2)} J`;
    if (hudVelocidad) hudVelocidad.innerText = `${velocidad.toFixed(2)} m/s`;

    // Operaciones de dibujo en el lienzo Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // DIBUJO DE LA COTA VISUAL (Guía Dinámica de Advertencia)
    if (!animando) {
      const yCota = metrosAPixeles(hInicialMetros);
      // Sincronización absoluta: Usa la misma constante de control de la UI
      const esSuficiente = hInicialMetros >= ALTURA_CRITICA_METROS;
      
      ctx.strokeStyle = esSuficiente ? '#22c55e' : '#ef4444'; // Verde (OK) o Rojo (Insuficiente)
      ctx.setLineDash([5, 5]); // Define trazo punteado
      ctx.beginPath();
      ctx.moveTo(0, yCota);
      ctx.lineTo(carritoX, yCota);
      ctx.stroke();
      ctx.setLineDash([]); // Restaura trazo sólido continuo
    }

    // DIBUJO DE LA PISTA (Riel de la montaña rusa)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      ctx.lineTo(x, obtenerY_Pista(x));
    }
    ctx.stroke();

    // DIBUJO DEL OBJETO (Carrito/Esfera)
    ctx.fillStyle = animando ? '#06b6d4' : '#64748b'; // Cyan en movimiento, Slate estático
    ctx.beginPath();
    ctx.arc(carritoX, yActualPx - 8, 8, 0, Math.PI * 2); // Posiciona restando su radio para no hundirse en el riel
    ctx.fill();

    // Recursividad del bucle
    if (animando) {
      requestAnimationFrame(animar);
    }
  }

  // Ejecutor estático inicial para procesar el dibujo base en frío antes del disparo
  function renderEstatico() {
    ultimoTiempo = performance.now();
    animar(ultimoTiempo);
  }

  // Inicialización del ecosistema al cargar la vista
  renderEstatico();
  actualizarEstadoInteractivo();
}