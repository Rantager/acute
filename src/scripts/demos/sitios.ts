// Ejemplo: sitio de Tacos Carismma (Tecomán) con pedido por WhatsApp. Menú real; el envío es simulado.
import { WA_PATH } from '../../lib/dm-icons';
import { browserBar, esc, hhmm, icon, mxn, q, qa, setPressed, task, toast } from './common';

type Item = { id: string; name: string; desc: string; price: number };

export function initSitios(root: HTMLElement) {
  const menu: Item[] = [
    { id: 'puerco', name: 'Taco de puerco', desc: 'Doradito, de carne de puerco.', price: 14 },
    { id: 'chicharron', name: 'Taco de chicharrón', desc: 'Doradito, de chicharrón.', price: 14 },
    { id: 'mixto', name: 'Taco mixto', desc: 'Doradito, con relleno mixto.', price: 18 },
    { id: 'entres', name: 'Entamalado de res', desc: 'Relleno de carne de res.', price: 38 },
    { id: 'entfrijol', name: 'Entamalado de frijol', desc: 'Relleno de frijol.', price: 30 },
    { id: 'agua', name: 'Agua de sabor grande', desc: 'El complemento perfecto.', price: 30 }
  ];
  const cart = new Map<string, number>();
  const widths: Record<string, string> = { desktop: '100%', tablet: '600px', mobile: '340px' };

  root.classList.add('dm-window');
  root.innerHTML = `
  <div class="dm-titlebar"><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><p class="ml-2 text-sm font-semibold text-slate-700">Vista previa del sitio</p></div>
  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Dispositivo de la vista previa">
      ${[['desktop', 'Computadora'], ['tablet', 'Tableta'], ['mobile', 'Celular']].map(([k, l], i) => `<button type="button" class="dm-btn" data-device="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}
    </div>
    <p class="text-base text-slate-700">Así lo ve tu cliente en cada pantalla.</p>
  </div>

  <div class="grid gap-6 bg-slate-100 p-4 sm:p-6 xl:grid-cols-[1fr_340px]">
    <div class="min-w-0">
      <div class="mx-auto w-full overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl transition-[max-width] duration-300 dm-site" data-device-frame="desktop" data-frame style="max-width:100%">
        ${browserBar('tacos-carissma.web.app')}
        <div class="relative">
          <div class="max-h-[640px] overflow-y-auto scroll-smooth text-slate-900" data-scroller>
            <header class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur">
              <p class="font-display text-xl font-bold text-amber-900">Tacos Carismma</p>
              <nav class="dm-links flex gap-1" aria-label="Menú del sitio de ejemplo">
                <button type="button" class="rounded-md px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" data-go="inicio">Inicio</button>
                <button type="button" class="rounded-md px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" data-go="menu">Menú</button>
                <button type="button" class="rounded-md px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" data-go="pedido">Mi pedido</button>
              </nav>
              <span class="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">${icon('cart', 'h-4 w-4')}<span data-cart-n>0</span></span>
            </header>

            <section id="sit-inicio" class="dm-hero grid items-center gap-6 bg-amber-50 px-5 py-10 sm:grid-cols-[1.1fr_1fr]" data-section="inicio">
              <div>
                <p class="text-sm font-bold uppercase tracking-wide text-amber-900">Sabor de casa, hecho con cariño</p>
                <h3 class="dm-hero-title mt-2 font-display text-4xl font-bold leading-tight">Un antojo que se disfruta.</h3>
                <p class="mt-3 text-base text-slate-700">Tacos, entamalados y bebidas preparados para compartir los buenos momentos.</p>
                <button type="button" class="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-amber-800 px-5 text-base font-semibold text-white hover:bg-amber-900" data-go="menu">Ver el menú</button>
              </div>
              <svg viewBox="0 0 220 150" class="mx-auto h-44 w-auto" aria-hidden="true">
                <ellipse cx="110" cy="128" rx="96" ry="14" fill="#92400e" opacity=".18"/>
                <ellipse cx="110" cy="118" rx="92" ry="13" fill="#b45309"/>
                <ellipse cx="110" cy="115" rx="78" ry="8" fill="#d97706"/>
                <g>
                  <circle cx="62" cy="68" r="12" fill="#65a30d"/><circle cx="84" cy="55" r="13" fill="#92400e"/><circle cx="108" cy="52" r="13" fill="#65a30d"/><circle cx="133" cy="56" r="13" fill="#dc2626"/><circle cx="156" cy="69" r="12" fill="#65a30d"/>
                  <path d="M42 114a68 62 0 01136 0z" fill="#fbbf24" stroke="#d97706" stroke-width="4" stroke-linejoin="round"/>
                  <path d="M58 104a52 46 0 0136-38" fill="none" stroke="#fef3c7" stroke-width="5" stroke-linecap="round"/>
                  <circle cx="112" cy="84" r="3" fill="#d97706"/><circle cx="134" cy="96" r="3" fill="#d97706"/><circle cx="92" cy="98" r="3" fill="#d97706"/>
                </g>
                <circle cx="188" cy="104" r="15" fill="#84cc16"/><circle cx="188" cy="104" r="10" fill="#ecfccb"/><path d="M188 94v20M178 104h20M181 97l14 14M195 97l-14 14" stroke="#84cc16" stroke-width="1.5"/>
              </svg>
            </section>

            <section id="sit-menu" class="px-5 py-8" data-section="menu">
              <h3 class="font-display text-2xl font-bold">Nuestro menú</h3>
              <p class="text-base text-slate-600">Precios por pieza. Agrega lo que quieras al pedido.</p>
              <ul class="dm-cols mt-4 grid grid-cols-3 gap-3" data-menu></ul>
            </section>

            <section id="sit-pedido" class="border-t border-slate-200 bg-slate-50 px-5 py-8" data-section="pedido">
              <h3 class="font-display text-2xl font-bold">Mi pedido</h3>
              <ul class="mt-3 space-y-2" data-cartlist></ul>
              <p class="mt-2 text-base text-slate-600" data-cart-empty>Todavía no has agregado nada.</p>
              <div class="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-lg font-bold"><span>Total</span><span class="tabular-nums" data-cart-total>$0</span></div>
              <label for="sit-nombre" class="dm-label mt-3">Tu nombre</label>
              <input id="sit-nombre" class="dm-input" autocomplete="off" placeholder="Ej. Ana Torres…" data-nombre />
              <p class="mt-2 min-h-[1.5rem] text-sm font-semibold text-red-700" role="alert" data-error></p>
              <button type="button" class="mt-1 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-50" data-send disabled>
                <svg class="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="${WA_PATH}"></path></svg> Pedir por WhatsApp</button>
              <p class="mt-6 text-sm text-slate-600">Av. Carlos de la Madrid #18, Col. Santa Elena, Tecomán, Colima</p>
            </section>
          </div>
          <span class="pointer-events-none absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white shadow-xl" aria-hidden="true"><svg class="h-6 w-6 fill-current" viewBox="0 0 24 24"><path d="${WA_PATH}"></path></svg></span>
        </div>
      </div>
    </div>

    <aside class="space-y-4">
      <div class="dm-card">
        <h4 class="text-base font-bold text-slate-900">Lo que le llega al negocio</h4>
        <div class="mt-3 overflow-hidden rounded-xl border border-slate-200">
          <div class="flex items-center gap-2 bg-emerald-800 px-3 py-2 text-white"><span class="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm font-bold" aria-hidden="true">TC</span><span class="text-base font-semibold">Tacos Carismma</span></div>
          <div class="min-h-[150px] bg-[#e5ddd5] p-3" data-chat><p class="rounded-lg bg-white/80 px-3 py-2 text-sm text-slate-700">Cuando el cliente pida, el mensaje llegará aquí, ya ordenado.</p></div>
        </div>
      </div>
      <div class="dm-card">
        <h4 class="text-base font-bold text-slate-900">Así aparece en Google</h4>
        <div class="mt-3 rounded-lg bg-slate-50 p-3">
          <p class="truncate text-sm text-slate-600">tacos-carissma.web.app</p>
          <p class="mt-0.5 text-lg font-medium leading-snug text-blue-800">Tacos Carismma en Tecomán, Colima | Menú</p>
          <p class="mt-1 text-sm text-slate-700">Tacos, entamalados y bebidas. Consulta el menú y arma tu pedido.</p>
        </div>
      </div>
      <ul class="dm-card space-y-2 text-base text-slate-800">
        ${['Se adapta a celular y tableta', 'Aparece en Google', 'Pedidos directo a tu WhatsApp'].map((t) => `<li class="flex gap-2"><span class="dm-chip dm-ok !px-1.5" aria-hidden="true">${icon('check', 'h-4 w-4')}</span>${t}</li>`).join('')}
      </ul>
    </aside>
  </div>
  <p class="border-t border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600">Ejemplo basado en el menú de Tacos Carismma. El envío del pedido es simulado. <a class="font-semibold text-blue-700 underline underline-offset-4" href="https://tacos-carissma.web.app/menu.html" target="_blank" rel="noopener">Ver el sitio real</a></p>`;

  const frame = q(root, '[data-frame]');
  const scroller = q(root, '[data-scroller]');
  const devices = qa(root, 'button[data-device]');
  const menuEl = q(root, '[data-menu]');
  const cartList = q(root, '[data-cartlist]');
  const cartEmpty = q(root, '[data-cart-empty]');
  const cartTotal = q(root, '[data-cart-total]');
  const cartN = q(root, '[data-cart-n]');
  const send = q<HTMLButtonElement>(root, '[data-send]');
  const nombre = q<HTMLInputElement>(root, '[data-nombre]');
  const error = q(root, '[data-error]');
  const chat = q(root, '[data-chat]');

  const totals = () => {
    let n = 0;
    let t = 0;
    cart.forEach((qty, id) => {
      n += qty;
      t += qty * menu.find((m) => m.id === id)!.price;
    });
    return { n, t };
  };

  const setCols = (d: string) => {
    const cols = qa(root, '.dm-cols');
    cols.forEach((c) => {
      c.classList.toggle('grid-cols-3', d === 'desktop');
      c.classList.toggle('grid-cols-2', d === 'tablet');
      c.classList.toggle('grid-cols-1', d === 'mobile');
    });
  };

  const render = () => {
    menuEl.innerHTML = menu
      .map((m) => {
        const qty = cart.get(m.id) ?? 0;
        return `<li class="flex flex-col rounded-xl border border-slate-200 bg-white p-3">
          <p class="text-base font-bold">${esc(m.name)}</p><p class="mt-0.5 flex-1 text-sm text-slate-600">${esc(m.desc)}</p>
          <div class="mt-3 flex items-center justify-between gap-2"><span class="text-base font-bold tabular-nums">${mxn.format(m.price)}</span>
          ${qty === 0
            ? `<button type="button" class="dm-btn dm-btn-primary !min-h-[38px] !bg-amber-800 hover:!bg-amber-900" data-add="${m.id}">Agregar<span class="visually-hidden">: ${esc(m.name)}</span></button>`
            : `<span class="flex items-center gap-1"><button type="button" class="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 hover:bg-slate-100" data-dec="${m.id}" aria-label="Quitar una ${esc(m.name)}">${icon('minus', 'h-4 w-4')}</button><span class="w-6 text-center text-base font-bold tabular-nums">${qty}</span><button type="button" class="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 hover:bg-slate-100" data-add="${m.id}" aria-label="Agregar una ${esc(m.name)}">${icon('plus', 'h-4 w-4')}</button></span>`}
          </div></li>`;
      })
      .join('');
    const { n, t } = totals();
    cartN.textContent = String(n);
    cartEmpty.hidden = n > 0;
    cartTotal.textContent = mxn.format(t);
    cartList.innerHTML = [...cart.entries()]
      .map(([id, qty]) => {
        const m = menu.find((x) => x.id === id)!;
        return `<li class="flex justify-between gap-3 text-base"><span>${qty} × ${esc(m.name)}</span><span class="font-semibold tabular-nums">${mxn.format(qty * m.price)}</span></li>`;
      })
      .join('');
    send.disabled = n === 0;
    setCols(frame.dataset.deviceFrame || 'desktop');
  };

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const add = t.closest<HTMLElement>('[data-add]');
    if (add) {
      const id = add.dataset.add!;
      cart.set(id, (cart.get(id) ?? 0) + 1);
      render();
      q<HTMLElement>(root, `[data-add="${id}"]`)?.focus();
      task('sitios', 'agregar');
      return;
    }
    const dec = t.closest<HTMLElement>('[data-dec]');
    if (dec) {
      const id = dec.dataset.dec!;
      const n = (cart.get(id) ?? 0) - 1;
      if (n <= 0) cart.delete(id);
      else cart.set(id, n);
      render();
      (q<HTMLElement>(root, `[data-dec="${id}"]`) ?? q<HTMLElement>(root, `[data-add="${id}"]`))?.focus();
      return;
    }
    const go = t.closest<HTMLElement>('[data-go]');
    if (go) {
      const target = q(root, `[data-section="${go.dataset.go}"]`);
      scroller.scrollTo({ top: target.offsetTop - 56, behavior: 'smooth' });
    }
  });

  devices.forEach((b) =>
    b.addEventListener('click', () => {
      const d = b.dataset.device!;
      frame.dataset.deviceFrame = d;
      frame.setAttribute('data-device', d);
      frame.style.maxWidth = widths[d];
      setPressed(devices, b);
      setCols(d);
      if (d === 'mobile') task('sitios', 'celular');
    })
  );

  send.addEventListener('click', () => {
    if (!nombre.value.trim()) {
      error.textContent = 'Escribe tu nombre para enviar el pedido.';
      nombre.focus();
      return;
    }
    error.textContent = '';
    const { t } = totals();
    const lines = [...cart.entries()].map(([id, qty]) => {
      const m = menu.find((x) => x.id === id)!;
      return `• ${qty} × ${esc(m.name)} — ${mxn.format(qty * m.price)}`;
    });
    chat.innerHTML = `<div class="ml-auto max-w-[92%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 text-sm text-slate-900 shadow">
      <p>Hola, quiero hacer un pedido:</p><p class="mt-1 whitespace-pre-line">${lines.join('\n')}</p><p class="mt-1 font-bold">Total: ${mxn.format(t)}</p><p>Nombre: ${esc(nombre.value.trim())}</p>
      <p class="mt-1 text-right text-xs text-slate-600">${hhmm()} ✓✓</p></div>
      <p class="mt-2 rounded-lg bg-white/80 px-3 py-2 text-sm font-medium text-emerald-900">Pedido recibido y ordenado. Solo queda confirmarlo.</p>`;
    toast(root, 'Pedido enviado. Mira cómo le llega al negocio en el panel de la derecha.', 'ok');
    task('sitios', 'enviar');
  });

  render();
}
