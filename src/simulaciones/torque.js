export function iniciarSimulacionTorque() {
    const canvas = document.getElementById('torqueCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sFuerza = document.getElementById('slider-torque-fuerza');
    const sDistancia = document.getElementById('slider-torque-distancia');
    const sAngulo = document.getElementById('slider-torque-angulo');
    
    const dFuerza = document.getElementById('display-torque-fuerza');
    const dDistancia = document.getElementById('display-torque-distancia');
    const dAngulo = document.getElementById('display-torque-angulo');

    const hudTorque = document.getElementById('hud-torque-total');
    const hudInercia = document.getElementById('hud-torque-inercia');
    const hudAcel = document.getElementById('hud-torque-aceleracion');
    const hudUtil = document.getElementById('hud-torque-util');

    const masaBarra = 5; 

    function drawArrow(ctx, fromX, fromY, toX, toY, color, width=2) {
        const headlen = 10;
        const dx = toX - fromX;
        const dy = toY - fromY;
        const angle = Math.atan2(dy, dx);
        
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(toX, toY);
        ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
        ctx.lineTo(toX, toY);
        ctx.fillStyle = color;
        ctx.fill();
    }

    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const F = parseFloat(sFuerza.value);
        const r = parseFloat(sDistancia.value);
        const thetaDeg = parseFloat(sAngulo.value);
        const thetaRad = thetaDeg * (Math.PI / 180);

        dFuerza.innerText = F;
        dDistancia.innerText = r;
        dAngulo.innerText = thetaDeg;

        const fuerzaUtil = F * Math.sin(thetaRad);
        const torque = r * fuerzaUtil;
        const inercia = (1/3) * masaBarra * (10 * 10); 
        const aceleracionAngular = torque / inercia;

        if(hudTorque) hudTorque.innerText = torque.toFixed(1) + ' N·m';
        if(hudInercia) hudInercia.innerText = inercia.toFixed(1) + ' kg·m²';
        if(hudAcel) hudAcel.innerText = aceleracionAngular.toFixed(2) + ' rad/s²';
        if(hudUtil) hudUtil.innerText = fuerzaUtil.toFixed(1) + ' N';

        const pivotX = 100;
        const pivotY = 150;
        const escalaMetros = 25; 
        
        const endX = pivotX + (r * escalaMetros);
        const endY = pivotY;

        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX + (10 * escalaMetros), pivotY); 
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.stroke();

        const vectorLen = F * 1.5; 
        const forceX = endX + vectorLen * Math.cos(thetaRad - Math.PI);
        const forceY = endY - vectorLen * Math.sin(thetaRad);
        
        drawArrow(ctx, endX, endY, forceX, forceY, '#10b981', 3); 

        if(thetaDeg > 0 && thetaDeg < 180) {
            const perpLen = fuerzaUtil * 1.5;
            const perpY = endY - perpLen;
            ctx.setLineDash([5, 5]);
            drawArrow(ctx, endX, endY, endX, perpY, '#06b6d4', 2);
            ctx.setLineDash([]);
        }

        ctx.beginPath();
        ctx.arc(endX, endY, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();

        requestAnimationFrame(render);
    }
    render();
}