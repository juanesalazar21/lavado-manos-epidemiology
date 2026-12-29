import type { Procedure } from '../types'

/**
 * CONTENIDO DEMOSTRATIVO — pendiente de validación por el área de Epidemiología.
 * Para cambiar textos, preguntas o respuestas edite solo este archivo.
 * `scene` debe ser una de las escenas definidas en illustration/scenes.ts.
 */
export const handwashing: Procedure = {
  id: 'lavado-de-manos',
  eyebrow: 'Epidemiología, Hospital Universitario del Valle',
  title: 'Higiene de manos',
  lead: 'Cuatro etapas, cada una con su acción animada y una pregunta para comprobar lo aprendido.',
  disclaimer: 'Contenido demostrativo pendiente de validación por el área de Epidemiología.',
  zoneLabels: {
    palmas: 'Palmas',
    'entre-dedos': 'Entre los dedos',
    dorso: 'Dorso',
    pulgares: 'Pulgares',
    puntas: 'Puntas',
  },
  stages: [
    {
      id: 'moja-enjabona',
      shortTitle: 'Moja y enjabona',
      title: 'Moja y enjabona',
      instruction: 'Abre el grifo, moja tus manos y aplica suficiente jabón.',
      introScene: 'idle',
      beats: [
        { id: 'abre', scene: 'faucet-on', title: 'Abre el grifo', text: 'Abre el grifo y deja que el agua fluya.' },
        { id: 'moja', scene: 'wet', title: 'Moja tus manos', text: 'Coloca ambas manos bajo el chorro hasta mojarlas por completo.' },
        { id: 'jabon', scene: 'soap', title: 'Aplica suficiente jabón', text: 'Con las manos ya mojadas, toma jabón suficiente para cubrir toda la superficie.' },
      ],
      question: {
        id: 'q-jabon',
        prompt: '¿En qué momento debes aplicar el jabón?',
        options: [
          { id: 'a', text: 'Antes de abrir el grifo.' },
          { id: 'b', text: 'Antes de mojar las manos.' },
          { id: 'c', text: 'Después de mojar las manos.' },
          { id: 'd', text: 'Después de secarlas.' },
        ],
        correctOptionId: 'c',
        explanation: 'El jabón se aplica después de mojar las manos: el agua ayuda a distribuirlo y a formar espuma.',
      },
    },
    {
      id: 'frota',
      shortTitle: 'Frota',
      title: 'Frota todas las zonas',
      instruction: 'Junta palmas, entrelaza dedos, limpia el dorso, rodea los pulgares y raspa suavemente las puntas contra la palma.',
      beats: [
        { id: 'palmas', scene: 'palms', title: 'Palma con palma', text: 'Junta las palmas y frótalas entre sí.', zones: ['palmas'] },
        { id: 'dedos', scene: 'interlace', title: 'Entrelaza los dedos', text: 'Cruza los dedos para limpiar los espacios entre ellos.', zones: ['entre-dedos'] },
        { id: 'dorso', scene: 'dorsum', title: 'Limpia el dorso', text: 'Frota el dorso de cada mano con la palma de la otra.', zones: ['dorso'] },
        { id: 'pulgares', scene: 'thumbs', title: 'Rodea los pulgares', text: 'Envuelve cada pulgar con la mano contraria y frota con un movimiento de rotación.', zones: ['pulgares'] },
        { id: 'puntas', scene: 'tips', title: 'Puntas contra la palma', text: 'Raspa suavemente las puntas de los dedos contra la palma opuesta.', zones: ['puntas'] },
      ],
      question: {
        id: 'q-zonas',
        prompt: '¿Qué zonas debes incluir durante la fricción?',
        options: [
          { id: 'a', text: 'Únicamente las palmas.' },
          { id: 'b', text: 'Palmas, dorsos, espacios entre los dedos, pulgares y puntas.' },
          { id: 'c', text: 'Solamente las uñas.' },
          { id: 'd', text: 'Únicamente los dedos.' },
        ],
        correctOptionId: 'b',
        explanation: 'La fricción debe cubrir palmas, dorsos, espacios entre los dedos, pulgares y puntas, para que ninguna zona quede sin limpiar.',
      },
    },
    {
      id: 'enjuaga',
      shortTitle: 'Enjuaga',
      title: 'Enjuaga bien',
      instruction: 'Retira todo el jabón bajo el chorro de agua.',
      beats: [
        { id: 'chorro', scene: 'rinse', title: 'Bajo el chorro', text: 'Vuelve a poner las manos bajo el agua.' },
        { id: 'retira', scene: 'rinse-clean', title: 'Retira todo el jabón', text: 'Enjuaga hasta que no quede espuma en ninguna zona de las manos.' },
      ],
      question: {
        id: 'q-enjuague',
        prompt: '¿Qué debes hacer para retirar el jabón?',
        options: [
          { id: 'a', text: 'Secar las manos directamente.' },
          { id: 'b', text: 'Retirar el jabón bajo el chorro de agua.' },
          { id: 'c', text: 'Aplicar más jabón.' },
          { id: 'd', text: 'Limpiar únicamente las palmas.' },
        ],
        correctOptionId: 'b',
        explanation: 'El jabón se retira bajo el chorro de agua. Secar sin enjuagar deja residuos sobre la piel.',
      },
    },
    {
      id: 'seca',
      shortTitle: 'Seca',
      title: 'Seca',
      instruction: 'Usa una toalla limpia o desechable hasta dejarlas secas.',
      beats: [
        { id: 'toalla', scene: 'towel', title: 'Toma una toalla', text: 'Usa una toalla limpia o desechable.' },
        { id: 'secado', scene: 'drying', title: 'Seca por completo', text: 'Seca palmas, dorsos y dedos hasta que no quede humedad.' },
        { id: 'listo', scene: 'done', title: 'Manos limpias y secas', text: 'Has completado el procedimiento.' },
      ],
      question: {
        id: 'q-secado',
        prompt: '¿Cómo debes finalizar el procedimiento?',
        options: [
          { id: 'a', text: 'Dejar secar las manos al aire.' },
          { id: 'b', text: 'Secarlas en la ropa.' },
          { id: 'c', text: 'Utilizar una toalla limpia o desechable.' },
          { id: 'd', text: 'Volver a mojarlas.' },
        ],
        correctOptionId: 'c',
        explanation: 'Una toalla limpia o desechable permite terminar con las manos completamente secas sin volver a contaminarlas.',
      },
    },
  ],
  results: [
    { minScore: 4, title: 'Recorrido impecable', text: 'Respondiste correctamente todas las preguntas. Conoces cada etapa del procedimiento.' },
    { minScore: 2, title: 'Buen recorrido', text: 'Vas por buen camino. Revisa las etapas en las que fallaste y vuelve a intentarlo.' },
    { minScore: 0, title: 'Vale la pena repasar', text: 'Te recomendamos repetir el recorrido y prestar atención a cada acción del procedimiento.' },
  ],
}
