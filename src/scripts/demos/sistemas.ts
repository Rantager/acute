// Ejemplo ilustrativo: sistema de gestión de una cafetería (datos ficticios).
import { browserBar, esc, footnote, hhmm, icon, mxn, q, qa, task, toast, wireTabs } from './common';

type Prod = { id: string; sku: string; name: string; cat: 'Café' | 'Accesorios' | 'Otros'; price: number; stock: number; max: number; min: number };
type Sale = { id: number; t: string; lines: { id: string; qty: number }[]; total: number; pago: string };

export function initSistemas(root: HTMLElement) {
  const prods: Prod[] = [
    { id: 'p1', sku: 'CAF-001', name: 'Café en grano 1 kg', cat: 'Café', price: 240, stock: 14, max: 24, min: 5 },
    { id: 'p2', sku: 'CAF-002', name: 'Café molido 500 g', cat: 'Café', price: 140, stock: 9, max: 24, min: 5 },
    { id: 'p3', sku: 'CAF-003', name: 'Café descafeinado 500 g', cat: 'Café', price: 155, stock: 4, max: 20, min: 5 },
    { id: 'p4', sku: 'ACC-010', name: 'Filtros de papel (100)', cat: 'Accesorios', price: 85, stock: 6, max: 24, min: 8 },
    { id: 'p5', sku: 'ACC-014', name: 'Taza de cerámica', cat: 'Accesorios', price: 120, stock: 11, max: 20, min: 4 },
    { id: 'p6', sku: 'ACC-021', name: 'Termo de acero', cat: 'Accesorios', price: 320, stock: 8, max: 14, min: 3 },
    { id: 'p7', sku: 'ACC-030', name: 'Molino manual', cat: 'Accesorios', price: 690, stock: 3, max: 10, min: 3 },
    { id: 'p8', sku: 'ACC-031', name: 'Prensa francesa', cat: 'Accesorios', price: 520, stock: 7, max: 10, min: 3 },
    { id: 'p9', sku: 'OTR-005', name: 'Jarabe de vainilla', cat: 'Otros', price: 95, stock: 12, max: 20, min: 5 },
    { id: 'p10', sku: 'OTR-008', name: 'Galletas de avena', cat: 'Otros', price: 35, stock: 30, max: 40, min: 10 }
  ];
  const byId = (id: string) => prods.find((p) => p.id === id)!;
  const sales: Sale[] = [
    { id: 1006, t: '10:22', lines: [{ id: 'p6', qty: 1 }], total: 320, pago: 'Tarjeta' },
    { id: 1005, t: '10:05', lines: [{ id: 'p8', qty: 1 }], total: 520, pago: 'Tarjeta' },
    { id: 1004, t: '09:40', lines: [{ id: 'p2', qty: 2 }], total: 280, pago: 'Efectivo' },
    { id: 1003, t: '09:12', lines: [{ id: 'p1', qty: 1 }, { id: 'p9', qty: 1 }], total: 335, pago: 'Tarjeta' },
    { id: 1002, t: '08:47', lines: [{ id: 'p4', qty: 2 }], total: 170, pago: 'Efectivo' },
    { id: 1001, t: '08:31', lines: [{ id: 'p1', qty: 1 }], total: 240, pago: 'Efectivo' }
  ];
  const week = [14, 18, 11, 21, 16, 24];
  const ticket = new Map<string, number>();
  let nextId = 1007;
  let hadSale = false;
  const isLow = (p: Prod) => p.stock <= p.min;
  const tone = (c: string) => (c === 'Café' ? 'bg-amber-100 text-amber-900' : c === 'Accesorios' ? 'bg-sky-100 text-sky-900' : 'bg-rose-100 text-rose-900');
  const initials = (n: string) => n.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  const nav: [string, string, string][] = [['resumen', 'home', 'Resumen'], ['inventario', 'box', 'Inventario'], ['venta', 'cart', 'Nueva venta'], ['reportes', 'chart', 'Reportes']];

  root.classList.add('dm-window');
  root.innerHTML = `
  ${browserBar('app.cafemontana.mx/panel')}
  <div class="grid min-h-[660px] lg:grid-cols-[220px_1fr]">
    <aside class="bg-slate-900 text-slate-200 lg:flex lg:flex-col">
      <div class="flex items-center gap-3 px-4 pb-3 pt-4 lg:pb-6">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 font-display text-base font-bold text-slate-900" aria-hidden="true">CM</span>
        <div><p class="text-base font-bold text-white">Café Montaña</p><p class="text-sm text-slate-300">Sucursal Centro</p></div>
      </div>
      <div class="grid grid-cols-2 gap-1 px-3 pb-3 sm:flex sm:overflow-x-auto lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0" role="tablist" aria-orientation="vertical" aria-label="Secciones del sistema" data-tablist>
        ${nav.map(([k, i, l], idx) => `<button type="button" role="tab" id="sis-t-${k}" aria-controls="sis-p-${k}" aria-selected="${idx === 0}" tabindex="${idx === 0 ? 0 : -1}" data-tab="${k}" class="dm-nav">${icon(i, 'h-5 w-5 shrink-0')}${l}</button>`).join('')}
      </div>
      <div class="hidden items-center gap-3 border-t border-white/10 px-4 py-4 lg:flex">
        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white" aria-hidden="true">LR</span>
        <div><p class="text-sm font-semibold text-white">Lucía Ramos</p><p class="text-sm text-slate-300">Administradora</p></div>
      </div>
    </aside>

    <div class="flex min-w-0 flex-col bg-slate-50">
      <header class="relative z-10 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <label class="relative min-w-0 flex-1 sm:max-w-sm"><span class="visually-hidden">Buscar producto</span>
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">${icon('search', 'h-4 w-4')}</span>
          <input type="search" class="dm-input !pl-9" placeholder="Buscar producto o código…" autocomplete="off" data-gsearch /></label>
        <div class="relative ml-auto">
          <button type="button" class="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100" aria-expanded="false" aria-controls="sis-alerts" aria-label="Alertas de inventario" data-bell>
            ${icon('bell')}<span class="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-700 px-1 text-sm font-bold text-white" data-bell-n>0</span></button>
          <div id="sis-alerts" class="absolute right-0 top-12 z-30 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-2xl" data-alerts hidden></div>
        </div>
      </header>

      <div class="flex-1 p-4 sm:p-6">
        <!-- RESUMEN -->
        <div role="tabpanel" id="sis-p-resumen" aria-labelledby="sis-t-resumen" data-tabpanel="resumen" tabindex="0">
          <h3 class="font-display text-2xl font-bold text-slate-900">Buenos días, Lucía</h3>
          <p class="text-base text-slate-600">Así va el día en la sucursal Centro.</p>
          <dl class="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4" data-kpis></dl>
          <div class="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
            <div class="dm-card"><h4 class="text-base font-bold text-slate-900">Ventas de los últimos 7 días</h4><div class="mt-4 flex h-56 items-end gap-2 border-b border-slate-200 sm:gap-3" data-chart role="img" aria-label="Gráfica de ventas"></div></div>
            <div class="dm-card"><h4 class="flex items-center justify-between text-base font-bold text-slate-900">Por reabastecer <span class="dm-chip dm-warn" data-lowcount></span></h4><ul class="mt-3 space-y-2" data-lowlist></ul></div>
          </div>
          <div class="dm-card mt-4"><h4 class="text-base font-bold text-slate-900">Últimas ventas</h4><ul class="mt-3 divide-y divide-slate-100" data-feed></ul></div>
        </div>

        <!-- INVENTARIO -->
        <div role="tabpanel" id="sis-p-inventario" aria-labelledby="sis-t-inventario" data-tabpanel="inventario" tabindex="0" hidden>
          <h3 class="font-display text-2xl font-bold text-slate-900">Inventario</h3>
          <div class="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div class="flex-1"><label for="sis-buscar" class="dm-label">Buscar</label><input id="sis-buscar" type="search" class="dm-input" placeholder="Ej. filtros…" autocomplete="off" data-search /></div>
            <div class="sm:w-56"><label for="sis-cat" class="dm-label">Categoría</label><select id="sis-cat" class="dm-input" data-cat><option value="">Todas</option><option>Café</option><option>Accesorios</option><option>Otros</option></select></div>
          </div>
          <div class="mt-4 hidden grid-cols-[2fr_1.3fr_80px_120px_150px] gap-3 px-4 text-sm font-semibold text-slate-600 lg:grid"><span>Producto</span><span>Existencia</span><span>Precio</span><span>Estado</span><span></span></div>
          <ul class="mt-2 space-y-2" data-inv></ul>
          <p class="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-base text-slate-700" data-inv-empty hidden>No hay productos que coincidan con la búsqueda.</p>
        </div>

        <!-- NUEVA VENTA -->
        <div role="tabpanel" id="sis-p-venta" aria-labelledby="sis-t-venta" data-tabpanel="venta" tabindex="0" hidden>
          <h3 class="font-display text-2xl font-bold text-slate-900">Nueva venta</h3>
          <p class="text-base text-slate-600">Toca los productos para agregarlos al ticket.</p>
          <div class="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
            <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3" data-pos></ul>
            <div class="dm-card h-fit">
              <h4 class="text-base font-bold text-slate-900">Ticket</h4>
              <ul class="mt-3 space-y-2" data-ticket></ul>
              <p class="mt-3 text-base text-slate-600" data-ticket-empty>Aún no hay productos.</p>
              <div class="mt-4 border-t border-slate-200 pt-4">
                <div class="flex items-center justify-between text-lg font-bold text-slate-900"><span>Total</span><span class="tabular-nums" data-total>$0</span></div>
                <label for="sis-pago" class="dm-label mt-3">Método de pago</label>
                <select id="sis-pago" class="dm-input" data-pago><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option></select>
                <button type="button" class="dm-btn dm-btn-primary mt-4 w-full !min-h-[46px] text-base" data-cobrar disabled>Cobrar</button>
              </div>
            </div>
          </div>
        </div>

        <!-- REPORTES -->
        <div role="tabpanel" id="sis-p-reportes" aria-labelledby="sis-t-reportes" data-tabpanel="reportes" tabindex="0" hidden>
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div><h3 class="font-display text-2xl font-bold text-slate-900">Reportes</h3><p class="text-base text-slate-600">Calculados con las ventas de hoy.</p></div>
            <button type="button" class="dm-btn" data-export>${icon('download', 'h-4 w-4')} Exportar a Excel</button>
          </div>
          <div class="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <div class="dm-card"><h4 class="text-base font-bold text-slate-900">Ingresos por producto</h4><ul class="mt-3 space-y-3" data-rep-prod></ul></div>
            <div class="dm-card"><h4 class="text-base font-bold text-slate-900">Métodos de pago</h4><ul class="mt-3 space-y-3" data-rep-pay></ul></div>
          </div>
        </div>
      </div>
    </div>
  </div>
  ${footnote('Cobra una venta y observa cómo cambian el resumen, el inventario y los reportes.')}`;

  const select = wireTabs(root, (name) => {
    if (name === 'resumen' && hadSale) task('sistemas', 'resumen');
  });

  const kpis = q(root, '[data-kpis]');
  const chart = q(root, '[data-chart]');
  const lowList = q(root, '[data-lowlist]');
  const lowCount = q(root, '[data-lowcount]');
  const feed = q(root, '[data-feed]');
  const inv = q(root, '[data-inv]');
  const invEmpty = q(root, '[data-inv-empty]');
  const search = q<HTMLInputElement>(root, '[data-search]');
  const cat = q<HTMLSelectElement>(root, '[data-cat]');
  const pos = q(root, '[data-pos]');
  const tk = q(root, '[data-ticket]');
  const tkEmpty = q(root, '[data-ticket-empty]');
  const totalEl = q(root, '[data-total]');
  const pago = q<HTMLSelectElement>(root, '[data-pago]');
  const cobrar = q<HTMLButtonElement>(root, '[data-cobrar]');
  const repProd = q(root, '[data-rep-prod]');
  const repPay = q(root, '[data-rep-pay]');
  const bell = q<HTMLButtonElement>(root, '[data-bell]');
  const bellN = q(root, '[data-bell-n]');
  const alerts = q(root, '[data-alerts]');

  const stats = () => {
    const n = sales.length;
    const income = sales.reduce((s, x) => s + x.total, 0);
    return { n, income, avg: Math.round(income / Math.max(n, 1)) };
  };

  const render = () => {
    const s = stats();
    const low = prods.filter(isLow);
    kpis.innerHTML = [
      ['Ventas de hoy', String(s.n), '+12 % vs. ayer', 'text-emerald-700'],
      ['Ingresos de hoy', mxn.format(s.income), '+8 % vs. ayer', 'text-emerald-700'],
      ['Ticket promedio', mxn.format(s.avg), 'Por venta', 'text-slate-600'],
      ['Por reabastecer', String(low.length), low.length ? 'Requieren atención' : 'Todo en orden', low.length ? 'text-amber-800' : 'text-emerald-700']
    ]
      .map(([l, v, d, c]) => `<div class="dm-card"><dt class="text-sm font-medium text-slate-600">${l}</dt><dd class="mt-1 text-2xl font-bold tabular-nums text-slate-900">${v}</dd><dd class="mt-1 text-sm font-medium ${c}">${d}</dd></div>`)
      .join('');

    // gráfica
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Hoy'];
    const vals = [...week, s.n];
    const max = Math.max(...vals, 24) * 1.12;
    chart.setAttribute('aria-label', 'Ventas de los últimos siete días: ' + vals.map((v, i) => `${days[i]} ${v}`).join(', '));
    chart.innerHTML = vals
      .map((v, i) => {
        const last = i === vals.length - 1;
        return `<div class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"><span class="text-sm font-semibold tabular-nums text-slate-800">${v}</span><div class="w-full rounded-t-md ${last ? 'bg-blue-700' : 'bg-blue-300'} transition-[height] duration-500" style="height:${(v / max) * 78}%"></div></div>`;
      })
      .join('');
    // etiquetas de días debajo de la gráfica
    let labels = chart.nextElementSibling as HTMLElement | null;
    if (!labels || !labels.hasAttribute('data-days')) {
      labels = document.createElement('div');
      labels.setAttribute('data-days', '');
      labels.className = 'mt-1 flex gap-2 sm:gap-3';
      chart.after(labels);
    }
    labels.innerHTML = days.map((d, i) => `<span class="min-w-0 flex-1 text-center text-sm ${i === days.length - 1 ? 'font-bold text-slate-900' : 'text-slate-600'}">${d}</span>`).join('');

    lowCount.textContent = String(low.length);
    lowList.innerHTML = low.length
      ? low.map((p) => `<li class="flex items-center justify-between gap-3 rounded-lg bg-amber-50 px-3 py-2"><div class="min-w-0"><p class="truncate text-base font-semibold text-slate-900">${esc(p.name)}</p><p class="text-sm text-amber-900">Quedan ${p.stock} · mínimo ${p.min}</p></div><button type="button" class="dm-btn !min-h-[36px] shrink-0" data-restock="${p.id}">Reabastecer<span class="visually-hidden">: ${esc(p.name)}</span></button></li>`).join('')
      : '<li class="rounded-lg bg-emerald-50 px-3 py-3 text-base font-medium text-emerald-800">Todo en orden: ningún producto por debajo del mínimo.</li>';

    feed.innerHTML = sales
      .slice(0, 5)
      .map((x) => {
        const names = x.lines.map((l) => `${l.qty} × ${byId(l.id).name}`).join(', ');
        return `<li class="flex items-center gap-3 py-2.5"><span class="w-12 shrink-0 font-mono text-sm tabular-nums text-slate-600">${x.t}</span><span class="min-w-0 flex-1 truncate text-base text-slate-800">#${x.id} · ${esc(names)}</span><span class="dm-chip dm-muted">${x.pago}</span><span class="w-16 shrink-0 text-right text-base font-semibold tabular-nums text-slate-900">${mxn.format(x.total)}</span></li>`;
      })
      .join('');

    bellN.textContent = String(low.length);
    bellN.hidden = low.length === 0;
    renderAlerts();
    renderInv();
    renderPos();
    renderTicket();
    renderReports();
  };

  const renderAlerts = () => {
    const low = prods.filter(isLow);
    alerts.innerHTML = `<p class="text-base font-bold text-slate-900">Alertas de inventario</p><ul class="mt-2 space-y-2">${
      low.length
        ? low.map((p) => `<li class="flex items-center justify-between gap-2 text-base text-slate-800"><span class="min-w-0 truncate">${esc(p.name)} <span class="text-amber-900">(${p.stock})</span></span><button type="button" class="dm-btn !min-h-[34px] !px-2.5" data-restock="${p.id}">+10<span class="visually-hidden"> a ${esc(p.name)}</span></button></li>`).join('')
        : '<li class="text-base text-emerald-800">Todo en orden.</li>'
    }</ul>`;
  };

  const renderInv = () => {
    const term = search.value.trim().toLowerCase();
    const c = cat.value;
    const rows = prods.filter((p) => (!term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)) && (!c || p.cat === c));
    invEmpty.hidden = rows.length > 0;
    inv.innerHTML = rows
      .map((p) => {
        const low = isLow(p);
        const chip = p.stock === 0 ? '<span class="dm-chip dm-err">Agotado</span>' : low ? '<span class="dm-chip dm-warn">Stock bajo</span>' : '<span class="dm-chip dm-ok">Disponible</span>';
        return `<li class="dm-card grid items-center gap-3 !py-3 lg:grid-cols-[2fr_1.3fr_80px_120px_150px]">
          <div class="flex items-center gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${tone(p.cat)}" aria-hidden="true">${initials(p.name)}</span><div class="min-w-0"><p class="truncate text-base font-semibold text-slate-900">${esc(p.name)}</p><p class="text-sm text-slate-600">${p.sku} · ${p.cat}</p></div></div>
          <div class="flex items-center gap-2"><div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><div class="h-2 rounded-full ${low ? 'bg-amber-600' : 'bg-emerald-600'}" style="width:${(p.stock / p.max) * 100}%"></div></div><span class="w-16 text-sm tabular-nums text-slate-700">${p.stock} pzas</span></div>
          <p class="text-base tabular-nums text-slate-800">${mxn.format(p.price)}</p><div>${chip}</div>
          <div>${low ? `<button type="button" class="dm-btn w-full" data-restock="${p.id}">Reabastecer +10<span class="visually-hidden">: ${esc(p.name)}</span></button>` : ''}</div></li>`;
      })
      .join('');
  };

  const renderPos = () => {
    pos.innerHTML = prods
      .map((p) => {
        const left = p.stock - (ticket.get(p.id) ?? 0);
        return `<li><button type="button" data-add="${p.id}" ${left <= 0 ? 'disabled' : ''} class="dm-card flex h-full w-full flex-col items-start gap-1 !p-3 text-left transition-colors hover:border-blue-500 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${tone(p.cat)}" aria-hidden="true">${initials(p.name)}</span>
          <span class="text-base font-semibold leading-tight text-slate-900">${esc(p.name)}</span>
          <span class="text-base font-bold tabular-nums text-slate-900">${mxn.format(p.price)}</span>
          <span class="text-sm ${left <= p.min ? 'text-amber-900' : 'text-slate-600'}">${left <= 0 ? 'Sin existencia' : left + ' disponibles'}</span></button></li>`;
      })
      .join('');
  };

  const renderTicket = () => {
    const items = [...ticket.entries()];
    tkEmpty.hidden = items.length > 0;
    let total = 0;
    tk.innerHTML = items
      .map(([id, qty]) => {
        const p = byId(id);
        total += p.price * qty;
        return `<li class="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2"><span class="min-w-0 flex-1 truncate text-base text-slate-900">${esc(p.name)}</span>
          <span class="flex items-center gap-1"><button type="button" class="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-800 hover:bg-white" data-dec="${id}" aria-label="Quitar una pieza de ${esc(p.name)}">${icon('minus', 'h-4 w-4')}</button><span class="w-6 text-center text-base font-semibold tabular-nums">${qty}</span><button type="button" class="flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 text-slate-800 hover:bg-white disabled:opacity-40" data-add="${id}" ${qty >= p.stock ? 'disabled' : ''} aria-label="Agregar una pieza de ${esc(p.name)}">${icon('plus', 'h-4 w-4')}</button></span>
          <span class="w-16 text-right text-base font-semibold tabular-nums">${mxn.format(p.price * qty)}</span></li>`;
      })
      .join('');
    totalEl.textContent = mxn.format(total);
    cobrar.disabled = items.length === 0;
    cobrar.textContent = items.length ? `Cobrar ${mxn.format(total)}` : 'Cobrar';
  };

  const renderReports = () => {
    const rev = new Map<string, number>();
    const pay = new Map<string, number>();
    sales.forEach((s) => {
      s.lines.forEach((l) => rev.set(l.id, (rev.get(l.id) ?? 0) + byId(l.id).price * l.qty));
      pay.set(s.pago, (pay.get(s.pago) ?? 0) + s.total);
    });
    const bar = (label: string, v: number, max: number, color: string) =>
      `<li><div class="flex justify-between text-base"><span class="text-slate-800">${esc(label)}</span><span class="font-semibold tabular-nums text-slate-900">${mxn.format(v)}</span></div><div class="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200"><div class="h-2.5 rounded-full ${color}" style="width:${(v / max) * 100}%"></div></div></li>`;
    const rp = [...rev.entries()].sort((a, b) => b[1] - a[1]);
    repProd.innerHTML = rp.map(([id, v]) => bar(byId(id).name, v, rp[0][1], 'bg-blue-600')).join('');
    const py = [...pay.entries()].sort((a, b) => b[1] - a[1]);
    repPay.innerHTML = py.map(([m, v]) => bar(m, v, py[0][1], 'bg-emerald-600')).join('');
  };

  // ---- Eventos ----
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const restock = t.closest<HTMLElement>('[data-restock]');
    if (restock) {
      const p = byId(restock.dataset.restock!);
      p.stock = Math.min(p.max, p.stock + 10);
      render();
      toast(root, `Reabastecido: ${p.name}. Ahora hay ${p.stock} piezas.`, 'ok');
      task('sistemas', 'restock');
      return;
    }
    const add = t.closest<HTMLButtonElement>('[data-add]');
    if (add && !add.disabled) {
      const id = add.dataset.add!;
      ticket.set(id, (ticket.get(id) ?? 0) + 1);
      renderPos();
      renderTicket();
      return;
    }
    const dec = t.closest<HTMLElement>('[data-dec]');
    if (dec) {
      const id = dec.dataset.dec!;
      const n = (ticket.get(id) ?? 0) - 1;
      if (n <= 0) ticket.delete(id);
      else ticket.set(id, n);
      renderPos();
      renderTicket();
    }
  });

  cobrar.addEventListener('click', () => {
    if (!ticket.size) return;
    const lines = [...ticket.entries()].map(([id, qty]) => ({ id, qty }));
    const total = lines.reduce((s, l) => s + byId(l.id).price * l.qty, 0);
    lines.forEach((l) => (byId(l.id).stock -= l.qty));
    sales.unshift({ id: nextId++, t: hhmm(), lines, total, pago: pago.value });
    ticket.clear();
    hadSale = true;
    render();
    toast(root, `Venta #${nextId - 1} cobrada por ${mxn.format(total)}. Ya aparece en el resumen y en los reportes.`, 'ok');
    task('sistemas', 'venta');
  });

  search.addEventListener('input', renderInv);
  cat.addEventListener('change', renderInv);
  q<HTMLInputElement>(root, '[data-gsearch]').addEventListener('input', (e) => {
    search.value = (e.target as HTMLInputElement).value;
    select('inventario');
    renderInv();
  });
  q(root, '[data-export]').addEventListener('click', () => toast(root, 'En un sistema real aquí se descargaría el reporte en Excel.', 'info'));

  const closeBell = () => {
    alerts.hidden = true;
    bell.setAttribute('aria-expanded', 'false');
  };
  bell.addEventListener('click', () => {
    const open = alerts.hidden;
    alerts.hidden = !open;
    bell.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!alerts.hidden && !(e.target as HTMLElement).closest('[data-bell], [data-alerts]')) closeBell();
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !alerts.hidden) {
      e.stopPropagation();
      closeBell();
      bell.focus();
    }
  });

  render();
}
