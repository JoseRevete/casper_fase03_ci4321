// Maneja las particulas: crearlas, moverlas y dibujarlas mirando siempre a la camara.
import { mat3, mat4 } from 'gl-matrix';
import {
  BRASA, CHISPA, COHETE, colorDeTono, CONFETI, DESTELLO_ESTELA, ESCOMBRO, ESTELA_PROYECTIL,
  FOGONAZO, HUMO, HUMO_FOGATA, LLAMA, LLUVIA, NIEVE, POLVO,
  type OpcionesEmision, type Particula, type Perfil, type Vector3,
} from './perfilesParticulas';
import { crearTexturasParticulas, type NombreTextura } from './texturasParticulas';
import { ATTRIB, LIGHTING, TEXTURE_2D, type FixedFunction } from './vendor/ff/ff';

const MAX_PARTICULAS = 4000;
const particulas: Particula[] = [];
const acumuladores = new Map<string, number>();
let clima = 0;

export const POSICION_FOGATA: Vector3 = [-7.2, 0, -1.5];

function aleatorio(minimo: number, maximo: number): number {
  return minimo + Math.random() * (maximo - minimo);
}

function emitir(perfil: Perfil, cantidad: number, posicion: Vector3, opciones: OpcionesEmision = {}): void {
  for (let i = 0; i < cantidad && particulas.length < MAX_PARTICULAS; i += 1) {
    const cosenoVertical = aleatorio(-1, 1);
    const angulo = aleatorio(0, Math.PI * 2);
    const anillo = Math.sqrt(1 - cosenoVertical * cosenoVertical);
    let dx = anillo * Math.cos(angulo);
    let dy = cosenoVertical;
    let dz = anillo * Math.sin(angulo);

    if (opciones.direccion) {
      const dispersion = opciones.dispersion ?? 0.3;
      dx = opciones.direccion[0] + dx * dispersion;
      dy = opciones.direccion[1] + dy * dispersion;
      dz = opciones.direccion[2] + dz * dispersion;
      const largo = Math.hypot(dx, dy, dz) || 1;
      dx /= largo; dy /= largo; dz /= largo;
    }

    const velocidad = opciones.velocidad ? aleatorio(opciones.velocidad[0], opciones.velocidad[1]) : 0;
    const radio = opciones.radio ?? 0;
    const caja = opciones.caja ?? [radio, radio, radio];

    particulas.push({
      perfil,
      x: posicion[0] + aleatorio(-caja[0], caja[0]),
      y: posicion[1] + aleatorio(-caja[1], caja[1]),
      z: posicion[2] + aleatorio(-caja[2], caja[2]),
      vx: dx * velocidad,
      vy: dy * velocidad,
      vz: dz * velocidad,
      vida: aleatorio(perfil.vida[0], perfil.vida[1]),
      edad: 0,
      rotacion: aleatorio(0, Math.PI * 2),
      velocidadGiro: aleatorio(-1, 1) * (perfil.giro ?? 0),
      fase: aleatorio(0, 100),
      escala: aleatorio(0.75, 1.25),
      colorInicial: opciones.colores ? opciones.colores[0] : perfil.colorInicial,
      colorFinal: opciones.colores ? opciones.colores[1] : perfil.colorFinal,
      acumulado: 0,
    });
  }
}

// Acumula el sobrante entre frames porque si dt es muy chico el floor daria siempre 0
function emitirPorSegundo(clave: string, perfil: Perfil, tasa: number, deltaTiempo: number, posicion: Vector3, opciones: OpcionesEmision = {}): void {
  const total = (acumuladores.get(clave) ?? 0) + tasa * deltaTiempo;
  const cantidad = Math.floor(total);
  acumuladores.set(clave, total - cantidad);
  if (cantidad > 0) emitir(perfil, cantidad, posicion, opciones);
}

export const efectos = {
  disparo(posicion: Vector3, direccion: Vector3): void {
    emitir(FOGONAZO, 5, posicion, { direccion, dispersion: 0.15, velocidad: [2, 5] });
    emitir(CHISPA, 18, posicion, { direccion, dispersion: 0.5, velocidad: [4, 9] });
    emitir(HUMO, 10, posicion, { direccion, dispersion: 0.6, velocidad: [0.5, 3], radio: 0.1 });
  },

  estelaProyectil(posicion: Vector3, deltaTiempo: number): void {
    emitirPorSegundo('estelaHumo', ESTELA_PROYECTIL, 60, deltaTiempo, posicion, { velocidad: [0, 0.2], radio: 0.04 });
    emitirPorSegundo('estelaChispa', DESTELLO_ESTELA, 40, deltaTiempo, posicion, { velocidad: [0, 0.6], radio: 0.05 });
  },

  impactoSuelo(posicion: Vector3): void {
    emitir(POLVO, 9, posicion, { direccion: [0, 1, 0], dispersion: 1.6, velocidad: [0.8, 2.8], radio: 0.15 });
    emitir(ESCOMBRO, 10, posicion, { direccion: [0, 1, 0], dispersion: 0.7, velocidad: [3, 6.5] });
  },

  impactoBloque(posicion: Vector3): void {
    emitir(CHISPA, 28, posicion, { velocidad: [2, 7] });
    emitir(ESCOMBRO, 8, posicion, { velocidad: [2, 5], colores: [[0.4, 0.55, 0.2, 1], [0.3, 0.4, 0.15, 0]] });
    emitir(POLVO, 4, posicion, { velocidad: [0.3, 1.2] });
  },

  explosion(posicion: Vector3): void {
    emitir(FOGONAZO, 14, posicion, { velocidad: [0.5, 4], radio: 0.3 });
    emitir(CHISPA, 40, posicion, { velocidad: [3, 10] });
    emitir(BRASA, 30, posicion, { velocidad: [1, 5] });
    emitir(HUMO, 16, posicion, { direccion: [0, 1, 0], dispersion: 1, velocidad: [0.5, 3], radio: 0.4 });
    emitir(ESCOMBRO, 26, posicion, { direccion: [0, 1, 0], dispersion: 0.9, velocidad: [3, 9], colores: [[0.85, 0.15, 0.08, 1], [0.5, 0.1, 0.05, 0]] });
  },

  fuegosArtificiales(centro: Vector3): void {
    for (let i = 0; i < 5; i += 1) {
      const posicion: Vector3 = [centro[0] + aleatorio(-4, 4), 0.3, centro[2] + aleatorio(-3, 3)];
      setTimeout(() => emitir(COHETE, 1, posicion, { direccion: [0, 1, 0], dispersion: 0.05, velocidad: [3.8, 5] }), i * 350);
    }
  },

  confeti(centro: Vector3): void {
    for (let i = 0; i < 160; i += 1) {
      const color = colorDeTono(Math.random());
      emitir(CONFETI, 1, [centro[0], centro[1] + 4, centro[2]], {
        direccion: [0, 1, 0], dispersion: 1.1, velocidad: [2, 8], caja: [3, 0.5, 3], colores: [color, [color[0], color[1], color[2], 0]],
      });
    }
  },

  ciclarClima(): void {
    clima = (clima + 1) % 3;
    for (let i = particulas.length - 1; i >= 0; i -= 1) {
      const textura = particulas[i].perfil.textura;
      if (textura === 'copo' || textura === 'gota') particulas.splice(i, 1);
    }
    if (clima === 1) {
      emitir(NIEVE, 350, [0, 5, -4], { direccion: [0, -1, 0], dispersion: 0.1, velocidad: [1, 1.6], caja: [14, 4.5, 17] });
    }
  },
};

function actualizar(deltaTiempo: number): void {
  const [fogataX, , fogataZ] = POSICION_FOGATA;
  emitirPorSegundo('llama', LLAMA, 40, deltaTiempo, [fogataX, 0.35, fogataZ], { direccion: [0, 1, 0], dispersion: 0.4, velocidad: [0.2, 0.8], radio: 0.2 });
  emitirPorSegundo('humoFogata', HUMO_FOGATA, 9, deltaTiempo, [fogataX, 1, fogataZ], { direccion: [0, 1, 0], dispersion: 0.3, velocidad: [0.2, 0.6], radio: 0.15 });
  emitirPorSegundo('brasaFogata', BRASA, 7, deltaTiempo, [fogataX, 0.6, fogataZ], { direccion: [0, 1, 0], dispersion: 0.8, velocidad: [0.3, 1.3], radio: 0.2 });

  // Clima repartido por encima del mapa
  if (clima === 1) {
    emitirPorSegundo('nieve', NIEVE, 260, deltaTiempo, [0, 9, -4], { direccion: [0, -1, 0], dispersion: 0.1, velocidad: [1, 1.8], caja: [14, 1, 17] });
  }
  if (clima === 2) {
    emitirPorSegundo('lluvia', LLUVIA, 600, deltaTiempo, [0, 11, -4], { direccion: [0.08, -1, 0], dispersion: 0.02, velocidad: [13, 16], caja: [14, 0.5, 17] });
  }

  // Recorro de atras para adelante asi puedo sacar las que mueren sin romper el indice
  for (let i = particulas.length - 1; i >= 0; i -= 1) {
    const p = particulas[i];
    const perfil = p.perfil;
    p.edad += deltaTiempo;
    let murio = p.edad >= p.vida;

    p.vy -= perfil.gravedad * deltaTiempo;
    if (perfil.turbulencia) {
      p.vx += Math.sin(p.edad * 1.7 + p.fase) * perfil.turbulencia * deltaTiempo;
      p.vz += Math.cos(p.edad * 1.3 + p.fase * 1.7) * perfil.turbulencia * deltaTiempo;
    }
    const frenado = Math.max(0, 1 - perfil.arrastre * deltaTiempo);
    p.vx *= frenado;
    p.vy *= frenado;
    p.vz *= frenado;
    p.x += p.vx * deltaTiempo;
    p.y += p.vy * deltaTiempo;
    p.z += p.vz * deltaTiempo;
    p.rotacion += p.velocidadGiro * deltaTiempo;

    if (p.y < 0.02) {
      if (perfil.muereEnSuelo) {
        murio = true;
      } else if (perfil.rebote !== undefined) {
        p.y = 0.02;
        p.vy = Math.abs(p.vy) * perfil.rebote;
        p.vx *= 0.6;
        p.vz *= 0.6;
        p.velocidadGiro *= 0.5;
        if (p.vy < 0.4) p.vy = 0;
      }
    }

    // Si tiene estela, va dejando particulas detras cada cierto intervalo
    if (perfil.estela) {
      p.acumulado += deltaTiempo;
      while (p.acumulado >= perfil.estela.cada) {
        p.acumulado -= perfil.estela.cada;
        emitir(perfil.estela.perfil, 1, [p.x, p.y, p.z], { velocidad: [0, 0.3], radio: 0.03 });
      }
    }

    if (murio) {
      if (perfil.alMorir) perfil.alMorir(p, emitir);
      // La cambio por la ultima y hago pop para no usar splice
      particulas[i] = particulas[particulas.length - 1];
      particulas.pop();
    }
  }
}

export function crearParticulas(gl: WebGL2RenderingContext) {
  const vertices = new Float32Array([
    -0.5, -0.5, 0,  0, 0, 1,  0, 1,
     0.5, -0.5, 0,  0, 0, 1,  1, 1,
     0.5,  0.5, 0,  0, 0, 1,  1, 0,
    -0.5,  0.5, 0,  0, 0, 1,  0, 0,
  ]);
  const vao = gl.createVertexArray();
  const bufferVertices = gl.createBuffer();
  const bufferIndices = gl.createBuffer();
  if (!vao || !bufferVertices || !bufferIndices) throw new Error('No se pudo crear el quad de particulas');

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufferVertices);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(ATTRIB.POSITION);
  gl.vertexAttribPointer(ATTRIB.POSITION, 3, gl.FLOAT, false, 8 * 4, 0);
  gl.enableVertexAttribArray(ATTRIB.NORMAL);
  gl.vertexAttribPointer(ATTRIB.NORMAL, 3, gl.FLOAT, false, 8 * 4, 3 * 4);
  gl.enableVertexAttribArray(ATTRIB.UV);
  gl.vertexAttribPointer(ATTRIB.UV, 2, gl.FLOAT, false, 8 * 4, 6 * 4);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufferIndices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  const texturas = crearTexturasParticulas(gl);
  const matrizTextura = mat3.create();
  const modelo = mat4.create();
  const color: [number, number, number, number] = [1, 1, 1, 1];

  interface Distancia { p: Particula; distancia: number }

  function dibujarLote(ff: FixedFunction, lote: Distancia[], vista: mat4): void {
    // Saco derecha, arriba y frente de la matriz de vista para que el quad mire a la camara
    const derecha = [vista[0], vista[4], vista[8]];
    const arriba = [vista[1], vista[5], vista[9]];
    const haciaCamara = [vista[2], vista[6], vista[10]];
    let texturaActual: NombreTextura | null = null;

    for (const { p } of lote) {
      const perfil = p.perfil;
      const t = Math.min(1, p.edad / p.vida);
      if (perfil.textura !== texturaActual) {
        texturaActual = perfil.textura;
        gl.bindTexture(gl.TEXTURE_2D, texturas[texturaActual]);
      }

      const tamano = (perfil.tamano[0] + (perfil.tamano[1] - perfil.tamano[0]) * perfil.curvaTamano(t)) * p.escala;
      const progresoColor = perfil.curvaColor(t);
      for (let i = 0; i < 4; i += 1) color[i] = p.colorInicial[i] + (p.colorFinal[i] - p.colorInicial[i]) * progresoColor;
      color[3] *= Math.min(1, t * 12);
      ff.setColor(color);

      const coseno = Math.cos(p.rotacion);
      const seno = Math.sin(p.rotacion);
      const ancho = tamano * (perfil.aleteo ? Math.cos(p.edad * perfil.aleteo + p.fase) : 1);
      const alto = tamano * (perfil.alargado ?? 1);

      for (let i = 0; i < 3; i += 1) {
        modelo[i] = (derecha[i] * coseno + arriba[i] * seno) * ancho;
        modelo[4 + i] = (-derecha[i] * seno + arriba[i] * coseno) * alto;
        modelo[8 + i] = haciaCamara[i];
      }
      modelo[3] = 0; modelo[7] = 0; modelo[11] = 0;
      modelo[12] = p.x; modelo[13] = p.y; modelo[14] = p.z; modelo[15] = 1;
      ff.setModelMatrix(modelo);
      ff.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
  }

  function dibujar(ff: FixedFunction, vista: mat4, camara: Vector3): void {
    if (particulas.length === 0) return;
    const lista: Distancia[] = particulas.map((p) => ({
      p,
      distancia: (p.x - camara[0]) ** 2 + (p.y - camara[1]) ** 2 + (p.z - camara[2]) ** 2,
    }));

    ff.disable(LIGHTING);
    ff.enable(TEXTURE_2D);
    ff.setTextureMatrix(matrizTextura);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(vao);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.enable(gl.BLEND);

    // Primero las normales ordenadas de lejos a cerca para no tapar transparencias
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const normales = lista.filter((e) => !e.p.perfil.aditivo).sort((a, b) => b.distancia - a.distancia);
    dibujarLote(ff, normales, vista);

    // Las aditivas se mezclan sumando color, aqui da igual el orden
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    dibujarLote(ff, lista.filter((e) => e.p.perfil.aditivo), vista);

    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    ff.setColor([1, 1, 1, 1]);
    ff.disable(TEXTURE_2D);
    ff.enable(LIGHTING);
  }

  return { actualizar, dibujar };
}
