// Every place in the project, for the world map. kind: 'walk' = a wall you can study in the drawings and the wall gallery,
// 'photos' = photos catalogued but nothing traced yet. A place with a 3D visit is found by its key in places.js.
// at = [latitude, longitude]. To add a place: add a line here; if it has a visit, use the same key as in places.js.
export const WORLD = [
  { key: 'machu-picchu', name: 'Machu Picchu', where: 'Peru', at: [-13.16375, -72.5448], text: 'On a narrow ridge about 2,430 metres up, in a loop of the Urubamba River. Cusco, the Inca capital, is about 75 kilometres to the south-east.' },
  { key: 'sacsayhuaman', name: 'Sacsayhuamán', where: 'Peru', at: [-13.5079, -71.982], kind: 'walk', text: 'On the hill right above Cusco, in Peru, about 3,600 metres up. The old Inca city lies just below it, to the south.' },
  { key: 'pumapunku', name: 'Pumapunku', where: 'Bolivia', at: [-16.5617, -68.68], text: 'Part of ancient Tiwanaku in Bolivia, on the high plain about 15 kilometres from Lake Titicaca and 3,850 metres up.' },
  { key: 'tiwanaku', name: 'Tiwanaku', where: 'Bolivia', at: [-16.555736, -68.673797], text: 'The centre of the ancient city, on the high plain of Bolivia about 3,800 metres up, with Pumapunku a short walk to the south-west.' },
  { key: 'stonehenge', name: 'Stonehenge', where: 'England', at: [51.17888, -1.82618], text: 'On the open chalk of Salisbury Plain in southern England, about 13 kilometres north of Salisbury.' },
  { key: 'mycenae', name: 'Mycenae', where: 'Greece', at: [37.73044, 22.757777], text: 'A walled hilltop in the Peloponnese, about 90 kilometres south-west of Athens. It was the strongest town of Bronze Age Greece.' },
  { key: 'ollantaytambo', name: 'Ollantaytambo', where: 'Peru', at: [-13.2574, -72.2668], kind: 'walk', text: 'An Inca town and temple hill in the Sacred Valley of Peru, about 2,800 metres up, between Cusco and Machu Picchu.' },
  { key: 'cusco', name: 'Cusco streets and Coricancha', where: 'Peru', at: [-13.5183, -71.9757], kind: 'walk', text: 'The Inca capital. Fitted walls still line Hatunrumiyoc street, and the Coricancha temple stands under a Spanish church.' },
  { key: 'pisac', name: 'Pisac', where: 'Peru', at: [-13.4085, -71.844], kind: 'photos', text: 'Terraces and temples on a ridge above the Sacred Valley, about 30 kilometres from Cusco.' },
  { key: 'vinapu', name: 'Ahu Vinapu', where: 'Easter Island, Chile', at: [-27.1757, -109.4063], kind: 'walk', text: 'A platform on the south coast of Easter Island, in the Pacific Ocean about 3,500 kilometres from Chile.' },
  { key: 'delphi', name: 'Delphi', where: 'Greece', at: [38.4824, 22.501], kind: 'walk', text: 'The sanctuary of Apollo on the slope of Mount Parnassus. Its polygonal wall holds up the temple terrace.' },
  { key: 'didyma', name: 'Didyma', where: 'Turkey', at: [37.3849, 27.2565], kind: 'walk', text: 'The great temple of Apollo near the west coast of Turkey, left unfinished, so many blocks still carry their nubs.' },
  { key: 'alatri', name: 'Alatri', where: 'Italy', at: [41.7264, 13.342], kind: 'photos', text: 'A hill town south-east of Rome with a citadel of huge polygonal blocks.' },
  { key: 'norba', name: 'Norba', where: 'Italy', at: [41.5912, 12.962], kind: 'photos', text: 'An abandoned town on a cliff edge south-east of Rome, ringed by polygonal walls.' },
  { key: 'segesta', name: 'Segesta', where: 'Sicily, Italy', at: [37.9415, 12.8324], kind: 'photos', text: 'An unfinished Greek temple in western Sicily. The blocks of its steps still carry their nubs.' },
  { key: 'alacahoyuk', name: 'Alaca Höyük', where: 'Turkey', at: [40.2345, 34.6955], kind: 'photos', text: 'A Hittite town in central Turkey with a gate of fitted blocks and sphinxes.' },
  { key: 'giza', name: 'Giza', where: 'Egypt', at: [29.9753, 31.1325], kind: 'photos', text: 'The pyramids near Cairo. We catalogued the granite casing of Menkaure\'s pyramid and the valley temple of Khafre.' },
  { key: 'osireion', name: 'The Osireion', where: 'Abydos, Egypt', at: [26.184, 31.9186], kind: 'photos', text: 'A sunken hall of huge granite pillars behind the temple of Seti I at Abydos.' },
  { key: 'aswan', name: 'Unfinished obelisk, Aswan', where: 'Egypt', at: [24.0769, 32.8955], kind: 'photos', text: 'A granite quarry in southern Egypt where an obelisk was left lying in the rock, with the scoop marks of the workers around it.' },
  { key: 'longyou', name: 'Longyou Caves', where: 'Zhejiang, China', at: [29.06, 119.185], kind: 'photos', text: 'Large hand-cut caverns in eastern China, their walls covered in bands of chisel lines.' }
];
