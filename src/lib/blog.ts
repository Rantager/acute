// Artículos del blog: se leen de src/content/blog/ al compilar el sitio.
export interface Articulo {
  slug: string;
  categoriaSlug: string;
  categoriaNombre: string;
  title: string;
  description: string;
  html: () => Promise<string>;
}
export interface Tema {
  slug: string;
  nombre: string;
  articulos: Articulo[];
}

const archivos = Object.values(import.meta.glob('../content/blog/**/*.md', { eager: true })) as any[];

export const ARTICULOS: Articulo[] = archivos
  .filter((a) => a.frontmatter.categoriaSlug)
  .map((a) => ({
    // Si falta un slug, se toma del nombre del archivo
    slug: a.frontmatter.slug || a.file.split('/').pop().replace('.md', ''),
    categoriaSlug: a.frontmatter.categoriaSlug,
    categoriaNombre: a.frontmatter.categoriaNombre || a.frontmatter.categoriaSlug,
    title: a.frontmatter.title,
    description: a.frontmatter.description,
    // En Astro 5 compiledContent() es asíncrono
    html: async () => await a.compiledContent()
  }));

export const TEMAS: Tema[] = ARTICULOS.reduce<Tema[]>((temas, art) => {
  let tema = temas.find((t) => t.slug === art.categoriaSlug);
  if (!tema) temas.push((tema = { slug: art.categoriaSlug, nombre: art.categoriaNombre, articulos: [] }));
  tema.articulos.push(art);
  return temas;
}, []);

export const urlArticulo = (a: Articulo) => `/blog/${a.slug}`;
export const urlTema = (t: Tema) => `/blog/tema/${t.slug}`;
