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

export default function BlogInteractivo({ categorias }: Props) {
  if (!categorias || categorias.length === 0) return null;

  // Iniciamos por defecto con la primera categoría y su primer artículo
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>(categorias[0]);
  const [articuloActivo, setArticuloActivo] = useState<Articulo>(categorias[0].articulos[0]);

  // Escuchamos los parámetros de la URL para redirecciones externas o del Index
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const temaParam = params.get('tema'); 
    const articuloParam = params.get('articulo');

    // Prioridad 1: Si el usuario dio clic en una tarjeta del Index (?articulo=slug)
    if (articuloParam) {
      const artEncontrado = categorias
        .flatMap(c => c.articulos)
        .find(a => a.slug === articuloParam);

      if (artEncontrado) {
        const catAsociada = categorias.find(c => c.slug === artEncontrado.categoriaSlug);
        if (catAsociada) {
          setCategoriaActiva(catAsociada);
          setArticuloActivo(artEncontrado);
          return; // Terminamos la ejecución
        }
      }
    }

    // Prioridad 2: Si el clic viene de la navegación general (?tema=slug)
    if (temaParam) {
      const catEncontrada = categorias.find(c => c.slug === temaParam);
      if (catEncontrada && catEncontrada.articulos.length > 0) {
        setCategoriaActiva(catEncontrada);
        setArticuloActivo(catEncontrada.articulos[0]);
      } else {
        // Si no es categoría, verificamos si es un slug de artículo viejo en el parámetro tema
        for (const cat of categorias) {
          const artEncontrado = cat.articulos.find(a => a.slug === temaParam);
          if (artEncontrado) {
            setCategoriaActiva(cat);
            setArticuloActivo(artEncontrado);
            break;
          }
        }
      }
    }
  }, [categorias]);

  // Manejar el clic en un Tema Principal (pestañas superiores)
  const seleccionarCategoria = (cat: Categoria) => {
    setCategoriaActiva(cat);
    // Validamos que la categoría contenga artículos antes de asignar el primero
    if (cat.articulos && cat.articulos.length > 0) {
      setArticuloActivo(cat.articulos[0]);
      const nuevaUrl = `${window.location.pathname}?tema=${cat.slug}`;
      window.history.pushState({ path: nuevaUrl }, '', nuevaUrl);
    }
  };

  // Manejar el clic en un Subtema/Pregunta (menú lateral)
  const seleccionarArticulo = (art: Articulo) => {
    setArticuloActivo(art);
    const nuevaUrl = `${window.location.pathname}?articulo=${art.slug}`;
    window.history.pushState({ path: nuevaUrl }, '', nuevaUrl);
  };

  return (
    <div className="flex flex-col gap-8">

      {/* 1. TEMAS (pestañas superiores) */}
      <div className="flex flex-wrap gap-3 border-b border-line/10 pb-6" role="group" aria-label="Temas del blog">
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
                    <button
                      type="button"
                      onClick={() => seleccionarArticulo(art)}
                      aria-current={esActivo ? 'true' : undefined}
                      className={`w-full rounded-xl border-2 px-4 py-3 text-left text-base font-medium transition-colors duration-200 ${
                        esActivo
                          ? 'border-accent bg-accent/10 text-ink'
                          : 'border-transparent text-ink-2 hover:bg-ink/5 hover:text-ink'
                      }`}
                    >
                      {art.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* 3. ARTÍCULO: fondo sólido para que el texto largo se lea sin esfuerzo */}
        <section className="rounded-2xl border border-line/10 bg-ink/[0.04] p-6 sm:p-8 lg:col-span-3">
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
