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
        en: 'The Incas built these terraces to grow crops on a steep slope. Layers of gravel and larger stones beneath the soil helped rainwater drain. An engineering study found evidence of a slide near the main drain while the terraces were being built.',
        es: 'Los incas construyeron estas terrazas para cultivar en una ladera empinada. Bajo la tierra, las capas de grava y piedras más grandes ayudaban a drenar el agua de lluvia. Un estudio de ingeniería encontró indicios de un deslizamiento cerca del canal principal de drenaje durante la construcción de las terrazas.' },
      { name: 'The city gate', at: [-30, 122], look: [-24, 100, 1.5],
        en: 'This was the main way into town. A traveller on the Inca road came in here and saw the whole city open up.',
        es: 'Esta era la entrada principal. Quien llegaba por el camino inca entraba por aquí y veía aparecer toda la ciudad.' },
      { name: 'Temple of the Sun', at: [3.1, 23.5], look: [5.6, 36.5, 2],
        en: 'This curved wall represents the Temple of the Sun. At the ruins, around the June solstice, the rising sun shines through the east window onto a carved rock. How the Incas used this effect is uncertain. Below the temple is a cave lined with finely cut stone. The east window and the cave are missing from this model.',
        es: 'Este muro curvo representa el Templo del Sol. En las ruinas, cerca del solsticio de junio, el sol al salir ilumina una roca tallada a través de la ventana oriental. No se sabe con certeza cómo aprovecharon los incas este efecto. Debajo del templo hay una cueva revestida de piedra bien labrada. La ventana oriental y la cueva no aparecen en este modelo.' },
      { name: 'The Sacred Plaza', at: [-73.4, -34.1], look: [-62, -18, 2],
        en: 'At the ruins, large cut blocks form the walls of the Main Temple and the nearby Temple of the Three Windows. The three windows look east toward the mountains and the Urubamba River. The open side of that temple faces west, toward the plaza.',
        es: 'En las ruinas, grandes bloques labrados forman los muros del Templo Principal y del cercano Templo de las Tres Ventanas. Las tres ventanas miran al este, hacia las montañas y el río Urubamba. El lado abierto de ese templo mira al oeste, hacia la plaza.' },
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
        en: 'Look up at the zigzag. At the site, the builders fitted huge blocks of limestone together. The blocks you see here were made for the model.',
        es: 'Miren hacia arriba para ver el zigzag. En el sitio, los constructores encajaron enormes bloques de caliza. Los bloques que ven aquí se hicieron para el modelo.' },
      { name: 'The round tower', at: [-78, 97], look: [-87, 122, 0], up: 7,
        en: 'Three rings of stone mark the base of a round building known as Muyuqmarka. Inca Garcilaso wrote that after the conquest, the Spanish took cut stone from buildings inside the walls to build houses in Cusco.',
        es: 'Tres anillos de piedra marcan la base de un edificio circular conocido como Muyuqmarka. El Inca Garcilaso escribió que, después de la conquista, los españoles sacaron piedras labradas de los edificios dentro de las murallas para construir casas en Cusco.' },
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
        en: "Hello! I'm Wayra. The blocks here are copies of one shape we made for the model, about a metre tall. Archaeologist Alexei Vranich reports H-block dimensions of roughly a metre across the broad face, without identifying an individual block.",
        es: '¡Hola! Soy Wayra. Los bloques que ven aquí son copias de una forma que creamos para el modelo, de alrededor de un metro de alto. El arqueólogo Alexei Vranich indica que la cara ancha de los bloques en H mide cerca de un metro, sin identificar una pieza concreta.' },
      { name: 'Slabs and loose stones', nameEs: 'Losas y piedras sueltas', at: [44, -20], look: [52, -12, .4],
        en: 'The red slabs and loose stones here are illustrations. At the site, a survey describes the largest sandstone slab on the east side as about eight metres long. The surveyors calculated a weight of about eighty-three metric tons from its size. The Kausani valley is a likely source of the sandstone. The exact distance the slabs travelled is unknown.',
        es: 'Las losas rojas y las piedras sueltas que ven aquí son ilustraciones. En el sitio, un estudio describe la mayor losa de arenisca del lado este, de unos ocho metros de largo. A partir de su tamaño, los investigadores calcularon un peso de unas ochenta y tres toneladas. Es probable que la arenisca viniera del valle de Kausani. Se desconoce la distancia exacta que recorrieron las losas.' },
      { name: 'Assembled gateway', nameEs: 'Portal armado', at: [22, -7], look: [15, -6, 1.3],
        en: 'This model shows an assembled gateway as a simple illustration of a complete doorway. In a separate study, archaeologist Alexei Vranich used surviving fragments to show how a gateway might have looked.',
        es: 'En este modelo, el portal armado es una ilustración sencilla de una entrada completa. En un estudio aparte, el arqueólogo Alexei Vranich usó fragmentos conservados para mostrar cómo pudo verse un portal.' },
      { name: 'Steps of the model', nameEs: 'Escalones del modelo', at: [-104, 88], look: [-70, 55, 1],
        en: 'The walls follow selected map lines. We estimated the ground heights and added steps. At the site, charcoal from early platform fill has a radiocarbon date range of AD 437 to 618. That gives a clue to when building began. When the slabs were put in place is still uncertain.',
        es: 'Los muros siguen algunas líneas de un mapa. Estimamos la altura del terreno y añadimos escalones. En el sitio, una muestra de carbón del relleno temprano de la plataforma se fechó por radiocarbono entre 437 y 618 d. C. Esto da una pista sobre cuándo empezó la construcción. Sigue sin saberse cuándo se colocaron las losas.' }]
  }
};
export const MORE = [
  { name: 'Stonehenge', where: 'England', img: '../img/time.jpg', url: '../time/', blurb: 'A model of the stones based partly on a historic plan, with estimated positions and a slider through 5,000 years.' },
  { name: 'The wall gallery', where: 'Peru, Greece and Easter Island', img: '../img/walk.jpg', url: '../walk/', blurb: 'Real walls up close, made from photos, on an imagined path.' }];
