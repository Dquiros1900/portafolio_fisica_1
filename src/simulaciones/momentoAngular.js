export function iniciarSimulacionMomentoAngular() {
    const canvas = document.getElementById('momentoAngularCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sRadio = document.getElementById('slider-angular-radio');
    const dRadio = document.getElementById('display-angular-radio');

    const hudInercia = document.getElementById('hud-angular-inercia');
    const hudVelocidad = document.getElementById('hud-angular-velocidad');
    const hudMomento = document.getElementById('hud-angular-momento');

    let anguloRotacion = 0;
    let lastTime = performance.now();

    const masaObjeto = 10; 
    const momentoAngularTotal = 500; 

    function render(time) {
        const dt = (time - lastTime) / 1000;
        lastTime = time;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const radio = parseFloat(sRadio.value);
        if(dRadio) dRadio.innerText = radio.toFixed(1) + ' m';

        const inercia = masaObjeto * Math.pow(radio, 2);
        const omega = momentoAngularTotal / inercia;

        anguloRotacion += omega * dt;

        if(hudInercia) hudInercia.innerText = inercia.toFixed(1) + ' kg·m²';
        if(hudVelocidad) hudVelocidad.innerText = omega.toFixed(2) + ' rad/s';
        if(hudMomento) hudMomento.innerText = momentoAngularTotal.toFixed(1) + ' kg·m²/s';

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const escalaPx = 25; 

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(anguloRotacion);

        ctx.beginPath();
        ctx.moveTo(-radio * escalaPx, 0);
        ctx.lineTo(radio * escalaPx, 0);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 4;
        ctx.stroke();

        const drawMass = (x, y) => {
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI * 2);
            ctx.fillStyle = '#06b6d4'; 
            ctx.fill();
            ctx.strokeStyle = '#0891b2';
            ctx.lineWidth = 2;
            ctx.stroke();
        };

        drawMass(-radio * escalaPx, 0);
        drawMass(radio * escalaPx, 0);

        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();

        ctx.restore();

        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}