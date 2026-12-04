// Sección Servicios: lista de servicios -> un servicio desarrollado a todo el ancho.
// La dirección (#sistemas, #sitios…) permite compartir el enlace y usar el botón "atrás".

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initServices() {
  const section = document.querySelector<HTMLElement>('[data-services]');
  if (!section) return;

  const list = section.querySelector<HTMLElement>('[data-list]')!;
  const panels = [...section.querySelectorAll<HTMLElement>('[data-svc]')];
  const ids = panels.map((p) => p.dataset.id!);
  let current: string | null = null;
  let lastId: string | null = null;

  const scrollTop = () => section.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });

  const show = (id: string, focus = true) => {
    current = lastId = id;
    list.hidden = true;
    panels.forEach((p) => (p.hidden = p.dataset.id !== id));
    scrollTop();
    if (focus) section.querySelector<HTMLElement>(`#h-${id}`)?.focus({ preventScroll: true });
  };

  const hide = (focus = true) => {
    current = null;
    panels.forEach((p) => (p.hidden = true));
    list.hidden = false;
    scrollTop();
    if (focus && lastId) list.querySelector<HTMLElement>(`[data-open="${lastId}"]`)?.focus({ preventScroll: true });
  };

  const setUrl = (id: string | null) => {
    if (id === (location.hash.slice(1) || null)) return;
    history.pushState(null, '', id ? `#${id}` : location.pathname + location.search);
  };

  section.querySelectorAll<HTMLAnchorElement>('[data-open]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      show(a.dataset.open!);
      setUrl(a.dataset.open!);
    })
  );
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || current === null) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
    hide();
    setUrl(null);
  });

  const fromHash = () => {
    const id = location.hash.slice(1);
    return ids.includes(id) ? id : null;
  };
  const sync = () => {
    const id = fromHash();
    if (id) show(id, false);
    else if (current !== null) hide(false);
  };
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);

  const initial = fromHash();
  if (initial) show(initial, false);
}
