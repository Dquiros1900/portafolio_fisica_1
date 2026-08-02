// ==========================================
// SIMULACIÓN: ONDAS ESTACIONARIAS
// ==========================================
export function initOndasEstacionarias() {
  const canvas = document.getElementById('ondasCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Elementos de UI
  const sliderArmonico = document.getElementById('slider-onda-armonico');
  const sliderTension = document.getElementById('slider-onda-tension');
  const sliderDensidad = document.getElementById('slider-onda-densidad');
  const btnPausa = document.getElementById('btn-onda-pausa');

  const displayArmonico = document.getElementById('display-onda-armonico');
  const displayTension = document.getElementById('display-onda-tension');
  const displayDensidad = document.getElementById('display-onda-densidad');

  const hudFrecuencia = document.getElementById('hud-onda-frecuencia');
  const hudLambda = document.getElementById('hud-onda-lambda');
  const hudVelocidad = document.getElementById('hud-onda-velocidad');
  const hudNodos = document.getElementById('hud-onda-nodos');

  // Variables físicas del instrumento
  let armonico = parseInt(sliderArmonico?.value || 2, 10);
  let tension = parseFloat(sliderTension?.value || 40);
  let densidad = parseFloat(sliderDensidad?.value || 0.004);
  const longitudCuerda = 1.0; // Longitud normalizada L = 1 metro
  const amplitud = 50;        // Amplitud visual en píxeles

  let t = 0;
  let animacionActiva = true;

  // Event Listeners
  sliderArmonico?.addEventListener('input', (e) => {
    armonico = parseInt(e.target.value, 10);
    displayArmonico.textContent = `${armonico}° Armónico`;
  });

  sliderTension?.addEventListener('input', (e) => {
    tension = parseFloat(e.target.value);
    displayTension.textContent = `${tension} N`;
  });

  sliderDensidad?.addEventListener('input', (e) => {
    densidad = parseFloat(e.target.value);
    displayDensidad.textContent = `${densidad.toFixed(3)} kg/m`;
  });

  btnPausa?.addEventListener('click', () => {
    animacionActiva = !animacionActiva;
  });

  // Ciclo principal de dibujo y física
  function animar() {
    // 1. CÁLCULOS FÍSICOS
    // Velocidad de propagación: v = sqrt(T / μ)
    const velocidad = Math.sqrt(tension / densidad);
    // Longitud de onda para extremos fijos: λ_n = 2L / n
    const lambda = (2 * longitudCuerda) / armonico;
    // Frecuencia fundamental y armónicos: f_n = v / λ_n
    const frecuencia = velocidad / lambda;
    // Cantidad de Nodos y Antinodos para una cuerda fija en ambos extremos
    const totalNodos = armonico + 1;
    const totalAntinodos = armonico;

    // 2. ACTUALIZACIÓN DEL HUD
    if (hudFrecuencia) hudFrecuencia.textContent = `${frecuencia.toFixed(1)} Hz`;
    if (hudLambda) hudLambda.textContent = `${lambda.toFixed(2)} m`;
    if (hudVelocidad) hudVelocidad.textContent = `${velocidad.toFixed(1)} m/s`;
    if (hudNodos) hudNodos.textContent = `${totalNodos} / ${totalAntinodos}`;

    // 3. RENDERIZADO EN CANVAS
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const margenX = 50;
    const anchoCuerda = canvas.width - margenX * 2;
    const centroY = canvas.height / 2;

    // --- Puentes de sujeción del instrumento (Izquierda y Derecha) ---
    ctx.fillStyle = '#475569';
    ctx.fillRect(margenX - 10, centroY - 60, 10, 120);
    ctx.fillRect(margenX + anchoCuerda, centroY - 60, 10, 120);

    // --- Envolventes Teóricas (Líneas punteadas de máxima amplitud) ---
    ctx.beginPath();
    for (let x = 0; x <= anchoCuerda; x++) {
      const posRelativa = x / anchoCuerda; // normalizado de 0 a 1
      const kx = armonico * Math.PI * posRelativa;
      const yEnv = Math.sin(kx) * amplitud;
      x === 0 ? ctx.moveTo(margenX + x, centroY - yEnv) : ctx.lineTo(margenX + x, centroY - yEnv);
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();

    ctx.beginPath();
    for (let x = 0; x <= anchoCuerda; x++) {
      const posRelativa = x / anchoCuerda;
      const kx = armonico * Math.PI * posRelativa;
      const yEnv = Math.sin(kx) * amplitud;
      x === 0 ? ctx.moveTo(margenX + x, centroY + yEnv) : ctx.lineTo(margenX + x, centroY + yEnv);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // --- Onda Estacionaria Vibrante y(x, t) = A * sin(kx) * cos(wt) ---
    ctx.beginPath();
    for (let x = 0; x <= anchoCuerda; x++) {
      const posRelativa = x / anchoCuerda;
      const kx = armonico * Math.PI * posRelativa;
      // Frecuencia escalada visualmente para que sea observable
      const wt = t * (frecuencia * 0.1); 
      const y = Math.sin(kx) * Math.cos(wt) * amplitud;

      const canvasX = margenX + x;
      const canvasY = centroY + y;
      x === 0 ? ctx.moveTo(canvasX, canvasY) : ctx.lineTo(canvasX, canvasY);
    }
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    // --- Dibujo de Nodos (Puntos rojos inmóviles) ---
    for (let i = 0; i <= armonico; i++) {
      const nodoX = margenX + (anchoCuerda / armonico) * i;
      ctx.beginPath();
      ctx.arc(nodoX, centroY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444'; // Rojo indicando desplazamiento cero
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // --- Dibujo de Antinodos (Puntos ámbar de máxima oscilación) ---
    for (let i = 0; i < armonico; i++) {
      const antinodoX = margenX + (anchoCuerda / armonico) * (i + 0.5);
      const kx = armonico * Math.PI * ((i + 0.5) / armonico);
      const wt = t * (frecuencia * 0.1);
      const antinodoY = centroY + Math.sin(kx) * Math.cos(wt) * amplitud;

      ctx.beginPath();
      ctx.arc(antinodoX, antinodoY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b'; // Ámbar indicando antinodo
      ctx.fill();
    }

    if (animacionActiva) {
      t += 0.4;
    }

    requestAnimationFrame(animar);
  }

  animar();
}

// Inicializar al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
  initOndasEstacionarias();
});