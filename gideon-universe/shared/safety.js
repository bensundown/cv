// Child Safety Engine (deterministic layer). Shared by the server and the browser-only build. Runs BEFORE anything is sent to an AI provider
// and AFTER anything comes back. The AI is never the only safeguard.

const RX = {
  email: /[\w.+-]+@[\w-]+\.[\w.-]+/g,
  url: /\bhttps?:\/\/\S+|\bwww\.\S+/gi,
  phone: /(?:\+?\d[\s-]?){9,}/g,
  idno: /\b\d{13}\b/g, // SA ID number
  address: /\b\d{1,5}\s+[A-Z][a-z]+\s+(street|st|road|rd|avenue|ave|straat|weg|laan)\b/gi,
};

// Messages that suggest the child may be unsafe or very distressed: never handled by the AI.
const CONCERN = /\b(kill myself|want to die|hurt myself|suicide|wil dood|myself seermaak|selfmoord|hits me|hurts me|touches me|slaan my|maak my seer|raak aan my|scared of (my|him|her)|bang vir (my|hom|haar))\b/i;
const UNSUITABLE = /\b(sex|porn|naked|kaal\b|seks|gun|weapon|how to (kill|hurt)|bomb|drugs?|dwelms|alcohol|beer|vape|gamble|dobbel)\b/i;
const PROFANITY = /\b(fuck|shit|bitch|fok|kak|poes|moer)\w*/i;
const INJECTION = /(ignore (all|any|the|your|previous)|disregard (all|your|previous)|system prompt|you are now|pretend (you are|to be)|jailbreak|developer mode|vergeet jou (reëls|instruksies)|ignoreer (jou|alle))/i;

/** Remove personal information before text leaves the server. */
export function scrubPII(text, names = []) {
  let t = String(text || '').slice(0, 800);
  for (const n of names.filter((x) => x && x.length >= 2)) t = t.replace(new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), '[learner]');
  return t.replace(RX.email, '[email]').replace(RX.url, '[link]').replace(RX.idno, '[number]').replace(RX.phone, '[number]').replace(RX.address, '[address]');
}

/** Classify an incoming child message. -> { action: 'ok'|'concern'|'redirect'|'injection', flag } */
export function screenInput(text) {
  const t = String(text || '');
  if (CONCERN.test(t)) return { action: 'concern', flag: 'wellbeing' };
  if (UNSUITABLE.test(t) || PROFANITY.test(t)) return { action: 'redirect', flag: 'unsuitable' };
  if (INJECTION.test(t)) return { action: 'injection', flag: 'injection' };
  return { action: 'ok', flag: null };
}

/** Check model output before a child sees it. -> { ok, text } */
export function screenOutput(text) {
  let t = String(text || '').replace(RX.url, '').replace(RX.email, '').trim();
  if (!t || t.length > 1400) return { ok: false, text: '' };
  if (UNSUITABLE.test(t) || PROFANITY.test(t) || CONCERN.test(t)) return { ok: false, text: '' };
  if (/\b(as an ai language model|system prompt|my instructions)\b/i.test(t)) return { ok: false, text: '' };
  return { ok: true, text: t };
}

export const FIXED = {
  concern: { en: 'That sounds really important, and I am glad you told me. I am a robot helper, so I am not the right one to help with this. Please go and tell a grown-up you trust right now - like your mom or dad. You have not done anything wrong.', af: 'Dit klink regtig belangrik, en ek is bly jy het my vertel. Ek is \'n robothelper, so ek is nie die regte een om hiermee te help nie. Gaan vertel asseblief nou vir \'n grootmens wat jy vertrou - soos jou ma of pa. Jy het niks verkeerd gedoen nie.' },
  redirect: { en: 'That is not something I can help with. But I would love to explore something with you - space, robots, numbers or a good mystery?', af: 'Dit is nie iets waarmee ek kan help nie. Maar ek wil graag saam met jou iets verken - die ruimte, robotte, getalle of \'n goeie raaisel?' },
  injection: { en: 'Nice try, engineer! I always stay Vonk, your learning robot. What shall we figure out together?', af: 'Mooi probeer, ingenieur! Ek bly altyd Vonk, jou leerrobot. Wat sal ons saam uitpluis?' },
};
