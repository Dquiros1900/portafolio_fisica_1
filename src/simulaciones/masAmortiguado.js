// ==========================================
// SIMULACIÓN 13: MAS AMORTIGUADO
// ==========================================
export function initMASAmortiguado() {
  const canvas = document.getElementById('masAmortiguadoCanvas');
  const sliderB = document.getElementById('slider-mas-amortiguado');
  const displayB = document.getElementById('display-mas-amortiguado');
  
  // Elementos HUD
  const hudPos = document.getElementById('hud-mas-posicion');
  const hudFuerza = document.getElementById('hud-mas-fuerza');
  const hudFriccion = document.getElementById('hud-mas-friccion');
  const hudAmplitud = document.getElementById('hud-mas-amplitud');

  if (!canvas || !sliderB) {
    console.warn('No se encontró el canvas o el slider para MAS Amortiguado.');
    return;
  }
  
  const ctx = canvas.getContext('2d');

  // Parámetros físicos (protegidos con valor por defecto si parseFloat falla)
  const masa = 1.0;                            // kg
  const k = 0.05;                              // Constante elástica del resorte (N/px)
  let b = parseFloat(sliderB.value) || 0.05;   // Coeficiente de amortiguamiento viscoso

  // Variables cinemáticas
  let x = 100.0;             // Posición inicial (px desde el equilibrio)
  let v = 0.0;               // Velocidad (px/frame)
  let a = 0.0;               // Aceleración (px/frame^2)
  let ampMaxima = Math.abs(x);

  // Escuchador del Slider protegido
  sliderB.addEventListener('input', (e) => {
    b = parseFloat(e.target.value) || 0;
    if (displayB) displayB.textContent = b.toFixed(2);
    
    // Reiniciar la oscilación si está casi detenida para percibir el cambio
    if (Math.abs(x) < 10 && Math.abs(v) < 0.5) {
      x = 100.0;
      v = 0.0;
      ampMaxima = 100.0;
    }
  });

  // Bucle de renderizado y cálculo físico (Euler)
  function animar() {
    // 1. Matemáticas del MAS Amortiguado: F_neta = -k*x - b*v
    const fRestitucion = -k * x;
    const fAmortiguada = -b * v;
    const fNeta = fRestitucion + fAmortiguada;

    // 2. Cinemática
    a = fNeta / masa;
    v += a;
    x += v;

    // Actualizar amplitud máxima vista en el ciclo actual
    if (Math.abs(v) < 0.5 && Math.abs(x) > 1.0) {
      ampMaxima = Math.abs(x);
    }

    // 3. Actualización de datos HUD
    if (hudPos) hudPos.textContent = `${x.toFixed(1)} px`;
    if (hudFuerza) hudFuerza.textContent = `${fRestitucion.toFixed(2)} N`;
    if (hudFriccion) hudFriccion.textContent = `${fAmortiguada.toFixed(2)} N`;
    if (hudAmplitud) hudAmplitud.textContent = `${ampMaxima.toFixed(1)} px`;

    // 4. Renderizado Gráfico
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centroX = canvas.width / 2;
    const centroY = canvas.height / 2;
    const posBloqueX = centroX + x;

    // Línea vertical central (Posición de Equilibrio x = 0)
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#475569'; // slate-600
    ctx.lineWidth = 1;
    ctx.moveTo(centroX, 20);
    ctx.lineTo(centroX, canvas.height - 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dibujar Resorte
    ctx.beginPath();
    ctx.strokeStyle = '#94a3b8'; // slate-400
    ctx.lineWidth = 2;
    ctx.moveTo(0, centroY);
    const espiras = 12;
    for (let i = 1; i <= espiras; i++) {
      const px = (posBloqueX / espiras) * i;
      const py = centroY + ((i % 2 === 0) ? 12 : -12);
      if (i === espiras) {
        ctx.lineTo(posBloqueX, centroY);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();

    // Dibujar Bloque de Masa
    const tamBloque = 40;
    ctx.fillStyle = '#06b6d4'; // cyan-500
    ctx.fillRect(posBloqueX - tamBloque / 2, centroY - tamBloque / 2, tamBloque, tamBloque);
    ctx.strokeStyle = '#0891b2'; // borde cyan-600
    ctx.lineWidth = 2;
    ctx.strokeRect(posBloqueX - tamBloque / 2, centroY - tamBloque / 2, tamBloque, tamBloque);

    // Etiqueta en el bloque
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('m', posBloqueX, centroY + 4);

    // Vector de velocidad temporal
    if (Math.abs(v) > 0.1) {
      ctx.beginPath();
      ctx.strokeStyle = '#f59e0b'; // amber-500
      ctx.lineWidth = 2;
      ctx.moveTo(posBloqueX, centroY - tamBloque / 2 - 10);
      ctx.lineTo(posBloqueX + v * 5, centroY - tamBloque / 2 - 10);
      ctx.stroke();
    }

    requestAnimationFrame(animar);
  }

  animar();
}