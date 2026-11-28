// Curriculum knowledge base: a versioned skill graph with prerequisite links.
//
// PROVENANCE (be honest about this): the structure follows the South African CAPS
// Foundation Phase (Gr R-3) and Intermediate Phase (Gr 4-6) content areas as the
// author knows them. It has NOT been line-checked against the official DBE PDF
// documents in this build - see docs/STATUS.md. `caps` holds the content area /
// topic so a reviewer can verify each row. Bump CURRICULUM_VERSION on any change.
//
// grade = the grade in which CAPS typically expects the skill to be secure.
// lang  = 'en' | 'af' for language-specific skills, otherwise the skill is taught
//         in whichever language the learner is using.

export const CURRICULUM_VERSION = '2026.11-draft2';

export const SUBJECTS = {
  math: { en: 'Mathematics', af: 'Wiskunde', icon: 'refinery', color: '#f5a524' },
  en: { en: 'English', af: 'Engels', icon: 'radio', color: '#4cc9f0' },
  af: { en: 'Afrikaans', af: 'Afrikaans', icon: 'radio', color: '#7ae582' },
  sci: { en: 'Science & World', af: 'Wetenskap & Wêreld', icon: 'lab', color: '#b388ff' },
  tech: { en: 'Coding & Logic', af: 'Kodering & Logika', icon: 'rover', color: '#ff7a90' },
  life: { en: 'Thinking & Money', af: 'Dink & Geld', icon: 'star', color: '#ffd166' },
};

const S = (id, subject, grade, en, af, prereqs, caps, extra = {}) => ({
  id, subject, grade, name: { en, af }, prereqs, caps, ...extra,
});

export const SKILLS = [
  // ---------------- Mathematics ----------------
  S('m.count', 'math', 1, 'Compare and order numbers to 100', 'Vergelyk en orden getalle tot 100', [], 'Numbers, Operations & Relationships: number concept'),
  S('m.add20', 'math', 1, 'Add within 20', 'Tel op tot 20', ['m.count'], 'NOR: addition'),
  S('m.sub20', 'math', 1, 'Subtract within 20', 'Trek af tot 20', ['m.add20'], 'NOR: subtraction'),
  S('m.pv2', 'math', 2, 'Place value: tens and ones', 'Plekwaarde: tiene en ene', ['m.count'], 'NOR: place value (2-digit)'),
  S('m.add100', 'math', 2, 'Add within 100', 'Tel op tot 100', ['m.add20', 'm.pv2'], 'NOR: addition to 99'),
  S('m.sub100', 'math', 2, 'Subtract within 100', 'Trek af tot 100', ['m.sub20', 'm.pv2'], 'NOR: subtraction to 99'),
  S('m.skip', 'math', 2, 'Skip counting (2s, 5s, 10s, 3s, 4s)', 'Tel in spronge (2\'s, 5\'s, 10\'s, 3\'s, 4\'s)', ['m.count'], 'NOR: counting forwards in multiples'),
  S('m.patterns', 'math', 2, 'Number patterns', 'Getalpatrone', ['m.skip'], 'Patterns, Functions & Algebra: number patterns'),
  S('m.groups', 'math', 2, 'Equal groups', 'Gelyke groepe', ['m.skip'], 'NOR: grouping and sharing'),
  S('m.repadd', 'math', 2, 'Repeated addition', 'Herhaalde optelling', ['m.groups', 'm.add20'], 'NOR: repeated addition leading to multiplication'),
  S('m.arrays', 'math', 3, 'Arrays (rows and columns)', 'Skikkings (rye en kolomme)', ['m.groups'], 'NOR: multiplication as arrays'),
  S('m.mult1', 'math', 3, 'Multiplication: 2, 3, 4, 5 and 10', 'Vermenigvuldiging: 2, 3, 4, 5 en 10', ['m.repadd', 'm.arrays'], 'NOR: multiplication facts'),
  S('m.div', 'math', 3, 'Division as sharing and grouping', 'Deling as verdeel en groepeer', ['m.groups', 'm.mult1'], 'NOR: division'),
  S('m.frac', 'math', 3, 'Halves, thirds and quarters', 'Helftes, derdes en kwarte', ['m.groups'], 'NOR: fractions'),
  S('m.pv3', 'math', 3, 'Place value: hundreds, tens, ones', 'Plekwaarde: honderde, tiene, ene', ['m.pv2'], 'NOR: place value (3-digit)'),
  S('m.add1000', 'math', 3, 'Add within 1000', 'Tel op tot 1000', ['m.add100', 'm.pv3'], 'NOR: addition to 999'),
  S('m.time1', 'math', 2, 'Time: hours and half hours', 'Tyd: ure en halfure', ['m.count'], 'Measurement: time'),
  S('m.time5', 'math', 3, 'Time: reading to 5 minutes', 'Tyd: lees tot 5 minute', ['m.time1', 'm.skip'], 'Measurement: time'),
  S('m.timedur', 'math', 4, 'Time: how long things take', 'Tyd: hoe lank dinge neem', ['m.time5', 'm.add100'], 'Measurement: time intervals'),
  S('m.cal', 'math', 2, 'Days, months and calendars', 'Dae, maande en kalenders', [], 'Measurement: time (calendar)'),
  S('m.shapes2', 'math', 2, '2-D shapes', '2-D vorms', [], 'Space & Shape: 2-D shapes'),
  S('m.shapes3', 'math', 3, '3-D objects', '3-D voorwerpe', ['m.shapes2'], 'Space & Shape: 3-D objects'),
  S('m.money', 'math', 3, 'Money: rands and cents', 'Geld: rand en sent', ['m.add100'], 'NOR: money'),
  S('m.mult2', 'math', 4, 'Multiplication: 6, 7, 8 and 9', 'Vermenigvuldiging: 6, 7, 8 en 9', ['m.mult1'], 'NOR: multiplication facts to 10x10'),
  S('m.area', 'math', 4, 'Area: counting squares', 'Oppervlakte: tel vierkante', ['m.arrays', 'm.mult1'], 'Measurement: area'),
  S('m.round', 'math', 4, 'Rounding to the nearest 10', 'Afronding tot die naaste 10', ['m.pv2'], 'NOR: rounding off'),
  S('m.fraceq', 'math', 5, 'Equivalent fractions', 'Ekwivalente breuke', ['m.frac', 'm.mult1'], 'NOR: common fractions (equivalence)'),
  S('m.dec', 'math', 6, 'Decimals: tenths and hundredths', 'Desimale: tiendes en honderdstes', ['m.fraceq', 'm.pv3'], 'NOR: decimal fractions'),
  S('m.multbig', 'math', 5, 'Multiply 2-digit by 1-digit', 'Vermenigvuldig 2-syfer met 1-syfer', ['m.mult2', 'm.pv3'], 'NOR: multiplication of whole numbers'),

  // ---------------- English ----------------
  S('en.bd', 'en', 1, 'Telling b and d apart', 'Onderskei b en d', [], 'Phonics / Handwriting: letter recognition', { lang: 'en' }),
  S('en.cvc', 'en', 1, 'Short-vowel words (cat, pig, sun)', 'Kortklank-woorde (cat, pig, sun)', ['en.bd'], 'Phonics: CVC words', { lang: 'en' }),
  S('en.digraph', 'en', 2, 'sh, ch and th sounds', 'sh-, ch- en th-klanke', ['en.cvc'], 'Phonics: consonant digraphs', { lang: 'en' }),
  S('en.magice', 'en', 2, 'Magic e (cap -> cape)', 'Towery-e (cap -> cape)', ['en.cvc'], 'Phonics: long vowels with silent e', { lang: 'en' }),
  S('en.spell', 'en', 2, 'Spelling common words', 'Spel algemene woorde', ['en.cvc'], 'Phonics / Spelling', { lang: 'en' }),
  S('en.sentorder', 'en', 2, 'Building sentences', 'Bou sinne', ['en.cvc'], 'Writing: sentence construction', { lang: 'en' }),
  S('en.punct', 'en', 2, 'Capital letters and end marks', 'Hoofletters en leestekens', ['en.sentorder'], 'Language structures: punctuation', { lang: 'en' }),
  S('en.pronoun', 'en', 3, 'Pronouns (he, she, they, it)', 'Voornaamwoorde (he, she, they, it)', ['en.sentorder'], 'Language structures: pronouns', { lang: 'en' }),
  S('en.prep', 'en', 3, 'Prepositions (in, on, under)', 'Voorsetsels (in, on, under)', ['en.sentorder'], 'Language structures: prepositions', { lang: 'en' }),
  S('en.nounverb', 'en', 3, 'Nouns and verbs', 'Naamwoorde en werkwoorde', ['en.sentorder'], 'Language structures: parts of speech', { lang: 'en' }),
  S('en.plural', 'en', 3, 'Plurals', 'Meervoude', ['en.spell'], 'Language structures: plurals', { lang: 'en' }),
  S('en.tense', 'en', 3, 'Past and present tense', 'Verlede en teenwoordige tyd', ['en.nounverb'], 'Language structures: tenses', { lang: 'en' }),
  S('en.comp', 'en', 2, 'Reading: finding facts in a text', 'Lees: vind feite in \'n teks', ['en.cvc'], 'Reading & Viewing: comprehension (literal)', { lang: 'en' }),
  S('en.infer', 'en', 4, 'Reading: working out what is not said', 'Lees: aflei wat nie gesê word nie', ['en.comp'], 'Reading & Viewing: inference', { lang: 'en' }),

  // ---------------- Afrikaans ----------------
  S('af.bd', 'af', 1, 'Telling b and d apart (Afrikaans)', 'Onderskei b en d', [], 'Klanke / Handskrif: letterherkenning', { lang: 'af' }),
  S('af.kort', 'af', 1, 'Short-vowel words (kat, vis, son)', 'Kortklank-woorde (kat, vis, son)', ['af.bd'], 'Klanke: kort vokale', { lang: 'af' }),
  S('af.lank', 'af', 2, 'Long vowels (aa, ee, oo, uu)', 'Lang klanke (aa, ee, oo, uu)', ['af.kort'], 'Klanke: lang vokale', { lang: 'af' }),
  S('af.diftong', 'af', 2, 'Sounds: ei, ui, ou, oe, eu, ie', 'Klanke: ei, ui, ou, oe, eu, ie', ['af.kort'], 'Klanke: diftonge en dubbelklanke', { lang: 'af' }),
  S('af.spel', 'af', 2, 'Spelling common words (Afrikaans)', 'Spel algemene woorde', ['af.kort'], 'Klanke / Spelling', { lang: 'af' }),
  S('af.sinorde', 'af', 2, 'Building sentences (Afrikaans)', 'Bou sinne', ['af.kort'], 'Skryf: sinsbou en woordorde', { lang: 'af' }),
  S('af.punkt', 'af', 2, 'Capital letters and end marks (Afrikaans)', 'Hoofletters en leestekens', ['af.sinorde'], 'Taalstrukture: leestekens', { lang: 'af' }),
  S('af.vnw', 'af', 3, 'Pronouns (hy, sy, hulle, dit)', 'Voornaamwoorde (hy, sy, hulle, dit)', ['af.sinorde'], 'Taalstrukture: voornaamwoorde', { lang: 'af' }),
  S('af.voors', 'af', 3, 'Prepositions (in, op, onder)', 'Voorsetsels (in, op, onder)', ['af.sinorde'], 'Taalstrukture: voorsetsels', { lang: 'af' }),
  S('af.meervoud', 'af', 3, 'Plurals (Afrikaans)', 'Meervoude', ['af.spel'], 'Taalstrukture: meervoude', { lang: 'af' }),
  S('af.verlede', 'af', 3, 'Past tense with "het ge-"', 'Verlede tyd met "het ge-"', ['af.sinorde'], 'Taalstrukture: tye', { lang: 'af' }),
  S('af.ontken', 'af', 3, 'Saying "not": nie ... nie', 'Ontkenning: nie ... nie', ['af.sinorde'], 'Taalstrukture: ontkenning', { lang: 'af' }),
  S('af.begrip', 'af', 2, 'Reading: finding facts (Afrikaans)', 'Lees: vind feite in \'n teks', ['af.kort'], 'Lees en Kyk: begrip', { lang: 'af' }),

  // ---------------- Science & World ----------------
  S('sci.living', 'sci', 2, 'Living and non-living things', 'Lewende en nie-lewende dinge', [], 'Life Skills (BK) / NS&T Gr4: Life & Living'),
  S('sci.states', 'sci', 4, 'Solids, liquids and gases', 'Vaste stowwe, vloeistowwe en gasse', [], 'NS&T Gr4: Matter & Materials'),
  S('sci.forces', 'sci', 4, 'Pushes, pulls and gravity', 'Stoot, trek en swaartekrag', [], 'NS&T: Energy & Change'),
  S('sci.space', 'sci', 4, 'Earth, Sun, Moon and planets', 'Aarde, Son, Maan en planete', [], 'NS&T Gr4: Planet Earth & Beyond'),
  S('sci.method', 'sci', 5, 'Fair tests: how do we know?', 'Regverdige toetse: hoe weet ons?', ['sci.forces'], 'NS&T: scientific process skills'),
  S('sci.eco', 'sci', 5, 'Food chains and habitats', 'Voedselkettings en habitatte', ['sci.living'], 'NS&T Gr5: Life & Living (food chains)'),
  S('sci.energy', 'sci', 5, 'Electric circuits', 'Elektriese stroombane', [], 'NS&T Gr5/6: Energy & Change (electric circuits)'),
  S('geo.dir', 'sci', 4, 'Compass directions and maps', 'Kompasrigtings en kaarte', [], 'Social Sciences Gr4 Geography: map skills'),
  S('geo.sa', 'sci', 4, 'South Africa on the map', 'Suid-Afrika op die kaart', ['geo.dir'], 'Social Sciences Gr4-5 Geography: places and physical features of SA'),
  S('hist.time', 'sci', 4, 'History: how we know about the past', 'Geskiedenis: hoe ons van die verlede weet', [], 'Social Sciences Gr4 History: local history and sources'),
  S('hist.sa', 'sci', 5, 'South Africa: heritage and democracy', 'Suid-Afrika: erfenis en demokrasie', ['hist.time'], 'Social Sciences Gr4-6 History: leaders, heritage, democracy'),

  // ---------------- Coding & Logic ----------------
  S('tech.seq', 'tech', 3, 'Coding: steps in order', 'Kodering: stappe in volgorde', [], 'Coding & Robotics (draft CAPS): algorithms'),
  S('tech.loop', 'tech', 4, 'Coding: repeat loops', 'Kodering: herhaal-lusse', ['tech.seq'], 'Coding & Robotics (draft CAPS): loops'),
  S('tech.ai', 'tech', 5, 'How computers and AI "think"', 'Hoe rekenaars en KI "dink"', ['tech.seq'], 'Enrichment: computer science and AI literacy'),
  S('logic.odd', 'tech', 2, 'Logic: which one does not belong?', 'Logika: watter een hoort nie?', [], 'Enrichment: classification & reasoning'),
  S('logic.deduce', 'tech', 4, 'Logic: clues and deduction', 'Logika: leidrade en afleiding', ['logic.odd'], 'Enrichment: deductive reasoning'),

  // ---------------- Thinking & Money ----------------
  S('fin.needs', 'life', 2, 'Needs and wants', 'Behoeftes en begeertes', [], 'Life Skills / EMS foundations'),
  S('fin.change', 'life', 4, 'Shopping: working out change', 'Inkopies: bereken kleingeld', ['m.money', 'm.sub100'], 'NOR: money problems'),
  S('think.cause', 'life', 4, 'Cause, effect and systems', 'Oorsaak, gevolg en stelsels', [], 'Enrichment: systems thinking'),
  S('think.evidence', 'life', 4, 'Facts, opinions and evidence', 'Feite, menings en bewyse', [], 'Enrichment: critical thinking'),
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export function skillName(id, lang = 'en') {
  const s = SKILL_BY_ID[id];
  return s ? s.name[lang] || s.name.en : id;
}

/** All prerequisites of a skill, deepest first (topological), without duplicates. */
export function prereqChain(id) {
  const out = [];
  const seen = new Set();
  const visit = (sid) => {
    for (const p of SKILL_BY_ID[sid]?.prereqs || []) {
      if (seen.has(p)) continue;
      seen.add(p);
      visit(p);
      out.push(p);
    }
  };
  visit(id);
  return out;
}

export function dependents(id) {
  return SKILLS.filter((s) => s.prereqs.includes(id)).map((s) => s.id);
}

/** Structural validation - used by tests and at server start. */
export function validateCurriculum() {
  const errors = [];
  const ids = new Set();
  for (const s of SKILLS) {
    if (ids.has(s.id)) errors.push(`duplicate id ${s.id}`);
    ids.add(s.id);
    if (!SUBJECTS[s.subject]) errors.push(`${s.id}: unknown subject`);
    if (!s.name.en || !s.name.af) errors.push(`${s.id}: missing name`);
  }
  for (const s of SKILLS) for (const p of s.prereqs) if (!ids.has(p)) errors.push(`${s.id}: unknown prereq ${p}`);
  // cycle check
  const state = {};
  const dfs = (id) => {
    if (state[id] === 1) { errors.push(`cycle at ${id}`); return; }
    if (state[id] === 2) return;
    state[id] = 1;
    for (const p of SKILL_BY_ID[id].prereqs) if (SKILL_BY_ID[p]) dfs(p);
    state[id] = 2;
  };
  for (const s of SKILLS) dfs(s.id);
  return errors;
}
