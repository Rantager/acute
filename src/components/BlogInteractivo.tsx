import React, { useState, useEffect, useRef } from 'react';

// Tipos de TypeScript para la estructura modular
interface Articulo {
  slug: string;
  categoriaSlug: string;
  categoriaNombre: string;
  title: string;
  description: string;
  content: string;
}

interface Categoria {
  slug: string;
  nombre: string;
  articulos: Articulo[];
}

interface Props {
  categorias: Categoria[];
}

// Traduce los parámetros de la URL al tema y artículo que deben mostrarse
function leerUrl(categorias: Categoria[], search: string): [Categoria, Articulo] {
  const params = new URLSearchParams(search);
  const temaParam = params.get('tema');
  const articuloParam = params.get('articulo');
  const buscarArticulo = (slug: string | null): [Categoria, Articulo] | undefined => {
    for (const cat of categorias) {
      const art = cat.articulos.find(a => a.slug === slug);
      if (art) return [cat, art];
    }
  };

  // Prioridad 1: enlace directo a un artículo (?articulo=slug)
  const porArticulo = buscarArticulo(articuloParam);
  if (porArticulo) return porArticulo;

  // Prioridad 2: enlace a un tema (?tema=slug)
  const cat = categorias.find(c => c.slug === temaParam);
  if (cat && cat.articulos.length > 0) return [cat, cat.articulos[0]];

  // Enlaces antiguos con el slug de un artículo en "tema"; si no, el primer artículo
  return buscarArticulo(temaParam) ?? [categorias[0], categorias[0].articulos[0]];
}

export default function BlogInteractivo({ categorias }: Props) {
  // Iniciamos por defecto con la primera categoría y su primer artículo
  const [[categoriaActiva, articuloActivo], setSeleccion] = useState<[Categoria?, Articulo?]>(
    () => [categorias?.[0], categorias?.[0]?.articulos[0]]
  );

  // En celular y tableta vertical se ve la lista o el artículo, nunca los dos juntos
  const [leyendo, setLeyendo] = useState(false);
  const alturaLista = useRef(0);
  const temasRef = useRef<HTMLDivElement>(null);

  // La URL manda: al cargar y al usar los botones Atrás y Adelante del navegador
  useEffect(() => {
    if (!categorias?.length) return;
    const sincronizar = () => {
      setSeleccion(leerUrl(categorias, window.location.search));
      setLeyendo(new URLSearchParams(window.location.search).has('articulo'));
    };
    sincronizar();
    window.addEventListener('popstate', sincronizar);
    return () => window.removeEventListener('popstate', sincronizar);
  }, [categorias]);

  // Al leer se oculta la presentación del blog; al volver, la lista queda donde estaba
  useEffect(() => {
    document.documentElement.classList.toggle('leyendo-articulo', leyendo);
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    window.scrollTo({ top: leyendo ? 0 : alturaLista.current, behavior: 'instant' });
  }, [leyendo, articuloActivo]);

  // La etiqueta del tema elegido siempre queda a la vista dentro de la fila
  useEffect(() => {
    const fila = temasRef.current;
    const activa = fila?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (fila && activa) fila.scrollLeft = activa.offsetLeft - fila.offsetLeft - 16;
  }, [categoriaActiva, leyendo]);

  if (!categoriaActiva || !articuloActivo) return null;

  const irA = (search: string, reemplazar = false) => {
    const url = `${window.location.pathname}${search}`;
    const abreArticulo = search.startsWith('?articulo=');
    if (reemplazar) window.history.replaceState(window.history.state, '', url);
    else window.history.pushState({ desdeLista: abreArticulo && !leyendo }, '', url);
    setSeleccion(leerUrl(categorias, search));
    setLeyendo(abreArticulo);
  };

  // "Artículos": regresa a la lista; si se entró directo por un enlace, abre la lista del tema
  const volverALista = () => {
    if (window.history.state?.desdeLista) window.history.back();
    else irA(`?tema=${categoriaActiva.slug}`);
  };

  const posicion = categoriaActiva.articulos.findIndex(a => a.slug === articuloActivo.slug);
  const siguiente = categoriaActiva.articulos[(posicion + 1) % categoriaActiva.articulos.length];

  // Manejar el clic en un Tema Principal (pestañas superiores)
  const seleccionarCategoria = (cat: Categoria) => {
    if (cat.articulos.length > 0) irA(`?tema=${cat.slug}`);
  };

  // Clic en un artículo del menú lateral. Con Ctrl, Mayús o Cmd el navegador abre el enlace aparte.
  const seleccionarArticulo = (e: React.MouseEvent, art: Articulo, reemplazar = false) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!leyendo) alturaLista.current = window.scrollY;
    irA(`?articulo=${art.slug}`, reemplazar);
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-8">

      {/* 1. TEMAS (pestañas superiores) */}
      <div
        ref={temasRef}
        className={`-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:gap-3 lg:overflow-visible lg:border-b lg:border-line/10 lg:px-0 lg:pb-6 lg:pt-0 ${leyendo ? 'max-lg:hidden' : ''}`}
        role="group"
        aria-label="Temas del blog"
      >
        {categorias.map(cat => {
          const activa = cat.slug === categoriaActiva.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => seleccionarCategoria(cat)}
              aria-pressed={activa}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-base font-medium transition-colors duration-200 lg:rounded-xl lg:border-2 lg:font-semibold ${
                activa
                  ? 'border-transparent bg-accent-solid text-accent-on'
                  : 'border-line/20 bg-ink/5 text-ink hover:bg-ink/10'
              }`}
            >
              {cat.nombre}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">

        {/* 2. ARTÍCULOS DEL TEMA */}
        <aside className={`lg:col-span-1 ${leyendo ? 'max-lg:hidden' : ''}`}>
          <h2 className="mb-3 px-2 font-display text-lg font-bold text-ink max-lg:sr-only">Artículos del tema</h2>
          <nav aria-label="Artículos del tema">
            <ul className="max-lg:divide-y max-lg:divide-line/15 lg:space-y-1">
              {categoriaActiva.articulos?.map((art) => {
                const esActivo = art.slug === articuloActivo.slug;
                return (
                  <li key={art.slug}>
                    <a
                      href={`?articulo=${art.slug}`}
                      onClick={(e) => seleccionarArticulo(e, art)}
                      aria-current={esActivo ? 'page' : undefined}
                      className={`block w-full py-4 text-left transition-colors duration-200 lg:rounded-xlborder-2 lg:px-4 lg:py-3 lg:text-base lg:font-medium ${
                        esActivo
                          ? 'lg:border-accent lg:bg-accent/10 lg:text-ink'
                          : 'lg:border-transparent lg:text-ink-2 lg:hover:bg-ink/5 lg:hover:text-ink'
                      }`}
                    >
                      <span className="block max-lg:font-display max-lg:text-lg max-lg:font-bold max-lg:leading-snug max-lg:text-ink">{art.title}</span>
                      <span className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-ink-2 lg:hidden">{art.description}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* 3. ARTÍCULO: fondo sólido para que el texto largo se lea sin esfuerzo */}
        <section className={`lg:col-span-3 lg:rounded-2xl lg:border lg:border-line/10 lg:bg-ink/[0.04] lg:p-8 ${leyendo ? '' : 'max-lg:hidden'}`}>
          <button type="button" onClick={volverALista} className="mb-4 flex min-h-[44px] items-center gap-2 font-semibold text-accent lg:hidden">
            <span aria-hidden="true">←</span> Artículos
          </button>
          <article className="mx-auto max-w-3xl lg:mx-0 lg:max-w-none">
            <p className="mb-2 text-sm font-semibold text-accent lg:hidden">{categoriaActiva.nombre}</p>
            <header className="mb-6 border-b border-line/10 pb-6">
              <h2 className="mb-3 text-balance font-display text-2xl font-bold text-ink sm:text-3xl">
                {articuloActivo.title}
              </h2>
              <p className="text-lg text-ink-2">
                {articuloActivo.description}
              </p>
            </header>

            <div
              className="
                max-w-3xl text-lg leading-relaxed text-ink-2
                [&>p]:mb-6
                [&>h3]:mb-4 [&>h3]:mt-10 [&>h3]:font-display [&>h3]:text-2xl [&>h3]:font-bold [&>h3]:text-ink
                [&>blockquote]:my-8 [&>blockquote]:rounded-r-lg [&>blockquote]:border-l-4 [&>blockquote]:border-accent [&>blockquote]:bg-accent/5 [&>blockquote]:py-2 [&>blockquote]:pl-5 [&>blockquote]:italic [&>blockquote]:text-ink
                [&>ul]:mb-6 [&>ul]:list-disc [&>ul]:space-y-3 [&>ul]:pl-6
                [&>ol]:mb-6 [&>ol]:list-decimal [&>ol]:space-y-3 [&>ol]:pl-6
                [&_strong]:font-semibold [&_strong]:text-ink
                [&_a]:text-accent [&_a]:underline
              "
              dangerouslySetInnerHTML={{ __html: articuloActivo.content }}
            />
          </article>

          {categoriaActiva.articulos.length > 1 && (
            <a
              href={`?articulo=${siguiente.slug}`}
              onClick={(e) => seleccionarArticulo(e, siguiente, true)}
              className="mx-auto mt-10 flex max-w-3xl items-center justify-between gap-4 rounded-2xl border border-line/15 p-4 lg:hidden"
            >
              <span>
                <span className="block text-sm text-ink-2">Siguiente artículo</span>
                <span className="block font-display font-bold leading-snug text-ink">{siguiente.title}</span>
              </span>
              <span className="text-accent" aria-hidden="true">→</span>
            </a>
          )}
        </section>
      </div>
    </div>
  );
}
