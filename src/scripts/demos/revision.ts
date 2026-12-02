// Ejemplo ilustrativo: informe de revisión técnica de un sistema existente (datos ficticios).
import { esc, footnote, icon, q, qa, setPressed, task } from './common';

type F = { id: string; level: 'Alta' | 'Media' | 'Baja'; cat: string; pts: number; impact: string; effort: string; week: 1 | 2 | 3; title: string; why: string; rec: string };

export function initRevision(root: HTMLElement) {
  const findings: F[] = [
    { id: 'f1', level: 'Alta', cat: 'Rendimiento', pts: 9, impact: 'Alto', effort: 'Medio', week: 1, title: 'Los reportes tardan más de 10 segundos en cargar', why: 'El equipo espera frente a la pantalla y evita consultar los reportes.', rec: 'Optimizar las consultas e incorporar índices en la base de datos.' },
    { id: 'f2', level: 'Alta', cat: 'Seguridad', pts: 8, impact: 'Alto', effort: 'Bajo', week: 1, title: 'Todos los usuarios tienen permisos de administrador', why: 'Cualquier persona puede ver o cambiar información que no le corresponde.', rec: 'Definir roles y limitar cada acceso a lo necesario.' },
    { id: 'f3', level: 'Alta', cat: 'Respaldos', pts: 7, impact: 'Alto', effort: 'Bajo', week: 1, title: 'No hay respaldos automáticos verificados', why: 'Si la información se daña, podría perderse sin posibilidad de recuperarla.', rec: 'Programar respaldos diarios y comprobar periódicamente su restauración.' },
    { id: 'f4', level: 'Media', cat: 'Seguridad', pts: 5, impact: 'Medio', effort: 'Medio', week: 2, title: 'Los precios pueden modificarse sin dejar registro', why: 'No se puede saber quién cambió un precio ni cuándo.', rec: 'Agregar un registro de auditoría con usuario, fecha y valor anterior.' },
    { id: 'f5', level: 'Media', cat: 'Rendimiento', pts: 3, impact: 'Medio', effort: 'Bajo', week: 2, title: 'Las imágenes del catálogo pesan más de 2 MB cada una', why: 'El catálogo tarda en abrir, sobre todo desde el celular.', rec: 'Comprimirlas y servir tamaños adaptados a cada pantalla.' },
    { id: 'f6', level: 'Baja', cat: 'Orden del código', pts: 2, impact: 'Bajo', effort: 'Medio', week: 3, title: 'Código duplicado en el módulo de pedidos', why: 'Cada cambio hay que hacerlo dos veces y aumenta el riesgo de errores.', rec: 'Unificar la lógica en un solo componente reutilizable.' }
  ];
  const base: Record<string, number> = { Rendimiento: 52, Seguridad: 45, Respaldos: 40, 'Orden del código': 75 };
  const applied = new Set<string>();
  let filter = 'todas';

  root.classList.add('dm-window');
  root.innerHTML = `
  <div class="dm-titlebar"><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><span class="dm-dot" aria-hidden="true"></span><p class="ml-2 text-sm font-semibold text-slate-700">Informe_revision_tecnica.pdf</p></div>
  <div class="bg-slate-300 p-3 sm:p-6">
    <article class="mx-auto max-w-[1120px] rounded-lg bg-white p-5 shadow-2xl sm:p-8" aria-label="Informe de revisión técnica">
      <header class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div class="flex items-center gap-3"><span class="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 font-display text-xl font-bold text-white" aria-hidden="true">A</span>
          <div><h3 class="font-display text-2xl font-bold text-slate-900">Informe de revisión técnica</h3><p class="text-base text-slate-600">Preparado por Acute</p></div></div>
        <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-base"><dt class="text-slate-600">Cliente</dt><dd class="font-semibold text-slate-900">Distribuidora Mar (ejemplo)</dd><dt class="text-slate-600">Sistema</dt><dd class="font-semibold text-slate-900">Pedidos y bodega</dd></dl>
      </header>

      <div class="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div>
          <div class="relative mx-auto h-44 w-44">
            <svg viewBox="0 0 120 120" class="h-full w-full -rotate-90" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" stroke-width="12"/><circle cx="60" cy="60" r="52" fill="none" stroke="#b45309" stroke-width="12" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="124" class="dm-ring-bar" data-ring/></svg>
            <p class="absolute inset-0 flex flex-col items-center justify-center"><span class="text-5xl font-bold tabular-nums text-slate-900" data-score>62</span><span class="text-sm text-slate-600">de 100</span></p>
          </div>
          <p class="mt-2 text-center text-lg font-bold text-slate-900" data-verdict>Requiere atención</p>
          <ul class="mt-4 space-y-3" data-cats></ul>
        </div>
        <div>
          <h4 class="text-lg font-bold text-slate-900">Resumen</h4>
          <p class="mt-1 text-base leading-relaxed text-slate-800" data-summary></p>
          <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
            <h4 class="text-lg font-bold text-slate-900">Hallazgos y recomendaciones</h4>
            <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar por prioridad">${['todas', 'Alta', 'Media', 'Baja'].map((f, i) => `<button type="button" class="dm-btn !min-h-[38px]" data-filter="${f}" aria-pressed="${i === 0}">${f === 'todas' ? 'Todas' : f}</button>`).join('')}</div>
          </div>
          <p class="mt-1 text-base text-slate-700">Marca una recomendación como aplicada y observa cómo mejora la puntuación.</p>
          <ul class="mt-3 space-y-2.5" data-findings></ul>
          <p class="mt-3 text-base text-slate-700" data-empty hidden>No hay hallazgos con esa prioridad.</p>
        </div>
      </div>

      <section class="mt-8 border-t border-slate-200 pt-6" aria-labelledby="rv-plan">
        <h4 id="rv-plan" class="text-lg font-bold text-slate-900">Plan de corrección</h4>
        <div class="mt-3 grid gap-3 md:grid-cols-3" data-plan></div>
      </section>
    </article>
  </div>
  ${footnote('La puntuación es de muestra.')}`;

  const ring = q(root, '[data-ring]') as unknown as SVGElement;
  const list = q(root, '[data-findings]');
  const empty = q(root, '[data-empty]');
  const buttons = qa(root, '[data-filter]');
  let reached = false;

  const render = () => {
    const score = Math.min(100, 62 + findings.filter((f) => applied.has(f.id)).reduce((s, f) => s + f.pts, 0));
    q(root, '[data-score]').textContent = String(score);
    ring.setAttribute('stroke-dashoffset', String(326.7 * (1 - score / 100)));
    const band = score < 70 ? ['#b45309', 'Requiere atención', 'El sistema funciona, pero tiene riesgos importantes: reportes lentos, accesos sin control y respaldos sin verificar. Conviene atender primero los hallazgos de prioridad alta.'] : score < 85 ? ['#1d4ed8', 'Aceptable', 'El sistema mejoró de forma importante. Quedan ajustes de prioridad media que reducen riesgos y lo mantienen ordenado.'] : ['#047857', 'Saludable', 'El sistema quedó en buen estado: es más rápido, tiene accesos controlados y respaldos verificados. Solo quedan mejoras menores.'];
    ring.setAttribute('stroke', band[0]);
    q(root, '[data-verdict]').textContent = band[1];
    q(root, '[data-summary]').textContent = band[2];

    q(root, '[data-cats]').innerHTML = Object.keys(base)
      .map((c) => {
        const v = Math.min(100, base[c] + findings.filter((f) => f.cat === c && applied.has(f.id)).reduce((s, f) => s + f.pts * 5, 0));
        return `<li><div class="flex justify-between text-base"><span class="font-medium text-slate-800">${c}</span><span class="tabular-nums text-slate-700">${v}/100</span></div><div class="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200"><div class="h-2.5 rounded-full ${v < 60 ? 'bg-amber-600' : v < 85 ? 'bg-blue-700' : 'bg-emerald-600'} transition-[width] duration-500" style="width:${v}%"></div></div></li>`;
      })
      .join('');

    const shown = findings.filter((f) => filter === 'todas' || f.level === filter);
    empty.hidden = shown.length > 0;
    list.innerHTML = shown
      .map((f) => {
        const done = applied.has(f.id);
        const lvl = f.level === 'Alta' ? 'dm-err' : f.level === 'Media' ? 'dm-warn' : 'dm-muted';
        return `<li class="rounded-xl border p-4 ${done ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-50'}">
          <div class="flex flex-wrap items-start justify-between gap-2"><p class="min-w-0 flex-1 text-base font-bold text-slate-900">${esc(f.title)}</p><span class="flex shrink-0 flex-wrap gap-1.5"><span class="dm-chip ${lvl}">${f.level}</span><span class="dm-chip dm-muted">${esc(f.cat)}</span></span></div>
          <p class="mt-1 text-base text-slate-700"><strong class="text-slate-900">Por qué importa:</strong> ${esc(f.why)}</p>
          <p class="mt-1 text-base text-slate-700"><strong class="text-slate-900">Recomendación:</strong> ${esc(f.rec)}</p>
          <div class="mt-2 flex flex-wrap items-center justify-between gap-2"><span class="flex gap-1.5"><span class="dm-chip dm-info">Impacto ${f.impact}</span><span class="dm-chip dm-muted">Esfuerzo ${f.effort}</span></span>
          <label class="inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-base font-medium text-slate-900"><input type="checkbox" class="h-6 w-6 accent-blue-700" data-apply="${f.id}" ${done ? 'checked' : ''} /> Marcar como aplicada <span class="dm-chip dm-ok">+${f.pts} pts</span></label></div></li>`;
      })
      .join('');

    q(root, '[data-plan]').innerHTML = ([1, 2, 3] as const)
      .map((w) => {
        const items = findings.filter((f) => f.week === w);
        return `<div class="rounded-xl border border-slate-200 p-4"><p class="flex items-center gap-2 text-base font-bold text-slate-900">${icon('clock', 'h-4 w-4')} Semana ${w}</p><ul class="mt-2 space-y-1.5">${items
          .map((f) => `<li class="flex items-start gap-2 text-base ${applied.has(f.id) ? 'text-emerald-800' : 'text-slate-800'}"><span class="mt-1 shrink-0" aria-hidden="true">${applied.has(f.id) ? icon('check', 'h-4 w-4') : '<span class="inline-block h-4 w-4 rounded border-2 border-slate-400"></span>'}</span><span>${esc(f.rec)}${applied.has(f.id) ? '<span class="visually-hidden"> (aplicada)</span>' : ''}</span></li>`)
          .join('')}</ul></div>`;
      })
      .join('');

    if (score >= 85 && !reached) {
      reached = true;
      task('revision', 'meta');
    }
  };

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      filter = b.dataset.filter!;
      setPressed(buttons, b);
      render();
      if (filter === 'Alta') task('revision', 'filtrar');
    })
  );
  list.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const id = input.dataset.apply;
    if (!id) return;
    if (input.checked) {
      applied.add(id);
      task('revision', 'aplicar');
    } else applied.delete(id);
    render();
    q<HTMLInputElement>(root, `[data-apply="${id}"]`)?.focus();
  });

  render();
}
