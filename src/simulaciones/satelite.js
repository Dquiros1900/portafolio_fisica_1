export function iniciarSimulacionSatelite() {
    const canvas = document.getElementById('sateliteCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sAltitud = document.getElementById('slider-satelite-altitud');
    const dAltitud = document.getElementById('display-satelite-altitud');

    const hudRadio = document.getElementById('hud-satelite-radio');
    const hudGravedad = document.getElementById('hud-satelite-gravedad');
    const hudFuerza = document.getElementById('hud-satelite-fuerza');
    const hudVelocidad = document.getElementById('hud-satelite-velocidad');

    const radioTierra = 6371; 
    const muTierra = 398600; 
    const masaSatelite = 1000; 

    let anguloOrbita = 0;
    let lastTime = performance.now();

    function render(time) {
        const dt = (time - lastTime) / 1000;
        lastTime = time;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const altitud = parseFloat(sAltitud.value);
        if(dAltitud) dAltitud.innerText = altitud + ' km';

        const radioOrbital = radioTierra + altitud; 
        const gravedadLocal = (muTierra / Math.pow(radioOrbital, 2)) * 1000; 
        const fuerzaG = masaSatelite * gravedadLocal; 
        const velocidadOrbital = Math.sqrt(muTierra / radioOrbital); 

        anguloOrbita += (velocidadOrbital / radioOrbital) * 50 * dt; 

        if(hudRadio) hudRadio.innerText = radioOrbital.toFixed(0) + ' km';
        if(hudGravedad) hudGravedad.innerText = gravedadLocal.toFixed(2) + ' m/s²';
        if(hudFuerza) hudFuerza.innerText = fuerzaG.toFixed(0) + ' N';
        if(hudVelocidad) hudVelocidad.innerText = velocidadOrbital.toFixed(2) + ' km/s';

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const escalaRadio = 50 + (altitud / 35000) * 120; 

        ctx.beginPath();
        ctx.arc(centerX, centerY, 30, 0, Math.PI * 2); 
        ctx.fillStyle = '#3b82f6'; 
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#1e3a8a';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(centerX, centerY, escalaRadio, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        const satX = centerX + Math.cos(anguloOrbita) * escalaRadio;
        const satY = centerY + Math.sin(anguloOrbita) * escalaRadio;

        ctx.beginPath();
        ctx.arc(satX, satY, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#a855f7'; 
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(satX, satY);
        const vectorLen = 30 + (velocidadOrbital * 2); 
        ctx.lineTo(satX + Math.cos(anguloOrbita + Math.PI/2) * vectorLen, 
                   satY + Math.sin(anguloOrbita + Math.PI/2) * vectorLen);
        ctx.strokeStyle = '#f59e0b'; 
        ctx.lineWidth = 2;
        ctx.stroke();

        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}