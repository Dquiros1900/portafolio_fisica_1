// src/main.js

// 1. Importar los módulos de simulación
import { iniciarSimulacionMCU } from './simulaciones/mcu.js';
import { iniciarExplosion3D } from './simulaciones/explosiones.js';
import {iniciarSimulacionCentripeta} from './simulaciones/fuerzaCentripeta.js'
import {iniciarSimulacionHooke} from './simulaciones/leyHooke.js';
import {iniciarSimulacionTrabajo} from './simulaciones/trabajoEnergia.js';
import {iniciarSimulacionMontanaRusa} from './simulaciones/montañaRusa.js';
import {iniciarSimulacionPropulsion} from './simulaciones/propulsion.js';
import {iniciarSimulacionColision} from './simulaciones/colisiones.js';
import {iniciarSimulacionTorque} from './simulaciones/torque.js';
import {iniciarSimulacionMomentoAngular} from './simulaciones/momentoAngular.js';
import {iniciarSimulacionSatelite} from './simulaciones/satelite.js';
import {iniciarSimulacionArtemis} from './simulaciones/artemis.js';
import {initMASAmortiguado} from './simulaciones/masAmortiguado.js';
import {initPénduloTorsion} from './simulaciones/penduloTorsiones.js';
import {initOndasEstacionarias} from './simulaciones/ondasEstacionarias.js';
import {initPresiónParedes} from './simulaciones/presionHidrostatica.js';
import {iniciarSimulacionBernoulli} from './simulaciones/Bernoulli.js';
import {iniciarSimulacionAriete} from './simulaciones/golpeAriete.js';


// 2. Esperar a que el DOM esté completamente cargado antes de inyectar nada
document.addEventListener('DOMContentLoaded', () => {
  
  console.log('Sistema inicializado. Arrancando motores de física...');

  // 3. Ejecutar las simulaciones
  iniciarSimulacionMCU();
  iniciarExplosion3D();
  iniciarSimulacionCentripeta();
  iniciarSimulacionHooke();
  iniciarSimulacionTrabajo();
  iniciarSimulacionMontanaRusa();
  iniciarSimulacionPropulsion();
  iniciarSimulacionColision();
  iniciarSimulacionTorque();
  iniciarSimulacionMomentoAngular();
  iniciarSimulacionSatelite();
  iniciarSimulacionArtemis();
  initMASAmortiguado();
  initPénduloTorsion();
  initOndasEstacionarias();
  initPresiónParedes();
  iniciarSimulacionBernoulli();
  iniciarSimulacionAriete();
});