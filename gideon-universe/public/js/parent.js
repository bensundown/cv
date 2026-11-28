// Parent / educator dashboard. Evidence first: every estimate shows what it is based on,
// every AI suggestion can be overridden, and all data can be exported or deleted here.
import { h, add, clear, modal, toast } from './ui.js';
import { api, STANDALONE } from './api.js';
import { playVideo } from './video.js';
import { hasAfrikaansVoice } from './audio.js';
import { SKILLS, SKILL_BY_ID, SUBJECTS, CURRICULUM_VERSION } from '/shared/curriculum.js';
import { skillState, status, confidence, retention } from '/shared/model.js';
import { WORLDS } from '/shared/planner.js';

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);
const date = (ts) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const dt = (ts) => new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const name = (id) => SKILL_BY_ID[id]?.name.en || id;
const bar = (v, color = '#4cc9f0') => h('div', { class: 'bar', title: pct(v) }, h('i', { style: { width: `${Math.round(v * 100)}%`, background: color } }));
const pill = (s) => h('span', { class: `pill ${s}` }, s);
const tag = (s) => String(s).replace(/_/g, ' ');
const table = (heads, rows) => h('table', {}, h('thead', {}, h('tr', {}, heads.map((x) => h('th', {}, x)))), h('tbody', {}, rows.length ? rows.map((r) => h('tr', {}, r.map((c) => h('td', { class: typeof c === 'number' ? 'num' : '' }, c)))) : h('tr', {}, h('td', { colSpan: heads.length, class: 'mute' }, 'Nothing yet.'))));
function spark(hist) {
  if (!hist || hist.length < 2) return h('span', { class: 'mute small' }, '–');
  const w = 90, hh = 26, pts = hist.map(([, p], i) => `${(i / (hist.length - 1)) * w},${hh - p * hh}`).join(' ');
  return h('span', { html: `<svg width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" role="img" aria-label="mastery over time"><polyline points="${pts}" fill="none" stroke="#7ae582" stroke-width="2"/></svg>` });
}

export async function openParent({ reload }) {
  const first = STANDALONE && !(await api.get('/api/parent/status')).passwordSet;
  const pw = h('input', { type: 'password', class: 'input', autocomplete: 'current-password', 'aria-label': 'Parent password' });
  const err = h('div', { class: 'err' });
  const gate = modal(h('form', { onsubmit: async (e) => { e.preventDefault(); try { await api.post('/api/parent/unlock', { password: pw.value }); gate.close(); dashboard(reload); } catch (ex) { err.textContent = ex.message; } } },
    h('h2', {}, '🔒 Parent area'), h('p', { class: 'mute' }, first ? 'Choose a parent password (4+ characters). It keeps the reports and settings away from little fingers on this device.' : 'Enter the parent password. The area locks again after 20 minutes.'), pw, err,
    h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn ghost', onclick: () => gate.close() }, 'Cancel'), h('button', { type: 'submit', class: 'btn primary' }, first ? 'Set password' : 'Unlock'))));
  // already unlocked on this device? go straight in
  api.get('/api/parent/dashboard').then(() => { gate.close(); dashboard(reload); }).catch(() => pw.focus());
  if (STANDALONE) return;
}

// The hosted page frame cannot start downloads, so show the export as text to copy.
function showExport(data) {
  const ta = h('textarea', { class: 'input', readOnly: true, style: { height: '260px', fontFamily: 'monospace', fontSize: '12px', padding: '10px' } });
  ta.value = JSON.stringify(data, null, 1);
  const m2 = modal([h('h2', {}, 'All stored data (JSON)'), h('p', { class: 'mute' }, 'Copy this text and paste it into a file to keep it.'), ta, h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: async () => { try { await navigator.clipboard.writeText(ta.value); toast('Copied'); } catch { ta.focus(); ta.select(); toast('Press Ctrl/Cmd+C to copy'); } } }, 'Copy'), h('button', { class: 'btn', onclick: () => m2.close() }, 'Close'))], { wide: true });
}

async function dashboard(reload) {
  let D = await api.get('/api/parent/dashboard');
  let tab = 'overview';
  const body = h('div', {});
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const refresh = async () => { D = await api.get('/api/parent/dashboard'); draw(); };
  const act = async (fn, msg) => { try { await fn(); if (msg) toast(msg); await refresh(); } catch (e) { toast(e.message, 4500); } };
  const TABS = [['overview', 'Overview'], ['skills', 'Skill map'], ['insights', 'Insights & evidence'], ['plan', 'Plan'], ['materials', 'Materials & AI content'], ['privacy', 'Settings & privacy']];

  const m = modal(h('div', { class: 'parent' },
    h('div', { class: 'row', style: { marginBottom: '12px' } }, h('h2', { class: 'grow', style: { margin: 0 } }, `${D.learner.name} · learning report`),
      h('button', { class: 'btn sm ghost', onclick: async () => { await api.post('/api/parent/lock'); m.close(); reload(); } }, 'Lock & close')), tabs, body), { wide: true, dismiss: false });

  function draw() {
    add(clear(tabs), TABS.map(([id, label]) => h('button', { class: id === tab ? 'on' : '', role: 'tab', 'aria-selected': String(id === tab), onclick: () => { tab = id; draw(); } }, label)));
    clear(body).append(VIEW[tab]());
  }

  const VIEW = {
    overview() {
      const w = D.weekly, model = D.model, now = Date.now();
      const sts = SKILLS.map((s) => status(skillState(model, s.id)));
      const due = SKILLS.filter((s) => { const st = skillState(model, s.id); return ['secure', 'mastered'].includes(status(st)) && retention(st, now) < 0.6; }).length;
      const total = Object.values(model.skills).reduce((a, s) => a + s.n, 0);
      const subj = D.insights.subjects.map((s) => { const g = s.grade; return [SUBJECTS[s.subject].en, g.est == null ? h('span', { class: 'mute' }, 'not enough evidence') : `≈ Grade ${g.lo}–${g.hi}`, `${g.evidence} of ${s.rows.length} skills assessed`, bar(s.rows.filter((r) => ['secure', 'mastered'].includes(r.status)).length / s.rows.length, SUBJECTS[s.subject].color)]; });
      const base = D.baseline, improved = base ? Object.entries(D.current.skills).filter(([id, c]) => base.skills[id] && c.p - base.skills[id].p > 0.15).length : 0;
      return h('div', { class: 'stack' },
        total < 30 ? h('div', { class: 'note warn' }, `Early days: only ${total} answers so far. Estimates below are rough until there are at least 30–50 answers across several days.`) : null,
        h('div', { class: 'kpis' }, [['Active days (7d)', w.activeDays], ['Answers (7d)', w.attempts], ['Correct', pct(w.accuracy)], ['Solved without help', pct(w.independent)], ['Skills secure or mastered', sts.filter((s) => s === 'secure' || s === 'mastered').length], ['Due for a refresh', due]].map(([k, v]) => h('div', { class: 'kpi' }, h('b', {}, v), h('span', { class: 'small mute' }, k)))),
        h('h3', {}, 'Level by subject (compared with CAPS grade expectations)'), table(['Subject', 'Estimate', 'Evidence', 'Secure'], subj),
        h('p', { class: 'small mute' }, 'Grade estimates are ranges, not scores. They widen when little has been assessed, and describe demonstrated skills in this app only - not ability or potential.'),
        h('h3', {}, 'Strengths'), D.insights.strengths.length ? h('ul', {}, D.insights.strengths.map((s) => h('li', {}, h('b', {}, SUBJECTS[s.subject].en), `: ${s.text}. `, h('span', { class: 'mute' }, `(${s.evidence})`)))) : h('p', { class: 'mute' }, 'No clear above-grade strengths demonstrated yet.'),
        h('h3', {}, 'Needs support'), D.insights.needs.length ? h('ul', {}, D.insights.needs.slice(0, 8).map((n) => h('li', {}, h('b', {}, name(n.skill)), `: ${n.text}. `, h('span', { class: 'mute' }, `(${n.evidence})`)))) : h('p', { class: 'mute' }, 'Nothing flagged.'),
        h('h3', {}, 'Which activity formats seem to work'), table(['Format', 'Answers', 'Correct', 'Avg. time', '"Bored"', '"Too hard"'], D.insights.formats.map((f) => [f.type, f.n, pct(f.accuracy), `${f.avgSec}s`, f.bored, f.too_hard])),
        h('h3', {}, 'Progress since baseline'), base ? h('p', {}, `Baseline taken ${date(base.ts)} after the first 30 answers. Since then ${improved} skill(s) have risen by more than 15 points. `, h('span', { class: 'mute' }, 'This shows change inside the app; it is not proof of acceleration without outside assessment.')) : h('p', { class: 'mute' }, 'A baseline snapshot is taken automatically after the first 30 answers.'));
    },

    skills() {
      const now = Date.now();
      return h('div', {}, h('p', { class: 'small mute' }, `Curriculum knowledge base ${CURRICULUM_VERSION}. "Mastered" requires unaided success, success again after at least a day, and success in more than one activity format. Mastery % is the model's estimate; confidence shows how much evidence is behind it.`),
        Object.entries(SUBJECTS).map(([sid, sub]) => h('details', { open: sid === 'math' }, h('summary', {}, sub.en),
          table(['Skill', 'Gr', 'Status', 'Mastery', 'Confidence', 'Recall now', 'Tries', 'Trend', ''], SKILLS.filter((s) => s.subject === sid).map((s) => {
            const st = skillState(D.model, s.id), assigned = D.assignments.some((a) => a.skill === s.id && !a.done), blocked = D.settings.blocked.includes(s.id);
            return [h('span', { title: `CAPS: ${s.caps}\nNeeds: ${s.prereqs.map(name).join(', ') || 'nothing'}` }, s.name.en, st.inferred && !st.n ? h('span', { class: 'mute small' }, ' (inferred)') : null, st.parentSet ? h('span', { class: 'mute small' }, ' (set by parent)') : null), s.grade, pill(status(st)), st.n || st.inferred ? bar(st.p, sub.color) : '–', st.n ? pct(confidence(st)) : '–', st.n ? pct(retention(st, now)) : '–', st.n ? `${st.correct}/${st.n}${st.hints ? ` (${st.hints} hinted)` : ''}` : 0, spark(st.hist),
              h('div', { class: 'row', style: { gap: '4px' } },
                h('button', { class: 'btn sm ghost', title: 'Put this on the child\'s adventure list', onclick: () => act(() => api.post('/api/parent/assign', { skill: s.id, remove: assigned }), assigned ? 'Removed' : 'Assigned') }, assigned ? 'Unassign' : 'Assign'),
                h('button', { class: 'btn sm ghost', title: 'Tell the app this is already known', onclick: () => act(() => api.post('/api/parent/override', { skill: s.id, action: 'secure' }), 'Marked as known') }, 'Knows it'),
                h('button', { class: 'btn sm ghost', title: 'Forget what the app thinks about this skill', onclick: () => act(() => api.post('/api/parent/override', { skill: s.id, action: 'reset' }), 'Reset') }, 'Reset'),
                h('button', { class: 'btn sm ghost', title: 'Hide this topic from the child', onclick: () => act(() => api.post('/api/parent/settings', { blocked: blocked ? D.settings.blocked.filter((x) => x !== s.id) : [...D.settings.blocked, s.id] }), blocked ? 'Unblocked' : 'Blocked') }, blocked ? 'Unblock' : 'Block'))];
          })))));
    },

    insights() {
      const I = D.insights, sig = D.model.signals || {};
      const flagged = D.chat.filter((c) => c.flagged);
      return h('div', { class: 'stack' },
        flagged.some((c) => c.flagged === 'wellbeing') ? h('div', { class: 'note warn' }, h('b', {}, 'Please read: '), 'a message your child typed to the tutor matched a wellbeing phrase. The tutor did not discuss it and asked your child to speak to you. See the chat log under Settings & privacy.') : null,
        h('h3', {}, 'Repeated mistake patterns'), h('p', { class: 'small mute' }, 'A pattern is listed when the same kind of wrong answer was chosen at least twice. These are hypotheses about what the mistake means, not conclusions.'),
        table(['Skill', 'Pattern', 'Times'], I.misconceptions.map((x) => [name(x.skill), tag(x.tag), x.count])),
        h('h3', {}, 'Gap investigations'), h('p', { class: 'small mute' }, 'When a skill is missed twice, the app tests the skills underneath it, teaches the first weak one, then returns to check.'),
        I.investigations.length ? I.investigations.map((v) => h('details', {}, h('summary', {}, `${name(v.skill)} - ${v.stage === 'done' ? (v.resolved ? 'resolved' : 'not resolved - worth a look together') : `in progress (${v.stage})`}${v.gap ? ` · likely gap: ${name(v.gap)}` : ''}`), h('ul', {}, v.log.map((l) => h('li', {}, l.replace(/\b[a-z]+\.[a-z0-9]+\b/g, (id) => (SKILL_BY_ID[id] ? name(id) : id))))))) : h('p', { class: 'mute' }, 'None yet.'),
        h('h3', {}, 'What your child told the app'), table(['Signal', 'Times'], Object.entries(sig).map(([k, v]) => [tag(k), v])),
        h('h3', {}, 'Recent activity'), table(['When', 'Event', 'Detail'], D.events.slice(0, 25).map((e) => [dt(e.ts), tag(e.kind), e.data.skill || e.data.focus ? name(e.data.skill || e.data.focus) : e.data.kind ? tag(e.data.kind) : e.data.id || ''])),
        h('h3', {}, 'Last answers'), table(['When', 'Skill', 'Result', 'Hints', 'Time', 'Pattern', 'Why asked'], D.attempts.slice(-30).reverse().map((a) => [dt(a.ts), name(a.skill), a.correct ? '✓' : '✗', a.hints, `${Math.round((a.timeMs || 0) / 1000)}s`, a.tag ? tag(a.tag) : '', a.purpose || ''])));
    },

    plan() {
      const P = D.plans, pr = D.settings.priorities || {};
      const sel = h('select', { class: 'input', style: { maxWidth: '420px' } }, SKILLS.map((s) => h('option', { value: s.id }, `${SUBJECTS[s.subject].en}: ${s.name.en} (Gr ${s.grade})`)));
      const note = h('input', { class: 'input', placeholder: 'Optional note (e.g. "for Friday\'s co-op class")', style: { maxWidth: '420px' } });
      const why = { gap: 'filling a gap found by the app', assigned: 'assigned by you', review: 'spaced review - due before it fades', grow: 'in progress', new: 'new, prerequisites are in place', stretch: 'stretch beyond current level' };
      return h('div', { class: 'stack' },
        h('h3', {}, 'Today\'s adventure choices'), table(['World', 'Skill', 'Why'], P.today.map((a) => [WORLDS[a.world].en, name(a.skill), why[a.reason]])),
        h('h3', {}, 'This week\'s objectives'), table(['Subject', 'Skill', 'Aim'], P.week.flatMap((w) => w.goals.map((g) => [SUBJECTS[w.subject].en, name(g.skill), `reach "${g.target}"`]))),
        h('h3', {}, 'This month'), table(['Subject', 'Working towards'], P.month.map((mo) => [SUBJECTS[mo.subject].en, mo.aim.map(name).join(' · ') || 'all current skills secure - enrichment'])),
        h('h3', {}, 'Long-term roadmap'), Object.entries(P.roadmap).map(([sid, list]) => h('details', {}, h('summary', {}, SUBJECTS[sid].en), h('p', {}, list.map((x, i) => [i ? ' → ' : '', h('span', { class: `pill ${x.status}`, title: `Grade ${x.grade}${x.open ? '' : ' · locked until prerequisites are shown'}` }, name(x.skill))])))),
        h('h3', {}, 'Assign a topic'), h('div', { class: 'row' }, sel, note, h('button', { class: 'btn sm primary', onclick: () => act(() => api.post('/api/parent/assign', { skill: sel.value, note: note.value }), 'Assigned') }, 'Assign')),
        table(['Assigned', 'Note', 'Since', 'Done'], D.assignments.map((a) => [name(a.skill), a.note || '', date(a.created), a.done ? '✓' : h('button', { class: 'btn sm ghost', onclick: () => act(() => api.post('/api/parent/assign', { skill: a.skill, remove: true })) }, 'Remove')])),
        h('h3', {}, 'Subject priorities'), h('p', { class: 'small mute' }, '0 = pause this subject, 1 = normal, 2 = favour it. This re-ranks suggestions; your child can still explore anything.'),
        h('div', { class: 'kpis' }, Object.entries(SUBJECTS).map(([sid, s]) => h('label', { class: 'kpi' }, s.en, h('input', { type: 'range', min: 0, max: 2, step: 0.5, value: pr[sid] ?? 1, style: { width: '100%' }, onchange: (e) => act(() => api.post('/api/parent/settings', { priorities: { ...pr, [sid]: Number(e.target.value) } })) })))),
        h('h3', {}, 'Suggested off-screen activities'), D.offline.length ? h('ul', {}, D.offline.map((a) => h('li', {}, h('b', {}, a.title.en), ` (${a.mins} min${a.adult ? ', with an adult' : ''}) - needs: ${a.materials.en}`))) : h('p', { class: 'mute' }, 'Suggestions appear once there is some activity.'));
    },

    materials() {
      const file = h('input', { type: 'file', accept: '.pdf,.png,.jpg,.jpeg,.webp,.txt,image/*,application/pdf,text/plain' });
      const note = h('input', { class: 'input', placeholder: 'What is this? (e.g. "maths worksheet he found hard")' });
      const up = h('button', { class: 'btn sm primary', onclick: async () => {
        const f = file.files[0]; if (!f) return toast('Choose a file first');
        up.disabled = true; up.textContent = D.ai.available && D.settings.aiEnabled ? 'Uploading and analysing…' : 'Uploading…';
        const data = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.readAsDataURL(f); });
        await act(() => api.post('/api/parent/upload', { name: f.name, mime: f.type || 'text/plain', data, note: note.value }), 'Saved');
      } }, 'Upload');
      const sel = h('select', { class: 'input', style: { maxWidth: '380px' } }, SKILLS.map((s) => h('option', { value: s.id }, `${SUBJECTS[s.subject].en}: ${s.name.en}`)));
      const lang = h('select', { class: 'input', style: { maxWidth: '150px' } }, h('option', { value: 'af' }, 'Afrikaans'), h('option', { value: 'en' }, 'English'));
      const aiOn = D.ai.available && D.settings.aiEnabled;
      return h('div', { class: 'stack' },
        STANDALONE ? h('div', { class: 'note' }, 'Uploading worksheets and photos for analysis is part of the self-hosted version. In this browser-only version you can assign topics yourself under Plan.') : [
        h('h3', {}, 'Upload worksheets, written work, assessments or curriculum documents'),
        h('p', { class: 'small mute' }, aiOn ? 'Files are stored on this server. With AI on, the file is sent to Anthropic once for analysis; the suggestions come back here for you to accept or ignore. Only upload material you are allowed to use.' : 'Files are stored on this server for your records. AI analysis is off, so nothing is sent anywhere - you can assign topics yourself under Plan.'),
        h('div', { class: 'row' }, file, note, up),
        D.uploads.map((u) => h('details', { open: u.status === 'analysed' }, h('summary', {}, `${u.name} · ${date(u.ts)} · ${u.status.replace('_', ' ')}`),
          u.note ? h('p', { class: 'small mute' }, u.note) : null,
          u.analysis?.summary ? [h('p', {}, h('span', { class: 'ai-label' }, 'AI'), ` ${u.analysis.summary}`), table(['Skill', 'Suggests', 'Evidence in the material', 'Certainty', ''], (u.analysis.observations || []).map((o) => [name(o.skill), tag(o.direction), o.evidence, o.certainty, h('button', { class: 'btn sm ghost', onclick: () => act(() => api.post('/api/parent/assign', { skill: o.skill, note: `From upload: ${u.name}` }), 'Assigned') }, 'Assign')]))] : u.analysis?.error ? h('p', { class: 'mute' }, `Analysis failed: ${u.analysis.error}`) : null,
          h('button', { class: 'btn sm ghost', onclick: () => act(() => api.post('/api/parent/upload/delete', { id: u.id }), 'Deleted') }, 'Delete file')))],
        h('h3', {}, 'AI-written practice questions and explainer videos'),
        aiOn ? [h('p', { class: 'small mute' }, `New questions are checked automatically (structure, one right answer, child-safe wording) and then wait here for your approval${D.settings.aiAutoApprove ? ' - auto-approve is ON' : ''}. They are always labelled "AI" when your child sees them.`),
          h('div', { class: 'row' }, sel, lang, h('button', { class: 'btn sm primary', onclick: (e) => { e.target.disabled = true; e.target.textContent = 'Writing…'; act(() => api.post('/api/parent/generate', { skill: sel.value, lang: lang.value, n: 5 }), 'Questions ready for review'); } }, 'Write 5 questions'),
            h('button', { class: 'btn sm', onclick: (e) => { e.target.disabled = true; e.target.textContent = 'Writing…'; act(() => api.post('/api/parent/generate-video', { skill: sel.value, lang: lang.value }), 'Video storyboard ready for review'); } }, 'Write an explainer video'))] : h('p', { class: 'mute' }, D.ai.available ? 'AI features are switched off (Settings & privacy).' : 'No AI key is configured on this server, so only the built-in question generators are used.'),
        table(['Skill', 'Question or video', 'Answer / wrong options, or narration', 'Status', ''], D.aiContent.map((c) => [name(c.skill), c.kind === 'video' ? `🎬 ${c.payload.title} (${c.payload.seconds}s)` : c.payload.prompt,
          c.kind === 'video' ? h('span', {}, c.payload.scenes.map((sc) => sc.say).join(' / '), ' ', h('button', { class: 'btn sm ghost', onclick: () => playVideo(c.payload, { lang: c.lang }) }, 'Preview')) : h('span', {}, h('b', {}, c.payload.options?.[c.payload.answer]?.t), ' / ', c.payload.options?.filter((_, i) => i !== c.payload.answer).map((o) => o.t).join(' · ')), c.status,
          h('div', { class: 'row', style: { gap: '4px' } }, c.status !== 'approved' ? h('button', { class: 'btn sm go', onclick: () => act(() => api.post('/api/parent/content', { id: c.id, status: 'approved' })) }, 'Approve') : null, c.status !== 'rejected' ? h('button', { class: 'btn sm ghost', onclick: () => act(() => api.post('/api/parent/content', { id: c.id, status: 'rejected' })) }, 'Reject') : null)])));
    },

    privacy() {
      const s = D.settings;
      const toggle = (key, label, help) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!s[key], onchange: (e) => act(() => api.post('/api/parent/settings', { [key]: e.target.checked }), 'Saved') }), h('span', {}, h('b', {}, label), h('br'), h('span', { class: 'small mute' }, help)));
      const num = (key, label, min, max) => h('label', { class: 'f', style: { maxWidth: '300px' } }, label, h('input', { type: 'number', min, max, value: s[key], onchange: (e) => act(() => api.post('/api/parent/settings', { [key]: Number(e.target.value) }), 'Saved') }));
      const del = (scope, label, warn) => h('button', { class: 'btn sm ghost', onclick: () => {
        const p = h('input', { type: 'password', class: 'input', placeholder: 'Parent password' });
        const dm = modal([h('h2', {}, label), h('p', {}, warn), p, h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => dm.close() }, 'Cancel'), h('button', { class: 'btn', style: { background: '#ef476f' }, onclick: async () => { try { await api.post('/api/parent/delete', { scope, password: p.value }); dm.close(); toast('Deleted'); if (scope === 'account' || scope === 'progress') { try { localStorage.removeItem('gu.boot'); localStorage.removeItem('gu.queue.v1'); localStorage.removeItem('gu.today'); } catch { /* ignore */ } location.reload(); } else refresh(); } catch (e) { toast(e.message); } } }, 'Delete permanently'))]);
      } }, label);
      const cur = h('input', { type: 'password', class: 'input', placeholder: 'Current password', style: { maxWidth: '260px' } }), nxt = h('input', { type: 'password', class: 'input', placeholder: 'New password (10+ characters)', style: { maxWidth: '260px' } });
      return h('div', { class: 'stack' },
        STANDALONE ? h('div', { class: 'note' }, 'Browser-only version: everything is stored in this browser on this device, nowhere else. Clearing the browser\'s site data erases it. Use the self-hosted version for a permanent family setup.') : null,
        STANDALONE ? h('label', { class: 'f', style: { maxWidth: '300px' } }, 'Child\'s first name', h('input', { type: 'text', maxLength: 40, value: D.learner.name, onchange: (e) => act(() => api.post('/api/parent/settings', { learnerName: e.target.value }), 'Saved') })) : null,
        h('h3', {}, 'AI'), D.ai.available ? h('p', { class: 'small mute' }, `Connected model: ${D.ai.model}. Calls in the last 30 days: ${D.ai.usage.map((u) => `${u.purpose} ${u.calls} (${u.input || 0} in / ${u.output || 0} out tokens)`).join('; ') || 'none'}.`) : h('div', { class: 'note' }, 'No AI key is configured on this server. The tutor runs in built-in mode: it explains the topics in its library and says so when it does not know.'),
        toggle('aiEnabled', 'Allow the AI tutor and AI analysis', 'Sends your child\'s typed or spoken question, the current topic and a few skill levels to Anthropic. The name and other identifiers are removed before sending. Turning this on records your consent with today\'s date.'),
        toggle('aiAutoApprove', 'Auto-approve AI-written practice questions', 'Off (recommended): you review each question first.'),
        h('h3', {}, 'Sessions'), h('div', { class: 'row' }, num('sessionMinutes', 'Suggest a stopping point after (minutes)', 5, 120), num('missionLength', 'Questions per mission', 3, 12)),
        h('p', { class: 'small mute' }, 'The app never locks your child out or takes progress away. After the time above it simply suggests a break.'),
        h('h3', {}, 'Languages'), h('div', { class: 'row' }, h('label', { class: 'f' }, 'Home language', h('select', { onchange: (e) => act(() => api.post('/api/parent/settings', { homeLang: e.target.value }), 'Saved') }, ['af', 'en'].map((l) => h('option', { value: l, selected: s.homeLang === l }, l === 'af' ? 'Afrikaans' : 'English')))),
          h('label', { class: 'f' }, 'Language subjects taught', h('select', { onchange: (e) => act(() => api.post('/api/parent/settings', { langs: e.target.value.split(',') }), 'Saved') }, [['af,en', 'Afrikaans and English'], ['af', 'Afrikaans only'], ['en', 'English only']].map(([v, l]) => h('option', { value: v, selected: s.langs.slice().sort().join(',') === v }, l))))),
        hasAfrikaansVoice() ? null : h('div', { class: 'note warn' }, 'This device has no Afrikaans text-to-speech voice installed, so Afrikaans is read with a Dutch or default voice and will sound wrong. Install an Afrikaans voice in the device\'s language settings, or switch "Read aloud" off in the child settings.'),
        h('h3', {}, 'Data kept'), toggle('keepChat', 'Keep tutor conversations', 'So you can read them here. If off, conversations are not stored at all.'), h('div', { class: 'row' }, num('chatRetentionDays', 'Delete tutor chat after (days)', 1, 365), num('attemptRetentionDays', 'Delete answer history after (days)', 30, 3650)),
        h('p', { class: 'small mute' }, 'Stored: first name, optional birth year, answers and timings, the skill map, explicit signals ("too hard" etc.), tutor chat (if kept) and files you upload. Not collected: camera, emotion or biometric data, location, contacts, advertising identifiers. Voice input is transcribed by the browser\'s speech service and only the text reaches this server.'),
        h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: async () => { const data = await api.get('/api/parent/export'); if (STANDALONE) return showExport(data); const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), download: `universe-export-${new Date().toISOString().slice(0, 10)}.json` }); document.body.append(a); a.click(); a.remove(); } }, 'Download all data (JSON)'),
          del('chat', 'Delete tutor chat', 'All stored tutor conversations will be removed.'), del('uploads', 'Delete uploads', 'All uploaded files and their analyses will be removed.'), del('progress', 'Reset all progress', 'Answers, the skill map, chat and assignments will be erased. The account stays.'), del('account', 'Delete account and all data', 'Everything about this family is erased from this server. This cannot be undone.')),
        D.consent ? h('p', { class: 'small mute' }, `Consent recorded ${dt(D.consent.ts)} (version ${D.consent.version}): ${D.consent.items}`) : null,
        h('h3', {}, 'Tutor conversations'), D.chat.length ? h('div', { class: 'card', style: { maxHeight: '260px', overflowY: 'auto' } }, D.chat.map((c) => h('p', { class: 'small' }, h('b', {}, `${c.role === 'child' ? D.learner.name : `Vonk${c.source === 'ai' ? ' (AI)' : c.source === 'safety' ? ' (safety reply)' : ''}`}: `), c.text, c.flagged ? h('span', { class: 'pill emerging' }, ` flagged: ${c.flagged}`) : null))) : h('p', { class: 'mute' }, 'No conversations stored.'),
        h('h3', {}, 'Password'), h('div', { class: 'row' }, cur, nxt, h('button', { class: 'btn sm', onclick: () => act(() => api.post('/api/parent/password', { current: cur.value, next: nxt.value }), 'Password changed') }, 'Change')),
        h('div', { class: 'row' }, h('button', { class: 'btn sm ghost', onclick: async () => { await api.post('/api/logout'); try { localStorage.removeItem('gu.boot'); localStorage.removeItem('gu.queue.v1'); localStorage.removeItem('gu.today'); } catch { /* ignore */ } location.reload(); } }, 'Sign this device out')),
        h('p', { class: 'small mute' }, 'This app is a learning tool. It does not diagnose, assess development or replace professional advice.'));
    },
  };
  draw();
}
