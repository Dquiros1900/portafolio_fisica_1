// src/simulaciones/fuerzaCentripeta.js

export function iniciarSimulacionCentripeta() {
  // 1. OBTENER ELEMENTOS DE LA INTERFAZ
  const canvas = document.getElementById('centripetaCanvas');
  const sliderVelocidad = document.getElementById('slider-velocidad');
  const displayVelocidad = document.getElementById('display-velocidad');
  if (!canvas || !sliderVelocidad) return;

  const ctx = canvas.getContext('2d');

  // MEJORA 1: Hacer el slider fluido permitiendo decimales
  sliderVelocidad.step = "0.1"; 

  // 2. CONFIGURACIÓN DEL ENTORNO FÍSICO
  const centroX = canvas.width / 2;
  const centroY = canvas.height / 2;
  const radio = 100;
  
  // El límite máximo de agarre de las llantas
  const friccionMaxima = 0.5; 
  
  // Variables de estado del coche
  let angulo = 0;
  let cocheX = 0;
  let cocheY = 0;
  
  let estaDerrapando = false;
  let vectorDerrapeX = 0;
  let vectorDerrapeY = 0;
  
  // MEJORA 2: Variables para controlar el tiempo del error
  let tiempoDerrapando = 0; 

  // 3. EL BUCLE PRINCIPAL (Flujo continuo)
  function animar() {
    // A) Leer la interacción del usuario
    const velocidad = parseFloat(sliderVelocidad.value);
    displayVelocidad.innerText = velocidad.toFixed(1);

    // B) Borrar la pantalla para el nuevo fotograma
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // C) Dibujar la pista circular (referencia visual)
    ctx.beginPath();
    ctx.arc(centroX, centroY, radio, 0, Math.PI * 2);
    ctx.strokeStyle = '#334155'; // Gris oscuro
    ctx.lineWidth = 20;
    ctx.stroke();

    // D) LA FÍSICA: Calcular la fuerza centrípeta actual
    const fuerzaCentripeta = (velocidad * velocidad) / radio;

    // E) EL FLUJO DE TOMA DE DECISIONES
    if (!estaDerrapando) {
      
      // Pregunta clave: ¿Superamos el agarre de la llanta?
      if (fuerzaCentripeta > friccionMaxima) {
        estaDerrapando = true; 
        tiempoDerrapando = 0; // Iniciar el reloj de choque
        
        // Calcular la línea recta (Tangente).
        // Modificado a * 0.25 para que derrape un poco más lento a la vista
        vectorDerrapeX = Math.cos(angulo + Math.PI / 2) * (velocidad * 0.25);
        vectorDerrapeY = Math.sin(angulo + Math.PI / 2) * (velocidad * 0.25);
      } else {
        // Todo está bien, el coche sigue la curva
        angulo += velocidad * 0.01; 
        cocheX = centroX + radio * Math.cos(angulo);
        cocheY = centroY + radio * Math.sin(angulo);
      }
      
    } else {
      // MEJORA 2: El coche avanza en línea recta y el tiempo corre
      cocheX += vectorDerrapeX;
      cocheY += vectorDerrapeY;
      tiempoDerrapando++;
      
      // Lógica de reinicio basada en tiempo: 
      // Esperar 120 fotogramas (aprox. 2 segundos completos) antes de reiniciar
      if (tiempoDerrapando > 120) {
        estaDerrapando = false;
        sliderVelocidad.value = 4; // Bajar la velocidad automáticamente a zona segura
      }
    }

    // F) DIBUJAR EL COCHE
    ctx.beginPath();
    ctx.arc(cocheX, cocheY, 8, 0, Math.PI * 2);
    ctx.fillStyle = estaDerrapando ? '#ef4444' : '#22d3ee'; // Rojo vs Cyan
    ctx.fill();

    // G) TEXTO DE ANÁLISIS EN PANTALLA (HUD)
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText(`Fuerza Centrípeta: ${fuerzaCentripeta.toFixed(3)}`, 10, 20);
    ctx.fillText(`Límite Fricción  : ${friccionMaxima.toFixed(3)}`, 10, 40);
    
    // MEJORA 2: Mensaje de error mucho más notable y persistente
    if (estaDerrapando) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`¡PÉRDIDA DE TRACCIÓN!`, 10, 70);
      ctx.fillStyle = '#f87171';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Reiniciando simulador en breve...`, 10, 90);
    }

    // H) Repetir el ciclo
    requestAnimationFrame(animar);
  }

  // Encender el motor
  animar();
}