import React, { useState, useEffect } from 'react';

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

  // La URL manda: al cargar y al usar los botones Atrás y Adelante del navegador
  useEffect(() => {
    if (!categorias?.length) return;
    const sincronizar = () => setSeleccion(leerUrl(categorias, window.location.search));
    sincronizar();
    window.addEventListener('popstate', sincronizar);
    return () => window.removeEventListener('popstate', sincronizar);
  }, [categorias]);

  if (!categoriaActiva || !articuloActivo) return null;

  const irA = (search: string) => {
    window.history.pushState(null, '', `${window.location.pathname}${search}`);
    setSeleccion(leerUrl(categorias, search));
  };

  // Manejar el clic en un Tema Principal (pestañas superiores)
  const seleccionarCategoria = (cat: Categoria) => {
    if (cat.articulos.length > 0) irA(`?tema=${cat.slug}`);
  };

  // Clic en un artículo del menú lateral. Con Ctrl, Mayús o Cmd el navegador abre el enlace aparte.
  const seleccionarArticulo = (e: React.MouseEvent, art: Articulo) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    irA(`?articulo=${art.slug}`);
    // En pantallas angostas el texto queda debajo de la lista: se lleva a la persona hasta él
    if (window.matchMedia('(max-width: 1023px)').matches) {
      document.getElementById('articulo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col gap-8">

      {/* 1. TEMAS (pestañas superiores) */}
      <div className="grid grid-cols-2 gap-2 border-b border-line/10 pb-6 sm:flex sm:flex-wrap sm:gap-3" role="group" aria-label="Temas del blog">
        {categorias.map(cat => {
          const activa = cat.slug === categoriaActiva.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => seleccionarCategoria(cat)}
              aria-pressed={activa}
              className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-base font-semibold transition-colors duration-200 ${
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
        <aside className="lg:col-span-1">
          <h2 className="mb-3 px-2 font-display text-lg font-bold text-ink">Artículos del tema</h2>
          <nav aria-label="Artículos del tema">
            <ul className="space-y-1">
              {categoriaActiva.articulos?.map((art) => {
                const esActivo = art.slug === articuloActivo.slug;
                return (
                  <li key={art.slug}>
                    <a
                      href={`?articulo=${art.slug}`}
                      onClick={(e) => seleccionarArticulo(e, art)}
                      aria-current={esActivo ? 'page' : undefined}
                      className={`block w-full rounded-xlborder-2 px-4 py-3 text-left text-base font-medium transition-colors duration-200 ${
                        esActivo
                          ? 'border-accent bg-accent/10 text-ink'
                          : 'border-transparent text-ink-2 hover:bg-ink/5 hover:text-ink'
                      }`}
                    >
                      {art.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* 3. ARTÍCULO: fondo sólido para que el texto largo se lea sin esfuerzo */}
        <section id="articulo" className="scroll-mt-28 rounded-2xl border border-line/10 bg-ink/[0.04] p-6 sm:p-8 lg:col-span-3">
          <article>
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
        </section>
      </div>
    </div>
  );
}
