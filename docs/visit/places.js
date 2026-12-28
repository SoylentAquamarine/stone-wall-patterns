// Every place you can visit. To add one: add its map to tools/site_model.py, run it, then describe it here.
// at = where you stand, look = what you face (x east, z south, h metres above the ground there)
export const PLACES = {
  'machu-picchu': {
    name: 'Machu Picchu', where: 'Peru', img: 'machu-picchu.jpg', sun: [.62, .60, -.42], green: true, wall: 1.7, bird: [250, 95, 300],
    blurb: 'A model of the ridge with selected mapped terraces and buildings.',
    stops: [
      { name: 'The classic view', at: [14, 146], look: [-34, -110, 0], tag: 0,
        en: "Hello! I'm Wayra. This model of Machu Picchu uses selected terrace and building outlines from a map. We estimated the ground between points on a height grid and made details such as doorways and roofs for the scene. That sharp peak behind the town is Huayna Picchu.",
        es: '¡Hola! Soy Wayra. Este modelo de Machu Picchu usa algunos trazados de terrazas y edificios de un mapa. Estimamos la altura del terreno entre puntos de una cuadrícula y creamos detalles como las puertas y los techos. Ese pico detrás del pueblo es Huayna Picchu.' },
      { name: 'The terraces', at: [92, 24], look: [88, 62, 0],
        en: 'These steps held the mountain in place and grew food. Under the soil the builders laid gravel and stone chips, so heavy rain drains away and nothing slides.',
        es: 'Estos escalones sostenían la montaña y daban comida. Debajo de la tierra pusieron grava y piedra picada, para que la lluvia se escurra y nada se caiga.' },
      { name: 'The city gate', at: [-30, 122], look: [-24, 100, 1.5],
        en: 'This was the main way into town. A traveller on the Inca road came in here and saw the whole city open up.',
        es: 'Esta era la entrada principal. Quien llegaba por el camino inca entraba por aquí y veía aparecer toda la ciudad.' },
      { name: 'Temple of the Sun', at: [3.1, 23.5], look: [5.6, 36.5, 2],
        en: 'The curved wall is the Temple of the Sun. Around the June solstice, the morning sun shines through one of its windows. Below it is a cave with finely cut stone.',
        es: 'El muro curvo es el Templo del Sol. Cerca del solsticio de junio, el sol de la mañana entra por una de sus ventanas. Debajo hay una cueva con piedra muy bien labrada.' },
      { name: 'The Sacred Plaza', at: [-73.4, -34.1], look: [-62, -18, 2],
        en: 'Here are the biggest cut stones in town: the Main Temple, and beside it the Temple of the Three Windows, which look toward the sunrise.',
        es: 'Aquí están las piedras labradas más grandes: el Templo Principal y, al lado, el Templo de las Tres Ventanas, que miran hacia el amanecer.' },
      { name: 'Intihuatana', at: [-95.3, -84], look: [-95.7, -74.7, 1],
        en: 'The Intihuatana, carved from the living rock! The name means something like "the place where the sun is tied". What it was really for is still debated.',
        es: '¡El Intihuatana, tallado en la roca viva! El nombre quiere decir algo como "donde se amarra el sol". Todavía se discute para qué servía.' },
      { name: 'The Sacred Rock', at: [-117, -213.7], look: [-108, -222, 1.5],
        en: 'The Sacred Rock. Look at its top edge, then at the mountains behind. Many visitors think the shape copies the skyline. Do you see it?',
        es: 'La Roca Sagrada. Miren el borde de arriba y luego las montañas de atrás. Muchos piensan que copia su forma. ¿Lo ven?' },
      { name: 'Temple of the Condor', at: [28.8, -31.2], look: [27.8, -19.2, 1],
        en: 'The Temple of the Condor. The rocks spread out like two great wings. And speaking of condors, press the bird, and you can fly one!',
        es: 'El Templo del Cóndor. Las rocas se abren como dos grandes alas. Y hablando de cóndores: ¡toquen el pájaro y podrán volar uno!' }]
  },
  sacsayhuaman: {
    name: 'Sacsayhuamán', where: 'Peru', img: 'sacsayhuaman.jpg', sun: [.45, .62, -.5], green: false, wall: .8, bird: [-60, 60, -170],
    blurb: 'A model of the hill with mapped lines of the giant zigzag walls.',
    stops: [
      { name: 'The great field', at: [-34, 2], look: [6, 58, 3], tag: 0,
        en: "Hello! I'm Wayra. In this model of Sacsayhuamán, the three zigzag walls follow lines from a map. We estimated the ground between points on a height grid. The wall heights and shapes of the individual stones are model details.",
        es: '¡Hola! Soy Wayra. En este modelo de Sacsayhuamán, los tres muros en zigzag siguen líneas de un mapa. Estimamos la altura del terreno entre puntos de una cuadrícula. Las alturas de los muros y las formas de cada piedra son detalles del modelo.' },
      { name: 'Under the zigzag', at: [-62, 24], look: [-58, 42, 2.5],
        en: 'Now stand right underneath. The biggest stones are down here, at the outer corners. Some are taller than two people, and may weigh over a hundred tons!',
        es: 'Ahora pónganse justo debajo. Las piedras más grandes están aquí, en las esquinas de afuera. ¡Algunas son más altas que dos personas y pueden pesar más de cien toneladas!' },
      { name: 'The round tower', at: [-78, 97], look: [-87, 122, 0], up: 7,
        en: 'Three rings of stone! This was the base of Muyuqmarka, a tall round tower. After the conquest it was pulled down, and stones from up here went to build Cusco.',
        es: '¡Tres anillos de piedra! Esta era la base de Muyuqmarka, una torre redonda muy alta. Después de la conquista la derribaron, y muchas piedras de aquí arriba se usaron para construir el Cusco.' },
      { name: "The Inca's Throne", at: [-6, -58], look: [-8.6, -75, 1],
        en: "People call this rock the Inca's Throne. Steps and seats are cut into it, sharp and clean. Did a ruler sit here to watch ceremonies? It's a nice story, but nobody knows.",
        es: 'A esta roca la llaman el Trono del Inca. Tiene escalones y asientos tallados, muy limpios. ¿Se sentaba aquí el Inca a ver ceremonias? Es una linda historia, pero nadie lo sabe.' },
      { name: 'The rock slide', at: [18, -112], look: [5, -131, 0],
        en: 'Suchuna, the slide! The bare rock here is smooth and grooved, and people really do slide down it.',
        es: '¡Suchuna, el resbaladero! La roca aquí es lisa y tiene canales, ¡y la gente de verdad se desliza!' },
      { name: 'The great circle', at: [74, -168], look: [74, -214, 0], up: 13,
        en: 'This great circle is called the Qocha, which means lake. It was buried for centuries. Many researchers think it held water.',
        es: 'A este gran círculo lo llaman Qocha, que significa laguna. Estuvo enterrado por siglos. Muchos investigadores creen que guardaba agua.' }]
  },
  pumapunku: {
    name: 'Pumapunku', where: 'Bolivia', img: 'pumapunku.jpg', sun: [.5, .62, -.45], green: false, bare: true, wall: .35, bird: [-60, 40, 110],
    blurb: 'A model of the stepped platform, with illustrations of H-blocks and giant slabs.',
    stops: [
      { name: 'H-block models', nameEs: 'Modelos de bloques en H', at: [30.5, -15.6], look: [32.3, -9.6, .35],
        en: "Hello! I'm Wayra. The blocks in the row and those lying nearby all repeat the same H shape. We made that shape for this model and chose where to place the copies.",
        es: '¡Hola! Soy Wayra. Los bloques de la fila y los que están tumbados cerca repiten la misma forma de H. Creamos esa forma para el modelo y elegimos dónde colocar las copias.' },
      { name: 'Slabs and loose stones', nameEs: 'Losas y piedras sueltas', at: [44, -20], look: [52, -12, .4],
        en: 'The large red slabs here are simplified shapes. We scattered the smaller stones around them to suggest rubble. Their shapes and positions were generated for this scene.',
        es: 'Las grandes losas rojas que se ven aquí tienen formas simplificadas. Esparcimos las piedras más pequeñas alrededor para representar los escombros. Sus formas y posiciones se generaron para esta escena.' },
      { name: 'Assembled gateway', nameEs: 'Portal armado', at: [22, -7], look: [15, -6, 1.3],
        en: 'This model shows an assembled gateway as a simple illustration of a complete doorway. In a separate study, archaeologist Alexei Vranich used surviving fragments to show how a gateway might have looked.',
        es: 'En este modelo, el portal armado es una ilustración sencilla de una entrada completa. En un estudio aparte, el arqueólogo Alexei Vranich usó fragmentos conservados para mostrar cómo pudo verse un portal.' },
      { name: 'Steps of the model', nameEs: 'Escalones del modelo', at: [-104, 88], look: [-70, 55, 1],
        en: 'From here you can see how the model shows the platform. Its walls follow selected map lines. We estimated the ground heights between points on a grid and added steps along the walls.',
        es: 'Desde aquí se ve cómo el modelo representa la plataforma. Sus muros siguen algunas líneas de un mapa. Estimamos la altura del terreno entre puntos de una cuadrícula y añadimos escalones junto a los muros.' }]
  }
};
export const MORE = [
  { name: 'Stonehenge', where: 'England', img: '../img/time.jpg', url: '../time/', blurb: 'A model of the stones based partly on a historic plan, with estimated positions and a slider through 5,000 years.' },
  { name: 'The wall gallery', where: 'Peru, Greece and Easter Island', img: '../img/walk.jpg', url: '../walk/', blurb: 'Real walls up close, made from photos, on an imagined path.' }];
