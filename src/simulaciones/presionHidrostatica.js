// ==========================================================
// SIMULACIÓN: PRESIÓN SOBRE LAS PAREDES DE UN CONTENEDOR
// ==========================================================
export function initPresiónParedes() {
  const canvas = document.getElementById('presionParedCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controles de UI
  const sliderAltura = document.getElementById('slider-presion-altura');
  const displayAltura = document.getElementById('display-presion-altura');

  // Elementos HUD
  const hudPresionMax = document.getElementById('hud-presion-max');
  const hudPresionMedia = document.getElementById('hud-presion-media');
  const hudFuerzaTotal = document.getElementById('hud-presion-fuerza');

  // Constantes Físicas
  const RHO = 1000;      // Densidad del agua en kg/m³
  const G = 9.81;        // Gravedad terrestre en m/s²
  const ANCHO_MURO = 2;  // Ancho virtual de la pared (metros)

  let altura = parseFloat(sliderAltura?.value || 6);

  sliderAltura?.addEventListener('input', (e) => {
    altura = parseFloat(e.target.value);
    if (displayAltura) displayAltura.textContent = `${altura.toFixed(1)} m`;
  });

  // Función de ayuda para trazar vectores horizontales con flecha
  function drawArrowHorizontal(ctx, fromX, fromY, length, color) {
    if (length <= 1) return;
    const toX = fromX + length;
    const toY = fromY;
    const headLen = 7;

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLen, toY - 4);
    ctx.lineTo(toX - headLen, toY + 4);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function animar() {
    // 1. CÁLCULOS FÍSICOS
    // Presión máxima en la base: P = ρ * g * h
    const presionMax = RHO * G * altura; // en Pascales (Pa)
    const presionMedia = presionMax / 2; // Presión media del perfil triangular
    const areaContacto = altura * ANCHO_MURO;
    const fuerzaTotal = presionMedia * areaContacto; // Fuerza en Newtons (N)

    // 2. ACTUALIZACIÓN DEL HUD (Transformación a kilopascales y kilonewtons)
    if (hudPresionMax) hudPresionMax.textContent = `${(presionMax / 1000).toFixed(1)} kPa`;
    if (hudPresionMedia) hudPresionMedia.textContent = `${(presionMedia / 1000).toFixed(1)} kPa`;
    if (hudFuerzaTotal) hudFuerzaTotal.textContent = `${(fuerzaTotal / 1000).toFixed(1)} kN`;

    // 3. RENDERIZADO EN CANVAS
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const margenX = 120;
    const sueloY = 260;
    const maxAlturaPx = 200; // Equivale a 10 metros en la escala visual
    const escalaPxPorMetro = maxAlturaPx / 10;
    const alturaLiquidoPx = altura * escalaPxPorMetro;
    const nivelAguaY = sueloY - alturaLiquidoPx;

    // --- Contenedor / Muro de Represa (Pared Derecha y Suelo) ---
    ctx.fillStyle = '#475569';
    // Muro principal
    ctx.fillRect(margenX + 160, sueloY - maxAlturaPx - 20, 16, maxAlturaPx + 36);
    // Suelo
    ctx.fillRect(margenX - 60, sueloY, 236, 16);

    // --- Masa del Líquido ---
    ctx.fillStyle = 'rgba(14, 165, 233, 0.35)'; // Azul translúcido (#0ea5e9)
    ctx.fillRect(margenX - 40, nivelAguaY, 200, alturaLiquidoPx);

    // Borde de la superficie del fluido
    ctx.beginPath();
    ctx.moveTo(margenX - 40, nivelAguaY);
    ctx.lineTo(margenX + 160, nivelAguaY);
    ctx.strokeStyle = '#38bdf8'; // Cyan principal
    ctx.lineWidth = 2;
    ctx.stroke();

    // --- Vectores de Presión Hidrostática (Empuje sobre la pared derecha) ---
    const divisiones = Math.floor(altura * 1.5);
    const stepY = alturaLiquidoPx / (divisiones + 1);

    for (let i = 1; i <= divisiones; i++) {
      const yVec = nivelAguaY + stepY * i;
      const profRelativa = (stepY * i) / alturaLiquidoPx; // Normalizado (0 a 1)
      
      // La longitud de la flecha crece de forma lineal según la profundidad
      const lengthVec = profRelativa * 110; 
      const startX = (margenX + 160) - lengthVec;

      // Color degradado (de cian suave cerca a la superficie a ámbar/rojo abajo)
      let colorVec = '#38bdf8';
      if (profRelativa > 0.75) colorVec = '#ef4444';      // Rojo (alta presión)
      else if (profRelativa > 0.45) colorVec = '#f59e0b'; // Ámbar (media presión)

      drawArrowHorizontal(ctx, startX, yVec, lengthVec - 2, colorVec);
    }

    // --- Perfil Teórico Triangular de Distribución de Presión ---
    ctx.beginPath();
    ctx.moveTo(margenX + 160, nivelAguaY);
    ctx.lineTo(margenX + 160 - 110, sueloY);
    ctx.lineTo(margenX + 160, sueloY);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // --- Indicador de Centro de Presión (h / 3 desde el fondo) ---
    const centroPresionY = sueloY - (alturaLiquidoPx / 3);
    ctx.beginPath();
    ctx.arc(margenX + 160, centroPresionY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    requestAnimationFrame(animar);
  }

  animar();
}

// Inicializador automático para el DOM
document.addEventListener('DOMContentLoaded', () => {
  initPresiónParedes();
});