// Curvas de easing para no interpolar todo lineal (t va de 0 a 1).
// Sacadas del cheatsheet de tweens.

export type Interpolacion = (t: number) => number;

export const lineal: Interpolacion = (t) => t;

// Empieza rapido y va frenando al final (Cubic Out)
export const cubicaSalida: Interpolacion = (t) => 1 - Math.pow(1 - t, 3);

// Empieza despacio y acelera (Quad In)
export const cuadraticaEntrada: Interpolacion = (t) => t * t;

// Entra y sale suave (Sine In-Out)
export const senoEntradaSalida: Interpolacion = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

// Se pasa un poco del final y rebota de vuelta (Back Out)
export const retrocesoSalida: Interpolacion = (t) => {
  const sobrepaso = 1.70158;
  const u = t - 1;
  return 1 + (sobrepaso + 1) * u * u * u + sobrepaso * u * u;
};
