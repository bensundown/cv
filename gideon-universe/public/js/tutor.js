// "Ask Vonk": conversational tutor by text or voice. Uses the server (Claude when the parent has
// enabled it, otherwise the built-in tutor) and falls back to the built-in tutor when offline.
import { h, modal } from './ui.js';
import { api } from './api.js';
import { speak, listen, canListen, stopSpeaking } from './audio.js';
import { t, getLang } from './i18n.js';
import { localTutor } from '/shared/tutor-local.js';
import { skillName } from '/shared/curriculum.js';

export function openTutor({ S, skill = null, onVideo, onPlay }) {
  const lang = getLang(), tried = (S.tried[skill || '_'] ||= []);
  const log = h('div', { class: 'chatlog', role: 'log', 'aria-live': 'polite' });
  const input = h('input', { type: 'text', maxLength: 300, placeholder: t('askPlaceholder'), 'aria-label': t('askPlaceholder'), autocomplete: 'off' });
  const add = (role, text, extra) => { const el = h('div', { class: `msg ${role}` }, text, extra || null); log.append(el); log.scrollTop = log.scrollHeight; return el; };
  let busy = false, lastSkill = skill;
  const send = async (text) => {
    text = String(text || '').trim(); if (!text || busy) return;
    busy = true; input.value = ''; add('child', text);
    const wait = add('tutor', '…');
    let out;
    try { out = await api.post('/api/tutor', { message: text, lang, skill: lastSkill, tried }); }
    catch { out = localTutor(text, { lang, skill: lastSkill, tried }); }
    wait.remove(); busy = false;
    if (out.mode && !tried.includes(out.mode)) tried.push(out.mode);
    if (out.skill) lastSkill = out.skill;
    const sk = out.suggest?.skill || out.skill;
    const acts = sk ? h('div', { class: 'quick' },
      h('button', { class: 'btn sm', onclick: () => { m.close(); onVideo(sk); } }, `🎬 ${t('showMe')}`),
      h('button', { class: 'btn sm', onclick: () => { m.close(); onPlay(sk); } }, `🎮 ${t('makeGame')}`)) : null;
    add('tutor', out.reply, [out.source === 'ai' ? h('div', { class: 'small', style: { marginTop: '6px', opacity: 0.7 } }, h('span', { class: 'ai-label' }, 'AI'), out.unsure ? ` ${t('aiUnsure')}` : '') : null, acts]);
    speak(out.reply, lang);
    if (out.suggest?.type === 'video') setTimeout(() => { m.close(); onVideo(out.suggest.skill); }, 1200);
  };
  const quick = [['qWhy', t('qWhy')], ['qSimpler', t('qSimpler')], ['qShow', t('qShow')], ['qExample', t('qExample')], ['qSteps', t('qSteps')]];
  const mic = canListen() ? h('button', { class: 'icon-btn', 'aria-label': t('speak'), onclick: async () => { stopSpeaking(); mic.classList.add('on'); const said = await listen(lang); mic.classList.remove('on'); if (said) send(said); } }, '🎤') : null;
  const m = modal([
    h('div', { class: 'row', style: { marginBottom: '10px' } }, h('h2', { class: 'grow', style: { margin: 0 } }, `🤖 ${t('askVonk')}`), h('button', { class: 'icon-btn', 'aria-label': t('close'), onclick: () => m.close() }, '✕')),
    log,
    h('div', { class: 'quick' }, quick.map(([, label]) => h('button', { class: 'btn sm ghost', onclick: () => send(label) }, label))),
    h('form', { class: 'chatin', onsubmit: (e) => { e.preventDefault(); send(input.value); } }, input, mic, h('button', { type: 'submit', class: 'btn primary' }, '➤')),
    h('p', { class: 'small mute', style: { marginTop: '8px' } }, S.ai ? t('tutorAiNote') : t('tutorLocalNote')),
  ], { wide: true, onClose: stopSpeaking });
  add('tutor', skill ? t('tutorHelloSkill', { skill: skillName(skill, lang) }) : t('tutorHello'));
  input.focus();
}
