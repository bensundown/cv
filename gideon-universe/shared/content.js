// Built-in content library (human-authored, bilingual). Pictures are emoji so no
// third-party image assets are needed. Afrikaans here is written as Afrikaans,
// not translated English - but it should still be proofread by a fluent adult
// (see docs/STATUS.md).

const q = (en, af) => ({ en, af });
const d = (en, af, tag) => ({ en, af, tag });

export const BANK = {
  // ---------- letters ----------
  'en.bd': [
    { word: 'bed', pic: '🛏️' }, { word: 'dog', pic: '🐶' }, { word: 'ball', pic: '⚽' }, { word: 'duck', pic: '🦆' }, { word: 'bus', pic: '🚌' },
    { word: 'door', pic: '🚪' }, { word: 'bee', pic: '🐝' }, { word: 'drum', pic: '🥁' }, { word: 'boat', pic: '⛵' }, { word: 'dice', pic: '🎲' },
    { word: 'bat', pic: '🦇' }, { word: 'desk', pic: '🪑' }, { word: 'box', pic: '📦' }, { word: 'dino', pic: '🦕' },
  ],
  'af.bd': [
    { word: 'bed', pic: '🛏️' }, { word: 'deur', pic: '🚪' }, { word: 'bal', pic: '⚽' }, { word: 'dak', pic: '🏠' }, { word: 'bus', pic: '🚌' },
    { word: 'duif', pic: '🕊️' }, { word: 'by', pic: '🐝' }, { word: 'drom', pic: '🥁' }, { word: 'boot', pic: '⛵' }, { word: 'dier', pic: '🦁' },
    { word: 'boek', pic: '📖' }, { word: 'doos', pic: '📦' }, { word: 'boom', pic: '🌳' }, { word: 'duim', pic: '👍' },
  ],
  // ---------- phonics ----------
  'en.cvc': [
    { word: 'cat', pic: '🐱', d: ['cot', 'cut', 'cap'] }, { word: 'pig', pic: '🐷', d: ['peg', 'pug', 'pin'] }, { word: 'sun', pic: '☀️', d: ['sin', 'son', 'sum'] },
    { word: 'bed', pic: '🛏️', d: ['bad', 'bid', 'bud'] }, { word: 'hat', pic: '🎩', d: ['hot', 'hit', 'hut'] }, { word: 'bus', pic: '🚌', d: ['bas', 'bis', 'bug'] },
    { word: 'pen', pic: '🖊️', d: ['pan', 'pin', 'pun'] }, { word: 'dog', pic: '🐶', d: ['dig', 'dug', 'dot'] }, { word: 'map', pic: '🗺️', d: ['mop', 'mup', 'mat'] },
    { word: 'net', pic: '🥅', d: ['nut', 'not', 'nit'] }, { word: 'fox', pic: '🦊', d: ['fix', 'fax', 'fog'] }, { word: 'jam', pic: '🍓', d: ['jem', 'jim', 'jab'] },
  ],
  'en.digraph': [
    { word: 'ship', pic: '🚢', dg: 'sh', rest: 'ip' }, { word: 'chair', pic: '🪑', dg: 'ch', rest: 'air' }, { word: 'thumb', pic: '👍', dg: 'th', rest: 'umb' },
    { word: 'sheep', pic: '🐑', dg: 'sh', rest: 'eep' }, { word: 'cheese', pic: '🧀', dg: 'ch', rest: 'eese' }, { word: 'three', pic: '3️⃣', dg: 'th', rest: 'ree' },
    { word: 'shoe', pic: '👟', dg: 'sh', rest: 'oe' }, { word: 'chick', pic: '🐥', dg: 'ch', rest: 'ick' }, { word: 'shell', pic: '🐚', dg: 'sh', rest: 'ell' },
    { word: 'thirteen', pic: '1️⃣3️⃣', dg: 'th', rest: 'irteen' }, { word: 'cherry', pic: '🍒', dg: 'ch', rest: 'erry' },
  ],
  'en.magice': [
    { base: 'kit', word: 'kite', pic: '🪁', d: ['kiet', 'keit', 'kitt'] }, { base: 'cub', word: 'cube', pic: '🧊', d: ['cueb', 'cubb', 'ceub'] },
    { base: 'pin', word: 'pine', pic: '🌲', d: ['pien', 'pinn', 'epin'] }, { base: 'not', word: 'note', pic: '🎵', d: ['noet', 'nott', 'enot'] },
    { base: 'cap', word: 'cape', pic: '🦸', d: ['caep', 'capp', 'ecap'] }, { base: 'can', word: 'cane', pic: '🦯', d: ['caen', 'cann', 'ecan'] },
    { base: 'tub', word: 'tube', pic: '🧪', d: ['tueb', 'tubb', 'etub'] }, { base: 'rob', word: 'robe', pic: '🥋', d: ['roeb', 'robb', 'erob'] },
  ],
  'en.spell': [
    ['said', 'sed', 'siad'], ['they', 'thay', 'tehy'], ['because', 'becos', 'becuase'], ['friend', 'freind', 'frend'], ['what', 'wot', 'waht'],
    ['people', 'peeple', 'pepole'], ['could', 'cood', 'culd'], ['little', 'littel', 'litle'], ['want', 'wunt', 'whant'], ['come', 'cum', 'coem'],
    ['very', 'verry', 'vary'], ['some', 'sum', 'soem'], ['were', 'wer', 'wher'], ['once', 'wunce', 'onse'],
  ],
  'af.kort': [
    { word: 'kat', pic: '🐱', d: ['kot', 'kit', 'kas'] }, { word: 'vis', pic: '🐟', d: ['vas', 'vos', 'vil'] }, { word: 'son', pic: '☀️', d: ['sin', 'san', 'sop'] },
    { word: 'hen', pic: '🐔', d: ['han', 'hon', 'hek'] }, { word: 'bus', pic: '🚌', d: ['bos', 'bas', 'bul'] }, { word: 'pen', pic: '🖊️', d: ['pan', 'pin', 'pet'] },
    { word: 'bed', pic: '🛏️', d: ['bad', 'bid', 'bek'] }, { word: 'kar', pic: '🚗', d: ['kor', 'kur', 'kam'] }, { word: 'rok', pic: '👗', d: ['rak', 'ruk', 'rot'] },
    { word: 'bal', pic: '⚽', d: ['bol', 'bel', 'bak'] }, { word: 'pot', pic: '🍲', d: ['pat', 'pit', 'pop'] }, { word: 'kop', pic: '🙂', d: ['kap', 'kip', 'kok'] },
  ],
  'af.lank': [
    { word: 'boom', pic: '🌳', d: ['bom', 'boem', 'buum'] }, { word: 'maan', pic: '🌙', d: ['man', 'mian', 'maen'] }, { word: 'vuur', pic: '🔥', d: ['vur', 'vuer', 'voor'] },
    { word: 'beer', pic: '🐻', d: ['ber', 'bier', 'baer'] }, { word: 'been', pic: '🦵', d: ['ben', 'bien', 'baan'] }, { word: 'skool', pic: '🏫', d: ['skol', 'skoel', 'skuul'] },
    { word: 'brood', pic: '🍞', d: ['brod', 'broed', 'braad'] }, { word: 'skaap', pic: '🐑', d: ['skap', 'skaep', 'skoop'] }, { word: 'muur', pic: '🧱', d: ['mur', 'muer', 'moor'] },
    { word: 'oog', pic: '👁️', d: ['og', 'oeg', 'aag'] }, { word: 'neef', pic: '👦', d: ['nef', 'nief', 'naaf'] },
  ],
  'af.diftong': [
    { word: 'voet', pic: '🦶', d: ['vut', 'voot', 'vuit'] }, { word: 'neus', pic: '👃', d: ['nuis', 'nees', 'nous'] }, { word: 'huis', pic: '🏠', d: ['hys', 'heis', 'hous'] },
    { word: 'deur', pic: '🚪', d: ['deer', 'duir', 'dour'] }, { word: 'muis', pic: '🐭', d: ['mys', 'meis', 'mous'] }, { word: 'boek', pic: '📖', d: ['buk', 'book', 'bouk'] },
    { word: 'oupa', pic: '👴', d: ['oepa', 'aupa', 'oopa'] }, { word: 'seil', pic: '⛵', d: ['syl', 'sil', 'seel'] }, { word: 'ys', pic: '🧊', d: ['eis', 'iis', 'ies'] },
    { word: 'by', pic: '🐝', d: ['bei', 'bie', 'bui'] }, { word: 'koei', pic: '🐄', d: ['kooi', 'kui', 'koe'] }, { word: 'fiets', pic: '🚲', d: ['fits', 'feets', 'fyts'] },
  ],
  'af.spel': [
    ['baie', 'bay', 'bie'], ['hulle', 'hille', 'hule'], ['omdat', 'omdut', 'omdaat'], ['vriend', 'vrind', 'friend'], ['altyd', 'alteid', 'altiid'],
    ['skool', 'skol', 'skoel'], ['vandag', 'fandag', 'vandach'], ['sewe', 'seewe', 'sewwe'], ['water', 'waater', 'watter'], ['gesê', 'gesee', 'gesé'],
    ['môre', 'moore', 'mórre'], ['gister', 'gisster', 'gistur'], ['mense', 'mensse', 'mentse'], ['speel', 'spel', 'spiel'],
  ],
  // ---------- grammar gaps ----------
  'en.pronoun': [
    { s: 'Sara has a drill. ___ fixes the door.', a: 'She', d: ['He', 'They', 'It'] }, { s: 'Tom is a pilot. ___ flies very fast.', a: 'He', d: ['She', 'They', 'It'] },
    { s: 'The astronauts are tired. ___ go to sleep.', a: 'They', d: ['He', 'It', 'She'] }, { s: 'The rocket is huge. ___ is red and white.', a: 'It', d: ['He', 'They', 'She'] },
    { s: 'Mia and I build a base. ___ work together.', a: 'We', d: ['They', 'She', 'It'] }, { s: 'The robots found crystals. The crystals belong to ___.', a: 'them', d: ['they', 'him', 'it'] },
    { s: 'Ben lost his helmet. Can you help ___?', a: 'him', d: ['he', 'them', 'her'] }, { s: 'This is my rover. I built ___ myself.', a: 'it', d: ['him', 'them', 'he'] },
  ],
  'af.vnw': [
    { s: 'Sara het \'n boor. ___ maak die deur reg.', a: 'Sy', d: ['Hy', 'Hulle', 'Dit'] }, { s: 'Tom is \'n vlieënier. ___ vlieg baie vinnig.', a: 'Hy', d: ['Sy', 'Hulle', 'Dit'] },
    { s: 'Die ruimtevaarders is moeg. ___ gaan slaap.', a: 'Hulle', d: ['Hy', 'Dit', 'Sy'] }, { s: 'Die vuurpyl is groot. ___ is rooi en wit.', a: 'Dit', d: ['Hy', 'Hulle', 'Sy'] },
    { s: 'Mia en ek bou \'n basis. ___ werk saam.', a: 'Ons', d: ['Hulle', 'Sy', 'Dit'] }, { s: 'Ben het sy helm verloor. Kan jy ___ help?', a: 'hom', d: ['hy', 'hulle', 'haar'] },
    { s: 'Dit is Sara se verkenner. Die verkenner behoort aan ___.', a: 'haar', d: ['sy', 'hom', 'hulle'] }, { s: 'Kom saam met Mia en ___. Ons gaan maan toe.', a: 'my', d: ['ek', 'ons se', 'hy'] },
  ],
  'en.plural': [
    { s: 'one cat, two ___', a: 'cats', d: ['cates', 'catz', 'cat'] }, { s: 'one box, two ___', a: 'boxes', d: ['boxs', 'boxies', 'boxen'] }, { s: 'one baby, two ___', a: 'babies', d: ['babys', 'babyes', 'babis'] },
    { s: 'one bus, two ___', a: 'buses', d: ['buss', 'busies', 'bus'] }, { s: 'one child, two ___', a: 'children', d: ['childs', 'childes', 'childrens'] }, { s: 'one foot, two ___', a: 'feet', d: ['foots', 'feets', 'footes'] },
    { s: 'one mouse, two ___', a: 'mice', d: ['mouses', 'mices', 'mouse'] }, { s: 'one leaf, two ___', a: 'leaves', d: ['leafs', 'leafes', 'leavs'] }, { s: 'one toy, two ___', a: 'toys', d: ['toies', 'toyes', 'toy'] },
  ],
  'af.meervoud': [
    { s: 'een kat, twee ___', a: 'katte', d: ['kate', 'kats', 'katten'] }, { s: 'een boom, twee ___', a: 'bome', d: ['boome', 'booms', 'bomme'] }, { s: 'een hond, twee ___', a: 'honde', d: ['honds', 'hondte', 'honne'] },
    { s: 'een boek, twee ___', a: 'boeke', d: ['boeks', 'boekke', 'boekers'] }, { s: 'een kind, twee ___', a: 'kinders', d: ['kinde', 'kinds', 'kindes'] }, { s: 'een vis, twee ___', a: 'visse', d: ['vise', 'viss', 'vists'] },
    { s: 'een maan, twee ___', a: 'mane', d: ['maane', 'maans', 'manne'] }, { s: 'een ster, twee ___', a: 'sterre', d: ['stere', 'sters', 'steren'] }, { s: 'een robot, twee ___', a: 'robotte', d: ['robote', 'robots', 'robotens'] },
    { s: 'een oog, twee ___', a: 'oë', d: ['ooge', 'oogs', 'oge'] },
  ],
  'en.tense': [
    { s: 'Yesterday the robot ___ a tower.', a: 'built', d: ['builds', 'builded', 'build'] }, { s: 'Yesterday we ___ to the moon base.', a: 'went', d: ['goed', 'go', 'goes'] },
    { s: 'Last night I ___ a shooting star.', a: 'saw', d: ['seed', 'see', 'sees'] }, { s: 'Yesterday Mia ___ over the crater.', a: 'jumped', d: ['jumps', 'jump', 'jumpd'] },
    { s: 'Last week the rover ___ very far.', a: 'drove', d: ['drived', 'drives', 'drive'] }, { s: 'Every day the robot ___ the plants.', a: 'waters', d: ['watered', 'watering', 'water'] },
    { s: 'Yesterday Tom ___ a new game.', a: 'made', d: ['maked', 'makes', 'make'] }, { s: 'Right now the rocket ___ flying.', a: 'is', d: ['was', 'were', 'be'] },
  ],
  'af.verlede': [
    { v: 'bou', ge: 'gebou', rest: '\'n toring' }, { v: 'speel', ge: 'gespeel', rest: 'buite' }, { v: 'lees', ge: 'gelees', rest: '\'n boek' },
    { v: 'eet', ge: 'geëet', rest: '\'n appel' }, { v: 'werk', ge: 'gewerk', rest: 'hard' }, { v: 'sien', ge: 'gesien', rest: '\'n ster' }, { v: 'maak', ge: 'gemaak', rest: '\'n robot' },
  ],
  'af.ontken': [
    { s: 'Ek', v: 'sien', o: 'die ster' }, { s: 'Ons', v: 'eet', o: 'die kos' }, { s: 'Hy', v: 'bou', o: '\'n huis' }, { s: 'Sy', v: 'lees', o: 'die boek' },
    { s: 'Hulle', v: 'speel', o: 'in die tuin' }, { s: 'Die robot', v: 'dra', o: 'die krat' }, { s: 'Ek', v: 'hoor', o: 'die vuurpyl' },
  ],
  'en.nounverb': [
    { n: 'rocket', v: 'fly', a: 'shiny' }, { n: 'robot', v: 'build', a: 'tall' }, { n: 'planet', v: 'spin', a: 'cold' }, { n: 'helmet', v: 'jump', a: 'heavy' },
    { n: 'crystal', v: 'dig', a: 'bright' }, { n: 'pilot', v: 'run', a: 'brave' }, { n: 'station', v: 'climb', a: 'quiet' }, { n: 'engine', v: 'push', a: 'loud' },
  ],
  // ---------- knowledge banks ----------
  'm.cal': [
    { q: q('Which day comes just after Tuesday?', 'Watter dag kom net ná Dinsdag?'), a: q('Wednesday', 'Woensdag'), d: [d('Monday', 'Maandag', 'before_after_confusion'), d('Thursday', 'Donderdag'), d('Sunday', 'Sondag')] },
    { q: q('How many days are in one week?', 'Hoeveel dae is in een week?'), a: q('7', '7'), d: [d('5', '5', 'school_days_only'), d('10', '10'), d('12', '12', 'months_confusion')] },
    { q: q('How many months are in one year?', 'Hoeveel maande is in een jaar?'), a: q('12', '12'), d: [d('7', '7', 'days_confusion'), d('10', '10'), d('30', '30')] },
    { q: q('Which month comes just after March?', 'Watter maand kom net ná Maart?'), a: q('April', 'April'), d: [d('February', 'Februarie', 'before_after_confusion'), d('May', 'Mei'), d('June', 'Junie')] },
    { q: q('Which is the first month of the year?', 'Watter is die eerste maand van die jaar?'), a: q('January', 'Januarie'), d: [d('December', 'Desember'), d('March', 'Maart'), d('Monday', 'Maandag', 'days_confusion')] },
    { q: q('Today is Friday. What day was it yesterday?', 'Vandag is Vrydag. Watter dag was dit gister?'), a: q('Thursday', 'Donderdag'), d: [d('Saturday', 'Saterdag', 'before_after_confusion'), d('Wednesday', 'Woensdag'), d('Friday', 'Vrydag')] },
    { q: q('In South Africa, which month is in the middle of winter?', 'In Suid-Afrika, watter maand is in die middel van die winter?'), a: q('July', 'Julie'), d: [d('December', 'Desember', 'northern_hemisphere'), d('October', 'Oktober'), d('February', 'Februarie')] },
  ],
  'm.shapes3': [
    { q: q('Which object is shaped like a ball?', 'Watter voorwerp is soos \'n bal gevorm?'), a: q('sphere', 'sfeer'), d: [d('cube', 'kubus'), d('cone', 'keël'), d('cylinder', 'silinder')] },
    { q: q('How many flat faces does a cube have?', 'Hoeveel plat vlakke het \'n kubus?'), a: q('6', '6'), d: [d('4', '4', 'counted_visible_only'), d('8', '8', 'counted_corners'), d('12', '12', 'counted_edges')] },
    { q: q('A fuel tank looks like a tin can. What shape is it?', '\'n Brandstoftenk lyk soos \'n blikkie. Watter vorm is dit?'), a: q('cylinder', 'silinder'), d: [d('sphere', 'sfeer'), d('cube', 'kubus'), d('pyramid', 'piramide')] },
    { q: q('Which object can roll AND stand on a flat face?', 'Watter voorwerp kan rol EN op \'n plat vlak staan?'), a: q('cylinder', 'silinder'), d: [d('cube', 'kubus'), d('sphere', 'sfeer'), d('pyramid', 'piramide')] },
    { q: q('A rocket nose is round at the bottom and pointy at the top. What shape is it?', '\'n Vuurpyl se neus is rond onder en skerp bo. Watter vorm is dit?'), a: q('cone', 'keël'), d: [d('cylinder', 'silinder'), d('cube', 'kubus'), d('sphere', 'sfeer')] },
    { q: q('How many corners does a cube have?', 'Hoeveel hoeke het \'n kubus?'), a: q('8', '8'), d: [d('6', '6', 'counted_faces'), d('4', '4', 'counted_visible_only'), d('12', '12', 'counted_edges')] },
  ],
  'sci.living': [
    { q: q('Which one is a living thing?', 'Watter een is \'n lewende ding?'), a: q('a tree', '\'n boom'), d: [d('a rock', '\'n klip'), d('a robot', '\'n robot', 'moves_means_alive'), d('a cloud', '\'n wolk', 'moves_means_alive')] },
    { q: q('A robot moves and talks. Is it alive?', '\'n Robot beweeg en praat. Lewe dit?'), a: q('No - it does not grow, eat or have babies', 'Nee - dit groei nie, eet nie en kry nie kleintjies nie'), d: [d('Yes - because it moves', 'Ja - want dit beweeg', 'moves_means_alive'), d('Yes - because it talks', 'Ja - want dit praat', 'moves_means_alive')] },
    { q: q('What do ALL living things need?', 'Wat het ALLE lewende dinge nodig?'), a: q('water', 'water'), d: [d('batteries', 'batterye'), d('wheels', 'wiele'), d('shoes', 'skoene')] },
    { q: q('Which one was never alive?', 'Watter een het nooit gelewe nie?'), a: q('a glass bottle', '\'n glasbottel'), d: [d('a wooden table', '\'n houttafel', 'once_living'), d('a dry leaf', '\'n droë blaar', 'once_living'), d('a seed', '\'n saadjie', 'seed_not_alive')] },
    { q: q('Is a seed alive?', 'Lewe \'n saadjie?'), a: q('Yes - it can grow into a plant', 'Ja - dit kan in \'n plant groei'), d: [d('No - it does not move', 'Nee - dit beweeg nie', 'seed_not_alive'), d('No - it is too small', 'Nee - dit is te klein', 'seed_not_alive')] },
    { q: q('Plants make their own food. What do they use?', 'Plante maak hul eie kos. Wat gebruik hulle?'), a: q('sunlight, water and air', 'sonlig, water en lug'), d: [d('soil only', 'net grond', 'plants_eat_soil'), d('insects', 'insekte'), d('moonlight', 'maanlig')] },
  ],
  'sci.states': [
    { q: q('Ice melts. What does it turn into?', 'Ys smelt. Waarin verander dit?'), a: q('a liquid (water)', '\'n vloeistof (water)'), d: [d('a gas', '\'n gas'), d('a solid', '\'n vaste stof'), d('nothing - it disappears', 'niks - dit verdwyn', 'matter_disappears')] },
    { q: q('Which one is a gas?', 'Watter een is \'n gas?'), a: q('the air in a balloon', 'die lug in \'n ballon'), d: [d('juice', 'sap'), d('a spoon', '\'n lepel'), d('sand', 'sand', 'pourable_means_liquid')] },
    { q: q('Sand can be poured. Is sand a liquid?', 'Sand kan gegooi word. Is sand \'n vloeistof?'), a: q('No - each grain is a tiny solid', 'Nee - elke korrel is \'n klein vaste stof'), d: [d('Yes - because it pours', 'Ja - want jy kan dit gooi', 'pourable_means_liquid'), d('Yes - because it is soft', 'Ja - want dit is sag', 'pourable_means_liquid')] },
    { q: q('A puddle dries up in the sun. Where did the water go?', '\'n Plassie droog op in die son. Waarheen het die water gegaan?'), a: q('It became a gas in the air', 'Dit het \'n gas in die lug geword'), d: [d('It is gone forever', 'Dit is vir altyd weg', 'matter_disappears'), d('It sank into the sun', 'Dit het in die son ingesak'), d('It turned into ice', 'Dit het ys geword')] },
    { q: q('Which one keeps its own shape?', 'Watter een hou sy eie vorm?'), a: q('a solid', '\'n vaste stof'), d: [d('a liquid', '\'n vloeistof'), d('a gas', '\'n gas')] },
    { q: q('What happens to water in a very cold freezer?', 'Wat gebeur met water in \'n baie koue vrieskas?'), a: q('It becomes a solid (ice)', 'Dit word \'n vaste stof (ys)'), d: [d('It becomes a gas', 'Dit word \'n gas'), d('It stays liquid', 'Dit bly \'n vloeistof'), d('It gets heavier', 'Dit word swaarder', 'freezing_adds_weight')] },
  ],
  'sci.forces': [
    { q: q('You let go of a ball. Why does it fall down?', 'Jy laat \'n bal los. Hoekom val dit af?'), a: q('Gravity pulls it towards the Earth', 'Swaartekrag trek dit na die Aarde toe'), d: [d('The air pushes it down', 'Die lug druk dit af', 'air_pushes_down'), d('Balls are heavy', 'Balle is swaar', 'weight_causes_fall'), d('The wind blows it', 'Die wind waai dit')] },
    { q: q('A big rock and a small rock are dropped together (no air in the way). Which lands first?', '\'n Groot klip en \'n klein klippie word saam laat val (geen lug in die pad nie). Watter een land eerste?'), a: q('They land together', 'Hulle land saam'), d: [d('The big rock', 'Die groot klip', 'heavier_falls_faster'), d('The small rock', 'Die klein klippie')],
      why: q('Gravity speeds up all falling things the same way. On the Moon an astronaut dropped a hammer and a feather - they landed together!', 'Swaartekrag versnel alle vallende dinge op dieselfde manier. Op die Maan het \'n ruimtevaarder \'n hamer en \'n veer laat val - hulle het saam geland!') },
    { q: q('Kicking a ball is a ...', 'Om \'n bal te skop is \'n ...'), a: q('push', 'stoot'), d: [d('pull', 'trek'), d('gravity', 'swaartekrag')] },
    { q: q('A rolling ball slows down on grass. What slows it?', '\'n Rollende bal word stadiger op gras. Wat maak dit stadiger?'), a: q('friction (rubbing)', 'wrywing'), d: [d('gravity', 'swaartekrag'), d('it gets tired', 'dit word moeg', 'objects_tire'), d('magnetism', 'magnetisme')] },
    { q: q('Is there gravity on the Moon?', 'Is daar swaartekrag op die Maan?'), a: q('Yes, but weaker than on Earth', 'Ja, maar swakker as op Aarde'), d: [d('No, none at all', 'Nee, glad nie', 'no_gravity_in_space'), d('Yes, stronger than on Earth', 'Ja, sterker as op Aarde')] },
    { q: q('What do you need to make a still object start moving?', 'Wat het jy nodig om \'n stil voorwerp te laat beweeg?'), a: q('a force (a push or pull)', '\'n krag (\'n stoot of trek)'), d: [d('nothing', 'niks'), d('light', 'lig'), d('sound', 'klank')] },
  ],
  'sci.space': [
    { q: q('What is the Sun?', 'Wat is die Son?'), a: q('a star', '\'n ster'), d: [d('a planet', '\'n planeet'), d('a moon', '\'n maan'), d('a ball of fire in the sky', '\'n vuurbal in die lug', 'sun_is_fire')] },
    { q: q('Why do we have day and night?', 'Hoekom het ons dag en nag?'), a: q('The Earth spins', 'Die Aarde draai om sy as'), d: [d('The Sun goes around the Earth', 'Die Son beweeg om die Aarde', 'sun_orbits_earth'), d('The Sun switches off', 'Die Son skakel af'), d('Clouds cover the Sun', 'Wolke bedek die Son')] },
    { q: q('Which planet do we live on?', 'Op watter planeet woon ons?'), a: q('Earth', 'Aarde'), d: [d('Mars', 'Mars'), d('the Moon', 'die Maan', 'moon_is_planet'), d('the Sun', 'die Son')] },
    { q: q('Why does the Moon shine?', 'Hoekom skyn die Maan?'), a: q('It reflects light from the Sun', 'Dit weerkaats lig van die Son'), d: [d('It makes its own light', 'Dit maak sy eie lig', 'moon_makes_light'), d('It is on fire', 'Dit brand'), d('Stars light it up', 'Sterre verlig dit')] },
    { q: q('How long does the Earth take to go once around the Sun?', 'Hoe lank neem die Aarde om een keer om die Son te gaan?'), a: q('one year', 'een jaar'), d: [d('one day', 'een dag', 'spin_orbit_confusion'), d('one month', 'een maand'), d('one week', 'een week')] },
    { q: q('Which is the biggest?', 'Watter een is die grootste?'), a: q('the Sun', 'die Son'), d: [d('the Earth', 'die Aarde'), d('the Moon', 'die Maan', 'looks_same_size')] },
  ],
  'sci.method': [
    { q: q('You want to know which paper plane flies furthest. What must stay the SAME for a fair test?', 'Jy wil weet watter papiervliegtuig die verste vlieg. Wat moet DIESELFDE bly vir \'n regverdige toets?'), a: q('How hard you throw each one', 'Hoe hard jy elkeen gooi'), d: [d('The shape of the planes', 'Die vorm van die vliegtuie', 'changed_tested_variable'), d('Nothing needs to stay the same', 'Niks hoef dieselfde te bly nie', 'no_control')] },
    { q: q('You tested your idea once and it worked. What is the best next step?', 'Jy het jou idee een keer getoets en dit het gewerk. Wat is die beste volgende stap?'), a: q('Test it again to check', 'Toets dit weer om seker te maak'), d: [d('Tell everyone it is always true', 'Sê vir almal dit is altyd waar', 'one_test_proves'), d('Stop - once is enough', 'Hou op - een keer is genoeg', 'one_test_proves')] },
    { q: q('Your test shows your guess was wrong. What does a good scientist do?', 'Jou toets wys jou raaiskoot was verkeerd. Wat doen \'n goeie wetenskaplike?'), a: q('Change the idea to fit the evidence', 'Verander die idee om by die bewyse te pas'), d: [d('Hide the result', 'Steek die uitslag weg'), d('Keep the old idea anyway', 'Hou in elk geval die ou idee', 'ignore_evidence'), d('Change the result', 'Verander die uitslag', 'ignore_evidence')] },
    { q: q('What is a "hypothesis"?', 'Wat is \'n "hipotese"?'), a: q('A smart guess you can test', '\'n Slim raaiskoot wat jy kan toets'), d: [d('A fact everyone knows', '\'n Feit wat almal ken'), d('A kind of machine', '\'n Soort masjien'), d('The final answer', 'Die finale antwoord')] },
    { q: q('Which question can be answered with an experiment?', 'Watter vraag kan met \'n eksperiment beantwoord word?'), a: q('Do plants grow faster with more light?', 'Groei plante vinniger met meer lig?'), d: [d('Is blue the best colour?', 'Is blou die beste kleur?', 'opinion_as_testable'), d('Are robots cool?', 'Is robotte cool?', 'opinion_as_testable')] },
  ],
  'geo.dir': [
    { q: q('On most maps, which direction is at the top?', 'Op die meeste kaarte, watter rigting is bo?'), a: q('North', 'Noord'), d: [d('South', 'Suid'), d('East', 'Oos'), d('West', 'Wes')] },
    { q: q('The Sun rises in the ...', 'Die Son kom op in die ...'), a: q('East', 'Ooste'), d: [d('West', 'Weste', 'sunrise_sunset_swap'), d('North', 'Noorde'), d('South', 'Suide')] },
    { q: q('You face North. What is behind you?', 'Jy kyk Noord. Wat is agter jou?'), a: q('South', 'Suid'), d: [d('East', 'Oos'), d('West', 'Wes'), d('North', 'Noord')] },
    { q: q('You face North and turn right. Which way do you face now?', 'Jy kyk Noord en draai regs. Watter kant toe kyk jy nou?'), a: q('East', 'Oos'), d: [d('West', 'Wes', 'left_right_swap'), d('South', 'Suid'), d('North', 'Noord')] },
    { q: q('Which ocean is on the east coast of South Africa?', 'Watter oseaan is aan die ooskus van Suid-Afrika?'), a: q('the Indian Ocean', 'die Indiese Oseaan'), d: [d('the Atlantic Ocean', 'die Atlantiese Oseaan', 'east_west_swap'), d('the Pacific Ocean', 'die Stille Oseaan'), d('the Arctic Ocean', 'die Arktiese Oseaan')] },
    { q: q('What does a map key (legend) tell you?', 'Wat sê \'n kaartsleutel vir jou?'), a: q('What the symbols mean', 'Wat die simbole beteken'), d: [d('Who drew the map', 'Wie die kaart geteken het'), d('How old the map is', 'Hoe oud die kaart is'), d('Where North is', 'Waar Noord is')] },
  ],
  'logic.odd': [
    { q: q('Which one does NOT belong?', 'Watter een hoort NIE by nie?'), a: q('carrot', 'wortel'), d: [d('hammer', 'hamer'), d('drill', 'boor'), d('spanner', 'moersleutel')] },
    { q: q('Which number does NOT belong?  2, 4, 7, 8', 'Watter getal hoort NIE by nie?  2, 4, 7, 8'), a: q('7', '7'), d: [d('2', '2'), d('4', '4'), d('8', '8')], h: q('What do three of them have in common? Try halving them.', 'Wat het drie van hulle in gemeen? Probeer hulle halveer.') },
    { q: q('Which one does NOT belong?', 'Watter een hoort NIE by nie?'), a: q('fish', 'vis'), d: [d('eagle', 'arend'), d('bee', 'by'), d('bat', 'vlermuis')], h: q('Think about how each one moves.', 'Dink aan hoe elkeen beweeg.') },
    { q: q('Which one does NOT belong?  circle, square, triangle, rectangle', 'Watter een hoort NIE by nie?  sirkel, vierkant, driehoek, reghoek'), a: q('circle', 'sirkel'), d: [d('square', 'vierkant'), d('triangle', 'driehoek'), d('rectangle', 'reghoek')] },
    { q: q('Which number does NOT belong?  5, 10, 12, 20', 'Watter getal hoort NIE by nie?  5, 10, 12, 20'), a: q('12', '12'), d: [d('5', '5'), d('10', '10'), d('20', '20')], h: q('Count in fives.', 'Tel in vywe.') },
    { q: q('Which one does NOT belong?', 'Watter een hoort NIE by nie?'), a: q('Moon', 'Maan'), d: [d('Mars', 'Mars'), d('Earth', 'Aarde'), d('Jupiter', 'Jupiter')] },
  ],
  'logic.deduce': [
    { q: q('Three robots: Zap is taller than Bix. Bix is taller than Mo. Who is the shortest?', 'Drie robotte: Zap is langer as Bix. Bix is langer as Mo. Wie is die kortste?'), a: q('Mo', 'Mo'), d: [d('Zap', 'Zap'), d('Bix', 'Bix'), d('We cannot know', 'Ons kan nie weet nie', 'transitivity_gap')] },
    { q: q('All Zorbs have three eyes. Pim is a Zorb. How many eyes does Pim have?', 'Alle Zorbs het drie oë. Pim is \'n Zorb. Hoeveel oë het Pim?'), a: q('three', 'drie'), d: [d('two', 'twee'), d('We cannot know', 'Ons kan nie weet nie', 'rule_application_gap')] },
    { q: q('All Zorbs have three eyes. Tok has three eyes. Is Tok definitely a Zorb?', 'Alle Zorbs het drie oë. Tok het drie oë. Is Tok beslis \'n Zorb?'), a: q('Not for sure - other creatures could have three eyes too', 'Nie vir seker nie - ander wesens kan ook drie oë hê'), d: [d('Yes, definitely', 'Ja, beslis', 'reversed_rule'), d('No, definitely not', 'Nee, beslis nie', 'reversed_rule')] },
    { q: q('The red door is not safe. The safe door is not blue. The doors are red, blue and green. Which is safe?', 'Die rooi deur is nie veilig nie. Die veilige deur is nie blou nie. Die deure is rooi, blou en groen. Watter een is veilig?'), a: q('green', 'groen'), d: [d('red', 'rooi'), d('blue', 'blou')] },
    { q: q('If the alarm rings, the door locks. The door is NOT locked. Did the alarm ring?', 'As die alarm lui, sluit die deur. Die deur is NIE gesluit nie. Het die alarm gelui?'), a: q('No', 'Nee'), d: [d('Yes', 'Ja'), d('We cannot know', 'Ons kan nie weet nie', 'contrapositive_gap')] },
    { q: q('Kai is older than Lu. Lu is the same age as Sam. Who is older: Kai or Sam?', 'Kai is ouer as Lu. Lu is net so oud soos Sam. Wie is ouer: Kai of Sam?'), a: q('Kai', 'Kai'), d: [d('Sam', 'Sam'), d('They are the same age', 'Hulle is ewe oud'), d('We cannot know', 'Ons kan nie weet nie', 'transitivity_gap')] },
  ],
  'fin.needs': [
    { q: q('Which one is a NEED?', 'Watter een is \'n BEHOEFTE?'), a: q('clean water', 'skoon water'), d: [d('a new video game', '\'n nuwe videospeletjie', 'want_as_need'), d('sweets', 'lekkers', 'want_as_need'), d('a toy robot', '\'n speelgoedrobot', 'want_as_need')] },
    { q: q('Which one is a WANT?', 'Watter een is \'n BEGEERTE?'), a: q('a bigger TV', '\'n groter TV'), d: [d('food', 'kos'), d('a safe home', '\'n veilige huis'), d('warm clothes in winter', 'warm klere in die winter')] },
    { q: q('You have R20. A book costs R15 and a toy costs R15. What is true?', 'Jy het R20. \'n Boek kos R15 en \'n speelding kos R15. Wat is waar?'), a: q('You must choose one', 'Jy moet een kies'), d: [d('You can buy both', 'Jy kan albei koop', 'budget_limit'), d('You can buy neither', 'Jy kan nie een koop nie')] },
    { q: q('What does "saving" mean?', 'Wat beteken "spaar"?'), a: q('Keeping money to use later', 'Om geld te hou vir later'), d: [d('Spending all your money today', 'Om al jou geld vandag uit te gee'), d('Giving money away', 'Om geld weg te gee'), d('Finding money', 'Om geld op te tel')] },
    { q: q('A toy costs R50. You save R10 every week. How many weeks until you can buy it?', '\'n Speelding kos R50. Jy spaar elke week R10. Hoeveel weke totdat jy dit kan koop?'), a: q('5', '5'), d: [d('10', '10'), d('40', '40', 'subtracted_instead'), d('60', '60', 'added_instead')] },
    { q: q('Why do people work at jobs?', 'Hoekom werk mense?'), a: q('To earn money for needs and wants', 'Om geld te verdien vir behoeftes en begeertes'), d: [d('Because money is free', 'Omdat geld gratis is'), d('Only for fun', 'Net vir die pret'), d('Because they have to sleep', 'Omdat hulle moet slaap')] },
  ],
  'think.evidence': [
    { q: q('Which one is a FACT?', 'Watter een is \'n FEIT?'), a: q('Water freezes at 0°C', 'Water vries by 0°C'), d: [d('Blue is the best colour', 'Blou is die beste kleur', 'opinion_as_fact'), d('Maths is boring', 'Wiskunde is vervelig', 'opinion_as_fact'), d('Dogs are nicer than cats', 'Honde is gawer as katte', 'opinion_as_fact')] },
    { q: q('Which one is an OPINION?', 'Watter een is \'n MENING?'), a: q('Robots are the coolest thing ever', 'Robotte is die coolste ding ooit'), d: [d('A triangle has three sides', '\'n Driehoek het drie sye'), d('The Earth goes around the Sun', 'Die Aarde beweeg om die Son'), d('Ice is frozen water', 'Ys is gevriesde water')] },
    { q: q('A friend says: "There is a dragon in my garden." What is the best question to ask?', '\'n Vriend sê: "Daar is \'n draak in my tuin." Wat is die beste vraag om te vra?'), a: q('How do you know? Can I see?', 'Hoe weet jy? Kan ek sien?'), d: [d('Nothing - just believe it', 'Niks - glo dit net', 'accept_without_evidence'), d('Nothing - friends never make mistakes', 'Niks - vriende maak nooit foute nie', 'accept_without_evidence')] },
    { q: q('You thought the answer was 12. Then you check and find it is 14. What is the smart thing to do?', 'Jy het gedink die antwoord is 12. Toe kyk jy weer en vind dit is 14. Wat is die slim ding om te doen?'), a: q('Change your answer - new evidence!', 'Verander jou antwoord - nuwe bewyse!'), d: [d('Keep 12 because you said it first', 'Hou 12 want jy het dit eerste gesê', 'ignore_evidence'), d('Pretend you never checked', 'Maak asof jy nooit gekyk het nie', 'ignore_evidence')] },
    { q: q('Which is the strongest evidence that it rained last night?', 'Wat is die sterkste bewys dat dit gisteraand gereën het?'), a: q('Puddles and wet ground everywhere', 'Plasse en nat grond oral'), d: [d('Someone guessed it rained', 'Iemand het geraai dit het gereën', 'weak_evidence'), d('It sometimes rains', 'Dit reën soms', 'weak_evidence'), d('You wanted rain', 'Jy wou reën hê', 'weak_evidence')] },
    { q: q('Every swan you have seen is white. Does that PROVE all swans are white?', 'Elke swaan wat jy al gesien het, is wit. BEWYS dit dat alle swane wit is?'), a: q('No - you have not seen every swan', 'Nee - jy het nog nie elke swaan gesien nie'), d: [d('Yes, definitely', 'Ja, beslis', 'overgeneralise')],
      why: q('Black swans really exist - in Australia! One new observation can change what we think we know.', 'Swart swane bestaan regtig - in Australië! Een nuwe waarneming kan verander wat ons dink ons weet.') },
  ],
};

// Sentences for building / punctuation. `t` = tokens in correct order (final token
// carries the end mark). `v2` marks Afrikaans sentences that test verb-second order.
export const SENTENCES = {
  en: [
    { t: ['The', 'robot', 'builds', 'a', 'tower.'] }, { t: ['We', 'fly', 'to', 'the', 'moon.'] }, { t: ['The', 'rocket', 'is', 'very', 'fast.'] },
    { t: ['Can', 'you', 'fix', 'the', 'door?'] }, { t: ['My', 'rover', 'found', 'a', 'blue', 'crystal.'] }, { t: ['The', 'pilot', 'opens', 'the', 'hatch.'] },
    { t: ['Where', 'is', 'the', 'red', 'key?'] }, { t: ['The', 'stars', 'shine', 'at', 'night.'] }, { t: ['Two', 'small', 'robots', 'carry', 'the', 'big', 'box.'] },
    { t: ['Please', 'send', 'help', 'to', 'the', 'station.'] }, { t: ['The', 'engine', 'stopped', 'because', 'the', 'fuel', 'ran', 'out.'] },
    { t: ['Did', 'the', 'drone', 'land', 'on', 'the', 'roof?'] }, { t: ['I', 'see', 'a', 'planet.'] }, { t: ['The', 'door', 'is', 'locked.'] },
  ],
  af: [
    { t: ['Die', 'robot', 'bou', '\'n', 'toring.'] }, { t: ['Ons', 'vlieg', 'na', 'die', 'maan.'] }, { t: ['Die', 'vuurpyl', 'is', 'baie', 'vinnig.'] },
    { t: ['Kan', 'jy', 'die', 'deur', 'regmaak?'] }, { t: ['My', 'verkenner', 'het', '\'n', 'blou', 'kristal', 'gekry.'] }, { t: ['Die', 'vlieënier', 'maak', 'die', 'luik', 'oop.'] },
    { t: ['Waar', 'is', 'die', 'rooi', 'sleutel?'] }, { t: ['Die', 'sterre', 'skyn', 'in', 'die', 'nag.'] }, { t: ['Vandag', 'vlieg', 'ons', 'na', 'Mars.'], v2: true },
    { t: ['Môre', 'bou', 'ek', '\'n', 'nuwe', 'robot.'], v2: true }, { t: ['Stuur', 'asseblief', 'hulp', 'na', 'die', 'stasie.'] },
    { t: ['Gister', 'het', 'die', 'robot', 'hard', 'gewerk.'], v2: true }, { t: ['Ek', 'sien', '\'n', 'planeet.'] }, { t: ['Die', 'deur', 'is', 'gesluit.'] },
  ],
};

// Reading passages ("station logs"). `infer: true` marks inference questions.
export const PASSAGES = {
  en: [
    { title: 'Log 1: The Silent Lab', text: 'The lab door was open. Inside, a lamp was still on. On the desk Mia found a cold cup of tea and a note. The note said: "Gone to fix the antenna. Back at six." A wet coat hung by the door, dripping on the floor.',
      q: [{ q: 'What did Mia find on the desk?', a: 'a cup of tea and a note', d: ['a wet coat', 'an antenna', 'a lamp and a key'] }, { q: 'When will the scientist be back?', a: 'at six', d: ['at five', 'at night', 'tomorrow'] },
        { q: 'Why did the scientist leave?', a: 'to fix the antenna', d: ['to make tea', 'to find a coat', 'to lock the door'] },
        { q: 'What was the weather like outside? Use the clues.', a: 'rainy', d: ['sunny', 'snowy', 'we get no clues'], infer: true }, { q: 'Has the scientist been gone a long time or a short time?', a: 'a long time - the tea is cold', d: ['a short time - the lamp is on', 'no time at all', 'a year'], infer: true }] },
    { title: 'Log 2: Rover Seven', text: 'Rover Seven rolled slowly over the red sand. Its left wheel squeaked. It stopped next to a tall rock and took three photos. Then its battery light turned orange. The rover turned around and drove back to the base to charge.',
      q: [{ q: 'What colour was the sand?', a: 'red', d: ['orange', 'yellow', 'grey'] }, { q: 'How many photos did the rover take?', a: 'three', d: ['seven', 'one', 'two'] }, { q: 'Which wheel squeaked?', a: 'the left wheel', d: ['the right wheel', 'the back wheel', 'all the wheels'] },
        { q: 'Why did the rover go back to the base?', a: 'its battery was getting low', d: ['it was scared of the rock', 'it finished all its work', 'the wheel fell off'], infer: true }] },
    { title: 'Log 3: The Greenhouse', text: 'Tom grows beans in the space greenhouse. Every morning he gives each plant one cup of water. On Monday the plants were small. By Friday they had climbed up the strings and reached the roof. Tom needed a ladder to pick the first beans.',
      q: [{ q: 'What does Tom grow?', a: 'beans', d: ['peas', 'tomatoes', 'strings'] }, { q: 'How much water does each plant get?', a: 'one cup', d: ['two cups', 'a bucket', 'none'] }, { q: 'When does Tom water the plants?', a: 'every morning', d: ['every night', 'on Fridays', 'on Mondays only'] },
        { q: 'Why did Tom need a ladder?', a: 'the plants had grown very tall', d: ['the roof was broken', 'he wanted to water the roof', 'the strings fell down'], infer: true }] },
    { title: 'Log 4: The Strange Signal', text: 'At midnight the radio began to beep. Beep, beep, pause. Beep, beep, pause. Captain Lee wrote the pattern down. "It repeats every five seconds," she said. "Nature is not usually this tidy. I think somebody is sending this."',
      q: [{ q: 'When did the radio start to beep?', a: 'at midnight', d: ['at noon', 'at five', 'in the morning'] }, { q: 'How often does the pattern repeat?', a: 'every five seconds', d: ['every two seconds', 'every minute', 'every hour'] },
        { q: 'Why does Captain Lee think somebody is sending the signal?', a: 'the pattern is too regular to be an accident', d: ['she saw a spaceship', 'the radio is broken', 'she heard a voice'], infer: true }, { q: 'What kind of person is Captain Lee?', a: 'careful - she writes things down and looks for evidence', d: ['lazy - she ignores the radio', 'frightened - she hides', 'silly - she guesses'], infer: true }] },
  ],
  af: [
    { title: 'Logboek 1: Die Stil Laboratorium', text: 'Die laboratorium se deur was oop. Binne het \'n lamp nog gebrand. Op die lessenaar het Mia \'n koue koppie tee en \'n briefie gekry. Op die briefie het gestaan: "Ek maak die antenna reg. Terug om sesuur." \'n Nat jas het by die deur gehang en op die vloer gedrup.',
      q: [{ q: 'Wat het Mia op die lessenaar gekry?', a: '\'n koppie tee en \'n briefie', d: ['\'n nat jas', '\'n antenna', '\'n lamp en \'n sleutel'] }, { q: 'Wanneer kom die wetenskaplike terug?', a: 'om sesuur', d: ['om vyfuur', 'in die nag', 'môre'] },
        { q: 'Hoekom het die wetenskaplike weggegaan?', a: 'om die antenna reg te maak', d: ['om tee te maak', 'om \'n jas te soek', 'om die deur te sluit'] }] },
    { title: 'Logboek 2: Verkenner Sewe', text: 'Verkenner Sewe het stadig oor die rooi sand gerol. Sy linkerwiel het gepiep. Dit het langs \'n hoë rots gestop en drie foto\'s geneem. Toe word sy batterylig oranje. Die verkenner het omgedraai en teruggery basis toe om te laai.',
      q: [{ q: 'Watter kleur was die sand?', a: 'rooi', d: ['oranje', 'geel', 'grys'] }, { q: 'Hoeveel foto\'s het die verkenner geneem?', a: 'drie', d: ['sewe', 'een', 'twee'] }, { q: 'Watter wiel het gepiep?', a: 'die linkerwiel', d: ['die regterwiel', 'die agterwiel', 'al die wiele'] }] },
    { title: 'Logboek 3: Die Kweekhuis', text: 'Tom kweek boontjies in die ruimtekweekhuis. Elke oggend gee hy vir elke plant een koppie water. Op Maandag was die plante klein. Teen Vrydag het hulle teen die toutjies opgeklim tot by die dak. Tom het \'n leer nodig gehad om die eerste boontjies te pluk.',
      q: [{ q: 'Wat kweek Tom?', a: 'boontjies', d: ['ertjies', 'tamaties', 'toutjies'] }, { q: 'Hoeveel water kry elke plant?', a: 'een koppie', d: ['twee koppies', '\'n emmer', 'niks'] }, { q: 'Wanneer gee Tom die plante water?', a: 'elke oggend', d: ['elke aand', 'op Vrydae', 'net op Maandae'] }] },
    { title: 'Logboek 4: Die Vreemde Sein', text: 'Om middernag het die radio begin piep. Piep, piep, stilte. Piep, piep, stilte. Kaptein Lee het die patroon neergeskryf. "Dit herhaal elke vyf sekondes," het sy gesê. "Die natuur is nie gewoonlik so netjies nie. Ek dink iemand stuur dit."',
      q: [{ q: 'Wanneer het die radio begin piep?', a: 'om middernag', d: ['om twaalfuur in die dag', 'om vyfuur', 'in die oggend'] }, { q: 'Hoe gereeld herhaal die patroon?', a: 'elke vyf sekondes', d: ['elke twee sekondes', 'elke minuut', 'elke uur'] },
        { q: 'Wat het Kaptein Lee met die patroon gedoen?', a: 'Sy het dit neergeskryf', d: ['Sy het dit vergeet', 'Sy het die radio afgeskakel', 'Sy het dit gesing'] }] },
  ],
};
