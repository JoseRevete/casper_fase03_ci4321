export type NombreTextura = 'suave' | 'chispa' | 'humo' | 'copo' | 'gota' | 'confeti';

function crearTextura(gl: WebGL2RenderingContext, dibujar: (c: CanvasRenderingContext2D) => void): WebGLTexture {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 64;
  dibujar(lienzo.getContext('2d')!);

  const textura = gl.createTexture();
  if (!textura) throw new Error('No se pudo crear la textura de partículas');
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lienzo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return textura;
}

function dibujarCirculoSuave(c: CanvasRenderingContext2D, x: number, y: number, radio: number, alfa: number): void {
  const degradado = c.createRadialGradient(x, y, 0, x, y, radio);
  degradado.addColorStop(0, `rgba(255,255,255,${alfa})`);
  degradado.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = degradado;
  c.fillRect(0, 0, 64, 64);
}

export function crearTexturasParticulas(gl: WebGL2RenderingContext): Record<NombreTextura, WebGLTexture> {
  return {
    suave: crearTextura(gl, (c) => dibujarCirculoSuave(c, 32, 32, 32, 1)),

    chispa: crearTextura(gl, (c) => {
      dibujarCirculoSuave(c, 32, 32, 14, 1);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      c.beginPath(); c.moveTo(32, 0); c.lineTo(36, 32); c.lineTo(32, 64); c.lineTo(28, 32); c.fill();
      c.beginPath(); c.moveTo(0, 32); c.lineTo(32, 28); c.lineTo(64, 32); c.lineTo(32, 36); c.fill();
    }),

    humo: crearTextura(gl, (c) => {
      let semilla = 7;
      const siguiente = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
      for (let i = 0; i < 9; i += 1) {
        dibujarCirculoSuave(c, 20 + siguiente() * 24, 20 + siguiente() * 24, 14 + siguiente() * 10, 0.35);
      }
      // Difumino los bordes para que el humo no se vea cuadrado
      const borde = c.createRadialGradient(32, 32, 14, 32, 32, 32);
      borde.addColorStop(0, 'rgba(0,0,0,0)');
      borde.addColorStop(1, 'rgba(0,0,0,1)');
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = borde;
      c.fillRect(0, 0, 64, 64);
    }),

    copo: crearTextura(gl, (c) => {
      dibujarCirculoSuave(c, 32, 32, 22, 1);
      c.strokeStyle = 'rgba(255,255,255,0.9)';
      c.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        const angulo = (i * Math.PI) / 3;
        c.beginPath();
        c.moveTo(32 - Math.cos(angulo) * 28, 32 - Math.sin(angulo) * 28);
        c.lineTo(32 + Math.cos(angulo) * 28, 32 + Math.sin(angulo) * 28);
        c.stroke();
      }
    }),

    gota: crearTextura(gl, (c) => {
      const degradado = c.createLinearGradient(32, 0, 32, 64);
      degradado.addColorStop(0, 'rgba(255,255,255,0)');
      degradado.addColorStop(0.7, 'rgba(255,255,255,1)');
      degradado.addColorStop(1, 'rgba(255,255,255,0.2)');
      c.fillStyle = degradado;
      c.fillRect(16, 0, 32, 64);
    }),

    confeti: crearTextura(gl, (c) => {
      c.fillStyle = '#fff';
      c.fillRect(4, 8, 56, 48);
    }),
  };
}
