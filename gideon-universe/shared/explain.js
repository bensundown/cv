// The Simplicity Engine: several genuinely different ways into each concept.
// When an explanation does not land we CHANGE THE REPRESENTATION (words -> story ->
// picture -> steps -> worked example -> play -> deeper), we do not repeat it louder.

import { SKILL_BY_ID } from './curriculum.js';

const E = (one, analogy, steps, deeper) => ({ one, analogy, steps, deeper });
const B = (en, af) => ({ en, af });

export const CONCEPTS = {
  placevalue: E(
    B('Where a digit sits tells you how much it is worth.', 'Waar \'n syfer sit, sê vir jou hoeveel dit werd is.'),
    B('Think of energy cells. Ten loose cells clip together into one power bar. Ten bars lock into one mega block. In 47 you have 4 bars and 7 loose cells.', 'Dink aan energieselle. Tien los selle klik saam in een kragstaaf. Tien stawe sluit saam in een megablok. In 47 het jy 4 stawe en 7 los selle.'),
    B(['Look at the last digit: those are the ones.', 'The digit to its left counts tens.', 'The next one to the left counts hundreds.', 'Add the parts: 40 + 7 = 47.'], ['Kyk na die laaste syfer: dit is die ene.', 'Die syfer links daarvan tel tiene.', 'Die volgende een na links tel honderde.', 'Tel die dele saam: 40 + 7 = 47.']),
    B('Our number system is called base ten because every place is worth ten times the place to its right. Computers use base two: every place is worth double!', 'Ons getallestelsel heet basis tien, want elke plek is tien keer meer werd as die plek regs daarvan. Rekenaars gebruik basis twee: elke plek is dubbel soveel werd!')),
  addition: E(
    B('Adding means putting amounts together and finding how many there are in total.', 'Optel beteken om hoeveelhede bymekaar te sit en te kyk hoeveel daar altesaam is.'),
    B('Two cargo bays pour their crates into one big bay. Nothing is lost, nothing is extra - you just count them all together.', 'Twee vragruime gooi hul kratte in een groot ruim. Niks raak weg nie, niks kom by nie - jy tel hulle net almal saam.'),
    B(['Start with the bigger number.', 'Add the tens.', 'Add the ones.', 'If the ones make ten or more, fuse ten of them into a new ten.'], ['Begin by die groter getal.', 'Tel die tiene by.', 'Tel die ene by.', 'As die ene tien of meer maak, smelt tien van hulle saam tot \'n nuwe tien.']),
    B('The order does not matter when you add: 3 + 8 is the same as 8 + 3. Mathematicians call that the commutative property.', 'Die volgorde maak nie saak wanneer jy optel nie: 3 + 8 is dieselfde as 8 + 3. Wiskundiges noem dit die kommutatiewe eienskap.')),
  subtraction: E(
    B('Subtracting means taking some away and finding what is left - or finding the gap between two numbers.', 'Aftrek beteken om iets weg te neem en te kyk wat oorbly - of om die gaping tussen twee getalle te vind.'),
    B('The tank has 15 litres. The trip burns 6. Watch the level drop: what is left in the tank?', 'Die tenk het 15 liter. Die reis verbrand 6. Kyk hoe die vlak sak: wat is oor in die tenk?'),
    B(['Start at the big number.', 'Take away the tens first.', 'Then take away the ones.', 'Check by adding back: answer + what you took = start.'], ['Begin by die groot getal.', 'Trek eers die tiene af.', 'Trek dan die ene af.', 'Toets deur terug te tel: antwoord + wat jy afgetrek het = begin.']),
    B('Subtraction undoes addition. That is why you can always check a subtraction with an addition.', 'Aftrek maak optel ongedaan. Daarom kan jy \'n aftreksom altyd met \'n optelsom toets.')),
  skip: E(
    B('Skip counting is counting in equal jumps instead of one at a time.', 'Tel in spronge is om in gelyke spronge te tel in plaas van een-een.'),
    B('A robot hops along jump pads. Every hop is the same size: 5, 10, 15, 20. It gets there much faster than walking one step at a time.', '\'n Robot spring oor springblokke. Elke sprong is ewe groot: 5, 10, 15, 20. Dit kom baie vinniger daar as om een tree op \'n slag te loop.'),
    B(['Find the jump size: look at two numbers next to each other.', 'Add that jump to the last number.', 'Keep the jump the same size every time.'], ['Vind die spronggrootte: kyk na twee getalle langs mekaar.', 'Tel daardie sprong by die laaste getal.', 'Hou die sprong elke keer ewe groot.']),
    B('Skip counting is secretly the times table. Counting in 4s gives you 4, 8, 12, 16 - the answers to 1×4, 2×4, 3×4, 4×4.', 'Tel in spronge is eintlik die maaltafel. As jy in 4\'s tel, kry jy 4, 8, 12, 16 - die antwoorde op 1×4, 2×4, 3×4, 4×4.')),
  multiplication: E(
    B('Multiplying is a fast way to add equal groups.', 'Vermenigvuldig is \'n vinnige manier om gelyke groepe op te tel.'),
    B('A robot collects 4 pods with 3 energy cells in each. Instead of counting every cell, it says "4 groups of 3" - that is 4 × 3.', '\'n Robot versamel 4 peule met 3 energieselle in elkeen. In plaas daarvan om elke sel te tel, sê dit "4 groepe van 3" - dit is 4 × 3.'),
    B(['Read 4 × 3 as "4 groups of 3".', 'Write it as adding: 3 + 3 + 3 + 3.', 'Skip count in 3s, four times: 3, 6, 9, 12.', 'So 4 × 3 = 12.'], ['Lees 4 × 3 as "4 groepe van 3".', 'Skryf dit as optel: 3 + 3 + 3 + 3.', 'Tel in 3\'s, vier keer: 3, 6, 9, 12.', 'Dus 4 × 3 = 12.']),
    B('Turn 4 rows of 3 on its side and you see 3 rows of 4 - the same tiles. So 4 × 3 = 3 × 4. You only need to learn half the times table!', 'Draai 4 rye van 3 op sy kant en jy sien 3 rye van 4 - dieselfde teëls. Dus 4 × 3 = 3 × 4. Jy hoef net die helfte van die maaltafels te leer!')),
  arrays: E(
    B('An array is objects lined up in equal rows - a picture of multiplication.', '\'n Skikking is voorwerpe wat in gelyke rye staan - \'n prentjie van vermenigvuldiging.'),
    B('Solar panels are built in neat rows. 3 rows with 5 panels in each. You do not count every panel - you count one row and skip count.', 'Sonpanele word in netjiese rye gebou. 3 rye met 5 panele in elk. Jy tel nie elke paneel nie - jy tel een ry en tel dan in spronge.'),
    B(['Rows go across, columns go up and down.', 'Count how many in one row.', 'Count the rows.', 'Skip count: one jump per row.'], ['Rye loop dwars, kolomme loop op en af.', 'Tel hoeveel in een ry is.', 'Tel die rye.', 'Tel in spronge: een sprong per ry.']),
    B('The number of tiles covering a rectangle is its area. Area = rows × columns. Builders and engineers use this every day.', 'Die getal teëls wat \'n reghoek bedek, is sy oppervlakte. Oppervlakte = rye × kolomme. Bouers en ingenieurs gebruik dit elke dag.')),
  division: E(
    B('Dividing is sharing fairly, so everyone gets the same amount.', 'Deel is om regverdig te verdeel, sodat almal ewe veel kry.'),
    B('12 crystals, 3 robots. Deal them out like cards: one for you, one for you, one for you... until they are finished. Each robot holds 4.', '12 kristalle, 3 robotte. Deel hulle uit soos kaarte: een vir jou, een vir jou, een vir jou... totdat hulle op is. Elke robot het 4.'),
    B(['How many things are there?', 'How many groups must share them?', 'Deal them out one at a time.', 'Count one group: that is the answer.'], ['Hoeveel dinge is daar?', 'Hoeveel groepe moet dit deel?', 'Deel hulle een-een uit.', 'Tel een groep: dit is die antwoord.']),
    B('Division undoes multiplication. If 3 × 4 = 12 then 12 ÷ 3 = 4. Know one and you know the other.', 'Deling maak vermenigvuldiging ongedaan. As 3 × 4 = 12, dan is 12 ÷ 3 = 4. Ken jy die een, ken jy die ander.')),
  fractions: E(
    B('A fraction is one or more equal parts of a whole.', '\'n Breuk is een of meer gelyke dele van \'n geheel.'),
    B('Cut a pizza for 4 robots. If the slices are equal, each slice is one quarter. If one slice is bigger, it is not fair - and they are not quarters.', 'Sny \'n pizza vir 4 robotte. As die snye ewe groot is, is elke sny een kwart. As een sny groter is, is dit nie regverdig nie - en dit is nie kwarte nie.'),
    B(['The parts must be EQUAL.', 'Half means 2 equal parts. Quarter means 4.', 'To find half of a number, share it into 2 equal groups.'], ['Die dele moet GELYK wees.', 'Helfte beteken 2 gelyke dele. Kwart beteken 4.', 'Om die helfte van \'n getal te kry, verdeel dit in 2 gelyke groepe.']),
    B('The more parts you cut, the smaller each part is. So a quarter is smaller than a half - even though 4 is bigger than 2.', 'Hoe meer dele jy sny, hoe kleiner is elke deel. \'n Kwart is dus kleiner as \'n helfte - al is 4 groter as 2.')),
  time: E(
    B('A clock has two hands: the short one shows the hour, the long one shows the minutes.', '\'n Klok het twee wysers: die korte wys die uur, die lange wys die minute.'),
    B('The short hand is a slow rover: it creeps from one number to the next in a whole hour. The long hand is a fast drone: it flies all the way round in the same time.', 'Die kort wyser is \'n stadige verkenner: dit kruip in \'n hele uur van een getal na die volgende. Die lang wyser is \'n vinnige hommeltuig: dit vlieg in dieselfde tyd heeltemal om.'),
    B(['Read the short hand first: which number has it passed?', 'Now the long hand: count in 5s from the top.', 'Say the hour, then the minutes.'], ['Lees eers die kort wyser: by watter getal is dit verby?', 'Nou die lang wyser: tel in 5\'e van bo af.', 'Sê die uur, dan die minute.']),
    B('There are 60 minutes in an hour because people in ancient Babylon counted in sixties. 60 can be shared equally in lots of ways: by 2, 3, 4, 5, 6, 10, 12...', 'Daar is 60 minute in \'n uur omdat mense in antieke Babilon in sestigs getel het. 60 kan op baie maniere gelyk verdeel word: deur 2, 3, 4, 5, 6, 10, 12...')),
  bd: E(
    B('b has its tummy at the front. d has its tummy at the back.', 'b se magie is voor. d se magie is agter.'),
    B('Think of a bed. The word "bed" looks like a bed: the b is the headboard, the d is the footboard, and the e sleeps in the middle.', 'Dink aan \'n bed. Die woord "bed" lyk soos \'n bed: die b is die kopstuk, die d is die voetstuk, en die e slaap in die middel.'),
    B(['Make two fists with thumbs up.', 'Push them together: it looks like a bed.', 'Your left hand is b. Your right hand is d.', 'b comes first, just like in the alphabet: a, b, c, d.'], ['Maak twee vuiste met duime op.', 'Druk hulle teen mekaar: dit lyk soos \'n bed.', 'Jou linkerhand is b. Jou regterhand is d.', 'b kom eerste, net soos in die alfabet: a, b, c, d.']),
    B('Mixing up b and d is very common. Your brain is brilliant at knowing a cup is a cup from any side - letters are the strange exception where direction matters.', 'Om b en d te verwar is baie algemeen. Jou brein is briljant om te weet \'n koppie is \'n koppie van enige kant af - letters is die vreemde uitsondering waar rigting saak maak.')),
  blending: E(
    B('To read a word, say each sound and then slide them together.', 'Om \'n woord te lees, sê elke klank en gly hulle dan saam.'),
    B('Sounds are like train carriages. c - a - t. Push the carriages together and the train says "cat".', 'Klanke is soos treinwaens. k - a - t. Stoot die waens teen mekaar en die trein sê "kat".'),
    B(['Touch each letter and say its sound.', 'Say them again, faster.', 'Slide them into one word.', 'Does it sound like a word you know?'], ['Raak aan elke letter en sê sy klank.', 'Sê hulle weer, vinniger.', 'Gly hulle saam in een woord.', 'Klink dit soos \'n woord wat jy ken?']),
    B('Sometimes two letters team up to make one new sound, like sh in ship or oe in boek.', 'Soms span twee letters saam om een nuwe klank te maak, soos oe in boek of sh in ship.')),
  magice: E(
    B('An e at the end of a word can make the vowel say its own name.', '\'n e aan die einde van \'n Engelse woord kan die vokaal sy eie naam laat sê.'),
    B('Magic e is a quiet wizard at the end of the word. It says nothing itself, but it zaps the vowel: kit becomes kite, cap becomes cape.', 'Die towery-e is \'n stil towenaar aan die einde van die woord. Dit sê self niks nie, maar dit toor die vokaal: kit word kite, cap word cape.'),
    B(['Read the short word: cap.', 'Add e at the end: cape.', 'The a now says its name: "ay".', 'The e stays silent.'], ['Lees die kort woord: cap.', 'Sit e aan die einde: cape.', 'Die a sê nou sy naam: "ei".', 'Die e bly stil.']),
    B('English spelling is tricky because it borrowed words from many languages. Rules like magic e work most of the time, but not always - "have" and "give" break it.', 'Engelse spelling is moeilik omdat dit woorde by baie tale geleen het. Reëls soos die towery-e werk meestal, maar nie altyd nie - "have" en "give" breek dit.')),
  sentence: E(
    B('A sentence is a complete thought: it tells who and what they do.', '\'n Sin is \'n volledige gedagte: dit sê wie en wat hulle doen.'),
    B('A sentence is like a rocket. The capital letter is the launch, the words are the flight, and the full stop is the landing. Without a landing the rocket just drifts.', '\'n Sin is soos \'n vuurpyl. Die hoofletter is die lansering, die woorde is die vlug, en die punt is die landing. Sonder \'n landing dryf die vuurpyl net rond.'),
    B(['Find the word with the capital letter: it goes first.', 'Find the word with the full stop or question mark: it goes last.', 'Who is the sentence about?', 'What do they do?'], ['Soek die woord met die hoofletter: dit kom eerste.', 'Soek die woord met die punt of vraagteken: dit kom laaste.', 'Oor wie gaan die sin?', 'Wat doen hulle?']),
    B('Word order carries meaning. "The robot chased the dog" and "The dog chased the robot" use the same words but tell different stories.', 'Woordorde dra betekenis. "Die robot jaag die hond" en "Die hond jaag die robot" gebruik dieselfde woorde, maar vertel verskillende stories.')),
  v2: E(
    B('In an Afrikaans sentence the verb wants to sit in second place.', 'In \'n Afrikaanse sin wil die werkwoord op die tweede plek sit.'),
    B('The verb has a reserved seat: seat number two. If "Vandag" takes seat one, "ons" must move over: Vandag VLIEG ons na Mars.', 'Die werkwoord het \'n besprekte sitplek: sitplek nommer twee. As "Vandag" sitplek een vat, moet "ons" opskuif: Vandag VLIEG ons na Mars.'),
    B(['Find the verb (the doing word).', 'Put one idea in front of it.', 'Everything else follows.', 'With "het": het sits second and the ge-word goes to the end.'], ['Soek die werkwoord (die doen-woord).', 'Sit een idee voor dit.', 'Al die ander volg.', 'Met "het": het sit tweede en die ge-woord gaan na die einde.']),
    B('English lost this rule long ago but Afrikaans, Dutch and German kept it. Compare: "Today we fly" vs "Vandag vlieg ons".', 'Engels het hierdie reël lank gelede verloor, maar Afrikaans, Nederlands en Duits het dit behou. Vergelyk: "Today we fly" teenoor "Vandag vlieg ons".')),
  ontken: E(
    B('To say "not" in Afrikaans you usually use nie twice.', 'Om "nie" te sê in Afrikaans gebruik jy gewoonlik nie twee keer.'),
    B('The two nie\'s are like brackets or bookends. The first one opens after the verb, the second one closes the sentence: Ek sien NIE die ster NIE.', 'Die twee nie\'s is soos hakies of boekstutte. Die eerste een maak oop ná die werkwoord, die tweede een maak die sin toe: Ek sien NIE die ster NIE.'),
    B(['Find the verb.', 'Put the first nie right after it.', 'Put the second nie at the very end.'], ['Soek die werkwoord.', 'Sit die eerste nie net daarna.', 'Sit die tweede nie heel aan die einde.']),
    B('If the verb is already the last word, one nie is enough: "Die robot werk nie." The two bookends would be touching!', 'As die werkwoord reeds die laaste woord is, is een nie genoeg: "Die robot werk nie." Die twee boekstutte sou aan mekaar raak!')),
  pronoun: E(
    B('A pronoun is a short word that stands in for a name.', '\'n Voornaamwoord is \'n kort woord wat in die plek van \'n naam staan.'),
    B('Pronouns are stunt doubles. Instead of saying "Sara" again and again, "she" jumps in and does the job.', 'Voornaamwoorde is plaasvervangers. In plaas daarvan om oor en oor "Sara" te sê, spring "sy" in en doen die werk.'),
    B(['Who or what is the sentence about?', 'One person or thing, or more than one?', 'Pick the word that matches.'], ['Oor wie of wat gaan die sin?', 'Een persoon of ding, of meer as een?', 'Kies die woord wat pas.']),
    B('The pronoun changes with its job. The one doing the action: he / hy. The one receiving it: him / hom.', 'Die voornaamwoord verander volgens sy werk. Die een wat die aksie doen: hy. Die een wat dit ontvang: hom.')),
  prep: E(
    B('A preposition tells you where something is compared with something else.', '\'n Voorsetsel sê vir jou waar iets is in vergelyking met iets anders.'),
    B('Imagine a robot and a crate. The robot can be in it, on it, under it or next to it. The little word tells you which.', 'Stel jou \'n robot en \'n krat voor. Die robot kan in, op, onder of langs die krat wees. Die klein woordjie sê vir jou watter een.'),
    B(['Find the two things.', 'Ask: where is the first one compared with the second?', 'Choose the word that paints that picture.'], ['Soek die twee dinge.', 'Vra: waar is die eerste een in vergelyking met die tweede?', 'Kies die woord wat daardie prentjie skets.']),
    B('Prepositions can also be about time: at six, on Monday, in July.', 'Voorsetsels kan ook oor tyd gaan: om sesuur, op Maandag, in Julie.')),
  plural: E(
    B('Plural means more than one, and the word usually changes its ending.', 'Meervoud beteken meer as een, en die woord kry gewoonlik \'n ander einde.'),
    B('When one robot becomes many robots, the word puts on a tail: robot - robots. In Afrikaans: robot - robotte.', 'Wanneer een robot baie robotte word, kry die woord \'n stert: robot - robotte. In Engels: robot - robots.'),
    B(['Say the word for one.', 'Add the ending. English: usually -s or -es. Afrikaans: usually -e or -s.', 'Check for a rule-breaker: child - children, kind - kinders.'], ['Sê die woord vir een.', 'Sit die einde by. Afrikaans: gewoonlik -e of -s. Engels: gewoonlik -s of -es.', 'Kyk vir \'n reëlbreker: kind - kinders, child - children.']),
    B('In Afrikaans a long vowel in an open syllable is written once: boom - bome, maan - mane. A short vowel doubles the consonant to stay short: kat - katte.', 'In Afrikaans word \'n lang klank in \'n oop lettergreep een keer geskryf: boom - bome, maan - mane. \'n Kort klank verdubbel die medeklinker om kort te bly: kat - katte.')),
  tense: E(
    B('The verb changes to show when something happens: now or in the past.', 'Die werkwoord verander om te wys wanneer iets gebeur: nou of in die verlede.'),
    B('Verbs are time machines. "I jump" is now. Turn the dial back: "I jumped" (English) or "Ek het gespring" (Afrikaans).', 'Werkwoorde is tydmasjiene. "Ek spring" is nou. Draai die knop terug: "Ek het gespring" (Afrikaans) of "I jumped" (Engels).'),
    B(['Look for a time clue: yesterday, last week, now.', 'English past: often add -ed. Some verbs change completely: go - went.', 'Afrikaans past: het ... ge-.'], ['Soek \'n tydleidraad: gister, verlede week, nou.', 'Afrikaanse verlede tyd: het ... ge-.', 'Engelse verlede tyd: dikwels -ed. Party werkwoorde verander heeltemal: go - went.']),
    B('Children everywhere say "goed" and "runned" at first. That is actually clever: your brain found the rule and applied it. The irregular ones just have to be met one by one.', 'Kinders oral sê eers "goed" en "runned". Dit is eintlik slim: jou brein het die reël gevind en dit toegepas. Die onreëlmatiges moet jy net een vir een leer ken.')),
  comprehension: E(
    B('Reading for meaning is being a detective: the text holds the evidence.', 'Lees met begrip is om \'n speurder te wees: die teks bevat die bewyse.'),
    B('The answer is hiding in the log like a clue at a crime scene. Sometimes it is written plainly. Sometimes you must put two clues together.', 'Die antwoord kruip in die logboek weg soos \'n leidraad op \'n misdaadtoneel. Soms staan dit duidelik daar. Soms moet jy twee leidrade bymekaarsit.'),
    B(['Read the question first.', 'Read the text and hunt for the key words.', 'Point to the sentence that proves your answer.', 'No sentence proves it? Then use clues: a wet coat means rain.'], ['Lees eers die vraag.', 'Lees die teks en soek die sleutelwoorde.', 'Wys na die sin wat jou antwoord bewys.', 'Geen sin bewys dit nie? Gebruik dan leidrade: \'n nat jas beteken reën.']),
    B('Working out something that is not written down is called inferring. Scientists, doctors and detectives all do it: evidence first, conclusion second.', 'Om iets uit te werk wat nie neergeskryf is nie, heet afleiding. Wetenskaplikes, dokters en speurders doen dit almal: eers bewyse, dan die gevolgtrekking.')),
  gravity: E(
    B('Gravity is a pull between all things that have mass. Big things like Earth pull hard.', 'Swaartekrag is \'n trekkrag tussen alle dinge wat massa het. Groot dinge soos die Aarde trek hard.'),
    B('Earth is like a giant invisible magnet for everything - not just metal. Let go of a ball and Earth pulls it down. The ball pulls Earth too, but Earth is far too big to notice.', 'Die Aarde is soos \'n reuse onsigbare magneet vir alles - nie net metaal nie. Los \'n bal en die Aarde trek dit af. Die bal trek die Aarde ook, maar die Aarde is veels te groot om dit te voel.'),
    B(['Everything with mass pulls on everything else.', 'More mass means a stronger pull.', 'Further away means a weaker pull.', 'The Moon is smaller than Earth, so you would weigh less there.'], ['Alles met massa trek aan alles anders.', 'Meer massa beteken \'n sterker trekkrag.', 'Verder weg beteken \'n swakker trekkrag.', 'Die Maan is kleiner as die Aarde, dus sal jy daar minder weeg.']),
    B('Einstein found a deeper picture: mass bends space itself, like a bowling ball on a trampoline. Planets roll around the dip the Sun makes. Nobody yet fully knows WHY mass does this - it is still an open question.', 'Einstein het \'n dieper prentjie gevind: massa buig die ruimte self, soos \'n rolbal op \'n trampolien. Planete rol om die duik wat die Son maak. Niemand weet nog presies HOEKOM massa dit doen nie - dit is steeds \'n oop vraag.')),
  living: E(
    B('Living things grow, need food and water, and can make more of themselves.', 'Lewende dinge groei, het kos en water nodig, en kan meer van hulself maak.'),
    B('A robot moves and talks, but it never grows and never has baby robots. A tree stands dead still - yet it grows, drinks and makes seeds. The tree is the living one.', '\'n Robot beweeg en praat, maar dit groei nooit en kry nooit babarobotjies nie. \'n Boom staan doodstil - tog groei dit, drink dit en maak dit saadjies. Die boom is die lewende een.'),
    B(['Does it grow by itself?', 'Does it need food, water or air?', 'Can it make more of its own kind?', 'Yes to all three: it is alive.'], ['Groei dit vanself?', 'Het dit kos, water of lug nodig?', 'Kan dit meer van sy eie soort maak?', 'Ja vir al drie: dit lewe.']),
    B('Scientists still argue about edge cases. Is a virus alive? It can copy itself, but only inside another living cell. Good questions do not always have tidy answers.', 'Wetenskaplikes stry steeds oor grensgevalle. Lewe \'n virus? Dit kan homself kopieer, maar net binne \'n ander lewende sel. Goeie vrae het nie altyd netjiese antwoorde nie.')),
  states: E(
    B('Matter comes as a solid, a liquid or a gas - and can change between them.', 'Materie kom voor as \'n vaste stof, \'n vloeistof of \'n gas - en kan tussen hulle verander.'),
    B('Think of tiny particles as dancers. In a solid they hold hands and wiggle on the spot. In a liquid they slide past each other. In a gas they zoom around the whole room.', 'Dink aan klein deeltjies as dansers. In \'n vaste stof hou hulle hande vas en wikkel op een plek. In \'n vloeistof gly hulle by mekaar verby. In \'n gas zoem hulle deur die hele kamer.'),
    B(['Solid: keeps its shape.', 'Liquid: takes the shape of its container.', 'Gas: spreads out to fill all the space.', 'Heat makes particles move more; cooling slows them down.'], ['Vaste stof: hou sy vorm.', 'Vloeistof: neem die vorm van sy houer aan.', 'Gas: sprei uit om al die ruimte te vul.', 'Hitte laat deeltjies meer beweeg; afkoeling maak hulle stadiger.']),
    B('When a puddle dries the water has not vanished. It became water vapour - a gas mixed into the air. Later it can cool into clouds and rain.', 'Wanneer \'n plassie opdroog, het die water nie verdwyn nie. Dit het waterdamp geword - \'n gas wat in die lug gemeng is. Later kan dit afkoel tot wolke en reën.')),
  space: E(
    B('We live on a spinning planet that travels around a star called the Sun.', 'Ons woon op \'n draaiende planeet wat om \'n ster, die Son, beweeg.'),
    B('Stand under a lamp and turn around slowly. When your face is towards the lamp it is day on your nose. Turn away and it is night. The lamp never moved - you did.', 'Staan onder \'n lamp en draai stadig om. Wanneer jou gesig na die lamp wys, is dit dag op jou neus. Draai weg en dit is nag. Die lamp het nooit beweeg nie - jy het.'),
    B(['The Earth spins once every day: that makes day and night.', 'The Earth travels around the Sun once a year.', 'The Moon travels around the Earth about once a month.', 'The Moon shines by bouncing sunlight to us.'], ['Die Aarde draai een keer per dag: dit maak dag en nag.', 'Die Aarde beweeg een keer per jaar om die Son.', 'Die Maan beweeg omtrent een keer per maand om die Aarde.', 'Die Maan skyn deur sonlig na ons te weerkaats.']),
    B('The Sun is a star like the ones at night, just far closer. Its light takes about 8 minutes to reach us - so you see the Sun as it was 8 minutes ago.', 'Die Son is \'n ster soos dié in die nag, net baie nader. Sy lig neem omtrent 8 minute om ons te bereik - jy sien dus die Son soos dit 8 minute gelede was.')),
  method: E(
    B('A fair test changes only one thing, so you know what caused the result.', '\'n Regverdige toets verander net een ding, sodat jy weet wat die uitslag veroorsaak het.'),
    B('Racing two paper planes? If you throw one hard and one softly, you learn nothing about the planes. Same throw, same place - only the plane is different.', 'Jaag jy twee papiervliegtuie? As jy een hard en een sag gooi, leer jy niks oor die vliegtuie nie. Selfde gooi, selfde plek - net die vliegtuig verskil.'),
    B(['Ask a question you can test.', 'Make a smart guess (a hypothesis).', 'Change one thing. Keep everything else the same.', 'Look at what happened. Was your guess right? Test again.'], ['Vra \'n vraag wat jy kan toets.', 'Maak \'n slim raaiskoot (\'n hipotese).', 'Verander een ding. Hou alles anders dieselfde.', 'Kyk wat gebeur het. Was jou raaiskoot reg? Toets weer.']),
    B('Being wrong is useful in science. A guess that turns out wrong still teaches you something true about the world.', 'Om verkeerd te wees is nuttig in die wetenskap. \'n Raaiskoot wat verkeerd uitdraai, leer jou steeds iets waars oor die wêreld.')),
  coding: E(
    B('A program is a list of exact steps that a computer follows in order.', '\'n Program is \'n lys presiese stappe wat \'n rekenaar in volgorde volg.'),
    B('A rover is very obedient and not at all clever. It does exactly what you say, in exactly the order you say it. If it crashes, the instructions were wrong - not the rover.', '\'n Verkenner is baie gehoorsaam en glad nie slim nie. Dit doen presies wat jy sê, in presies die volgorde wat jy dit sê. As dit bots, was die instruksies verkeerd - nie die verkenner nie.'),
    B(['Plan the path with your finger.', 'Add one block for each step.', 'Run it and watch.', 'If it goes wrong, find the first wrong step and fix just that one.'], ['Beplan die pad met jou vinger.', 'Voeg een blok by vir elke stap.', 'Laat dit loop en kyk.', 'As dit verkeerd gaan, soek die eerste verkeerde stap en maak net daardie een reg.']),
    B('A loop tells the computer to repeat steps. "Repeat 4 times: forward" is shorter than writing forward four times - and it works just as well for 4 000 times.', '\'n Lus sê vir die rekenaar om stappe te herhaal. "Herhaal 4 keer: vorentoe" is korter as om vorentoe vier keer te skryf - en dit werk net so goed vir 4 000 keer.')),
  evidence: E(
    B('A fact can be checked. An opinion is what someone thinks or feels.', '\'n Feit kan getoets word. \'n Mening is wat iemand dink of voel.'),
    B('"This rock weighs 2 kg" - put it on a scale and check. "This rock is beautiful" - no scale can settle that. One is a fact, the other an opinion.', '"Hierdie klip weeg 2 kg" - sit dit op \'n skaal en kyk. "Hierdie klip is pragtig" - geen skaal kan dit besleg nie. Die een is \'n feit, die ander \'n mening.'),
    B(['Ask: how do we know?', 'Ask: could I check it?', 'Ask: is there another explanation?', 'Better evidence? Then change your mind - that is smart, not weak.'], ['Vra: hoe weet ons?', 'Vra: kan ek dit toets?', 'Vra: is daar \'n ander verklaring?', 'Beter bewyse? Verander dan van plan - dit is slim, nie swak nie.']),
    B('Even things everyone "knew" have been overturned by evidence. People once believed the Sun went around the Earth. Careful observation showed otherwise.', 'Selfs dinge wat almal "geweet" het, is al deur bewyse omvergegooi. Mense het eens geglo die Son beweeg om die Aarde. Noukeurige waarneming het anders gewys.')),
  money: E(
    B('Money lets us swap things fairly: R1 is the same as 100 cents.', 'Geld laat ons dinge regverdig ruil: R1 is dieselfde as 100 sent.'),
    B('Coins are like place value you can hold. Ten 10c coins make R1, just as ten ones make a ten.', 'Munte is soos plekwaarde wat jy kan vashou. Tien 10c-munte maak R1, net soos tien ene \'n tien maak.'),
    B(['Sort the coins from biggest to smallest.', 'Count on from the biggest.', 'For change: count up from the price to what you paid.'], ['Sorteer die munte van groot na klein.', 'Tel verder van die grootste af.', 'Vir kleingeld: tel op van die prys tot by wat jy betaal het.']),
    B('Money you spend on one thing cannot be spent on another. Choosing what to give up is called a trade-off - the heart of economics.', 'Geld wat jy aan een ding spandeer, kan nie aan iets anders spandeer word nie. Om te kies wat jy prysgee, heet \'n afruiling - die hart van ekonomie.')),
  shapes: E(
    B('Shapes are named by their sides and corners.', 'Vorms kry hul name volgens hul sye en hoeke.'),
    B('Shape names are counting words in disguise. Tri means three: triangle. Hex means six: hexagon. In Afrikaans it is even clearer: driehoek, seshoek!', 'Vormname is eintlik telwoorde. In Afrikaans sien jy dit maklik: driehoek, vierkant, vyfhoek, seshoek. In Engels beteken "tri" drie: triangle.'),
    B(['Count the straight sides.', 'Count the corners.', 'Are the sides all equal?', 'Flat shapes are 2-D. Solid ones you can hold are 3-D.'], ['Tel die reguit sye.', 'Tel die hoeke.', 'Is die sye almal ewe lank?', 'Plat vorms is 2-D. Soliede vorms wat jy kan vashou is 3-D.']),
    B('Triangles are the strongest shape for building: they cannot be pushed out of shape. Look for them in bridges, cranes and roof frames.', 'Driehoeke is die sterkste vorm om mee te bou: jy kan hulle nie uit vorm druk nie. Soek hulle in brûe, hyskrane en dakrame.')),
  maps: E(
    B('A map is a picture of a place from above, made smaller.', '\'n Kaart is \'n prent van \'n plek van bo af, kleiner gemaak.'),
    B('Imagine a drone hovering high over your house, looking straight down. What it sees - roofs, roads, trees as shapes - is a map.', 'Stel jou voor \'n hommeltuig hang hoog bo jou huis en kyk reguit af. Wat dit sien - dakke, paaie, bome as vorms - is \'n kaart.'),
    B(['Find North: it is usually at the top.', 'Read the key: it tells you what the symbols mean.', 'Use the scale to work out real distances.', 'East is where the Sun rises; West is where it sets.'], ['Soek Noord: dit is gewoonlik bo.', 'Lees die sleutel: dit sê wat die simbole beteken.', 'Gebruik die skaal om regte afstande uit te werk.', 'Oos is waar die Son opkom; Wes is waar dit ondergaan.']),
    B('Every flat map of the round Earth stretches something. On many world maps Africa looks smaller than it is - it is really big enough to hold the USA, China and India together.', 'Elke plat kaart van die ronde Aarde rek iets uit. Op baie wêreldkaarte lyk Afrika kleiner as wat dit is - dit is eintlik groot genoeg om die VSA, China en Indië saam te hou.')),
  eco: E(
    B('A food chain shows who eats whom, and how energy passes along.', '\'n Voedselketting wys wie eet wie, en hoe energie aangegee word.'),
    B('Energy is like a parcel passed down a line. The Sun hands it to the grass, the grass hands it to the zebra, the zebra hands it to the lion. Break one link and everyone after it goes hungry.', 'Energie is soos \'n pakkie wat in \'n ry aangegee word. Die Son gee dit vir die gras, die gras gee dit vir die sebra, die sebra gee dit vir die leeu. Breek een skakel en almal daarna ly honger.'),
    B(['Start with a plant: it makes food from sunlight.', 'Next comes a plant-eater.', 'Then a meat-eater.', 'The arrow points to the one that gets the energy.'], ['Begin by \'n plant: dit maak kos uit sonlig.', 'Volgende kom \'n planteter.', 'Dan \'n vleiseter.', 'Die pyl wys na die een wat die energie kry.']),
    B('Real nature is a food WEB, not a chain: most animals eat several things. That makes it sturdier - but pull out enough threads and the whole web can collapse.', 'Die regte natuur is \'n voedselWEB, nie \'n ketting nie: die meeste diere eet verskeie dinge. Dit maak dit stewiger - maar trek genoeg drade uit en die hele web kan ineenstort.')),
  circuits: E(
    B('Electricity only flows when it has a complete loop to travel around.', 'Elektrisiteit vloei net wanneer daar \'n volledige lus is om deur te beweeg.'),
    B('A circuit is like a race track for tiny runners. The battery is the starting gun. If there is a gap in the track - an open switch - every runner stops at once.', '\'n Stroombaan is soos \'n renbaan vir klein hardlopers. Die battery is die wegspringskoot. As daar \'n gaping in die baan is - \'n oop skakelaar - stop elke hardloper dadelik.'),
    B(['You need a source: a battery.', 'You need a path: wires that conduct.', 'You need something to power: a bulb or motor.', 'Close the loop and it works. Open it and it stops.'], ['Jy het \'n bron nodig: \'n battery.', 'Jy het \'n pad nodig: drade wat gelei.', 'Jy het iets nodig om aan te dryf: \'n gloeilamp of motor.', 'Maak die lus toe en dit werk. Maak dit oop en dit stop.']),
    B('The runners are electrons - far too small to see. Metals conduct because some of their electrons are free to move; in plastic they are held tight, so plastic insulates.', 'Die hardlopers is elektrone - veels te klein om te sien. Metale gelei omdat party van hul elektrone vry is om te beweeg; in plastiek word hulle styf vasgehou, dus isoleer plastiek.')),
  history: E(
    B('History is working out what happened in the past by using evidence.', 'Geskiedenis is om met bewyse uit te werk wat in die verlede gebeur het.'),
    B('A historian is a detective who arrives long after everyone has gone home. The clues are objects, photos, letters and stories - and the clues do not always agree.', '\'n Historikus is \'n speurder wat opdaag lank nadat almal huis toe is. Die leidrade is voorwerpe, foto\'s, briewe en stories - en die leidrade stem nie altyd ooreen nie.'),
    B(['Ask: what is the source? Who made it, and when?', 'Find a second source and compare.', 'Put events in order on a timeline.', 'Ask whose story is missing.'], ['Vra: wat is die bron? Wie het dit gemaak, en wanneer?', 'Soek \'n tweede bron en vergelyk.', 'Sit gebeure in volgorde op \'n tydlyn.', 'Vra wie se storie ontbreek.']),
    B('The same event can look very different depending on who tells it. Good history listens to many voices before deciding what most likely happened.', 'Dieselfde gebeurtenis kan baie anders lyk na gelang van wie dit vertel. Goeie geskiedenis luister na baie stemme voordat dit besluit wat heel waarskynlik gebeur het.')),
  ai: E(
    B('A computer follows instructions exactly; an AI learns patterns from huge numbers of examples.', '\'n Rekenaar volg instruksies presies; \'n KI leer patrone uit enorme hoeveelhede voorbeelde.'),
    B('Imagine learning what a dog is without anyone explaining - just by seeing a million photos labelled "dog" or "not dog". That is roughly how an AI learns. It gets very good at guessing, without ever having patted one.', 'Stel jou voor jy leer wat \'n hond is sonder dat iemand dit verduidelik - net deur \'n miljoen foto\'s te sien wat as "hond" of "nie hond nie" gemerk is. Dis min of meer hoe \'n KI leer. Dit raak baie goed met raai, sonder om ooit een te vryf.'),
    B(['People collect lots of examples.', 'The AI looks for patterns in them.', 'It uses the patterns to make a best guess on something new.', 'People check the guesses, because some are wrong.'], ['Mense versamel baie voorbeelde.', 'Die KI soek patrone daarin.', 'Dit gebruik die patrone om \'n beste raaiskoot oor iets nuuts te maak.', 'Mense gaan die raaiskote na, want party is verkeerd.']),
    B('I, Vonk, am partly built this way too. I can be wrong, I am not alive, and I do not know things the way you do. Checking what I say is good thinking, not rudeness.', 'Ek, Vonk, is ook deels so gebou. Ek kan verkeerd wees, ek lewe nie, en ek weet nie dinge soos jy nie. Om na te gaan wat ek sê is goeie denke, nie onbeskof nie.')),
  cause: E(
    B('A cause makes something happen; the effect is what happens.', '\'n Oorsaak laat iets gebeur; die gevolg is wat gebeur.'),
    B('Push the first domino: that is the cause. The last one falling is the effect. But be careful - two things happening together does not mean one pushed the other.', 'Stoot die eerste domino: dit is die oorsaak. Die laaste een wat val, is die gevolg. Maar wees versigtig - twee dinge wat saam gebeur, beteken nie die een het die ander gestoot nie.'),
    B(['Ask: what happened? (the effect)', 'Ask: what made it happen? (the cause)', 'Check: could something else have caused both?', 'Test it: change only the cause and watch the effect.'], ['Vra: wat het gebeur? (die gevolg)', 'Vra: wat het dit laat gebeur? (die oorsaak)', 'Kyk: kon iets anders albei veroorsaak het?', 'Toets dit: verander net die oorsaak en kyk na die gevolg.']),
    B('In a system, effects loop back and become causes. A thermostat, a food web and even traffic work this way - which is why fixing one part can surprise you somewhere else.', 'In \'n stelsel loop gevolge terug en word oorsake. \'n Termostaat, \'n voedselweb en selfs verkeer werk so - daarom kan dit jou elders verras as jy een deel regmaak.')),
};

const MAP = [
  [/^tech\.ai/, 'ai'], [/think\.cause/, 'cause'], [/sci\.eco/, 'eco'], [/sci\.energy/, 'circuits'], [/^hist\./, 'history'], [/^geo\./, 'maps'], [/^m\.(dec|round)/, 'placevalue'],
  [/^m\.pv/, 'placevalue'], [/^m\.(add|count)/, 'addition'], [/^m\.sub/, 'subtraction'], [/^m\.(skip|patterns)/, 'skip'],
  [/^m\.(groups|repadd|mult)/, 'multiplication'], [/^m\.(arrays|area)/, 'arrays'], [/^m\.div/, 'division'], [/^m\.frac/, 'fractions'],
  [/^m\.(time|cal)/, 'time'], [/^(m\.money|fin\.)/, 'money'], [/^m\.shapes/, 'shapes'],
  [/\.bd$/, 'bd'], [/\.(cvc|digraph|kort|lank|diftong|spell|spel)$/, 'blending'], [/magice/, 'magice'],
  [/af\.sinorde/, 'v2'], [/(sentorder|punct|punkt|nounverb)/, 'sentence'], [/ontken/, 'ontken'], [/(pronoun|vnw)/, 'pronoun'], [/(prep|voors)/, 'prep'],
  [/(plural|meervoud)/, 'plural'], [/(tense|verlede)/, 'tense'], [/(comp|infer|begrip)/, 'comprehension'],
  [/sci\.forces/, 'gravity'], [/sci\.living/, 'living'], [/sci\.states/, 'states'], [/sci\.space/, 'space'], [/sci\.method/, 'method'],
  [/^tech\./, 'coding'], [/^(think|logic)\./, 'evidence'],
];

export function conceptFor(skillId) {
  for (const [re, c] of MAP) if (re.test(skillId)) return c;
  return null;
}

// Representation ladder, concrete -> abstract.
export const MODES = ['one', 'analogy', 'visual', 'steps', 'example', 'play', 'deeper'];

/** Pick the next way to explain that has NOT been tried yet for this skill. */
export function nextMode(tried = [], prefer) {
  if (prefer && MODES.includes(prefer)) return prefer;
  return MODES.find((m) => !tried.includes(m)) || 'analogy';
}

/**
 * Build an explanation. Returns { mode, text | steps | action } where action tells the
 * client to play a video ('visual'), show a worked example ('example') or start a mini-game ('play').
 */
export function explain(skillId, lang = 'en', mode = 'one') {
  const c = CONCEPTS[conceptFor(skillId)];
  const name = SKILL_BY_ID[skillId]?.name[lang] || skillId;
  if (mode === 'visual' || mode === 'example' || mode === 'play') return { mode, skill: skillId, action: mode, title: name };
  if (!c) return { mode: 'one', skill: skillId, title: name, text: lang === 'af' ? `Kom ons kyk saam na "${name}". Probeer \'n voorbeeld, en vra my enigiets wat nie sin maak nie.` : `Let us look at "${name}" together. Try an example, and ask me about anything that does not make sense.`, generic: true };
  if (mode === 'steps') return { mode, skill: skillId, title: name, steps: c.steps[lang] || c.steps.en };
  const part = c[mode] || c.one;
  return { mode, skill: skillId, title: name, text: part[lang] || part.en };
}
