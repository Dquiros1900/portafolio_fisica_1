export function iniciarSimulacionArtemis() {
    const canvas = document.getElementById('artemisCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sCombustible = document.getElementById('slider-artemis-combustible');
    const dCombustible = document.getElementById('display-artemis-combustible');
    const btnBurn = document.getElementById('btn-artemis-burn');

    // Referencias al HUD
    const hudM0 = document.getElementById('hud-artemis-m0');
    const hudMActual = document.getElementById('hud-artemis-mactual');
    const hudMf = document.getElementById('hud-artemis-mf');
    const hudDeltaV = document.getElementById('hud-artemis-deltav');

    const masaInicial = 25000; // kg (Cápsula Orion + Módulo de Servicio + Propulsante)
    const velocidadEscape = 4.4; // km/s (Velocidad de escape efectiva de gases en el vacío)
    
    let isBurning = false;
    let currentMass = masaInicial;
    
    // Inicializamos la masa objetivo con el valor por defecto del slider (5000 kg)
    const consumoInicial = sCombustible ? parseFloat(sCombustible.value) : 5000;
    let targetMass = masaInicial - consumoInicial;
    let deltaVTotal = 0;
    
    let estrellas = Array.from({length: 50}).map(() => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1
    }));

    // Actualización dinámica en tiempo real al mover el slider antes de la ignición
    if(sCombustible) {
        sCombustible.addEventListener('input', () => {
            if(isBurning) return;
            const quemar = parseFloat(sCombustible.value);
            dCombustible.innerText = quemar + ' kg';
            targetMass = masaInicial - quemar;
            if(hudMf) hudMf.innerText = targetMass.toFixed(0) + ' kg';
        });
    }

    if(btnBurn) {
        btnBurn.addEventListener('click', () => {
            if(isBurning) return;
            const quemar = parseFloat(sCombustible.value);
            targetMass = masaInicial - quemar;
            currentMass = masaInicial;
            deltaVTotal = 0;
            isBurning = true;
        });
    }

    let lastTime = performance.now();

    function render(time) {
        const dt = (time - lastTime) / 1000;
        lastTime = time;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (isBurning) {
            const burnRate = 2000; // Consumo constante: 2000 kg/s
            currentMass -= burnRate * dt;
            
            if (currentMass <= targetMass) {
                currentMass = targetMass;
                isBurning = false;
            }

            // Ecuación de Tsiolkovski: Δv = ve * ln(m0 / m(t))
            deltaVTotal = velocidadEscape * Math.log(masaInicial / currentMass);
        }

        // Actualización correcta e independiente de los indicadores en el HUD
        if(hudM0) hudM0.innerText = masaInicial.toFixed(0) + ' kg';
        if(hudMActual) hudMActual.innerText = currentMass.toFixed(0) + ' kg';
        if(hudMf) hudMf.innerText = targetMass.toFixed(0) + ' kg';
        if(hudDeltaV) hudDeltaV.innerText = deltaVTotal.toFixed(2) + ' km/s';

        const velocidadVisual = 20 + (deltaVTotal * 200); 

        // Dibujado del campo de estrellas en movimiento
        ctx.fillStyle = '#ffffff';
        estrellas.forEach(estrella => {
            estrella.x -= velocidadVisual * dt;
            if (estrella.x < 0) {
                estrella.x = canvas.width;
                estrella.y = Math.random() * canvas.height;
            }
            ctx.beginPath();
            ctx.arc(estrella.x, estrella.y, estrella.size, 0, Math.PI * 2);
            ctx.fill();
        });

        const naveX = 150;
        const naveY = canvas.height / 2;

        // Dibujado de la llama de propulsión durante la ignición
        if (isBurning) {
            ctx.beginPath();
            ctx.moveTo(naveX - 30, naveY - 5);
            ctx.lineTo(naveX - 30 - (Math.random() * 40 + 20), naveY); 
            ctx.lineTo(naveX - 30, naveY + 5);
            ctx.fillStyle = '#f43f5e'; 
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(naveX - 30, naveY - 2);
            ctx.lineTo(naveX - 30 - (Math.random() * 20 + 10), naveY);
            ctx.lineTo(naveX - 30, naveY + 2);
            ctx.fillStyle = '#fde047'; 
            ctx.fill();
        }

        // Cuerpo de la nave (Módulo de servicio y cápsula Orion)
        ctx.fillStyle = '#94a3b8'; 
        ctx.fillRect(naveX - 30, naveY - 12, 40, 24);

        ctx.fillStyle = '#1e3a8a'; 
        ctx.fillRect(naveX - 20, naveY - 40, 10, 25);
        ctx.fillRect(naveX - 20, naveY + 15, 10, 25);

        ctx.beginPath();
        ctx.moveTo(naveX + 10, naveY - 12);
        ctx.lineTo(naveX + 30, naveY - 4);
        ctx.lineTo(naveX + 30, naveY + 4);
        ctx.lineTo(naveX + 10, naveY + 12);
        ctx.fillStyle = '#e2e8f0'; 
        ctx.fill();

        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}