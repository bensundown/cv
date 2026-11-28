// Interface strings. Afrikaans and English are both authored (neither is a machine translation
// of the other at runtime). Missing keys fall back to English and are reported in the console.
let lang = 'af';
export const setLang = (l) => { lang = l === 'en' ? 'en' : 'af'; };
export const getLang = () => lang;

const D = {
  // navigation
  navHub: ['Adventures', 'Avonture'], navStation: ['My station', 'My stasie'], navVideos: ['Videos', 'Video\'s'], navLab: ['Real world', 'Regte wêreld'], navAsk: ['Ask Vonk', 'Vra vir Vonk'],
  settings: ['Settings', 'Instellings'], close: ['Close', 'Maak toe'], on: ['on', 'aan'], off: ['off', 'af'], next: ['Next', 'Volgende'], play: ['Play', 'Speel'], print: ['Print', 'Druk'],
  readAloud: ['Read aloud', 'Lees hardop'], speak: ['Speak', 'Praat'], parentArea: ['Grown-ups', 'Grootmense'],
  // hub
  greetMorning: ['Good morning, {name}!', 'Goeiemôre, {name}!'], greetDay: ['Hello, {name}!', 'Hallo, {name}!'], greetEvening: ['Good evening, {name}!', 'Goeienaand, {name}!'],
  hubPick: ['Where shall we go today? You choose.', 'Waarheen gaan ons vandag? Jy kies.'],
  hubDetour: ['We were busy fixing something together. Pick up where we stopped, or choose something else.', 'Ons was besig om iets saam reg te maak. Gaan aan waar ons opgehou het, of kies iets anders.'],
  exploreAll: ['Explore everything', 'Verken alles'], exploreHint: ['Curious about something? Open any topic - even the hard ones.', 'Nuuskierig oor iets? Maak enige onderwerp oop - selfs die moeilikes.'],
  offlineSaved: ['Saved on this device. It will sync when you are online.', 'Gestoor op hierdie toestel. Dit sinkroniseer wanneer jy aanlyn is.'],
  rsGap: ['Detective mission', 'Speursending'], rsAssigned: ['From your grown-up', 'Van jou grootmens'], rsReview: ['Tune-up', 'Opknapping'], rsGrow: ['Keep building', 'Bou verder'], rsNew: ['New!', 'Nuut!'], rsStretch: ['Big challenge', 'Groot uitdaging'],
  breakShort: ['Break', 'Breek'], journeyTitle: ['Today\'s journey', 'Vandag se reis'], journeyHint: ['Just a suggestion - you can change the plan any time.', 'Net \'n voorstel - jy kan die plan enige tyd verander.'],
  // mission
  check: ['Check', 'Toets'], clear: ['Clear', 'Vee uit'], go: ['Go', 'Gaan'], hint: ['Hint', 'Wenk'], showMe: ['Show me', 'Wys my'], askVonk: ['Ask Vonk', 'Vra vir Vonk'], tellVonk: ['Tell Vonk', 'Sê vir Vonk'],
  leaveMission: ['Leave mission', 'Verlaat sending'], gotIt: ['Got it', 'Ek het dit'], tryIt: ['Let me try', 'Laat ek probeer'], explainIt: ['Explain it', 'Verduidelik dit'], explainDifferently: ['Another way', 'Nog \'n manier'],
  pDetective: ['🔍 Detective detour: a quick check of an earlier skill', '🔍 Speur-ompad: \'n vinnige toets van \'n vroeëre vaardigheid'], pRepair: ['🔧 Repair work: strengthening a building block', '🔧 Herstelwerk: ons versterk \'n boublok'],
  pVerify: ['🎯 Back to the mission: let us see if the repair worked', '🎯 Terug na die sending: kom ons kyk of die herstelwerk gehelp het'], pReview: ['🧠 Memory check from before', '🧠 Geheuetoets van vroeër'], pStretch: ['🚀 Stretch challenge - this one is meant to be hard', '🚀 Rek-uitdaging - hierdie een is bedoel om moeilik te wees'],
  praise1: ['You worked that out yourself.', 'Jy het dit self uitgewerk.'], praise2: ['Clear thinking.', 'Helder gedink.'], praise3: ['That is right. Your method worked.', 'Dit is reg. Jou metode het gewerk.'],
  praiseHint: ['Right. Using a hint is a smart move - that is what they are for.', 'Reg. Om \'n wenk te gebruik is slim - dis waarvoor hulle daar is.'], praiseStuck: ['You stuck with it and got there. That is how learning works.', 'Jy het aangehou en dit reggekry. Dis hoe leer werk.'],
  notYet: ['Not yet.', 'Nog nie.'], revealed: ['Here is the answer this time. Look at it carefully - we will meet this again.', 'Hier is die antwoord dié keer. Kyk mooi daarna - ons gaan dit weer teëkom.'],
  detourStart: ['Let us check something underneath this. A short detour!', 'Kom ons toets iets wat hieronder lê. \'n Kort ompad!'], detourDone: ['Repair worked! Back on the main mission.', 'Die herstelwerk het gehelp! Terug by die hoofsending.'], detourLater: ['We will come back to this one another day.', 'Ons kom op \'n ander dag terug na hierdie een.'],
  foundGap: ['I think I found a building block we can strengthen: "{skill}". Want me to show you how it works?', 'Ek dink ek het \'n boublok gekry wat ons kan versterk: "{skill}". Wil jy hê ek moet wys hoe dit werk?'], justPractise: ['Just let me try', 'Laat my net probeer'],
  workedExample: ['Here is one we do together:', 'Hier is een wat ons saam doen:'], answerIs: ['The answer is', 'Die antwoord is'],
  mode_one: ['In one sentence', 'In een sin'], mode_analogy: ['A story', '\'n Storie'], mode_visual: ['A picture', '\'n Prent'], mode_steps: ['Step by step', 'Stap vir stap'], mode_example: ['An example', '\'n Voorbeeld'], mode_play: ['Try it', 'Probeer dit'], mode_deeper: ['Going deeper', 'Dieper in'],
  missionDone: ['Mission complete', 'Sending voltooi'], doneStrong: ['You solved {n} of those completely on your own.', 'Jy het {n} daarvan heeltemal op jou eie opgelos.'], doneEffort: ['That was a tough one, and you kept going. Tough ones are where your brain grows most.', 'Dit was \'n moeilike een, en jy het aangehou. Dis by die moeilikes dat jou brein die meeste groei.'],
  newModules: ['New station modules', 'Nuwe stasiemodules'], youPractised: ['You worked on', 'Jy het gewerk aan'], nextAdventure: ['Next adventure', 'Volgende avontuur'],
  goodStop: ['You have been exploring for {mins} minutes. This is a good place to stop if you want to.', 'Jy verken al {mins} minute lank. Dis \'n goeie plek om te stop as jy wil.'],
  // mechanics
  yourSentence: ['Your sentence', 'Jou sin'], tapWords: ['Tap the words in order', 'Tik die woorde in volgorde'], hundreds: ['hundreds', 'honderde'], tens: ['tens', 'tiene'], ones: ['ones', 'ene'], fuse: ['Fuse 10', 'Smelt 10'], energy: ['Energy', 'Energie'],
  rows: ['rows', 'rye'], inEachRow: ['in each row', 'in elke ry'], dragTiles: ['Tap or drag on the grid to lay tiles', 'Tik of sleep op die rooster om teëls te lê'], howManyTiles: ['How many tiles?', 'Hoeveel teëls?'],
  shortHand: ['short hand (hours)', 'kort wyser (ure)'], longHand: ['long hand (minutes)', 'lang wyser (minute)'], allSorted: ['All sorted!', 'Alles gesorteer!'], tapCrateThenBin: ['Tap a crate, then tap the box it belongs in.', 'Tik op \'n krat en tik dan op die boks waarin dit hoort.'],
  addBlocks: ['Tap arrows to add steps', 'Tik op pyle om stappe by te voeg'], blocks: ['blocks', 'blokke'], repeat: ['repeat', 'herhaal'],
  // signals
  tellVonkTitle: ['What would you like to tell Vonk?', 'Wat wil jy vir Vonk sê?'],
  sig_too_easy: ['This is too easy', 'Dit is te maklik'], sig_too_hard: ['This is too hard', 'Dit is te moeilik'], sig_dont_understand: ['I do not understand', 'Ek verstaan nie'], sig_explain_differently: ['Explain it differently', 'Verduidelik dit anders'],
  sig_bored: ['I am bored', 'Ek is verveeld'], sig_break: ['I need a break', 'Ek het \'n breek nodig'], sig_something_else: ['I want to do something else', 'Ek wil iets anders doen'],
  fbTooEasy: ['Thanks for telling me. Turning up the challenge.', 'Dankie dat jy sê. Ek maak die uitdaging groter.'], fbTooHard: ['Thanks for telling me. Let us take a smaller step.', 'Dankie dat jy sê. Kom ons vat \'n kleiner tree.'],
  boredTitle: ['Fair enough!', 'Reg so!'], boredBody: ['Bored can mean it is too easy, or just not your thing today. What sounds better?', 'Verveeld kan beteken dit is te maklik, of net nie vandag jou ding nie. Wat klink beter?'], harder: ['Make it harder', 'Maak dit moeiliker'], keepGoing: ['Carry on here', 'Gaan hier aan'],
  breakTitle: ['Break time', 'Breektyd'], breakBody: ['Everything is saved. Nothing is lost when you rest.', 'Alles is gestoor. Niks gaan verlore wanneer jy rus nie.'], breathe: ['breathe', 'asem'], imBack: ['I am back', 'Ek is terug'],
  breakIdea1: ['Get a glass of water.', 'Kry \'n glas water.'], breakIdea2: ['Do ten star jumps.', 'Doen tien sterspronge.'], breakIdea3: ['Look out of a window and find three green things.', 'Kyk by \'n venster uit en soek drie groen dinge.'], breakIdea4: ['Stretch up tall like a rocket.', 'Rek jou lank uit soos \'n vuurpyl.'],
  // station
  stationNone: ['This is your space station. Every skill you make strong becomes a module. Nothing here can ever be lost.', 'Dit is jou ruimtestasie. Elke vaardigheid wat jy sterk maak, word \'n module. Niks hier kan ooit verlore gaan nie.'],
  stationSome: ['Your station has {n} solid modules. You built every one of them.', 'Jou stasie het {n} stewige modules. Jy het elkeen self gebou.'],
  stationKey: ['Empty = not explored yet · 🚧 = under construction · 🧱 = built · ⭐ = built and remembered · 🔧 = ready for a tune-up', 'Leeg = nog nie verken nie · 🚧 = in aanbou · 🧱 = gebou · ⭐ = gebou en onthou · 🔧 = gereed vir \'n opknapping'],
  st_unknown: ['Not explored yet', 'Nog nie verken nie'], st_emerging: ['Just started', 'Pas begin'], st_developing: ['Under construction', 'In aanbou'], st_secure: ['Built', 'Gebou'], st_mastered: ['Built and remembered', 'Gebou en onthou'], needsTuneUp: ['ready for a tune-up', 'gereed vir \'n opknapping'],
  workshop: ['Workshop', 'Werkswinkel'], suit: ['Space suit', 'Ruimtepak'], visor: ['Visor', 'Visier'], robot: ['Vonk\'s colour', 'Vonk se kleur'],
  // videos + lab
  videosIntro: ['Short explainers. Pick one, watch it, then try it yourself.', 'Kort verduidelikings. Kies een, kyk daarna, en probeer dit dan self.'], saveVideo: ['Save video', 'Stoor video'],
  labIntro: ['Not everything worth learning is on a screen. Here are missions for the real world.', 'Nie alles wat die moeite werd is om te leer, is op \'n skerm nie. Hier is sendings vir die regte wêreld.'],
  labForYou: ['Picked for you', 'Vir jou gekies'], labAll: ['All real-world missions', 'Alle regte-wêreld-sendings'], youNeed: ['You need', 'Jy het nodig'], weDidIt: ['We did it', 'Ons het dit gedoen'], withAdult: ['with a grown-up', 'saam met \'n grootmens'], offlineLogged: ['Logged in your mission book.', 'Aangeteken in jou sendingboek.'],
  kind_maths: ['maths', 'wiskunde'], kind_movement: ['movement', 'beweging'], kind_handwriting: ['handwriting', 'handskrif'], kind_science: ['science', 'wetenskap'], kind_coding: ['coding', 'kodering'], kind_engineering: ['engineering', 'ingenieurswese'], kind_reading: ['reading', 'lees'], kind_language: ['language', 'taal'], kind_outdoor: ['outdoors', 'buite'], kind_robotics: ['robotics', 'robotika'], kind_thinking: ['thinking', 'dink'],
  printBd: ['b and d writing sheet', 'b-en-d-skryfblad'], printBdHelp: ['Trace the dotted letters. b: line first, then ball. d: ball first, then line.', 'Trek die stippelletters na. b: eers die streep, dan die bal. d: eers die bal, dan die streep.'],
  printArrays: ['Array colouring sheet', 'Skikking-inkleurblad'], printArraysHelp: ['Colour each row a different colour. Fill in the numbers.', 'Kleur elke ry \'n ander kleur in. Vul die getalle in.'],
  // settings
  setSound: ['Sound effects', 'Klankeffekte'], setMusic: ['Music', 'Musiek'], setSpeech: ['Read aloud', 'Lees hardop'], setMotion: ['Animations', 'Animasies'],
  setHelp: ['Turn things off if they feel like too much. You are in charge of how your universe looks and sounds.', 'Skakel goed af as dit te veel voel. Jy besluit hoe jou heelal lyk en klink.'],
  // tutor
  askPlaceholder: ['Ask me anything about what you are learning…', 'Vra my enigiets oor wat jy leer…'], makeGame: ['Make it a game', 'Maak dit \'n speletjie'],
  qWhy: ['Why does it work?', 'Hoekom werk dit?'], qSimpler: ['Explain it more simply', 'Verduidelik dit eenvoudiger'], qShow: ['Show me a video', 'Wys my \'n video'], qExample: ['Another example', 'Nog \'n voorbeeld'], qSteps: ['Step by step', 'Stap vir stap'],
  tutorHello: ['Hi! What are you curious about?', 'Hallo! Waaroor is jy nuuskierig?'], tutorHelloSkill: ['We are busy with "{skill}". What would you like to know?', 'Ons is besig met "{skill}". Wat wil jy weet?'],
  tutorAiNote: ['Vonk\'s answers marked AI are written by an AI and can be wrong. Check surprising things with a grown-up.', 'Vonk se antwoorde wat as AI gemerk is, word deur \'n KI geskryf en kan verkeerd wees. Toets verrassende dinge saam met \'n grootmens.'],
  tutorLocalNote: ['Vonk is in built-in mode: it only knows the topics in this universe.', 'Vonk is in ingeboude modus: dit ken net die onderwerpe in hierdie heelal.'], aiUnsure: ['I am not fully sure - let us check this one.', 'Ek is nie heeltemal seker nie - kom ons gaan dit na.'],
};

export function t(key, vars) {
  const e = D[key];
  if (!e) { console.warn('missing i18n key', key); return key; }
  let s = e[lang === 'af' ? 1 : 0];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
export const allKeys = () => Object.keys(D);

// Short, specific nudges for recognised mistake patterns (shown after a wrong answer).
const TAGS = {
  added_instead: ['It looks like the numbers were added. Check: is this about joining, or about equal groups?', 'Dit lyk of die getalle opgetel is. Kyk: gaan dit oor bymekaarsit, of oor gelyke groepe?'],
  subtracted_instead: ['That looks like taking away. What is the question really asking?', 'Dit lyk soos aftrek. Wat vra die vraag regtig?'],
  concatenated: ['Careful: the two numbers were written next to each other, not multiplied.', 'Versigtig: die twee getalle is langs mekaar geskryf, nie vermenigvuldig nie.'],
  skip_count_slip: ['So close - one jump too many or too few. Count the jumps again.', 'Baie naby - een sprong te veel of te min. Tel weer die spronge.'],
  count_slip: ['Just one out. Count once more, slowly.', 'Net een uit. Tel nog een keer, stadig.'],
  digit_reversal: ['The digits swapped places. Which one is the tens?', 'Die syfers het plekke geruil. Watter een is die tiene?'],
  face_value: ['That is the digit itself. What is it worth in that place?', 'Dit is die syfer self. Wat is dit werd op daardie plek?'],
  forgot_regroup: ['Did the ones make more than ten? Then a new ten must be carried.', 'Het die ene meer as tien gemaak? Dan moet \'n nuwe tien oorgedra word.'],
  smaller_from_larger: ['In each column, we take the bottom from the top - even when the top digit is smaller.', 'In elke kolom trek ons die onderste van die boonste af - selfs as die boonste syfer kleiner is.'],
  counted_by_ones: ['That counted on by one. How big is each jump here?', 'Dit het met een aangetel. Hoe groot is elke sprong hier?'],
  bd_reversal: ['b and d again! Make the "bed" with your hands.', 'Weer b en d! Maak die "bed" met jou hande.'],
  hands_swapped: ['I think the two hands swapped jobs. The SHORT one shows the hour.', 'Ek dink die twee wysers het take geruil. Die KORT een wys die uur.'],
  capital_first: ['Which word has the capital letter? It wants to go first.', 'Watter woord het die hoofletter? Dit wil eerste staan.'],
  end_mark_last: ['Which word has the full stop or question mark? It goes last.', 'Watter woord het die punt of vraagteken? Dit kom laaste.'],
  verb_second_order: ['Remember: in Afrikaans the verb takes seat number two.', 'Onthou: in Afrikaans vat die werkwoord sitplek nommer twee.'],
  missing_second_nie: ['One "nie" is missing. Afrikaans closes the sentence with a second one.', 'Een "nie" kort. Afrikaans maak die sin toe met \'n tweede een.'],
  missing_ge: ['The doing-word needs "ge-" in the past.', 'Die doen-woord het "ge-" nodig in die verlede tyd.'],
  perimeter_confusion: ['That is the distance around the edge. We want the tiles that cover the inside.', 'Dit is die afstand om die rand. Ons soek die teëls wat die binnekant bedek.'],
  rows_columns_confusion: ['Check the shape: rows go across, columns go up and down.', 'Kyk na die vorm: rye loop dwars, kolomme loop op en af.'],
  path_crash: ['The rover bumped into something. Find the first step that went wrong.', 'Die verkenner het teen iets gestamp. Soek die eerste stap wat verkeerd geloop het.'],
  path_incomplete: ['The rover stopped before the crystal. What step is missing?', 'Die verkenner het voor die kristal gestop. Watter stap kort?'],
  moves_means_alive: ['Moving is not enough to be alive. Does it grow? Does it need food?', 'Om te beweeg is nie genoeg om te lewe nie. Groei dit? Het dit kos nodig?'],
  heavier_falls_faster: ['It feels like heavy things should fall faster - try the drop test in the Real world lab!', 'Dit voel of swaar goed vinniger moet val - probeer die valtoets in die Regte-wêreld-lab!'],
};
export const tagHint = (tag) => (TAGS[tag] ? TAGS[tag][lang === 'af' ? 1 : 0] : null);
