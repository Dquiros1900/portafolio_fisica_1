// ==========================================
// SIMULACIÓN: PÉNDULO DE TORSIÓN
// ==========================================
export function initPénduloTorsion() {
  const canvas = document.getElementById('torsionCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Elementos del DOM (Sliders y HUD)
  const sliderKappa = document.getElementById('slider-torsion-kappa');
  const sliderInercia = document.getElementById('slider-torsion-inercia');
  const sliderAngulo = document.getElementById('slider-torsion-angulo');
  const btnReiniciar = document.getElementById('btn-torsion-reiniciar');

  const displayKappa = document.getElementById('display-torsion-kappa');
  const displayInercia = document.getElementById('display-torsion-inercia');
  const displayAngulo = document.getElementById('display-torsion-angulo');

  const hudPeriodo = document.getElementById('hud-torsion-periodo');
  const hudAngulo = document.getElementById('hud-torsion-angulo');
  const hudTorque = document.getElementById('hud-torsion-torque');
  const hudOmega = document.getElementById('hud-torsion-omega');

  // Variables físicas de la simulación
  let kappa = parseFloat(sliderKappa?.value || 0.15);
  let inercia = parseFloat(sliderInercia?.value || 120);
  let theta = parseFloat(sliderAngulo?.value || 1.57);
  let omega = 0;
  let alfa = 0;
  const dt = 0.5; // Paso de tiempo de simulación

  // Función para reiniciar el estado de oscilación
  function reiniciarPéndulo() {
    kappa = parseFloat(sliderKappa.value);
    inercia = parseFloat(sliderInercia.value);
    theta = parseFloat(sliderAngulo.value);
    omega = 0;
  }

  // Event Listeners de UI
  sliderKappa?.addEventListener('input', (e) => {
    kappa = parseFloat(e.target.value);
    displayKappa.textContent = kappa.toFixed(2);
  });

  sliderInercia?.addEventListener('input', (e) => {
    inercia = parseFloat(e.target.value);
    displayInercia.textContent = Math.round(inercia);
  });

  sliderAngulo?.addEventListener('input', (e) => {
    theta = parseFloat(e.target.value);
    displayAngulo.textContent = `${theta.toFixed(2)} rad`;
    omega = 0; // Pausa el giro mientras el usuario posiciona
  });

  btnReiniciar?.addEventListener('click', reiniciarPéndulo);

  // Ciclo principal de animación (Canvas Render Loop)
  function animar() {
    // 1. CÁLCULO FÍSICO
    // τ = -κ * θ[cite: 4]
    const torque = -kappa * theta;
    // α = τ / I[cite: 4]
    alfa = torque / (inercia * 0.1); // Factor de escala para inercia en pantalla
    
    // Integración de velocidad y posición angular
    omega += alfa * dt;
    omega *= 0.9995; // Ligero amortiguamiento
    theta += omega * dt;

    // Cálculo del Periodo Teórico: T = 2π * sqrt(I / κ)[cite: 4]
    const periodoTeorico = 2 * Math.PI * Math.sqrt((inercia * 0.1) / kappa) * 0.1;

    // 2. ACTUALIZAR HUD
    if (hudPeriodo) hudPeriodo.textContent = `${periodoTeorico.toFixed(2)} s`;
    if (hudAngulo) hudAngulo.textContent = `${theta.toFixed(2)} rad`;
    if (hudTorque) hudTorque.textContent = `${torque.toFixed(2)} N·m`;
    if (hudOmega) hudOmega.textContent = `${omega.toFixed(2)} rad/s`;

    // 3. DIBUJAR EN CANVAS
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerX = canvas.width / 2;
    const centerY = 190;

    // --- Soporte Superior ---
    ctx.fillStyle = '#475569';
    ctx.fillRect(centerX - 60, 20, 120, 10);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 60, 20, 120, 10);

    // --- Alambre de Torsión ---
    ctx.beginPath();
    ctx.moveTo(centerX, 30);
    ctx.lineTo(centerX, centerY);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Efecto visual de tensión en el alambre (espiral/marca)
    ctx.save();
    ctx.translate(centerX, 100);
    ctx.rotate(theta * 0.3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-6, -3, 12, 6);
    ctx.restore();

    // --- Disco Principal (Vista en Perspectiva Isométrica) ---
    ctx.save();
    ctx.translate(centerX, centerY);

    // Dibujar disco en elipse
    ctx.beginPath();
    ctx.ellipse(0, 0, 110, 45, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0284c7';
    ctx.stroke();

    // --- Líneas y marcas de rotación (Indicadores angulares) ---
    // Radio de referencia fijo (0 grados)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(110, 0);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Línea de orientación actual del disco (con el ángulo θ)
    const discX = Math.cos(theta) * 110;
    const discY = Math.sin(theta) * 45;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(discX, discY);
    ctx.strokeStyle = '#f59e0b'; // Color ámbar indicador
    ctx.lineWidth = 3;
    ctx.stroke();

    // Marcador en el borde exterior del disco
    ctx.beginPath();
    ctx.arc(discX, discY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Eje central (Punto de anclaje)
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    ctx.restore();

    requestAnimationFrame(animar);
  }

  animar();
}

// Inicializar la simulación si el documento está listo
document.addEventListener('DOMContentLoaded', () => {
  initPénduloTorsion();
});