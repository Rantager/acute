// Ejemplo ilustrativo: de una hoja de Excel desordenada a un sistema de clientes (datos ficticios).
import { esc, footnote, icon, q, qa, setPressed, sleep, task } from './common';

type Problem = 'dup' | 'tel' | 'fecha' | 'ciudad';
type Row = { cells: [string, string, string, string, string]; p: Problem[] };

export function initExcel(root: HTMLElement) {
  const raw: Row[] = [
    { cells: ['Juan Pérez', '3125550123', '12/03/2026', 'Colima', '$1,200'], p: ['fecha'] },
    { cells: ['juan perez', '', 'marzo 12', 'colima', '1200'], p: ['dup', 'tel', 'fecha', 'ciudad'] },
    { cells: ['Ana López', '312-555-0101', '2026-03-14', 'Tecomán', '$850'], p: ['fecha'] },
    { cells: ['ANA LOPEZ', '3125550101', '14/3', 'Tecoman', '850'], p: ['dup', 'fecha', 'ciudad'] },
    { cells: ['Carlos Ruiz', '313 555 0144', '10/03/2026', 'Colima', '$2,300'], p: ['fecha'] },
    { cells: ['Distribuidora Mar', '3125550178', '10-mar-26', 'Colima', '$5,400'], p: ['fecha'] },
    { cells: ['Marta Solís', '312555019', '05/03/2026', 'Villa de Álvarez', '$640'], p: ['tel', 'fecha'] },
    { cells: ['Carlos Ruiz', '3135550144', '10/03/2026', 'Colima', '$2,300'], p: ['dup', 'fecha'] },
    { cells: ['Pedro Lara', '', '01/03/2026', 'Manzanillo', '$980'], p: ['tel', 'fecha'] },
    { cells: ['M. Solis', '3125550190', '5 de marzo', 'Villa de Alvarez', '$640'], p: ['dup', 'fecha', 'ciudad'] }
  ];
  const problems: { key: Problem; title: string; text: string; n: number }[] = [
    { key: 'dup', title: 'Clientes repetidos', text: 'La misma persona aparece con nombres escritos distinto.', n: 4 },
    { key: 'tel', title: 'Teléfonos incompletos o vacíos', text: 'Hay números con dígitos de menos o sin captura.', n: 3 },
    { key: 'fecha', title: 'Fechas en formatos distintos', text: 'Cuesta ordenar o filtrar por fecha.', n: 10 },
    { key: 'ciudad', title: 'Ciudades escritas de varias formas', text: 'Con y sin acentos, en mayúsculas o minúsculas.', n: 3 }
  ];
  const clean = [
    { name: 'Juan Pérez', tel: '312 555 0123', city: 'Colima', date: '12 mar 2026', amount: '$1,200', ok: true, rows: [1, 2], changes: ['Nombre unificado: «juan perez» → «Juan Pérez»', 'Ciudad corregida: «colima» → «Colima»', 'Fecha normalizada: «marzo 12» → 12 mar 2026'] },
    { name: 'Ana López', tel: '312 555 0101', city: 'Tecomán', date: '14 mar 2026', amount: '$850', ok: true, rows: [3, 4], changes: ['Nombre unificado: «ANA LOPEZ» → «Ana López»', 'Teléfono con formato uniforme', 'Ciudad corregida: «Tecoman» → «Tecomán»'] },
    { name: 'Carlos Ruiz', tel: '313 555 0144', city: 'Colima', date: '10 mar 2026', amount: '$2,300', ok: true, rows: [5, 8], changes: ['Fila repetida eliminada', 'Teléfono con formato uniforme'] },
    { name: 'Distribuidora Mar', tel: '312 555 0178', city: 'Colima', date: '10 mar 2026', amount: '$5,400', ok: true, rows: [6], changes: ['Fecha normalizada: «10-mar-26» → 10 mar 2026'] },
    { name: 'Marta Solís', tel: '312 555 0190', city: 'Villa de Álvarez', date: '05 mar 2026', amount: '$640', ok: true, rows: [7, 10], changes: ['Teléfono completado con el de «M. Solis»: 312 555 0190', 'Nombre unificado: «M. Solis» → «Marta Solís»', 'Ciudad corregida: «Villa de Alvarez» → «Villa de Álvarez»'] },
    { name: 'Pedro Lara', tel: '—', city: 'Manzanillo', date: '01 mar 2026', amount: '$980', ok: false, rows: [9], changes: ['Sin teléfono en el archivo: queda marcado para completarlo'] }
  ];
  const steps = ['Leyendo el archivo (10 filas)', 'Detectando clientes repetidos (4)', 'Unificando nombres, ciudades, fechas y montos', 'Validando teléfonos (1 por completar)', 'Cargando al sistema y creando un respaldo'];
  const cols = ['A', 'B', 'C', 'D', 'E'];
  const heads = ['Cliente', 'Teléfono', 'Fecha', 'Ciudad', 'Monto'];

  root.classList.add('dm-window');
  root.innerHTML = `
  <div class="dm-titlebar" data-titlebar><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><p class="ml-2 text-sm font-semibold text-slate-700" data-title>clientes_2026_final_v3.xlsx</p></div>

  <!-- ANTES -->
  <div class="bg-slate-100 p-4 sm:p-6" data-stage="antes">
    <div class="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
      <div class="min-w-0 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-lg">
        <div class="flex items-center gap-1 overflow-hidden whitespace-nowrap bg-emerald-800 px-3 py-1.5 text-sm text-white" aria-hidden="true"><span class="font-bold">Excel</span><span class="mx-2 opacity-60">|</span><span>Archivo</span><span class="ml-3">Inicio</span><span class="ml-3 hidden sm:inline">Insertar</span><span class="ml-3 hidden sm:inline">Datos</span></div>
        <div class="flex items-center gap-2 border-b border-slate-300 bg-white px-3 py-1.5 text-sm"><span class="w-12 rounded border border-slate-300 px-2 py-0.5 text-center tabular-nums text-slate-700" data-cellref>A1</span><span class="text-slate-500" aria-hidden="true">fx</span><span class="min-w-0 flex-1 truncate text-slate-900" data-formula>Cliente</span></div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[560px] border-collapse text-left text-sm" data-sheet>
            <caption class="visually-hidden">Hoja de cálculo original con datos desordenados. Selecciona una celda para ver su contenido.</caption>
            <thead><tr class="bg-slate-200 text-slate-800"><th class="w-10 border border-slate-300"></th>${cols.map((c, i) => `<th scope="col" class="border border-slate-300 px-3 py-1.5 text-center font-semibold">${c}<span class="visually-hidden"> · ${heads[i]}</span></th>`).join('')}</tr>
              <tr class="bg-white font-bold text-slate-900"><th class="border border-slate-300 bg-slate-200 text-center text-slate-700">1</th>${heads.map((h) => `<th scope="col" class="border border-slate-300 px-3 py-1.5">${h}</th>`).join('')}</tr></thead>
            <tbody>${raw
              .map(
                (r, i) => `<tr><th scope="row" class="border border-slate-300 bg-slate-200 px-2 py-1.5 text-center font-normal text-slate-700">${i + 2}</th>${r.cells
                  .map((c, j) => {
                    const pj: Problem[] = j === 0 ? ['dup'] : j === 1 ? ['tel'] : j === 2 ? ['fecha'] : j === 3 ? ['ciudad'] : [];
                    const prob = pj.find((x) => r.p.includes(x));
                    return `<td tabindex="0" data-cell="${cols[j]}${i + 2}" data-val="${esc(c)}" ${prob ? `data-p="${prob}"` : ''} class="cursor-cell border border-slate-300 px-3 py-1.5 text-slate-900 focus:outline-2">${c ? esc(c) : '<span class="text-slate-600">(vacío)</span>'}</td>`;
                  })
                  .join('')}</tr>`
              )
              .join('')}</tbody>
          </table>
        </div>
        <div class="flex gap-1 border-t border-slate-300 bg-slate-100 px-3 py-1.5 text-sm text-slate-700" aria-hidden="true"><span class="rounded-t bg-white px-3 py-0.5 font-semibold text-emerald-800">Clientes</span><span class="px-3 py-0.5">Hoja2</span><span class="px-3 py-0.5">Copia de Clientes</span></div>
      </div>

      <div class="space-y-4">
        <div class="dm-card">
          <h3 class="text-lg font-bold text-slate-900">Lo que revisamos en este archivo</h3>
          <p class="mt-1 text-base text-slate-700">Toca un problema para ver dónde está.</p>
          <ul class="mt-3 space-y-2">${problems
            .map(
              (p) => `<li><button type="button" class="flex w-full items-start gap-3 rounded-xl border border-slate-300 bg-white p-3 text-left hover:bg-slate-50 aria-pressed:border-amber-600 aria-pressed:bg-amber-50" data-problem="${p.key}" aria-pressed="false">
              <span class="dm-chip dm-err min-w-[2.5rem] shrink-0 justify-center">${p.n}</span><span><span class="block text-base font-semibold text-slate-900">${p.title}</span><span class="block text-sm text-slate-700">${p.text}</span></span></button></li>`
            )
            .join('')}</ul>
        </div>
        <button type="button" class="dm-btn dm-btn-primary w-full !min-h-[52px] text-base" data-run>${icon('database', 'h-5 w-5')} Importar y depurar</button>
      </div>
    </div>
  </div>

  <!-- PROGRESO -->
  <div class="bg-slate-100 p-6 sm:p-10" data-stage="progreso" hidden>
    <div class="dm-card mx-auto max-w-xl !p-6">
      <h3 class="text-xl font-bold text-slate-900">Importando y depurando…</h3>
      <div class="mt-4 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Progreso de la importación" data-bar><div class="h-full w-0 rounded-full bg-blue-600 transition-[width] duration-500" data-bar-fill></div></div>
      <ol class="mt-5 space-y-3" data-steps aria-live="polite"></ol>
    </div>
  </div>

  <!-- DESPUÉS -->
  <div class="bg-slate-50 p-4 sm:p-6" data-stage="despues" hidden>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3"><span class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">${icon('users')}</span><div><h3 class="font-display text-2xl font-bold text-slate-900">Clientes</h3><p class="text-base text-slate-600">Sistema de Café Montaña (ejemplo)</p></div></div>
      <button type="button" class="dm-btn" data-reset>Ver el archivo original</button>
    </div>
    <dl class="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      ${[['Filas en el archivo', '10', 'text-slate-900'], ['Clientes únicos', '6', 'text-emerald-700'], ['Duplicados fusionados', '4', 'text-slate-900'], ['Por completar', '1', 'text-amber-800']].map(([l, v, c]) => `<div class="dm-card"><dt class="text-sm text-slate-600">${l}</dt><dd class="mt-1 text-2xl font-bold tabular-nums ${c}">${v}</dd></div>`).join('')}
    </dl>
    <div class="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <div class="min-w-0">
        <label for="xl-buscar" class="dm-label">Buscar cliente</label>
        <input id="xl-buscar" type="search" class="dm-input sm:max-w-sm" placeholder="Ej. Ana…" autocomplete="off" data-search />
        <div class="mt-3 overflow-x-auto rounded-xl border border-slate-300 bg-white">
          <table class="w-full min-w-[600px] text-left text-base"><caption class="visually-hidden">Clientes ya ordenados. Selecciona uno para ver qué cambió.</caption>
            <thead class="bg-slate-100 text-sm text-slate-700"><tr><th scope="col" class="px-4 py-2.5">Cliente</th><th scope="col" class="px-4 py-2.5">Teléfono</th><th scope="col" class="px-4 py-2.5">Ciudad</th><th scope="col" class="px-4 py-2.5">Último pedido</th><th scope="col" class="px-4 py-2.5 text-right">Monto</th><th scope="col" class="px-4 py-2.5">Estado</th></tr></thead>
            <tbody data-clean></tbody></table>
        </div>
        <p class="mt-3 text-base text-slate-700" data-empty hidden>No se encontraron clientes con ese nombre.</p>
      </div>
      <aside class="dm-card h-fit" aria-live="polite" data-detail></aside>
    </div>
  </div>
  ${footnote()}`;

  const stages = { antes: q(root, '[data-stage="antes"]'), progreso: q(root, '[data-stage="progreso"]'), despues: q(root, '[data-stage="despues"]') };
  const show = (n: keyof typeof stages) => (Object.keys(stages) as (keyof typeof stages)[]).forEach((k) => (stages[k].hidden = k !== n));
  const title = q(root, '[data-title]');
  const sheet = q(root, '[data-sheet]');
  const probBtns = qa(root, '[data-problem]');

  // Celdas: mostrar contenido en la barra de fórmulas
  const selectCell = (td: HTMLElement) => {
    q(root, '[data-cellref]').textContent = td.dataset.cell!;
    q(root, '[data-formula]').textContent = td.dataset.val || '(vacío)';
  };
  sheet.addEventListener('click', (e) => {
    const td = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]');
    if (td) selectCell(td);
  });
  sheet.addEventListener('focusin', (e) => {
    const td = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]');
    if (td) selectCell(td);
  });

  // Problemas: resaltar celdas
  const hl = (key: Problem | null) => {
    qa(sheet, '[data-p]').forEach((c) => {
      const on = !!key && c.dataset.p === key;
      c.classList.toggle('bg-amber-200', on);
      c.classList.toggle('font-semibold', on);
      c.classList.toggle('text-amber-950', on);
    });
  };
  probBtns.forEach((b) =>
    b.addEventListener('click', () => {
      const wasOn = b.getAttribute('aria-pressed') === 'true';
      probBtns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
      if (!wasOn) {
        setPressed([b], b);
        hl(b.dataset.problem as Problem);
        task('excel', 'problema');
      } else hl(null);
    })
  );

  // Sistema
  const tbody = q(root, '[data-clean]');
  const detail = q(root, '[data-detail]');
  const search = q<HTMLInputElement>(root, '[data-search]');
  const empty = q(root, '[data-empty]');
  let selected: string | null = null;

  const renderDetail = () => {
    const c = clean.find((x) => x.name === selected);
    if (!c) {
      detail.innerHTML = `<h4 class="text-base font-bold text-slate-900">¿Qué se hizo con cada cliente?</h4><p class="mt-2 text-base text-slate-700">Selecciona un cliente de la tabla para ver sus datos originales y los cambios que se aplicaron.</p>`;
      return;
    }
    detail.innerHTML = `<h4 class="text-base font-bold text-slate-900">${esc(c.name)}</h4>
      <p class="mt-1 text-sm font-semibold text-slate-600">Filas del archivo original</p><p class="text-base text-slate-900">${c.rows.map((n) => 'Fila ' + (n + 1)).join(' y ')}</p>
      <p class="mt-3 text-sm font-semibold text-slate-600">Cambios aplicados</p>
      <ul class="mt-1 space-y-1.5">${c.changes.map((t) => `<li class="flex gap-2 text-base text-slate-800"><span class="mt-0.5 text-emerald-700" aria-hidden="true">${icon('check', 'h-4 w-4')}</span>${esc(t)}</li>`).join('')}</ul>`;
  };

  const renderClean = () => {
    const term = search.value.trim().toLowerCase();
    const rows = clean.filter((c) => !term || c.name.toLowerCase().includes(term));
    empty.hidden = rows.length > 0;
    tbody.innerHTML = rows
      .map(
        (c) => `<tr class="border-t border-slate-200 ${selected === c.name ? 'bg-blue-50' : ''}"><th scope="row" class="px-4 py-2.5"><button type="button" class="text-left font-semibold text-blue-800 underline underline-offset-2 hover:no-underline" data-client="${esc(c.name)}">${esc(c.name)}</button></th>
        <td class="whitespace-nowrap px-4 py-2.5 tabular-nums text-slate-800">${c.tel}</td><td class="whitespace-nowrap px-4 py-2.5 text-slate-800">${esc(c.city)}</td><td class="whitespace-nowrap px-4 py-2.5 text-slate-800">${c.date}</td><td class="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-slate-800">${c.amount}</td>
        <td class="px-4 py-2.5">${c.ok ? '<span class="dm-chip dm-ok">Completo</span>' : '<span class="dm-chip dm-warn">Falta teléfono</span>'}</td></tr>`
      )
      .join('');
  };
  search.addEventListener('input', () => {
    renderClean();
    if (search.value.trim()) task('excel', 'busqueda');
  });
  tbody.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-client]');
    if (!b) return;
    selected = b.dataset.client!;
    renderClean();
    renderDetail();
    q<HTMLElement>(root, `[data-client="${selected}"]`)?.focus();
  });

  let running = false;
  q(root, '[data-run]').addEventListener('click', async () => {
    if (running) return;
    running = true;
    show('progreso');
    const list = q(root, '[data-steps]');
    const fill = q(root, '[data-bar-fill]');
    const bar = q(root, '[data-bar]');
    list.innerHTML = steps.map((s) => `<li class="flex items-center gap-3 text-base text-slate-700"><span class="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-700" data-dot>·</span>${s}</li>`).join('');
    fill.style.width = '0%';
    bar.setAttribute('aria-valuenow', '0');
    const items = qa(list, 'li');
    for (let i = 0; i < steps.length; i++) {
      await sleep(600);
      const dot = q(items[i], '[data-dot]');
      dot.textContent = '✓';
      dot.className = 'flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white';
      items[i].className = 'flex items-center gap-3 text-base font-semibold text-slate-900';
      const pct = Math.round(((i + 1) / steps.length) * 100);
      fill.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', String(pct));
    }
    await sleep(350);
    title.textContent = 'Sistema de clientes · Café Montaña (ejemplo)';
    selected = null;
    renderClean();
    renderDetail();
    show('despues');
    task('excel', 'importar');
    q(root, '#xl-buscar').focus();
    running = false;
  });

  q(root, '[data-reset]').addEventListener('click', () => {
    title.textContent = 'clientes_2026_final_v3.xlsx';
    search.value = '';
    show('antes');
    q(root, '[data-run]').focus();
  });
}
