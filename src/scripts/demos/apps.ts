// Ejemplo ilustrativo: app de reparto en el celular + panel del negocio sincronizado (datos ficticios).
import { esc, footnote, hhmm, icon, mxn, q, reduceMotion, task, toast } from './common';

type Status = 'pending' | 'route' | 'done';
type Order = { id: number; cliente: string; dir: string; dist: string; items: string; nota: string; cobro: number; status: Status; x: number; y: number };

const label: Record<Status, string> = { pending: 'Pendiente', route: 'En ruta', done: 'Entregado' };
const chip: Record<Status, string> = { pending: 'dm-muted', route: 'dm-info', done: 'dm-ok' };
const fill: Record<Status, string> = { pending: '#475569', route: '#1d4ed8', done: '#047857' };

export function initApps(root: HTMLElement) {
  const seed: Order[] = [
    { id: 1042, cliente: 'Marta Solís', dir: 'Av. Madero 120, Centro', dist: '1.2 km', items: '2 cajas de pan dulce', nota: 'Tocar el timbre del local.', cobro: 480, status: 'pending', x: 150, y: 95 },
    { id: 1043, cliente: 'Carlos Ruiz', dir: 'Calle Hidalgo 45, Jardines', dist: '2.8 km', items: '1 pastel de tres leches', nota: 'Entregar en recepción.', cobro: 380, status: 'pending', x: 270, y: 175 },
    { id: 1044, cliente: 'Distribuidora Mar', dir: 'Blvd. Costero 800', dist: '4.1 km', items: '4 cajas para evento', nota: 'Pedir al encargado de bodega.', cobro: 1800, status: 'pending', x: 385, y: 70 },
    { id: 1045, cliente: 'Ana López', dir: 'Calle 5 de Mayo 33', dist: '5.6 km', items: '1 caja de empanadas', nota: 'Llamar al llegar.', cobro: 150, status: 'pending', x: 470, y: 190 }
  ];
  const app = seed.map((o) => ({ ...o }));
  const panel = seed.map((o) => ({ ...o }));
  const store = { x: 50, y: 205 };
  let offline = false;
  let queue: { id: number; to: Status }[] = [];
  let openId: number | null = null;
  let cobrado = false;
  let usedOffline = false;
  const feed: { t: string; text: string }[] = [{ t: hhmm(), text: 'Ruta 3 cargada: 4 pedidos asignados a Luis' }];

  root.classList.add('dm-window');
  root.innerHTML = `
  <div class="dm-titlebar"><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><p class="ml-2 text-sm font-semibold text-slate-700">App de reparto y panel del negocio</p></div>
  <div class="grid gap-6 bg-slate-100 p-4 sm:p-6 xl:grid-cols-[370px_1fr] xl:items-start">
    <!-- TELÉFONO -->
    <div class="mx-auto w-full max-w-[370px]">
      <p class="mb-2 text-center text-base font-semibold text-slate-800">En el celular del repartidor</p>
      <div class="overflow-hidden rounded-[2.5rem] border-[9px] border-slate-800 bg-white shadow-2xl">
        <div class="flex items-center justify-between bg-slate-800 px-5 py-2 text-sm text-white"><span class="font-semibold tabular-nums">9:41</span>
          <button type="button" class="min-h-[40px] rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white hover:bg-white/25" data-net aria-pressed="false">En línea</button></div>
        <p class="bg-amber-100 px-4 py-2 text-sm font-medium text-amber-900" role="status" data-queue hidden></p>
        <div class="min-h-[560px]">
          <div data-screen="lista" class="p-4">
            <div class="flex items-center gap-3"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-blue-700 font-bold text-white" aria-hidden="true">LU</span>
              <div><h3 class="text-lg font-bold text-slate-900">Ruta 3 · Luis</h3><p class="text-sm text-slate-600" data-prog>0 de 4 entregas</p></div></div>
            <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"><div class="h-2 rounded-full bg-emerald-600 transition-[width] duration-500" style="width:0%" data-prog-bar></div></div>
            <ul class="mt-4 space-y-2.5" data-orders></ul>
          </div>
          <div data-screen="detalle" class="p-4" hidden>
            <button type="button" class="dm-btn !min-h-[38px] !px-3" data-back>← Volver a la ruta</button>
            <h3 class="mt-3 text-xl font-bold text-slate-900" data-d-title></h3>
            <p class="text-base font-semibold text-slate-800" data-d-client></p>
            <p class="flex items-center gap-1.5 text-base text-slate-600">${icon('map', 'h-4 w-4 shrink-0')}<span data-d-addr></span></p>
            <div class="mt-3 rounded-xl bg-slate-100 p-3"><p class="text-sm font-semibold text-slate-600">Pedido</p><p class="text-base text-slate-900" data-d-items></p></div>
            <div class="mt-2 rounded-xl bg-amber-50 p-3"><p class="text-sm font-semibold text-amber-900">Nota del cliente</p><p class="text-base text-slate-900" data-d-nota></p></div>
            <ol class="mt-4 space-y-2.5" data-d-steps></ol>
            <label class="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-slate-300 p-3 text-base font-medium text-slate-900" data-cobro-wrap hidden>
              <input type="checkbox" class="h-6 w-6 accent-blue-700" data-cobro /> <span>Cobro en efectivo recibido: <strong data-d-cobro></strong></span></label>
            <button type="button" class="dm-btn dm-btn-primary mt-4 w-full !min-h-[48px] text-base" data-advance></button>
          </div>
        </div>
      </div>
    </div>

    <!-- PANEL DEL NEGOCIO -->
    <div class="space-y-4">
      <p class="text-center text-base font-semibold text-slate-800 xl:text-left">En el panel de la dueña del negocio</p>
      <div class="dm-card">
        <div class="flex flex-wrap items-center justify-between gap-3"><h3 class="text-lg font-bold text-slate-900">Operación en vivo · Ruta 3</h3><span class="dm-chip dm-ok" data-sync>Sincronizado</span></div>
        <dl class="mt-3 grid grid-cols-3 gap-2 text-center">
          ${[['pending', 'Pendientes'], ['route', 'En ruta'], ['done', 'Entregados']].map(([k, l]) => `<div class="dm-soft min-w-0 max-sm:!px-1"><dt class="text-xs text-slate-600 sm:text-sm">${l}</dt><dd class="text-3xl font-bold tabular-nums text-slate-900" data-c="${k}">0</dd></div>`).join('')}
        </dl>
      </div>
      <div class="dm-card"><h3 class="text-base font-bold text-slate-900">Mapa de la ruta</h3><div class="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50" data-map></div>
        <p class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700"><span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-slate-600"></span>Pendiente</span><span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-blue-700"></span>En ruta</span><span class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-emerald-700"></span>Entregado</span></p></div>
      <div class="dm-card"><h3 class="text-base font-bold text-slate-900">Actividad</h3><ul class="mt-3 divide-y divide-slate-100" data-afeed></ul></div>
    </div>
  </div>
  ${footnote('Abre un pedido, inicia la ruta y prueba también sin conexión.')}`;

  const list = q(root, '[data-orders]');
  const lista = q(root, '[data-screen="lista"]');
  const detalle = q(root, '[data-screen="detalle"]');
  const netBtn = q(root, '[data-net]');
  const queueEl = q(root, '[data-queue]');
  const syncChip = q(root, '[data-sync]');
  const afeed = q(root, '[data-afeed]');
  const advance = q<HTMLButtonElement>(root, '[data-advance]');
  const cobroWrap = q(root, '[data-cobro-wrap]');
  const cobroBox = q<HTMLInputElement>(root, '[data-cobro]');
  const mapEl = q(root, '[data-map]');

  const label2 = label;
  const renderList = () => {
    const done = app.filter((o) => o.status === 'done').length;
    q(root, '[data-prog]').textContent = `${done} de ${app.length} entregas`;
    q(root, '[data-prog-bar]').style.width = `${(done / app.length) * 100}%`;
    list.innerHTML = app
      .map(
        (o) => `<li><button type="button" data-order="${o.id}" class="w-full rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-blue-500 hover:bg-blue-50">
        <span class="flex items-center justify-between gap-2"><span class="text-base font-bold text-slate-900">#${o.id} · ${esc(o.cliente)}</span><span class="dm-chip ${chip[o.status]}">${label2[o.status]}</span></span>
        <span class="mt-1 flex items-center justify-between text-sm text-slate-600"><span>${esc(o.dir)}</span><span class="shrink-0 font-semibold">${o.dist}</span></span></button></li>`
      )
      .join('');
  };

  const renderDetail = () => {
    const o = app.find((x) => x.id === openId);
    if (!o) return;
    q(root, '[data-d-title]').textContent = `Pedido #${o.id}`;
    q(root, '[data-d-client]').textContent = o.cliente;
    q(root, '[data-d-addr]').textContent = o.dir;
    q(root, '[data-d-items]').textContent = o.items;
    q(root, '[data-d-nota]').textContent = o.nota;
    q(root, '[data-d-cobro]').textContent = mxn.format(o.cobro);
    const order: Status[] = ['pending', 'route', 'done'];
    const idx = order.indexOf(o.status);
    q(root, '[data-d-steps]').innerHTML = order
      .map((s, i) => {
        const on = i <= idx;
        return `<li class="flex items-center gap-3"><span class="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${on ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'}">${on ? '✓' : i + 1}</span><span class="text-base ${on ? 'font-semibold text-slate-900' : 'text-slate-700'}">${['Pedido recibido', 'Repartidor en camino', 'Entrega confirmada'][i]}</span></li>`;
      })
      .join('');
    cobroWrap.hidden = o.status !== 'route';
    cobroBox.checked = cobrado;
    advance.textContent = o.status === 'pending' ? 'Iniciar ruta' : o.status === 'route' ? 'Confirmar entrega' : 'Entrega registrada';
    advance.disabled = o.status === 'done' || (o.status === 'route' && !cobrado);
  };

  const mapSvg = () => {
    const pts = [store, ...panel];
    let segs = '';
    for (let i = 1; i < pts.length; i++) {
      const o = panel[i - 1];
      const color = o.status === 'done' ? '#047857' : '#94a3b8';
      segs += `<line x1="${pts[i - 1].x}" y1="${pts[i - 1].y}" x2="${pts[i].x}" y2="${pts[i].y}" stroke="${color}" stroke-width="${o.status === 'done' ? 5 : 3}" stroke-linecap="round" ${o.status === 'done' ? '' : 'stroke-dasharray="2 8"'}/>`;
    }
    const current = panel.find((o) => o.status === 'route');
    const dots = panel
      .map((o) => `<g><circle cx="${o.x}" cy="${o.y}" r="${o.status === 'route' ? 19 : 16}" fill="${fill[o.status]}" stroke="#fff" stroke-width="3"/><text x="${o.x}" y="${o.y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${o.id - 1041}</text></g>`)
      .join('');
    const van = current ?? null;
    return `<svg viewBox="0 0 520 250" class="h-auto w-full" role="img" aria-label="Mapa de la ruta: ${panel.map((o) => `pedido ${o.id - 1041} ${label[o.status].toLowerCase()}`).join(', ')}">
      <rect width="520" height="250" fill="#f1f5f9"/>
      <g stroke="#e2e8f0" stroke-width="10" stroke-linecap="round"><path d="M0 60H520M0 150H520M0 230H520M90 0V250M210 0V250M330 0V250M440 0V250"/></g>
      <rect x="120" y="165" width="80" height="55" rx="8" fill="#dcfce7"/><rect x="345" y="95" width="80" height="45" rx="8" fill="#dbeafe"/>
      ${segs}
      <g><rect x="${store.x - 22}" y="${store.y - 16}" width="44" height="32" rx="8" fill="#92400e" stroke="#fff" stroke-width="3"/><text x="${store.x}" y="${store.y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">Local</text></g>
      ${dots}
      ${van ? `<g><circle cx="${van.x}" cy="${van.y}" r="30" fill="#1d4ed8" opacity=".15">${reduceMotion() ? '' : '<animate attributeName="r" values="22;34;22" dur="2s" repeatCount="indefinite"/>'}</circle></g>` : ''}
    </svg>`;
  };

  const renderPanel = () => {
    (['pending', 'route', 'done'] as Status[]).forEach((s) => (q(root, `[data-c="${s}"]`).textContent = String(panel.filter((o) => o.status === s).length)));
    afeed.innerHTML = feed
      .slice(0, 6)
      .map((f) => `<li class="flex gap-3 py-2 text-base"><span class="w-12 shrink-0 font-mono text-sm tabular-nums text-slate-600">${f.t}</span><span class="text-slate-800">${esc(f.text)}</span></li>`)
      .join('');
    syncChip.className = offline ? 'dm-chip dm-warn' : 'dm-chip dm-ok';
    syncChip.textContent = offline ? 'Teléfono sin conexión' : 'Sincronizado';
    queueEl.hidden = queue.length === 0;
    queueEl.textContent = queue.length ? `${queue.length} ${queue.length === 1 ? 'cambio guardado' : 'cambios guardados'} en el teléfono, en espera de conexión.` : '';
    mapEl.innerHTML = mapSvg();
  };

  const renderNet = () => {
    netBtn.textContent = offline ? 'Sin conexión' : 'En línea';
    netBtn.setAttribute('aria-pressed', String(offline));
    netBtn.setAttribute('aria-label', `Conexión: ${offline ? 'sin conexión' : 'en línea'}. Pulsa para cambiarla.`);
  };

  const renderAll = () => {
    renderList();
    renderDetail();
    renderPanel();
    renderNet();
  };

  const syncOrder = (id: number, to: Status) => {
    const p = panel.find((x) => x.id === id)!;
    p.status = to;
    const c = app.find((x) => x.id === id)!;
    feed.unshift({ t: hhmm(), text: `Pedido #${id} (${c.cliente}): ${label[to].toLowerCase()}` });
  };

  list.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-order]');
    if (!b) return;
    openId = Number(b.dataset.order);
    cobrado = false;
    lista.hidden = true;
    detalle.hidden = false;
    renderDetail();
    q(root, '[data-back]').focus();
  });
  q(root, '[data-back]').addEventListener('click', () => {
    const id = openId;
    openId = null;
    detalle.hidden = true;
    lista.hidden = false;
    q<HTMLElement>(root, `[data-order="${id}"]`)?.focus();
  });
  cobroBox.addEventListener('change', () => {
    cobrado = cobroBox.checked;
    renderDetail();
  });
  advance.addEventListener('click', () => {
    const o = app.find((x) => x.id === openId)!;
    const next: Status = o.status === 'pending' ? 'route' : 'done';
    o.status = next;
    cobrado = false;
    if (next === 'route') task('apps', 'ruta');
    if (offline) {
      queue.push({ id: o.id, to: next });
      usedOffline = true;
      task('apps', 'offline');
      toast(root, 'Sin conexión: el cambio quedó guardado en el teléfono y se enviará al reconectar.', 'info');
    } else syncOrder(o.id, next);
    renderAll();
  });
  netBtn.addEventListener('click', () => {
    offline = !offline;
    if (!offline && queue.length) {
      const n = queue.length;
      queue.forEach((c) => syncOrder(c.id, c.to));
      feed.unshift({ t: hhmm(), text: `El teléfono volvió a conectarse: ${n} ${n === 1 ? 'cambio sincronizado' : 'cambios sincronizados'}` });
      queue = [];
      if (usedOffline) task('apps', 'sync');
      toast(root, 'Conectado de nuevo: el panel ya muestra todos los cambios.', 'ok');
    }
    renderAll();
  });

  renderAll();
}
