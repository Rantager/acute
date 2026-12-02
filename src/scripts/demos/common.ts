// Utilidades compartidas por las interfaces de ejemplo de Servicios.
import { icon } from '../../lib/dm-icons';
export { icon };

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
export const mxn2 = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });
export const hhmm = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
export const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, reduceMotion() ? 0 : ms));

export const q = <T extends HTMLElement = HTMLElement>(root: ParentNode, sel: string) => root.querySelector<T>(sel)!;
export const qa = <T extends HTMLElement = HTMLElement>(root: ParentNode, sel: string) => Array.from(root.querySelectorAll<T>(sel));
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Avisa a la sección que se completó un paso de "Pruébalo". */
export const task = (demo: string, key: string) =>
  window.dispatchEvent(new CustomEvent('dm-task', { detail: { demo, key } }));

export function setPressed(buttons: HTMLElement[], active: HTMLElement) {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === active)));
}

/** Lista de pestañas accesible (flechas, Inicio y Fin). Devuelve la función para seleccionar. */
export function wireTabs(root: HTMLElement, onSelect?: (name: string) => void) {
  const list = q(root, '[data-tablist]');
  const tabs = qa<HTMLButtonElement>(list, '[role="tab"]');
  const panels = qa(root, '[data-tabpanel]');
  const vertical = list.getAttribute('aria-orientation') === 'vertical';
  const select = (name: string, focus = false) => {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach((p) => (p.hidden = p.dataset.tabpanel !== name));
    onSelect?.(name);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.tab!));
    tab.addEventListener('keydown', (e) => {
      const next = vertical ? 'ArrowDown' : 'ArrowRight';
      const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
      let n = -1;
      if (e.key === next || e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
      if (e.key === prev || e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n >= 0) {
        e.preventDefault();
        select(tabs[n].dataset.tab!, true);
      }
    });
  });
  return select;
}

/** Aviso breve dentro de la interfaz (se anuncia a lectores de pantalla). */
export function toast(root: HTMLElement, text: string, tone: 'ok' | 'err' | 'info' = 'ok') {
  let box = root.querySelector<HTMLElement>('[data-toast]');
  if (!box) {
    box = document.createElement('div');
    box.setAttribute('data-toast', '');
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    box.className = 'pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4';
    root.classList.add('relative');
    root.appendChild(box);
  }
  const cls = tone === 'ok' ? 'bg-emerald-700' : tone === 'err' ? 'bg-red-700' : 'bg-slate-800';
  box.innerHTML = `<p class="pointer-events-auto max-w-md rounded-xl ${cls} px-4 py-3 text-base font-medium text-white shadow-xl">${esc(text)}</p>`;
  window.clearTimeout((box as any)._t);
  (box as any)._t = window.setTimeout(() => (box!.innerHTML = ''), 4200);
}

/** Barra de título de navegador (para interfaces web). */
export const browserBar = (url: string) =>
  `<div class="dm-titlebar"><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span>
   <p class="ml-3 flex min-w-0 flex-1 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-600">
   <svg class="h-3.5 w-3.5 shrink-0 text-emerald-700" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z"/></svg><span class="truncate">${url}</span></p></div>`;

export const footnote = (extra = '') =>
  `<p class="border-t border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600">Ejemplo ilustrativo con datos ficticios.${extra ? ' ' + extra : ''}</p>`;
