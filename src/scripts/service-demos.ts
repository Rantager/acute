// Sección Servicios: tarjetas -> un servicio ampliado a todo el ancho.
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
