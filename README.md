# Higiene de manos — MVP de experiencia interactiva (HUV · Epidemiología)

Experiencia en **una sola columna y por capas**:

1. **Bienvenida** a pantalla completa → al comenzar, sale y descubre el escenario.
2. **Escenario** a pantalla completa con la ilustración persistente (el mismo lavamanos y las mismas manos). El scroll, o el botón de la tarjeta, avanza por las acciones.
3. **Mapa de zonas** en la etapa 2 (Frota): en escritorio es un panel junto a la tarjeta; en tablet es más pequeño; en móvil es un chip bajo la línea de tiempo, con las dos manos y una barra de 5 segmentos.
4. **Línea de tiempo por pasos**, flotando arriba: un punto por acción y un rombo por pregunta, en verde o rojo según la respuesta. Tiene un contador "paso X de 17" y sus puntos sirven para saltar a cualquier paso disponible. En móvil, la etapa actual se expande con su nombre y sus puntos, y las demás quedan como un riel corto con su número y el rombo de la pregunta.
5. **Tarjeta del paso**, flotando abajo, con el botón para avanzar. Al final de cada etapa **la tarjeta se despliega y se convierte en la pregunta**, que cubre la pantalla. Al cerrarla, se repliega en la tarjeta. Al volver a una etapa ya respondida, la tarjeta muestra el resultado (respuesta elegida y respuesta correcta).
6. **Resultado** a pantalla completa, con opción de repetir.

## Ejecutar

```powershell
npm install
npm run dev        # http://localhost:5173
npm run build      # versión estática en dist/ (servible con npm run preview)
```

Requiere Node 20+. Es solo frontend: no tiene backend, base de datos ni servicios externos.

## Cambiar el contenido

Todo el texto, las preguntas, las opciones, las respuestas correctas y las explicaciones están en
`src/features/handwashing/data/handwashing.content.ts`. **Es contenido demostrativo y debe validarlo Epidemiología.**
Cada acción (`beat`) indica qué `scene` muestra la ilustración. Las escenas disponibles están en `illustration/scenes.ts`.

## Estructura

```
src/
  components/ui/        Button, Sheet (hoja modal que sube desde abajo)
  hooks/                usePrefersReducedMotion, useScrollLock
  lib/gsap.ts           registro de plugins
  features/
    handwashing/        types, data (contenido editable), illustration (Hand, HandStage, scenes, useSceneDirector, ZoneMap)
    journey/            JourneyContext + reducer, steps (secuencia de pasos), Experience (capas),
                        StepTrack (pista de scroll invisible), StepCard (tarjeta flotante)
    stage/              StageBackdrop (escenario + pausa + mapa de zonas), TimelineBar
    evaluation/         QuestionPanel (se despliega desde la tarjeta), QuestionForm, OptionRow, AnswerFeedback
    results/            ResultsScreen, ScoreRing, AnswerSummary
    welcome/            WelcomeScreen
```

## Decisiones técnicas

| Herramienta | Decisión | Motivo |
|---|---|---|
| React 19 + TypeScript + Vite | Sí | Lo pedido. Arranque y HMR rápidos. |
| Tailwind CSS v4 | Sí | Tokens de color y tipografía en `index.css` (`@theme`). |
| **GSAP + ScrollTrigger + @gsap/react** | **Sí** | ScrollTrigger detecta el paso activo. Las timelines animan poses y bucles de SVG. `useGSAP` limpia todo al desmontar. Licencia estándar gratuita, uso comercial permitido. |
| Motion | No | GSAP y CSS ya cubren las microinteracciones (feedback, rótulos). Una segunda librería solo añadiría peso. |
| Lottie | No (por ahora) | Necesita assets hechos en After Effects. No los hay, y cada etapa terminaría con un estilo distinto. |
| Rive | No (por ahora) | Sus máquinas de estado encajarían bien, pero exigen un diseñador en el editor de Rive y un runtime WASM/canvas. Es candidato para una v2 con ilustración profesional. |

**Modelo de animación:** el scroll *dispara* estados en lugar de arrastrar una timeline. Una pista de bloques invisibles cruza la línea de lectura (50 % del viewport) y cada bloque fija su escena. Solo el relleno de la línea de tiempo va con scrub. La ilustración transiciona a la pose y luego ejecuta el bucle de la acción (frotar, girar, secar). Así funciona hacia adelante y hacia atrás, y se puede repetir y ampliar.

## Accesibilidad y responsive

- Escritorio: escenario a pantalla completa, con la tarjeta y el mapa de zonas a la izquierda. Móvil: ilustración arriba y tarjeta abajo.
- La pregunta y el resultado son diálogos modales (`role="dialog"`). Mientras están abiertos, el foco pasa a su título, el fondo queda `inert` y el scroll bloqueado. La pregunta se cierra con Escape y el foco vuelve a la tarjeta.
- Cada punto de la línea de tiempo es un botón con su nombre accesible ("Etapa 2, acción 3: Limpia el dorso") y marca el paso actual con `aria-current="step"`.
- Con `prefers-reduced-motion` las poses se aplican sin transición y no hay bucles. Además hay un botón para pausar la animación.
- Las preguntas usan `fieldset`, `legend` y radios nativos, así que se responden con teclado. La retroalimentación se anuncia con `role="status"`. Al desbloquear una etapa, el foco pasa a su título.
- El contenido no depende de la animación: cada acción tiene texto, y el mapa de zonas tiene una lista de texto equivalente.

## Assets

Todos son **SVG originales escritos en código** para este proyecto, sin licencias de terceros: manos (un único modelo, vista palma y dorso), grifo, chorro, dispensador, espuma, toalla y sello final. La tipografía es Public Sans (OFL), alojada localmente con `@fontsource-variable/public-sans`.

## Agent skills

**Instaladas en el proyecto** (`.claude/skills/`, revisadas antes de copiar; origen, commit y licencia en `.claude/skills/SOURCES.md`):
`frontend-design`, `animate`, `animation-performance`, `accessibility-compliance` y las de GSAP (`gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-performance`, `gsap-utils`, `gsap-plugins`).

Cómo se aplicaron:
- **animate:** el despliegue de la pregunta es un morph en pantalla (`clip-path` del rectángulo de la tarjeta a la hoja, con ease-in-out, y se repliega por el mismo camino); el resultado usa `--ease-drawer`, sin `ease-in`; solo se anima `transform`/`opacity` (la línea de tiempo usa `scaleX`); hover limitado a punteros finos (`hover-fine:`), y opciones escalonadas cada 50 ms. Con movimiento reducido quedan los fundidos, no se elimina todo.
- **frontend-design:** se quitaron etiquetas en mayúsculas, la fila de cifras y las flechas añadidas a botones. La pared de azulejos es el fondo continuo; la ilustración es el único elemento protagonista.
- **gsap-scrolltrigger / gsap-react:** triggers creados de arriba abajo, `useGSAP` con `scope` y limpieza automática, y `refresh()` al desbloquear contenido o cargar fuentes.
- **accessibility-compliance:** diálogos modales, foco gestionado, `aria-live` en la tarjeta y en la retroalimentación, y radios nativos.

Investigadas:

| Skill | Fuente | Recomendación |
|---|---|---|
| gsap-skills (scrolltrigger, react, performance) | github.com/greensock/gsap-skills (oficial) | **Adoptar**. Es la más relevante para este stack. |
| frontend-design | github.com/anthropics/skills | **Adoptar**. Sirve para dirección visual y para evitar estética genérica. |
| animate / animation-performance | github.com/emilkowalski/skills | Adoptar. Criterios de motion y de rendimiento. |
| accessibility-compliance | github.com/wshobson/agents | Adoptar tras revisar el archivo (un escáner lo marcó, aunque lo consideró benigno). |
| ui-skills / baseline-ui | github.com/ibelick/skills | Opcional: se solapa con las anteriores. |
| animate (Impeccable) | github.com/pbakaus/impeccable | **Evitar**: descarga y ejecuta un binario. |

Alternativa de instalación global en Claude Code: `/plugin marketplace add greensock/gsap-skills`.

## Pruebas realizadas

- `tsc` y `vite build` pasan sin errores; la consola queda sin errores.
- Escritorio (1024×768):
  - recorrido completo: bienvenida, las cuatro etapas, apertura automática de cada pregunta, respuesta correcta e incorrecta, resultado 3/4;
  - "Repetir el recorrido" vuelve a la etapa 1 sin respuestas;
  - la línea de tiempo marca el paso actual y salta al pulsar un punto;
  - la pregunta se despliega desde la tarjeta y se repliega al cerrarla, y el foco vuelve a la tarjeta;
  - al volver a una etapa respondida, la tarjeta muestra el resultado y la pregunta no se reabre sola.
- Móvil (375×812): escenario, tarjeta y hoja de pregunta.
- Una respuesta no se contabiliza dos veces: el reducer ignora repeticiones y las opciones se bloquean.
