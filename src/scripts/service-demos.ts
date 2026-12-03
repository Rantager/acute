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
  const intro = q(section, '[data-intro]');
  const audit = q(document, '[data-audit]'); // llamado general: solo en la vista de tarjetas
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
    if (!el) return;
    fn(el);
    // Entre la barra de título y la nota al pie queda una zona con desplazamiento propio.
    // "sistemas" no la necesita: su menú queda fijo y solo se desplaza el contenido.
    if (key === 'sistemas') return;
    const body = document.createElement('div');
    body.className = 'svc-scroll';
    body.append(...Array.from(el.children).slice(1, -1));
    el.insertBefore(body, el.lastElementChild);
  });

  // Pasos de prueba: solo se muestra el primero pendiente
  const updateSteps = (box: HTMLElement) => {
    const steps = qa(box, '[data-step]');
    const next = steps.findIndex((s) => !s.dataset.done);
    q(box, '[data-step-count]').textContent = next < 0 ? '✓ Listo:' : `Paso ${next + 1} de ${steps.length}:`;
    q(box, '[data-step-label]').textContent = next < 0 ? 'completaste todos los pasos' : steps[next].dataset.label!;
  };

  // Menú para cambiar de servicio desde el título
  const closeMenus = () => {
    qa(section, '[data-menu-list]').forEach((m) => (m.hidden = true));
    qa(section, '[data-menu-btn]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };
  qa(section, '[data-menu-btn]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const list = q(btn.closest<HTMLElement>('[data-menu]')!, '[data-menu-list]');
      const open = list.hidden;
      closeMenus();
      list.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    })
  );
  document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-menu]')) closeMenus();
  });

  // Pasos de "Pruébalo tú mismo": se marcan solos cuando la persona los hace
  window.addEventListener('dm-task', (e) => {
    const { demo, key } = (e as CustomEvent).detail as { demo: string; key: string };
    const step = section.querySelector<HTMLElement>(`[data-svc][data-id="${demo}"] [data-step="${key}"]`);
    if (!step || step.dataset.done) return;
    step.dataset.done = '1';
    updateSteps(step.closest<HTMLElement>('[data-steps]')!);
  });

  const scrollTop = () => section.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });

  const show = (id: string, opts: { focus?: boolean; scroll?: boolean } = {}) => {
    current = id;
    grid.hidden = true;
    detail.hidden = false;
    panels.forEach((p) => (p.hidden = p.dataset.id !== id));
    intro.hidden = true;
    audit.hidden = true;
    closeMenus();
    switches.forEach((s) => s.setAttribute('aria-current', String(s.dataset.switch === id)));
    openers.forEach((o) => o.setAttribute('aria-expanded', String(o.dataset.open === id)));
    if (opts.scroll !== false) scrollTop();
    if (opts.focus !== false) q<HTMLElement>(section, `#h-${id}`).focus({ preventScroll: true });
  };

  const hide = (opts: { focus?: boolean } = {}) => {
    current = null;
    detail.hidden = true;
    grid.hidden = false;
    intro.hidden = false;
    audit.hidden = false;
    closeMenus();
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
  qa(section, '[data-close]').forEach((b) =>
    b.addEventListener('click', () => {
      hide();
      go(null);
    })
  );
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || current === null) return;
    const t = e.target as HTMLElement;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName)) return;
    const openMenu = section.querySelector<HTMLElement>('[data-menu-btn][aria-expanded="true"]');
    if (openMenu) {
      closeMenus();
      openMenu.focus();
      return;
    }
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
