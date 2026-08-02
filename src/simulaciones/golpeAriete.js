export function iniciarSimulacionAriete() {
  const canvas = document.getElementById('arieteCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Elementos de Control UI
  const sVelocidad = document.getElementById('slider-ariete-vel');
  const sSonido = document.getElementById('slider-ariete-sonido');
  const sPresion = document.getElementById('slider-ariete-presion');

  const dVelocidad = document.getElementById('display-ariete-vel');
  const dSonido = document.getElementById('display-ariete-sonido');
  const dPresion = document.getElementById('display-ariete-presion');

  const btnCerrar = document.getElementById('btn-ariete-cerrar');
  const btnReset = document.getElementById('btn-ariete-reset');

  // Elementos del HUD
  const hudSigma = document.getElementById('hud-ariete-sigma');
  const hudDeltaP = document.getElementById('hud-ariete-deltap');
  const hudPMax = document.getElementById('hud-ariete-pmax');
  const hudEstado = document.getElementById('hud-ariete-estado');

  // Constantes físicas del fluido (Agua)
  const DENSIDAD = 1000; // kg/m³
  const PRESION_VAPOR = 2300; // Pa (2.3 kPa a temperatura ambiente)

  // Estado del Sistema
  let valvulaCerrada = false;
  let ondaX = canvas.width - 80; // Posición de la onda transitoria
  let animandoOnda = false;
  let particulas = [];
  let burbujas = [];
  let ultimoTiempo = performance.now();

  // Inicializar partículas de flujo
  for (let i = 0; i < 40; i++) {
    particulas.push({
      x: Math.random() * (canvas.width - 100),
      y: 105 + Math.random() * 70,
      r: 3 + Math.random() * 2
    });
  }

  // Listeners para actualizar displays
  sVelocidad.addEventListener('input', () => {
    dVelocidad.innerText = `${parseFloat(sVelocidad.value).toFixed(1)} m/s`;
  });
  sSonido.addEventListener('input', () => {
    dSonido.innerText = `${sSonido.value} m/s`;
  });
  sPresion.addEventListener('input', () => {
    dPresion.innerText = `${sPresion.value} kPa`;
  });

  // Botón: Cerrar Válvula Súbitamente
  btnCerrar.addEventListener('click', () => {
    if (!valvulaCerrada) {
      valvulaCerrada = true;
      animandoOnda = true;
      ondaX = canvas.width - 80;
      burbujas = [];
    }
  });

  // Botón: Abrir Flujo / Reiniciar
  btnReset.addEventListener('click', () => {
    valvulaCerrada = false;
    animandoOnda = false;
    ondaX = canvas.width - 80;
    burbujas = [];
  });

  function render(tiempoActual) {
    let dt = (tiempoActual - ultimoTiempo) / 1000;
    ultimoTiempo = tiempoActual;
    if (dt > 0.1) dt = 0.016;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const vFlujo = parseFloat(sVelocidad.value);
    const aSonido = parseFloat(sSonido.value);
    const pEstaticaKPa = parseFloat(sPresion.value);
    const pEstaticaPa = pEstaticaKPa * 1000;

    // FÍSICA: Cálculos hidrodinámicos[cite: 32]
    const deltaP_MPa = (DENSIDAD * aSonido * vFlujo) / 1e6; // MPa
    const deltaP_kPa = deltaP_MPa * 1000;
    const pMax_kPa = valvulaCerrada ? (pEstaticaKPa + deltaP_kPa) : pEstaticaKPa;

    const pDinamica = 0.5 * DENSIDAD * Math.pow(vFlujo, 2);
    const sigma = (pEstaticaPa - PRESION_VAPOR) / (pDinamica || 1);

    // Actualización del HUD
    if (hudSigma) hudSigma.innerText = sigma.toFixed(2);
    if (hudDeltaP) hudDeltaP.innerText = valvulaCerrada ? `${deltaP_MPa.toFixed(2)} MPa` : "0.00 MPa";
    if (hudPMax) hudPMax.innerText = `${pMax_kPa.toFixed(1)} kPa`;

    let estadoTexto = "ESTABLE";
    let estadoColor = "#10b981"; // Emerald

    if (valvulaCerrada) {
      if (sigma < 1.5) {
        estadoTexto = "CAVITACIÓN CRÍTICA";
        estadoColor = "#f43f5e"; // Rose / Red
      } else {
        estadoTexto = "GOLPE DE ARIETE";
        estadoColor = "#f59e0b"; // Amber
      }
    } else if (sigma < 1.5) {
      estadoTexto = "RIESGO CAVITACIÓN";
      estadoColor = "#f59e0b";
    }

    if (hudEstado) {
      hudEstado.innerText = estadoTexto;
      hudEstado.style.color = estadoColor;
    }

    // 1. DIBUJAR LA TUBERÍA
    const topY = 90;
    const botY = 190;
    const valvulaX = canvas.width - 80;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, topY, valvulaX - 20, botY - topY);

    // Bordes de la tubería (cambian de color con sobrepresión alta)
    ctx.strokeStyle = (valvulaCerrada && sigma < 1.5) ? '#e11d48' : '#64748b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(20, topY);
    ctx.lineTo(valvulaX, topY);
    ctx.moveTo(20, botY);
    ctx.lineTo(valvulaX, botY);
    ctx.stroke();

    // 2. ONDA DE SOBREPRESIÓN (GOLPE DE ARIETE)[cite: 32]
    if (valvulaCerrada && animandoOnda) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)'; // Zona de sobrepresión roja
      ctx.fillRect(ondaX, topY, valvulaX - ondaX, botY - topY);

      // Línea de frente de onda
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ondaX, topY);
      ctx.lineTo(ondaX, botY);
      ctx.stroke();

      // Desplazamiento del pulso hacia la izquierda[cite: 32]
      ondaX -= (aSonido * 0.15) * dt;
      if (ondaX < 20) {
        ondaX = 20;
        animandoOnda = false;
      }
    }

    // 3. DIBUJAR PARTÍCULAS DEL FLUIDO
    ctx.fillStyle = '#06b6d4';
    particulas.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      if (!valvulaCerrada) {
        p.x += vFlujo * dt * 25;
        if (p.x > valvulaX - 5) p.x = 20;
      } else if (p.x < ondaX) {
        // Siguen fluyendo solo antes del frente de onda transitoria
        p.x += vFlujo * dt * 15;
        if (p.x >= ondaX) p.x = ondaX - 2;
      }
    });

    // 4. BURBUJAS DE CAVITACIÓN E IMPLOSIÓN[cite: 32]
    if (valvulaCerrada && sigma < 1.5) {
      if (Math.random() < 0.4) {
        burbujas.push({
          x: ondaX + Math.random() * (valvulaX - ondaX),
          y: topY + 15 + Math.random() * (botY - topY - 30),
          r: 1,
          maxR: 4 + Math.random() * 6,
          creciendo: true
        });
      }

      for (let i = burbujas.length - 1; i >= 0; i--) {
        let b = burbujas[i];
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();

        if (b.creciendo) {
          b.r += 25 * dt;
          if (b.r >= b.maxR) b.creciendo = false;
        } else {
          b.r -= 35 * dt; // Implosión rápida[cite: 32]
          if (b.r <= 0.5) burbujas.splice(i, 1);
        }
      }
    }

    // 5. DIBUJAR LA VÁLVULA DIGITAL
    ctx.fillStyle = valvulaCerrada ? '#f43f5e' : '#10b981';
    ctx.fillRect(valvulaX - 6, topY - 15, 12, botY - topY + 30);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}