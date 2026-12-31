// Stonehenge, stone by stone. Some positions come from Flinders Petrie's drawn plan.
// The 1911 Encyclopaedia Britannica describes it as showing Stonehenge before the storm.
// The plan in the 1902 architects' journal labels that state 30 December 1900.
// Not every position is read from the plan: the outer circle uses regular spacing, and some
// placements (such as the far trilithons) are mirrored across the axis by symmetry.
// Plan pixels: 28.87 per metre, circle centre at (568, 520), north up. Scene: x = east, z = south.
const S = 28.87, CX = 568, CY = 520, AX = 50.3 * Math.PI / 180;           // axis, degrees east of north
export const at = (x, y) => [(x - CX) / S, (y - CY) / S];
export const polar = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r];
export const axis = [Math.sin(AX), -Math.cos(AX)];
const mirror = ([x, z]) => { const p = [-axis[1], axis[0]], a = x * axis[0] + z * axis[1], b = x * p[0] + z * p[1]; return [axis[0] * a - p[0] * b, axis[1] * a - p[1] * b]; };

const fixedBluestones = 'The model keeps the bluestones in the same positions and at the same angles from 1722 through Today.';

// periods. label: how we know. seen = photographed or standing now, documented = excavated or recorded, guessed = filled in
export const TIMES = [
  { y: -3000, big: 'About 3000 BC', head: 'A ditch, a bank and 56 pits', know: 'documented',
    text: 'People dug a circular ditch around an area about 100 metres across. They piled up chalk banks and dug a ring of 56 pits, now called the Aubrey Holes. Many cremated people were buried here.',
    guess: 'We show the pits empty. They may have held timber posts or stones. The banks and ditch are simplified, and the Heel Stone may already have been there.',
    sources: [
      { label: 'English Heritage: History of Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/' }
    ],
    en: 'Before the great stone circle there was a ditch, a bank of white chalk, and fifty-six pits.',
    es: 'Antes del gran círculo de piedras había una zanja, un banco de tiza blanca y cincuenta y seis hoyos.' },
  { y: -2500, big: 'About 2500 BC', head: 'The great stones go up', know: 'guessed',
    text: 'Builders raised the huge sarsen stones in an inner horseshoe of five trilithons and an outer circle with lintels. Smaller bluestones may have stood in a double arc between them.',
    guess: 'Some positions follow the pre-storm plan. The model spaces the outer circle evenly, mirrors some stones and fills in missing ones. Whether the outer circle was ever finished is uncertain. The bluestone positions are guesses.',
    sources: [
      { label: 'English Heritage: History of Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/' },
      { label: 'English Heritage: The stones of Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/stones-of-stonehenge/' },
      { label: 'Pre-storm plan in the 1902 architects’ journal, p. 123', url: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Journal_of_the_Royal_Institute_of_British_Architects_%28IA_journalofroyalin9190roya%29.pdf#page=151' }
    ],
    en: "Look at that! Thirty stones in a circle, and five giant doorways. Well, if they ever finished the circle. People still argue about it!",
    es: '¡Miren qué maravilla! Treinta piedras en círculo y cinco puertas gigantes. Bueno, si es que terminaron el círculo. ¡Eso todavía se discute!' },
  { y: -2200, big: 'About 2200 BC', head: 'The bluestones are moved', know: 'guessed',
    text: 'Two or three centuries later the bluestones were rearranged into a circle and an inner oval, which later became a horseshoe. The Avenue was built toward the River Avon.',
    guess: 'The model shows the later horseshoe in place of the oval. The number and positions of the bluestones are estimates. The sarsen layout carries over the guesses from the previous scene.',
    sources: [
      { label: 'English Heritage: Timeline of Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/timeline' },
      { label: 'English Heritage: History of Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/' }
    ],
    en: "The bluestones have moved. Even the ancients rearranged the furniture!",
    es: 'Las piedras azules cambian de lugar. ¡Hasta los antiguos movían los muebles!' },
  { y: 1722, big: '1722', head: 'A ruin that William Stukeley drew', know: 'documented',
    text: 'By the 1700s Stonehenge was a famous ruin. Many stones had fallen or vanished, and nobody recorded when. William Stukeley drew it in August 1722. The western trilithon was still standing.',
    guess: `The model uses the much later pre-storm plan to place fallen stones. Some may have lain differently in 1722. The standing stones’ angles and spacing are approximate. ${fixedBluestones}`,
    sources: [
      { label: 'William Stukeley: August 1722 view from the north', url: 'https://www.gutenberg.org/files/61567/61567-h/61567-h.htm' },
      { label: '1911 Encyclopaedia Britannica: the western trilithon’s fall', url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Stonehenge' }
    ],
    en: "Almost four thousand years have gone by. Many stones have fallen or vanished, and nobody wrote down when.",
    es: 'Han pasado casi cuatro mil años. Muchas piedras se cayeron o desaparecieron, y nadie escribió cuándo.' },
  { y: 1797, big: '1797', head: 'A trilithon crashes down', know: 'documented',
    text: 'The western trilithon, two uprights and their lintel, fell in 1797. It lay on the ground for more than 160 years.',
    guess: `The model uses the much later pre-storm plan for the fallen stones. Their exact positions and angles just after the fall are uncertain. ${fixedBluestones}`,
    sources: [
      { label: '1911 Encyclopaedia Britannica: account of the 1797 fall', url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Stonehenge' },
      { label: 'English Heritage: Conservation at Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/conservation/' }
    ],
    en: "Watch out! In 1797, one of the giant doorways came crashing down.",
    es: '¡Cuidado! En mil setecientos noventa y siete se cayó una de las puertas gigantes.' },
  { y: 1900, big: '30 December 1900', head: 'The day before the storm', know: 'documented',
    text: 'The 1911 Encyclopaedia Britannica credits Flinders Petrie’s plan for its view of Stonehenge before the storm. A plan in a 1902 journal shows the stones as they stood on 30 December 1900. The tallest stone, number 56, leaned badly.',
    guess: `The model uses the plan for some positions. It spaces the outer circle evenly and uses the opposite side to place some stones. Exact tilts and shapes are approximate. ${fixedBluestones}`,
    sources: [
      { label: '1911 Encyclopaedia Britannica: pre-storm account', url: 'https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Stonehenge' },
      { label: '30 December 1900 plan in the 1902 architects’ journal, p. 123', url: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Journal_of_the_Royal_Institute_of_British_Architects_%28IA_journalofroyalin9190roya%29.pdf#page=151' }
    ],
    en: 'This reconstruction of the thirtieth of December, 1900, uses a plan drawn by Flinders Petrie. Look how far the tallest stone leans!',
    es: 'Esta reconstrucción del treinta de diciembre de mil novecientos se basa en un plano dibujado por Flinders Petrie. ¡Miren lo inclinada que está la piedra más alta!' },
  { y: 1901, big: '1901', head: 'One falls, one is straightened', know: 'seen',
    text: 'On the last day of 1900 a gale brought down stone 22 and its lintel. In 1901 the great leaning stone, number 56, was set upright. Several circle stones were straightened in 1919 and 1920.',
    guess: `The model approximates where stone 22 and its lintel came to rest. The spacing and angles of other stones are simplified. ${fixedBluestones}`,
    sources: [
      { label: 'Historic England: Restoring Stonehenge, 1881–1939', url: 'https://historicengland.org.uk/research/results/reports/7994/RestoringStonehenge1881-1939' },
      { label: 'Historic England Archive: 1901 photo after stone 56 was straightened', url: 'https://historicengland.org.uk/images-books/photos/item/CC86/00128' }
    ],
    en: "A storm knocked down stone twenty-two. After that, people started repairing Stonehenge.",
    es: 'Una tormenta tiró la piedra veintidós. Entonces empezaron a reparar Stonehenge.' },
  { y: 1958, big: '1958', head: 'The fallen trilithon is lifted back', know: 'seen',
    text: 'Cranes raised the western trilithon that fell in 1797. Workers also put stone 22 and its lintel back in place.',
    guess: `The model estimates the positions and angles of the raised sarsens. Workers also lifted and straightened six fallen bluestones during the 1958–59 work. ${fixedBluestones}`,
    sources: [
      { label: 'English Heritage: Restoration in the 1950s and 60s, with archive photos', url: 'https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/excavation-restoration-stonehenge-1950s-60s/' },
      { label: 'English Heritage: Conservation at Stonehenge, including the six bluestones', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/conservation/' }
    ],
    en: "They used cranes! In 1958 they lifted the great fallen doorway back up.",
    es: '¡Con grúas! En mil novecientos cincuenta y ocho levantaron otra vez la gran puerta caída.' },
  { y: 1963, big: 'March 1963', head: 'Another stone blows over', know: 'documented',
    text: 'Stone 23 of the outer circle fell in high winds. It was put back in 1964, and other stones were set in concrete.',
    guess: `The records confirm the fall. The model guesses where stone 23 came to rest and which way it lay. ${fixedBluestones}`,
    sources: [
      { label: 'UK Parliament: report of stone 23’s fall', url: 'https://hansard.parliament.uk/Commons/1963-05-07/debates/6cdfcba7-86f3-4e94-a66c-3f8eb0c317de/Stonehenge' },
      { label: 'English Heritage: Restoration in the 1950s and 60s', url: 'https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/excavation-restoration-stonehenge-1950s-60s/' }
    ],
    en: "The wind again! Stone twenty-three has fallen.",
    es: '¡Otra vez el viento! Se cayó la piedra veintitrés.' },
  { y: 2026, big: 'Today', head: 'What you can visit', know: 'seen',
    text: 'Seventeen sarsens of the outer circle stand, with six lintels still across the top. The ditch and bank are shallow features in the grass.',
    guess: `The model simplifies the earthworks and the positions, shapes and angles of the stones. ${fixedBluestones} The numbers of standing and fallen bluestones shown here are approximate. The laser scan report also records stumps and displaced pieces.`,
    sources: [
      { label: 'Historic England: Laser scan analysis, outer circle', url: 'https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScan_ArchaeologicalAnalysis#page=31' },
      { label: 'Historic England: Laser scan analysis, bluestone horseshoe and circle (PDF pages 34–35)', url: 'https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScanArchaeologicalAnalysis#page=34' },
      { label: 'English Heritage: The stones of Stonehenge', url: 'https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/stones-of-stonehenge/' }
    ],
    en: "And this is how it stands today. Seventeen stones of the circle are still up. Thanks for travelling through time with me!",
    es: 'Y así está hoy. Diecisiete piedras del círculo siguen de pie. ¡Gracias por viajar en el tiempo conmigo!' }
];
const N = TIMES.length, iy = y => TIMES.findIndex(t => t.y === y);
const from = (...parts) => { const a = Array(N).fill(null); parts.forEach(([y0, y1, pose]) => { for (let i = iy(y0); i <= iy(y1); i++) a[i] = pose; }); return a; };

export const stones = [];
const add = (id, size, poses, o = {}) => stones.push({ id, size, poses, kind: o.kind || 'sarsen', lost: !!o.lost });
// pose: {x, z, y: base height, turn: heading of the broad face, lean: [degrees, heading], flat: true}
const up = ([x, z], turn, extra = {}) => ({ x, z, y: 0, turn, ...extra });
const flat = (px, py, heading, lift = 0) => { const [x, z] = at(px, py); return { x, z, flat: true, turn: heading, y: lift }; };

// ---- outer circle ----
const R = 15.45, H = 4.1, ring = n => 50.3 + 6 + 12 * (n - 1);
const standing = [1, 2, 3, 4, 5, 6, 7, 10, 11, 16, 21, 22, 23, 27, 28, 29, 30];
const fallen = { 8: flat(893, 907, 30), 9: flat(805, 948, -45), 12: flat(533, 993, -25), 14: flat(382, 855, 35), 15: flat(331, 745, 0), 19: flat(48, 512, 90), 25: flat(390, 78, 90), 26: flat(535, 85, 90) };
const partial = { 8: .45, 9: .6, 15: .5, 19: .5, 26: .3, 14: .9, 25: .95, 12: 1 };
for (let n = 1; n <= 30; n++) {
  const p = polar(ring(n), R), u = up(p, ring(n)), size = [n === 11 ? 1.1 : 2.05 + (n * 7 % 5) * .05, n === 11 ? 2.4 : H, n === 11 ? .6 : 1.08];
  if (standing.includes(n)) {
    if (n === 22) add(n, size, from([-2500, 1900, u], [1901, 1901, { x: p[0] * 1.13, z: p[1] * 1.13, flat: true, turn: ring(n), y: 0 }], [1958, 2026, u]));
    else if (n === 23) add(n, size, from([-2500, 1958, u], [1963, 1963, { x: p[0] * 1.13, z: p[1] * 1.13, flat: true, turn: ring(n), y: 0 }], [2026, 2026, u]));
    else add(n, size, from([-2500, 2026, u]));
  } else if (fallen[n]) add(n, size, from([-2500, -2200, u], [1722, 2026, { ...fallen[n], short: partial[n] }]));
  else add(n, size, from([-2500, -2200, u]), { lost: true });
  // the lintel from this stone to the next
  const m = n % 30 + 1, a = ring(n) + 6, q = polar(a, R), l = { x: q[0], z: q[1], y: H, turn: a }, keep = [29, 30, 1, 4, 6, 21].includes(n), ls = [3.22, .8, 1.02];
  if (n === 21) add('L22', ls, from([-2500, 1900, l], [1901, 1901, { x: q[0] * 1.2, z: q[1] * 1.2, y: 0, turn: a + 25 }], [1958, 2026, l]));
  else if (keep) add('L' + m, ls, from([-2500, 2026, l]));
  else if (n === 27) add('L127', ls, from([-2500, -2200, l], [1722, 2026, { ...flat(581, 65, 90), flat: false, turn: 90 }]));
  else add('L' + m, ls, from([-2500, -2200, l]), { lost: true });
}
// ---- trilithons ----
const p51 = at(830, 578), p52 = at(765, 640), p53 = at(652, 725), p54 = at(583, 757), p56 = at(383, 625);
const head = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 90, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const tri = (name, a, b, total, how) => {
  const t = head(a, b), h = total - .95, m = mid(a, b), w = 2.15, L = Math.hypot(a[0] - b[0], a[1] - b[1]) + w * .92, ua = up(a, t), ub = up(b, t), li = { x: m[0], z: m[1], y: h, turn: t };
  how({ a: ua, b: ub, l: li, sa: [w, h, 1.25], sb: [w, h, 1.25], sl: [L, .95, 1.25] }, name);
};
tri('51', p51, p52, 6.0, q => { add(51, q.sa, from([-2500, 2026, q.a])); add(52, q.sb, from([-2500, 2026, q.b])); add(152, q.sl, from([-2500, 2026, q.l])); });
tri('53', p53, p54, 6.5, q => { add(53, q.sa, from([-2500, 2026, q.a])); add(54, q.sb, from([-2500, 2026, q.b])); add(154, q.sl, from([-2500, 2026, q.l])); });
tri('55', mirror(p56), p56, 7.4, q => {
  const lean = { ...q.b, lean: [24, 50.3] };
  add(56, q.sb, from([-2500, -2200, q.b], [1722, 1900, lean], [1901, 2026, q.b]));
  add(55, q.sa, from([-2500, -2200, q.a], [1722, 2026, flat(455, 655, 38, .1)]));
  add(156, q.sl, from([-2500, -2200, q.l], [1722, 2026, { ...flat(467, 540, 0), flat: false, turn: 107, y: 0 }]));
});
tri('57', mirror(p54), mirror(p53), 6.5, q => {
  add(57, q.sa, from([-2500, 1722, q.a], [1797, 1901, flat(277, 463, 113)], [1958, 2026, q.a])); add(58, q.sb, from([-2500, 1722, q.b], [1797, 1901, flat(320, 392, 113)], [1958, 2026, q.b]));
  add(158, q.sl, from([-2500, 1722, q.l], [1797, 1901, { ...flat(160, 391, 0), flat: false, turn: 143, y: 0 }], [1958, 2026, q.l]));
});
tri('59', mirror(p52), mirror(p51), 6.0, q => {
  add(60, q.sb, from([-2500, 2026, { ...q.b, x: at(549, 263)[0], z: at(549, 263)[1] }]));
  add(59, q.sa, from([-2500, -2200, q.a], [1722, 2026, { ...flat(508, 334, 145), short: .72 }]));
  add(160, q.sl, from([-2500, -2200, q.l])); [[608, 378], [651, 414], [689, 477]].forEach(([x, y], i) => add('160' + 'abc'[i], [1.45, .9, 1.2], from([1722, 2026, { ...flat(x, y, 0), flat: false, turn: 40 * i, y: 0 }])));
});
// ---- altar stone, heel stone, station stones, slaughter stone ----
add(80, [4.9, .5, 1.0], from([-2500, 2026, { ...flat(497, 545, 0), flat: false, turn: 140, y: -.25 }]), { kind: 'altar' });
const along = (a, b) => [axis[0] * a - axis[1] * b, axis[1] * a + axis[0] * b];
add(96, [2.4, 4.7, 1.9], from([-2500, -2200, up(along(77, 1.5), 50.3)], [1722, 2026, { ...up(along(77, 1.5), 50.3), lean: [22, 230] }]));
add(95, [2.1, 4.9, .8], from([-2500, -2200, up(along(33.5, 2.6), 50.3)], [1722, 2026, { x: along(33.5, 2.6)[0], z: along(33.5, 2.6)[1], flat: true, turn: 50.3, y: -.35 }]));
[[16.5, 40, 91, 1], [-16.5, 40, 92, 0], [-16.5, -40, 93, 1], [16.5, -40, 94, 0]].forEach(([a, b, id, now]) => add(id, [1.2, id === 93 ? 1.5 : 2.6, .8], from([-2500, -2200, up(along(a, b), 50.3)], ...(now ? [[1722, 2026, id === 91 ? { x: along(a, b)[0], z: along(a, b)[1], flat: true, turn: 0, y: -.1 } : up(along(a, b), 50.3)]] : [])), { lost: !now }));
// ---- bluestones ----
const blue = [.85, 1.9, .6], rB = 11.4;
const ringNow = [[695, 206], [734, 224], [757, 267], [810, 279], [852, 339], [889, 673], [712, 813], [478, 821], [421, 772]], ringDown = [[468, 180], [376, 234], [311, 328], [231, 572], [897, 478], [517, 868], [437, 812], [370, 768], [892, 452]];
const shoe = [[796, 546], [709, 642], [672, 670], [592, 688], [534, 684], [404, 591], [389, 486], [414, 444]], shoeDown = [[447, 525], [541, 308], [428, 595]];
const bearing = ([x, z]) => Math.atan2(x, -z) * 180 / Math.PI, gap = (p, list) => Math.min(...list.map(q => Math.hypot(q[0] - p[0], q[1] - p[1])));
// survivors sit where the plan has them; from 2200 BC they are shown upright in that place
const ringAll = [...ringNow, ...ringDown].map(q => at(...q)), shoeAll = shoe.map(q => at(...q));
ringNow.forEach((q, i) => { const p = at(...q), d = bearing(p); add('b' + i, [.8, 1.5 + (i % 4) * .15, .5], from([-2200, -2200, up(p, d)], [1722, 2026, up(p, d, { lean: [(i * 37) % 12, i * 50] })]), { kind: 'blue' }); });
ringDown.forEach((q, i) => { const p = at(...q), d = bearing(p); add('bd' + i, [.8, 1.7, .5], from([-2200, -2200, up(polar(d, rB), d)], [1722, 2026, { ...flat(...q, [80, 0, 20, 25, 45, 10, 70, 150, 40][i]), y: -.1 }]), { kind: 'blue' }); });
shoe.forEach((q, i) => { const p = at(...q); add('h' + i, [.62, 2.2 + (i % 3) * .15, .5], from([-2200, 2026, up(p, bearing(p))]), { kind: 'blue' }); });
shoeDown.forEach(([x, y], i) => add('hd' + i, [.62, 2.6, .5], from([1722, 2026, { ...flat(x, y, [15, 75, 5][i]), y: -.05 }]), { kind: 'blue' }));
// filled in: the rest of the later circle and horseshoe, and the earlier double arc
for (let i = 0; i < 60; i++) {
  const d = 53.3 + i * 6, p = polar(d, rB), sz = [.72 + (i * 13 % 7) * .05, 1.4 + (i * 29 % 9) * .08, .48 + (i % 3) * .06], turn = ((d - 50.3 + 540) % 360) - 180;
  const old = Math.abs(turn) < 141 ? up(polar(d, i % 2 ? 11 : 12.6), d) : null, later = gap(p, ringAll) > .95 ? up(p, d) : null;
  if (old || later) add('f' + i, sz, from(...(old ? [[-2500, -2500, old]] : []), ...(later ? [[-2200, -2200, later]] : [])), { kind: 'blue', lost: true });
}
for (let i = 0; i < 19; i++) {
  const t = (i / 18 - .5) * 2, ang = 230.3 + t * 118, r = 5.6 + .5 * Math.abs(t) ** 3, p = polar(ang, r).map((v, k) => v + axis[k] * .6);
  if (gap(p, shoeAll) > .85) add('fh' + i, [.62, 2.0 + .55 * (1 - Math.abs(t)), .5], from([-2200, -2200, up(p, ang)]), { kind: 'blue', lost: true });
}
// how fresh the earthwork is, 1 = newly dug
export const DIG = [1, .62, .5, .26, .25, .24, .24, .22, .22, .2];
