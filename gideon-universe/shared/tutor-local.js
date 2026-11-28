// Built-in tutor: works with no AI service and offline. It can only talk about concepts
// in the Simplicity Engine, and it says so honestly instead of making things up.

import { SKILLS } from './curriculum.js';
import { explain, conceptFor, CONCEPTS } from './explain.js';

const KEYWORDS = [
  [/multipl|times table|maal|vermenigvuldig|tafel/i, 'm.mult1'], [/divide|division|share|deel|verdeel/i, 'm.div'], [/place value|plekwaarde|tens|tiene|hundreds|honderde/i, 'm.pv2'],
  [/fraction|breuk|half|helfte|quarter|kwart/i, 'm.frac'], [/clock|time|tyd|klok|horlosie|minute/i, 'm.time5'], [/add|plus|optel|tel op/i, 'm.add20'], [/subtract|minus|aftrek|trek af/i, 'm.sub20'],
  [/skip count|spronge|pattern|patroon/i, 'm.skip'], [/array|skikking|rows|rye|area|oppervlakte/i, 'm.arrays'], [/shape|vorm|triangle|driehoek|square|vierkant/i, 'm.shapes2'], [/money|geld|rand|cent|sent|change|kleingeld/i, 'm.money'],
  [/\bb\b.*\bd\b|b and d|b en d/i, 'en.bd'], [/magic e|towery/i, 'en.magice'], [/sentence|sin\b|sinne|capital|hoofletter|full stop|punt/i, 'en.sentorder'], [/pronoun|voornaamwoord/i, 'en.pronoun'],
  [/preposition|voorsetsel/i, 'en.prep'], [/plural|meervoud/i, 'en.plural'], [/tense|verlede tyd|past/i, 'en.tense'], [/nie.*nie|ontken|negative/i, 'af.ontken'], [/read|lees|comprehension|begrip/i, 'en.comp'],
  [/gravity|swaartekrag|fall|val\b/i, 'sci.forces'], [/alive|living|lewe|lewend/i, 'sci.living'], [/solid|liquid|gas|ice|ys|melt|smelt|vloeistof/i, 'sci.states'], [/sun|son\b|moon|maan|planet|planeet|star|ster|space|ruimte|day and night|dag en nag/i, 'sci.space'],
  [/food chain|voedselketting|habitat|herbivo|carnivo|karnivo/i, 'sci.eco'], [/electric|elektr|circuit|stroombaan|battery/i, 'sci.energy'], [/history|geskiedenis|long ago|lank gelede|mandela|democra|demokra/i, 'hist.time'], [/province|provinsie|south africa|suid-afrika|map\b|kaart/i, 'geo.sa'],
  [/\bai\b|\bki\b|artificial|kunsmatig|computer|rekenaar/i, 'tech.ai'], [/cause|oorsaak|effect|gevolg/i, 'think.cause'], [/decimal|desimal|komma/i, 'm.dec'], [/round|afrond/i, 'm.round'],
  [/experiment|eksperiment|fair test|hypothesis|hipotese/i, 'sci.method'], [/code|coding|program|kodeer|loop|lus|algorithm/i, 'tech.seq'], [/fact|feit|opinion|mening|evidence|bewys|how do we know|hoe weet ons/i, 'think.evidence'],
];

export function findSkill(text) {
  for (const [re, id] of KEYWORDS) if (re.test(text)) return id;
  const low = text.toLowerCase();
  const hit = SKILLS.find((s) => low.includes(s.name.en.toLowerCase()) || low.includes(s.name.af.toLowerCase()));
  return hit ? hit.id : null;
}

/** Returns { reply, suggest:{type,skill}|null, source:'built-in', mode } */
export function localTutor(message, { lang = 'en', skill = null, tried = [] } = {}) {
  const af = lang === 'af', text = String(message || '');
  // Only lean on the current topic for genuine follow-ups ("why?", "show me") - an unrelated
  // question must not get an answer about whatever we happened to be doing.
  const followUp = /why|hoekom|waarom|simpl|easier|makliker|eenvoudig|example|voorbeeld|show|wys|video|step|stap|again|weer|different|anders|understand|verstaan|game|speletjie|\bhow\b|\bhoe\b|explain|verduidelik|help/i.test(text);
  const target = findSkill(text) || (followUp ? skill : null);
  const wants = (re) => re.test(text);
  if (wants(/^(hi|hello|hallo|haai|hey|goeie)/i) && !target) return { reply: af ? 'Hallo! Ek is Vonk. Vra my oor iets wat jy wil verstaan, of sê "wys my" vir \'n video.' : 'Hello! I am Vonk. Ask me about something you want to understand, or say "show me" for a video.', suggest: null, source: 'built-in' };
  if (!target) {
    const topics = af ? 'vermenigvuldiging, plekwaarde, tyd, sinne, swaartekrag, die ruimte, kodering' : 'multiplication, place value, time, sentences, gravity, space, coding';
    return { reply: af ? `Ek is nou in my ingeboude modus, so ek weet nie alles nie - en ek wil nie raai nie. Ek kan goed verduidelik oor: ${topics}. Waaroor wil jy weet? Of vra \'n grootmens om saam met jou op te soek.` : `I am in my built-in mode right now, so I do not know everything - and I will not guess. I can explain: ${topics}. Which would you like? Or ask a grown-up to look it up with you.`, suggest: null, source: 'built-in', unsure: true };
  }
  let mode = 'one';
  if (wants(/video|show|wys|picture|prent|visual|sien/i)) mode = 'visual';
  else if (wants(/game|play|speel|speletjie/i)) mode = 'play';
  else if (wants(/example|voorbeeld|another|nog/i)) mode = 'example';
  else if (wants(/why|hoekom|deeper|dieper|how come|waarom/i)) mode = !CONCEPTS[conceptFor(target)] ? 'one' : tried.includes('analogy') ? 'deeper' : 'analogy';
  else if (wants(/simple|simpler|easier|makliker|eenvoudig|don.?t understand|verstaan nie|different|anders/i)) mode = ['analogy', 'steps', 'visual', 'one'].find((x) => !tried.includes(x)) || 'analogy';
  else if (wants(/step|stap|how do i|hoe doen|hoe maak/i)) mode = 'steps';
  else if (tried.includes('one')) mode = ['analogy', 'steps', 'visual'].find((x) => !tried.includes(x)) || 'analogy';
  const ex = explain(target, lang, mode);
  if (ex.action) return { reply: af ? (ex.action === 'visual' ? 'Kom ek wys jou.' : ex.action === 'play' ? 'Kom ons maak \'n speletjie daarvan!' : 'Hier is \'n voorbeeld om saam te doen.') : (ex.action === 'visual' ? 'Let me show you.' : ex.action === 'play' ? 'Let us turn it into a game!' : 'Here is an example to do together.'), suggest: { type: ex.action === 'visual' ? 'video' : ex.action, skill: target }, source: 'built-in', mode, skill: target };
  const body = ex.steps ? ex.steps.map((s, i) => `${i + 1}. ${s}`).join('\n') : ex.text;
  const ask = af ? '\n\nKan jy dit in jou eie woorde vir my terugverduidelik?' : '\n\nCan you explain it back to me in your own words?';
  return { reply: body + (mode === 'one' || mode === 'analogy' ? ask : ''), suggest: { type: 'offer', skill: target }, source: 'built-in', mode, skill: target };
}
