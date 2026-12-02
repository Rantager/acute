// Sección Servicios: tarjetas -> ejemplo ampliado a todo el ancho.
// Las seis interfaces de ejemplo viven en src/scripts/demos/*.ts (datos ficticios).
import { initApps } from './demos/apps';
import { initExcel } from './demos/excel';
import { initIntegraciones } from './demos/integraciones';
import { initRevision } from './demos/revision';
import { initSistemas } from './demos/sistemas';
import { initSitios } from './demos/sitios';
import { q, qa, reduceMotion } from './demos/common';

export function initServices() {
  const section = document.querySelector<HTMLElement>('[data-services]');
  if (!section) return;

  const grid = q(section, '[data-grid]');
  const detail = q(section, '[data-detail]');
  const panels = qa(section, '[data-svc]');
  const switches = qa(section, 'nav [data-switch]');
  const openers = qa(section, '[data-open]');
  const ids = panels.map((p) => p.dataset.id!);
  let current: string | null = null;
  let lastOpener: HTMLElement | null = null;

  const inits: Record<string, (el: HTMLElement) => void> = {
    sistemas: initSistemas,
    sitios: initSitios,
    apps: initApps,
    excel: initExcel,
    integraciones: initIntegraciones,
    revision: initRevision
  };
  Object.entries(inits).forEach(([key, fn]) => {
    const el = section.querySelector<HTMLElement>(`[data-demo="${key}"]`);
    if (el) fn(el);
  });

  // Pasos de "Pruébalo tú mismo": se marcan solos cuando la persona los hace
  window.addEventListener('dm-task', (e) => {
    const { demo, key } = (e as CustomEvent).detail as { demo: string; key: string };
    const li = section.querySelector<HTMLElement>(`[data-svc][data-id="${demo}"] [data-task="${key}"]`);
    if (!li || li.dataset.done) return;
    li.dataset.done = '1';
    const badge = q(li, '[data-task-badge]');
    badge.textContent = '✓';
    badge.className = 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ok text-sm font-bold text-page';
    q(li, '.text-ink-2').classList.replace('text-ink-2', 'text-ink');
    q(li, '[data-task-done]').hidden = false;
  });

  const scrollTop = () => section.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });

  const show = (id: string, opts: { focus?: boolean; scroll?: boolean } = {}) => {
    current = id;
    grid.hidden = true;
    detail.hidden = false;
    panels.forEach((p) => (p.hidden = p.dataset.id !== id));
    switches.forEach((s) => s.setAttribute('aria-current', String(s.dataset.switch === id)));
    openers.forEach((o) => o.setAttribute('aria-expanded', String(o.dataset.open === id)));
    if (opts.scroll !== false) scrollTop();
    if (opts.focus !== false) q<HTMLElement>(section, `#h-${id}`).focus({ preventScroll: true });
  };

  const hide = (opts: { focus?: boolean } = {}) => {
    current = null;
    detail.hidden = true;
    grid.hidden = false;
    openers.forEach((o) => o.setAttribute('aria-expanded', 'false'));
    scrollTop();
    if (opts.focus !== false) lastOpener?.focus({ preventScroll: true });
  };

  const go = (id: string | null) => {
    const url = id ? `#${id}` : location.pathname + location.search;
    if (id !== (location.hash.replace('#', '') || null)) history.pushState(null, '', url);
  };

  openers.forEach((b) =>
    b.addEventListener('click', () => {
      lastOpener = b;
      show(b.dataset.open!);
      go(b.dataset.open!);
    })
  );
  switches.forEach((b) =>
    b.addEventListener('click', () => {
      show(b.dataset.switch!);
      go(b.dataset.switch!);
    })
  );
  q(section, '[data-close]').addEventListener('click', () => {
    hide();
    go(null);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || current === null) return;
    const t = e.target as HTMLElement;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName)) return;
    hide();
    go(null);
  });

  const fromHash = () => {
    const id = location.hash.replace('#', '');
    return ids.includes(id) ? id : null;
  };
  const sync = () => {
    const id = fromHash();
    if (id) show(id, { focus: false });
    else if (current !== null) hide({ focus: false });
  };
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);

  const initial = fromHash();
  if (initial) show(initial, { focus: false });
}
