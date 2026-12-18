# Integrantes:
- Jose Revete
- Ian Garcia

# Apuntar al objetivo — Fase 3

Juego de práctica de lanzamiento de esferas en 3D para CI4321. La fase 3 añade
un **sistema de partículas** propio (inspirado en Shuriken de Unity) con
*billboards* esféricos, dibujado con FixedFunction 1.2 sin modificarlo.

## Partículas

Hay un solo sistema modularizado (`src/particulas.ts`, `src/perfilesParticulas.ts` y `src/texturasParticulas.ts`) donde cada efecto es un perfil con parámetros distintos: textura, mezcla normal o aditiva, vida, gravedad, arrastre, tamaño y color inicial/final, curvas de interpolación, giro, turbulencia, rebote, estela y acción al morir.

| Familia | Efectos |
| --- | --- |
| Ráfagas balísticas y de impulso | Fogonazo y chispas del disparo, chispas e impacto contra bloques, escombros, explosión del TNT con brasas |
| Clima ambiental y continuo | Nieve y lluvia con salpicaduras al tocar el suelo |
| Fluidos y gases flotantes | Humo, llamas y brasas de la fogata (con luz puntual que parpadea), polvo al caer el proyectil |
| Estelas y movimiento anclado | Estela de humo y destellos del proyectil, cohetes con estela que estallan en fuegos artificiales, confeti |

- Los *billboards* son esféricos: los ejes del quad salen de la matriz de vista, así que siempre miran a la cámara.
- Las partículas con mezcla normal se ordenan de la más lejana a la más cercana; las aditivas se dibujan después.
- Las texturas de las partículas se dibujan en un canvas al iniciar, no usan imágenes.
- **Interpolaciones no lineales** (`src/interpolaciones.ts`): Cubic Out, Quad In, Sine In-Out y Back Out, hechas solo con `Math`.

## Controles

Se mantienen los controles de la fase 2.

| Tecla | Acción |
| --- | --- |
| `W` / `S` | Avanzar / retroceder con la base del tanque |
| `A` / `D` | Girar la base del tanque |
| `←` / `→` | Girar la torreta |
| `↑` / `↓` | Subir o bajar el cañón entre 5° y 90° |
| `1`, `2`, `3` | Elegir nivel de fuerza |
| `F` | Alternar el nivel de fuerza |
| `Espacio` | Disparar si la esfera está disponible |
| `R` | Reiniciar torreta, proyectil y objetivos |
| `C` | Cambiar entre cámara de tercera persona, cenital, primera persona y fija |
| `V` | Alternar color del vehículo |
| `N` | Alternar clima: sin clima, nieve o lluvia |
| `T` | Explosión de prueba frente al tanque |
| `B` | Fuegos artificiales |
| `Y` | Confeti |

Al destruir un objetivo TNT se reproduce un video sobre el skybox (se detiene al reiniciar con `R`), y al destruir los tres objetivos se lanzan fuegos artificiales y confeti automáticamente.

## Ejecutar

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173` en un navegador con soporte WebGL2.

## Validación

```bash
npm run build
```

El comando verifica los tipos con TypeScript y genera la aplicación con Vite.
El archivo `src/vendor/ff/ff.ts` no se modifica.

## Recursos y atribuciones

- **Texturas de partículas**: generadas por código con canvas, sin recursos externos.
- **Skybox nocturno (`src/assets/skybox-noche.jpg`)**: *Qwantani Moonrise (Pure Sky)* de Greg Zaal y Jarod Guest en [Poly Haven](https://polyhaven.com/a/qwantani_moonrise_puresky) (licencia CC0).
- **Video del skybox (`src/assets/skybox-video.mp4`)**: video proyectado como textura dinámica en el skybox al destruir un objetivo TNT.
- **Fuente e iconos del HUD, textura del tanque, terreno, bloques, césped y TNT (`src/assets/`)**: texturas de Minecraft (Mojang Studios) desde [InventivetalentDev/minecraft-assets](https://github.com/InventivetalentDev/minecraft-assets).
- **Cheatsheet de interpolaciones** usado como referencia: [r/godot](https://www.reddit.com/r/godot/comments/1r8dc6f/i_updated_my_interactive_tween_cheatsheet_for/).
