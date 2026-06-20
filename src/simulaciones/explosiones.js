import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function iniciarExplosion3D() {
  const container = document.getElementById('contenedor-3d');
  if (!container) return; // Validación de seguridad

  // 1. LA ESCENA: El universo vacío
  const scene = new THREE.Scene();

  // 2. LA CÁMARA: El ojo del observador
  const fov = 60; // Campo de visión en grados (Field of View)
  const aspect = container.clientWidth / container.clientHeight; // Proporción de pantalla
  const near = 0.1; // Plano de corte cercano
  const far = 1000; // Plano de corte lejano
  
  const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
  camera.position.z = 40; // Desplazamos la cámara hacia atrás en el eje Z

  // 3. EL RENDERIZADOR: El motor que dibuja el 3D en un canvas plano
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // CONFIGURACIÓN DE LAS PARTÍCULAS
  const particleCount = 400; // Cantidad de chispas en la simulación
  const geometry = new THREE.BufferGeometry();
  
  // Array plano para la GPU: [x1, y1, z1, x2, y2, z2, ...]
  const positions = new Float32Array(particleCount * 3); 
  const velocities = []; // Almacenará los vectores de velocidad de cada partícula

  // Función para calcular la explosión inicial
  function detonarFuegoArtificial() {
    for (let i = 0; i < particleCount; i++) {
      // 1. Posición inicial: El origen exacto del universo (0, 0, 0)
      positions[i * 3]     = 0; // Componente X
      positions[i * 3 + 1] = 0; // Componente Y
      positions[i * 3 + 2] = 0; // Componente Z

      // 2. DISTRIBUCIÓN ESFÉRICA (Física y Trigonometría)
      const u = Math.random();
      const v = Math.random();
      
      const theta = u * 2.0 * Math.PI;       // Ángulo azimutal (Giro horizontal completo)
      const phi = Math.acos(2.0 * v - 1.0);  // Ángulo zenital (Abertura vertical)
      
      // Magnitud del vector velocidad (Rapidez de la chispa)
      const rapidez = Math.random() * 1.2 + 0.4; 

      // Componentes vectoriales de la velocidad usando trigonometría esférica
      velocities[i] = {
        x: rapidez * Math.sin(phi) * Math.cos(theta),
        y: rapidez * Math.sin(phi) * Math.sin(theta),
        z: rapidez * Math.cos(phi)
      };
    }
    // Subir los datos matemáticos iniciales a la geometría de Three.js
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  }

  detonarFuegoArtificial(); // Inicializamos la primera explosión

  // DEFINIR ASPECTO VISUAL
  const material = new THREE.PointsMaterial({
    color: 0x22d3ee,       // Tu Cyan característico de Tailwind (cyan-400)
    size: 0.6,             // Tamaño de cada chispa en el espacio virtual
    transparent: true,     // Nos permite alterar la opacidad
    opacity: 0.9
  });

  // Juntar la matemática (geometría) con el estilo (material)
  const particleSystem = new THREE.Points(geometry, material);
  scene.add(particleSystem); // Inyectamos el sistema de partículas a nuestro universo

  // CONSTANTES FÍSICAS DE LA SIMULACIÓN
  const gravedad = -0.015; // Aceleración constante hacia abajo (Eje Y)
  let contadorTiempo = 0;   // Contador para controlar el ciclo de vida de la explosión

  // MOTOR DE ANIMACIÓN (Se ejecuta a ~60 fotogramas por segundo)
  function animar() {
    requestAnimationFrame(animar);

    // Obtener acceso directo a las posiciones actuales en la memoria
    const posicionesAtributo = geometry.getAttribute('position');
    const arrayPosiciones = posicionesAtributo.array;

    for (let i = 0; i < particleCount; i++) {
      // 1. EFECTO DE LA GRAVEDAD: Altera la velocidad en el eje vertical Y
      // Ecuación: v_y = v_y0 + g * dt
      velocities[i].y += gravedad;

      // 2. ACTUALIZACIÓN DE POSICIÓN (Cinemática)
      // Ecuación de paso diferencial: r = r0 + v * dt
      arrayPosiciones[i * 3]     += velocities[i].x; // Modificar posición X
      arrayPosiciones[i * 3 + 1] += velocities[i].y; // Modificar posición Y
      arrayPosiciones[i * 3 + 2] += velocities[i].z; // Modificar posición Z
    }

    // Indicar a la tarjeta de video que los datos cambiaron y debe volver a dibujarlos
    posicionesAtributo.needsUpdate = true;

    // EFECTO DE ROTACIÓN CÓSMICA: Giramos todo el sistema en el eje Y
    // Esto crea el efecto de profundidad 3D para que el usuario note que no es plano
    particleSystem.rotation.y += 0.003;

    // REINICIO DE CICLO (Loop infinito del fuego artificial)
    contadorTiempo++;
    if (contadorTiempo > 140) { // Después de 140 fotogramas, reiniciamos en el origen
      detonarFuegoArtificial();
      contadorTiempo = 0;
    }

    // Renderizar la escena actualizada desde la perspectiva de la cámara
    renderer.render(scene, camera);
  }

  animar(); // ¡Encendemos el motor!
}
