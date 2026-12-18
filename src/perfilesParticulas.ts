import type { Color } from './constants';
import { cubicaSalida, cuadraticaEntrada, senoEntradaSalida, retrocesoSalida, lineal, type Interpolacion } from './interpolaciones';
import type { NombreTextura } from './texturasParticulas';

export type Vector3 = [number, number, number];

export interface OpcionesEmision {
  direccion?: Vector3;
  dispersion?: number;
  velocidad?: [number, number];
  radio?: number;
  caja?: Vector3;
  colores?: [Color, Color];
}

export type EmisorFn = (perfil: Perfil, cantidad: number, posicion: Vector3, opciones?: OpcionesEmision) => void;

export interface Perfil {
  textura: NombreTextura;
  aditivo: boolean;
  vida: [number, number];
  gravedad: number;
  arrastre: number;
  tamano: [number, number];
  alargado?: number;
  colorInicial: Color;
  colorFinal: Color;
  curvaTamano: Interpolacion;
  curvaColor: Interpolacion;
  giro?: number;
  turbulencia?: number;
  aleteo?: number;
  rebote?: number;
  muereEnSuelo?: boolean;
  estela?: { perfil: Perfil; cada: number };
  alMorir?: (p: Particula, emitir: EmisorFn) => void;
}

export interface Particula {
  perfil: Perfil;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  vida: number;
  edad: number;
  rotacion: number;
  velocidadGiro: number;
  fase: number;
  escala: number;
  colorInicial: Color;
  colorFinal: Color;
  acumulado: number;
}

export function colorDeTono(tono: number): Color {
  const sector = Math.floor(tono * 6);
  const resto = tono * 6 - sector;
  const bajo = 0.3, caida = 1 - resto * 0.7, subida = 1 - (1 - resto) * 0.7;
  switch (sector % 6) {
    case 0: return [1, subida, bajo, 1];
    case 1: return [caida, 1, bajo, 1];
    case 2: return [bajo, 1, subida, 1];
    case 3: return [bajo, caida, 1, 1];
    case 4: return [subida, bajo, 1, 1];
    default: return [1, bajo, caida, 1];
  }
}

export const FOGONAZO: Perfil = {
  textura: 'suave', aditivo: true, vida: [0.25, 0.5], gravedad: 0, arrastre: 5, tamano: [0.5, 1.6],
  colorInicial: [1, 0.85, 0.35, 1], colorFinal: [0.9, 0.15, 0, 0], curvaTamano: retrocesoSalida, curvaColor: cuadraticaEntrada,
};

export const HUMO: Perfil = {
  textura: 'humo', aditivo: false, vida: [1.2, 2.2], gravedad: -0.9, arrastre: 1.2, tamano: [0.4, 1.8],
  colorInicial: [0.35, 0.35, 0.37, 0.7], colorFinal: [0.12, 0.12, 0.13, 0], curvaTamano: cubicaSalida, curvaColor: senoEntradaSalida,
  giro: 0.8, turbulencia: 0.8,
};

export const CHISPA: Perfil = {
  textura: 'chispa', aditivo: true, vida: [0.3, 0.7], gravedad: 9, arrastre: 0.8, tamano: [0.22, 0.04],
  colorInicial: [1, 0.9, 0.5, 1], colorFinal: [1, 0.35, 0.05, 0], curvaTamano: cuadraticaEntrada, curvaColor: cuadraticaEntrada,
  rebote: 0.4,
};

export const ESCOMBRO: Perfil = {
  textura: 'confeti', aditivo: false, vida: [1.2, 2], gravedad: 11, arrastre: 0.3, tamano: [0.16, 0.12],
  colorInicial: [0.42, 0.28, 0.15, 1], colorFinal: [0.3, 0.2, 0.1, 0], curvaTamano: lineal, curvaColor: cuadraticaEntrada,
  giro: 9, rebote: 0.35, aleteo: 6,
};

export const POLVO: Perfil = {
  textura: 'humo', aditivo: false, vida: [0.6, 1.2], gravedad: -0.2, arrastre: 2.5, tamano: [0.3, 1.1],
  colorInicial: [0.5, 0.38, 0.25, 0.55], colorFinal: [0.4, 0.3, 0.2, 0], curvaTamano: cubicaSalida, curvaColor: cuadraticaEntrada,
  giro: 0.6,
};

export const BRASA: Perfil = {
  textura: 'suave', aditivo: true, vida: [1, 2.2], gravedad: -1.4, arrastre: 0.5, tamano: [0.1, 0.02],
  colorInicial: [1, 0.65, 0.15, 1], colorFinal: [1, 0.15, 0, 0], curvaTamano: cuadraticaEntrada, curvaColor: senoEntradaSalida,
  turbulencia: 2.5,
};

export const LLAMA: Perfil = {
  textura: 'suave', aditivo: true, vida: [0.4, 0.8], gravedad: -2.5, arrastre: 1.5, tamano: [0.45, 0.08],
  colorInicial: [1, 0.7, 0.15, 0.9], colorFinal: [0.9, 0.1, 0, 0], curvaTamano: cuadraticaEntrada, curvaColor: cuadraticaEntrada,
  turbulencia: 1.2,
};

export const HUMO_FOGATA: Perfil = {
  ...HUMO, vida: [2.5, 4], tamano: [0.25, 1.4], colorInicial: [0.3, 0.3, 0.32, 0.45], gravedad: -0.7, turbulencia: 1.1,
};

export const ESTELA_PROYECTIL: Perfil = {
  ...HUMO, vida: [0.5, 0.9], gravedad: -0.3, tamano: [0.22, 0.6],
  colorInicial: [0.85, 0.85, 0.9, 0.55], colorFinal: [0.5, 0.5, 0.55, 0], giro: 1,
};

export const DESTELLO_ESTELA: Perfil = {
  textura: 'chispa', aditivo: true, vida: [0.15, 0.3], gravedad: 0, arrastre: 0.8, tamano: [0.16, 0.02],
  colorInicial: [1, 0.95, 0.6, 1], colorFinal: [1, 0.35, 0.05, 0], curvaTamano: cuadraticaEntrada, curvaColor: cuadraticaEntrada,
};

export const NIEVE: Perfil = {
  textura: 'copo', aditivo: false, vida: [15, 15], gravedad: 0.7, arrastre: 0.5, tamano: [0.18, 0.18],
  colorInicial: [1, 1, 1, 0.95], colorFinal: [1, 1, 1, 0.95], curvaTamano: lineal, curvaColor: lineal,
  turbulencia: 1.6, giro: 1.5, muereEnSuelo: true,
};

const SALPICADURA: Perfil = {
  textura: 'suave', aditivo: false, vida: [0.2, 0.35], gravedad: 0, arrastre: 0, tamano: [0.05, 0.3],
  colorInicial: [0.7, 0.8, 1, 0.6], colorFinal: [0.7, 0.8, 1, 0], curvaTamano: cubicaSalida, curvaColor: cuadraticaEntrada,
};

export const LLUVIA: Perfil = {
  textura: 'gota', aditivo: false, vida: [20, 20], gravedad: 0, arrastre: 0, tamano: [0.055, 0.055], alargado: 10,
  colorInicial: [0.75, 0.85, 1, 0.85], colorFinal: [0.75, 0.85, 1, 0.85], curvaTamano: lineal, curvaColor: lineal,
  muereEnSuelo: true,
  // Solo algunas gotas salpican para no llenar la pantalla de puntos
  alMorir: (p, emitir) => { if (Math.random() < 0.35) emitir(SALPICADURA, 1, [p.x, 0.03, p.z]); },
};

export const CONFETI: Perfil = {
  textura: 'confeti', aditivo: false, vida: [3, 5], gravedad: 3, arrastre: 1.6, tamano: [0.16, 0.16],
  colorInicial: [1, 1, 1, 1], colorFinal: [1, 1, 1, 1], curvaTamano: lineal, curvaColor: cuadraticaEntrada,
  giro: 6, aleteo: 9, rebote: 0.1, turbulencia: 0.8,
};

const CHISPA_FUEGO_ARTIFICIAL: Perfil = {
  textura: 'chispa', aditivo: true, vida: [1.3, 2], gravedad: 2.5, arrastre: 1.4, tamano: [0.35, 0.05],
  colorInicial: [1, 1, 1, 1], colorFinal: [1, 1, 1, 0], curvaTamano: cuadraticaEntrada, curvaColor: cuadraticaEntrada,
  estela: { perfil: DESTELLO_ESTELA, cada: 0.05 },
};

// Sube dejando estela de humo y al morir revienta en chispas de un color al azar
export const COHETE: Perfil = {
  textura: 'suave', aditivo: true, vida: [0.85, 1.05], gravedad: 2, arrastre: 0, tamano: [0.3, 0.2],
  colorInicial: [1, 0.85, 0.5, 1], colorFinal: [1, 0.6, 0.2, 1], curvaTamano: lineal, curvaColor: lineal,
  estela: { perfil: ESTELA_PROYECTIL, cada: 0.025 },
  alMorir: (p, emitir) => {
    const tono = Math.random();
    const centro: Vector3 = [p.x, p.y, p.z];
    emitir(CHISPA_FUEGO_ARTIFICIAL, 90, centro, { velocidad: [2.5, 5.5], colores: [colorDeTono(tono), colorDeTono((tono + 0.08) % 1)] });
    emitir(FOGONAZO, 4, centro, { velocidad: [0, 0.5], colores: [[1, 1, 0.9, 0.8], [1, 0.6, 0.3, 0]] });
  },
};
