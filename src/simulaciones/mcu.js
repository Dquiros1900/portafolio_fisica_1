
export function iniciarSimulacionMCU(){
  const canvas = document.getElementById('mcuCanvas');
  const ctx = canvas.getContext('2d');

  const centerX = canvas.width / 2;  
  const centerY = canvas.height / 2; 
  const r = 100;      
  const w = 0.005;     
  let t = 0;          

  function draw() {
    // Limpiar el frame anterior
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. DIBUJAR LOS EJES CARTESIANOS DE FONDO
    ctx.beginPath();
    // Eje X (Horizontal)
    ctx.moveTo(centerX - 150, centerY);
    ctx.lineTo(centerX + 150, centerY);
    // Eje Y (Vertical)
    ctx.moveTo(centerX, centerY - 150);
    ctx.lineTo(centerX, centerY + 150);
    ctx.strokeStyle = '#334155'; // Gris oscuro
    ctx.stroke();

    // Etiquetas de los ejes
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.fillText('+X', centerX + 135, centerY - 5);
    // Nota web: En canvas, el eje Y crece hacia abajo en píxeles
    ctx.fillText('+Y', centerX + 5, centerY + 135); 

    // 2. DIBUJAR LA ÓRBITA TEÓRICA
    ctx.beginPath();
    ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#334155';
    ctx.setLineDash([5, 5]);     
    ctx.stroke();
    ctx.setLineDash([]); // Devolver a línea sólida para el resto del dibujo

    // CÁLCULO FÍSICO
    let camX = centerX + r * Math.cos(w * t);
    let camY = centerY + r * Math.sin(w * t);

    // 3. DIBUJAR LAS PROYECCIONES (El triángulo que explica el Seno/Coseno)
    // Línea del componente X (Coseno) en Rosa
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(camX, centerY);
    ctx.strokeStyle = '#f472b6'; 
    ctx.lineWidth = 2;
    ctx.stroke();

    // Línea del componente Y (Seno) en Verde
    ctx.beginPath();
    ctx.moveTo(camX, centerY);
    ctx.lineTo(camX, camY);
    ctx.strokeStyle = '#a3e635'; 
    ctx.stroke();

    // Línea del Radio constante en Cyan
    ctx.beginPath();
    ctx.moveTo(centerX, centerY); 
    ctx.lineTo(camX, camY);       
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 4. DIBUJAR LOS OBJETOS Y SUS ETIQUETAS
    // El Personaje (Centro)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#94a3b8';   
    ctx.fill();
    ctx.fillStyle = '#f8fafc'; // Texto blanco
    ctx.fillText('Personaje (0,0)', centerX - 40, centerY - 15);

    // La Cámara (Órbita)
    ctx.beginPath();
    ctx.arc(camX, camY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#22d3ee';   
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('Cámara', camX + 10, camY - 10);

    // 5. PANEL DE DATOS EN TIEMPO REAL (HUD)
    // Calculamos los valores reales que muestra la fórmula en la bitácora
    let valorX = (camX - centerX).toFixed(1);
    let valorY = (camY - centerY).toFixed(1);
    let angulo = (w * t).toFixed(2);

    ctx.font = '13px monospace'; // Fuente de código para los datos
    
    // Datos generales
    ctx.fillStyle = '#cbd5e1'; 
    ctx.fillText(`Radio (r): ${r} px`, 10, 20);
    ctx.fillText(`Ángulo (w·t): ${angulo} rad`, 10, 40);
    
    // Fórmula del componente X
    ctx.fillStyle = '#f472b6'; // Rosa
    ctx.fillText(`Eje X = r · cos(w·t) = ${valorX}`, 10, 60);
    
    // Fórmula del componente Y
    ctx.fillStyle = '#a3e635'; // Verde
    ctx.fillText(`Eje Y = r · sin(w·t) = ${valorY}`, 10, 80);

    // Avanzar el tiempo
    t += 1;

    // Repetir el ciclo
    requestAnimationFrame(draw);
  }

  // INICIAR LA SIMULACIÓN
  draw();
}