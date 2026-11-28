// Tiny DOM helpers (no framework, no innerHTML with untrusted text).
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // only ever used with our own SVG strings
    else if (k === 'text') el.textContent = v;
    else if (k in el && k !== 'list') { try { el[k] = v; } catch { el.setAttribute(k, v); } }
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
/** Append children, skipping null/false (Element.append would print "null"). */
export const add = (el, ...kids) => { for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k))); return el; };
export const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
export const $ = (sel, root = document) => root.querySelector(sel);

let toastTimer;
export function toast(text, ms = 2600) {
  const el = $('#toast'); el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/** Modal sheet. Returns { el, close }. `dismiss:false` forces a button choice. */
export function modal(content, { wide = false, dismiss = true, onClose } = {}) {
  const root = $('#modal-root');
  const sheet = h('div', { class: `sheet pop${wide ? ' wide' : ''}`, role: 'dialog', 'aria-modal': 'true' }, content);
  const wrap = h('div', { class: 'modal' }, sheet);
  const close = () => { wrap.remove(); document.removeEventListener('keydown', key); onClose?.(); };
  const key = (e) => { if (e.key === 'Escape' && dismiss) close(); };
  if (dismiss) wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  document.addEventListener('keydown', key);
  root.append(wrap);
  (sheet.querySelector('button, input, [tabindex]') || sheet).focus?.();
  return { el: sheet, close };
}
export const closeAllModals = () => clear($('#modal-root'));
