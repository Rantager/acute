// Ejemplo ilustrativo: una venta recorre pagos, facturación, inventario y WhatsApp (datos ficticios).
import { esc, footnote, hhmm, icon, q, qa, sleep, task } from './common';

type NodeId = 'tienda' | 'pagos' | 'factura' | 'inventario' | 'whatsapp';
type State = 'wait' | 'run' | 'auto' | 'manual';

export function initIntegraciones(root: HTMLElement) {
  const nodes: { id: NodeId; name: string; sub: string; icon: string; fixed?: boolean }[] = [
    { id: 'tienda', name: 'Tienda en línea', sub: 'Llega el pedido', icon: 'store', fixed: true },
    { id: 'pagos', name: 'Pagos', sub: 'Se cobra la tarjeta', icon: 'card' },
    { id: 'factura', name: 'Facturación', sub: 'Se emite la factura', icon: 'receipt' },
    { id: 'inventario', name: 'Inventario', sub: 'Se descuenta el stock', icon: 'box' },
    { id: 'whatsapp', name: 'WhatsApp', sub: 'Se avisa al cliente', icon: 'phone' }
  ];
  const on: Record<string, boolean> = { pagos: true, factura: true, inventario: true, whatsapp: true };
  const state: Record<NodeId, State> = { tienda: 'wait', pagos: 'wait', factura: 'wait', inventario: 'wait', whatsapp: 'wait' };

  root.classList.add('dm-window');
  root.innerHTML = `
  <div class="dm-titlebar"><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><p class="ml-2 text-sm font-semibold text-slate-700">Centro de integraciones</p></div>
  <div class="bg-slate-50 p-4 sm:p-6">
    <div class="grid gap-5 xl:grid-cols-[1fr_330px]">
      <div class="min-w-0 space-y-5">
        <div class="dm-card flex flex-wrap items-center justify-between gap-4">
          <div><p class="text-sm font-semibold text-slate-600">Venta de ejemplo</p><h3 class="text-xl font-bold text-slate-900">Pedido #1042 · 2 × Café en grano 1 kg</h3><p class="text-base text-slate-700">Cliente: Marta Solís · Total $480 · Pago con tarjeta</p></div>
          <button type="button" class="dm-btn dm-btn-primary !min-h-[50px] px-6 text-base" data-run>Simular la venta</button>
        </div>

        <ol class="grid gap-2 lg:grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr_28px_1fr] lg:items-stretch" data-flow aria-label="Recorrido de la venta">
          ${nodes
            .map(
              (n, i) => `${i > 0 ? `<li class="hidden items-center lg:flex" aria-hidden="true"><div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-300"><div class="h-1.5 w-0 rounded-full bg-emerald-600 transition-[width] duration-500" data-line="${n.id}"></div></div></li>` : ''}
              <li class="rounded-xl border border-slate-300 bg-white p-3" data-node="${n.id}">
                <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700" data-ico>${icon(n.icon, 'h-5 w-5')}</span>
                <p class="mt-2 text-base font-bold text-slate-900">${n.name}</p><p class="text-sm text-slate-600">${n.sub}</p>
                <span class="dm-chip dm-muted mt-2" data-state>En espera</span></li>`
            )
            .join('')}
        </ol>

        <p class="rounded-xl border border-slate-200 bg-white p-4 text-base text-slate-800" role="status" aria-live="polite" data-result>Pulsa «Simular la venta» para ver cómo viaja la información entre tus herramientas.</p>

        <div class="grid gap-4 lg:grid-cols-3">
          <div class="dm-card"><h4 class="flex items-center gap-2 text-base font-bold text-slate-900">${icon('receipt', 'h-5 w-5')} Factura</h4><div class="mt-3" data-p-factura></div></div>
          <div class="dm-card"><h4 class="flex items-center gap-2 text-base font-bold text-slate-900">${icon('box', 'h-5 w-5')} Inventario</h4><div class="mt-3" data-p-inventario></div></div>
          <div class="dm-card"><h4 class="flex items-center gap-2 text-base font-bold text-slate-900">${icon('phone', 'h-5 w-5')} Mensaje al cliente</h4><div class="mt-3" data-p-whatsapp></div></div>
        </div>
      </div>

      <div class="space-y-4">
        <div class="dm-card">
          <h3 class="text-base font-bold text-slate-900">Integraciones activas</h3>
          <ul class="mt-3 space-y-3">${nodes.filter((n) => !n.fixed).map((n) => `<li class="flex items-center justify-between gap-3"><span id="int-l-${n.id}" class="text-base text-slate-800">${n.name}</span><button type="button" role="switch" aria-checked="true" aria-labelledby="int-l-${n.id}" class="dm-switch" data-sw="${n.id}"></button></li>`).join('')}</ul>
          <p class="mt-3 text-sm text-slate-600">Apaga una y simula otra vez para ver qué tendrías que hacer a mano.</p>
        </div>
        <div class="rounded-xl border border-slate-700 bg-slate-900 p-4"><h3 class="text-base font-bold text-white">Registro de eventos</h3>
          <ul class="mt-2 max-h-60 min-h-[120px] space-y-1.5 overflow-y-auto font-mono text-sm text-slate-200" data-log aria-label="Registro de eventos"></ul><p class="font-mono text-sm text-slate-300" data-log-empty>Aquí aparecerán los eventos, uno por uno.</p></div>
      </div>
    </div>
  </div>
  ${footnote()}`;

  const run = q<HTMLButtonElement>(root, '[data-run]');
  const log = q(root, '[data-log]');
  const result = q(root, '[data-result]');
  const switches = qa<HTMLButtonElement>(root, '[data-sw]');
  const node = (id: NodeId) => q(root, `[data-node="${id}"]`);

  const placeholder = (t: string) => `<p class="rounded-lg bg-slate-50 px-3 py-3 text-base text-slate-600">${t}</p>`;
  const renderPreviews = () => {
    const f = state.factura;
    q(root, '[data-p-factura]').innerHTML =
      f === 'auto'
        ? `<div class="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800"><div class="flex justify-between font-bold"><span>Factura A-1042</span><span class="dm-chip dm-ok">Timbrada</span></div><p class="mt-1 text-slate-600">Cliente: Marta Solís</p><div class="mt-2 border-t border-slate-200 pt-2"><div class="flex justify-between"><span>2 × Café en grano 1 kg</span><span class="tabular-nums">$413.79</span></div><div class="flex justify-between text-slate-600"><span>IVA 16 %</span><span class="tabular-nums">$66.21</span></div><div class="mt-1 flex justify-between text-base font-bold"><span>Total</span><span class="tabular-nums">$480.00</span></div></div></div>`
        : f === 'manual'
          ? `<p class="rounded-lg bg-amber-50 px-3 py-3 text-base font-medium text-amber-900">Pendiente: alguien debe capturar la factura a mano.</p>`
          : placeholder('La factura aparecerá aquí cuando se emita.');
    const inv = state.inventario;
    q(root, '[data-p-inventario]').innerHTML =
      inv === 'auto'
        ? `<p class="text-base text-slate-800">Café en grano 1 kg</p><p class="mt-1 text-2xl font-bold tabular-nums text-slate-900"><span class="text-slate-500 line-through">14</span> → 12 <span class="text-base font-medium text-emerald-700">actualizado</span></p><div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div class="h-2 rounded-full bg-emerald-600" style="width:50%"></div></div>`
        : inv === 'manual'
          ? `<p class="text-base text-slate-800">Café en grano 1 kg</p><p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">14 <span class="text-base font-medium text-amber-900">sin actualizar</span></p><p class="mt-2 text-base font-medium text-amber-900">El sistema aún muestra 14: hay que ajustarlo a mano.</p>`
          : `<p class="text-base text-slate-800">Café en grano 1 kg</p><p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">14 <span class="text-base font-normal text-slate-600">piezas</span></p>`;
    const w = state.whatsapp;
    q(root, '[data-p-whatsapp]').innerHTML =
      w === 'auto'
        ? `<div class="rounded-lg bg-[#e5ddd5] p-3"><div class="ml-auto max-w-[95%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 text-sm text-slate-900 shadow"><p>Hola Marta, recibimos tu pago de $480. Tu factura va adjunta. ¡Gracias por tu compra!</p><p class="mt-1 text-right text-xs text-slate-600">${hhmm()} ✓✓</p></div></div>`
        : w === 'manual'
          ? `<p class="rounded-lg bg-amber-50 px-3 py-3 text-base font-medium text-amber-900">El cliente no recibió aviso: hay que escribirle a mano.</p>`
          : placeholder('Aquí verás el mensaje que recibe tu cliente.');
  };

  const paint = (id: NodeId) => {
    const n = node(id);
    const s = state[id];
    const chip = q(n, '[data-state]');
    const ico = q(n, '[data-ico]');
    n.className = 'rounded-xl border p-3 ' + (s === 'auto' ? 'border-emerald-400 bg-emerald-50' : s === 'manual' ? 'border-amber-400 bg-amber-50' : s === 'run' ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white');
    chip.className = 'dm-chip mt-2 ' + (s === 'auto' ? 'dm-ok' : s === 'manual' ? 'dm-warn' : s === 'run' ? 'dm-info' : 'dm-muted');
    chip.textContent = s === 'auto' ? (id === 'tienda' ? 'Recibido' : 'Automático') : s === 'manual' ? 'A mano' : s === 'run' ? 'Procesando…' : 'En espera';
    ico.className = 'flex h-10 w-10 items-center justify-center rounded-lg ' + (s === 'auto' ? 'bg-emerald-600 text-white' : s === 'manual' ? 'bg-amber-500 text-slate-900' : s === 'run' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700');
  };

  const reset = () => {
    (Object.keys(state) as NodeId[]).forEach((id) => {
      state[id] = 'wait';
      paint(id);
    });
    qa(root, '[data-line]').forEach((l) => (l.style.width = '0%'));
    log.innerHTML = '';
    q(root, '[data-log-empty]').hidden = true;
    renderPreviews();
  };

  switches.forEach((sw) =>
    sw.addEventListener('click', () => {
      const id = sw.dataset.sw!;
      on[id] = !on[id];
      sw.setAttribute('aria-checked', String(on[id]));
    })
  );

  const logAuto: Record<NodeId, string> = {
    tienda: 'Pedido #1042 recibido ($480)',
    pagos: 'Pago aprobado · ref. 8F21',
    factura: 'Factura A-1042 emitida y enviada',
    inventario: 'Inventario: Café en grano 14 → 12',
    whatsapp: 'WhatsApp enviado a Marta Solís'
  };
  const logManual: Record<NodeId, string> = {
    tienda: '',
    pagos: 'Cobro pendiente: registrarlo a mano',
    factura: 'Factura pendiente: capturarla a mano',
    inventario: 'Inventario sin actualizar: ajustarlo a mano',
    whatsapp: 'Cliente sin aviso: escribirle a mano'
  };

  let running = false;
  let runs = 0;
  run.addEventListener('click', async () => {
    if (running) return;
    running = true;
    run.disabled = true;
    switches.forEach((s) => (s.disabled = true));
    reset();
    result.textContent = 'Procesando la venta…';
    let auto = 0;
    let manual = 0;
    for (let i = 0; i < nodes.length; i++) {
      const id = nodes[i].id;
      state[id] = 'run';
      paint(id);
      await sleep(700);
      const automatic = id === 'tienda' || on[id];
      state[id] = automatic ? 'auto' : 'manual';
      paint(id);
      automatic ? auto++ : manual++;
      const li = document.createElement('li');
      li.textContent = `${hhmm()}  ${automatic ? logAuto[id] : logManual[id]}`;
      if (!automatic) li.className = 'text-amber-300';
      log.appendChild(li);
      log.scrollTop = log.scrollHeight;
      const line = root.querySelector<HTMLElement>(`[data-line="${nodes[i + 1]?.id}"]`);
      if (line) line.style.width = '100%';
      renderPreviews();
    }
    result.textContent =
      manual === 0
        ? 'Venta completada: los 5 pasos ocurrieron solos, sin capturar nada dos veces.'
        : `Venta completada: ${auto} de 5 pasos automáticos. Quedan ${manual} por hacer a mano, y por eso hay más riesgo de errores y olvidos.`;
    run.textContent = 'Simular otra vez';
    run.disabled = false;
    switches.forEach((s) => (s.disabled = false));
    runs += 1;
    task('integraciones', 'simular');
    if (manual > 0) task('integraciones', 'apagar');
    running = false;
  });

  (Object.keys(state) as NodeId[]).forEach(paint);
  renderPreviews();
}
