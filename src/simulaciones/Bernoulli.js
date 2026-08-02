// ==========================================================
// SIMULACIÓN 17: PRESIÓN Y VELOCIDAD (EFECTO BERNOULLI / VENTURI)
// ==========================================================
export function iniciarSimulacionBernoulli() {
  const canvas = document.getElementById("bernoulliCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Controles de UI
  const sliderVel = document.getElementById("slider-bernoulli-vel");
  const displayVel = document.getElementById("display-bernoulli-vel");
  const sliderArea = document.getElementById("slider-bernoulli-area");
  const displayArea = document.getElementById("display-bernoulli-area");
  const selectEjemplo = document.getElementById("select-bernoulli-ejemplo");
  const btnReset = document.getElementById("btn-bernoulli-reset");

  // Elementos HUD
  const hudP1 = document.getElementById("hud-bernoulli-p1");
  const hudV2 = document.getElementById("hud-bernoulli-v2");
  const hudP2 = document.getElementById("hud-bernoulli-p2");
  const hudFuerza = document.getElementById("hud-bernoulli-fuerza");

  // Constantes Físicas
  const RHO = 1.225;          // Densidad del aire estándar en kg/m³
  const PRESION_ATM = 101325; // Presión base en Pascales (Pa)
  const AREA_BASE = 1.0;      // Área de sección transversal en m²
  const NUM_PARTICULAS = 80;

  // Estado Dinámico
  let velEntrada = parseFloat(sliderVel?.value || 5);
  let factorEstrechamiento = parseFloat(sliderArea?.value || 0.5);
  let modoAplicacion = selectEjemplo?.value || "venturi";
  let lastTime = performance.now();
  let particulas = [];

  class ParticulaFluido {
    constructor(x, y) {
      this.reset(x, y);
    }

    reset(x = 0, y = Math.random() * canvas.height) {
      this.x = x;
      this.y = y;
      this.radio = 2.5;
      this.color = "#38bdf8"; // Cyan principal
    }

    actualizar(v1, estrechamiento, modo, dt) {
      const centroX = canvas.width / 2;
      const anchoZona = canvas.width * 0.35;

      let vActual = v1;
      const distCentro = Math.abs(this.x - centroX);

      // Evaluar la influencia de la zona aerodinámica o de estrechamiento
      if (distCentro < anchoZona) {
        const influencia = Math.cos((distCentro / anchoZona) * (Math.PI / 2));
        const aumentoVel = (1 / estrechamiento) - 1;
        vActual = v1 * (1 + aumentoVel * influencia);

        // Desvíos direccionales en Y en función de la aplicación física
        if (modo === "venturi") {
          const centroY = canvas.height / 2;
          this.y += (centroY - this.y) * 0.03 * influencia;
        } else if (modo === "avion") {
          if (this.y < canvas.height * 0.55) {
            this.y -= 0.8 * influencia;
          }
        } else if (modo === "balon") {
          this.y += 0.5 * influencia;
        }
      }

      // Avance proporcional al delta time y velocidad (con factor de escala px)
      this.x += vActual * dt * 35;

      // Color dinámico según la velocidad instantánea
      if (vActual > v1 * 1.3) {
        this.color = "#ef4444"; // Rojo (máxima velocidad / mínima presión)
      } else if (vActual > v1 * 1.1) {
        this.color = "#f59e0b"; // Ámbar (zona de transición)
      } else {
        this.color = "#38bdf8"; // Cyan
      }

      // Reingreso continuo por la izquierda al salir del canvas
      if (this.x > canvas.width) {
        this.reset(0, Math.random() * canvas.height);
      }
    }

    dibujar(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radio, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  function inicializarParticulas() {
    particulas = [];
    for (let i = 0; i < NUM_PARTICULAS; i++) {
      particulas.push(
        new ParticulaFluido(
          Math.random() * canvas.width,
          Math.random() * canvas.height
        )
      );
    }
  }

  function dibujarContextoGrafico(modo, estrechamiento) {
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.fillStyle = "#1e293b";

    if (modo === "venturi") {
      const margenY = (canvas.height * (1 - estrechamiento)) / 2;

      // Pared Superior
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(canvas.width * 0.3, 20);
      ctx.lineTo(canvas.width * 0.45, margenY);
      ctx.lineTo(canvas.width * 0.55, margenY);
      ctx.lineTo(canvas.width * 0.7, 20);
      ctx.lineTo(canvas.width, 20);
      ctx.stroke();

      // Pared Inferior
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 20);
      ctx.lineTo(canvas.width * 0.3, canvas.height - 20);
      ctx.lineTo(canvas.width * 0.45, canvas.height - margenY);
      ctx.lineTo(canvas.width * 0.55, canvas.height - margenY);
      ctx.lineTo(canvas.width * 0.7, canvas.height - 20);
      ctx.lineTo(canvas.width, canvas.height - 20);
      ctx.stroke();
    } else if (modo === "avion") {
      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.3, canvas.height * 0.55);
      ctx.bezierCurveTo(
        canvas.width * 0.35, canvas.height * 0.3,
        canvas.width * 0.55, canvas.height * 0.35,
        canvas.width * 0.7, canvas.height * 0.58
      );
      ctx.lineTo(canvas.width * 0.3, canvas.height * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (modo === "balon") {
      const centroX = canvas.width / 2;
      const centroY = canvas.height / 2;
      const radioBalon = 32;

      ctx.beginPath();
      ctx.arc(centroX, centroY, radioBalon, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.stroke();

      // Línea de spin (Magnus)
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centroX, centroY, radioBalon - 8, 0, Math.PI * 1.5);
      ctx.stroke();
    }
  }

  // Event Listeners de Interfaz
  sliderVel?.addEventListener("input", (e) => {
    velEntrada = parseFloat(e.target.value);
    if (displayVel) displayVel.textContent = `${velEntrada.toFixed(1)} m/s`;
  });

  sliderArea?.addEventListener("input", (e) => {
    factorEstrechamiento = parseFloat(e.target.value);
    if (displayArea) displayArea.textContent = `${Math.round(factorEstrechamiento * 100)}%`;
  });

  selectEjemplo?.addEventListener("change", (e) => {
    modoAplicacion = e.target.value;
  });

  btnReset?.addEventListener("click", () => {
    inicializarParticulas();
  });

  // Bucle Principal
  function render(time) {
    let dt = (time - lastTime) / 1000;
    lastTime = time;
    if (dt > 0.1) dt = 0.016; // Normalización contra frames con lag

    // 1. CÁLCULOS FÍSICOS
    // Ecuación de Continuidad: v2 = (A1 / A2) * v1
    const v2 = velEntrada * (1 / factorEstrechamiento);

    // Principio de Bernoulli: ΔP = 0.5 * ρ * (v2² - v1²)
    const caidaPresion = 0.5 * RHO * (Math.pow(v2, 2) - Math.pow(velEntrada, 2));
    const p2 = Math.max(0, PRESION_ATM - caidaPresion);
    const fuerzaTotal = (caidaPresion * AREA_BASE) / 1000; // En kilonewtons/newtons normalizados

    // 2. ACTUALIZACIÓN DEL HUD
    if (hudP1) hudP1.textContent = `${(PRESION_ATM / 1000).toFixed(1)} kPa`;
    if (hudV2) hudV2.textContent = `${v2.toFixed(1)} m/s`;
    if (hudP2) hudP2.textContent = `${(p2 / 1000).toFixed(2)} kPa`;
    if (hudFuerza) hudFuerza.textContent = `${fuerzaTotal.toFixed(2)} N`;

    // 3. RENDERIZADO EN CANVAS
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    dibujarContextoGrafico(modoAplicacion, factorEstrechamiento);

    particulas.forEach((p) => {
      p.actualizar(velEntrada, factorEstrechamiento, modoAplicacion, dt);
      p.dibujar(ctx);
    });

    requestAnimationFrame(render);
  }

  // Inicialización
  inicializarParticulas();
  requestAnimationFrame(render);
}

// Inicializador automático al cargar el DOM
document.addEventListener("DOMContentLoaded", () => {
  iniciarSimulacionBernoulli();
});