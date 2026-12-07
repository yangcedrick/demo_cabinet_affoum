// Plan du site pour les moteurs de recherche. Il exige des adresses complètes :
// il n'est produit que si cabinet.url_site est renseigné.
export const data = {
  eleventyExcludeFromCollections: true,
  permalink: (data) => (data.cabinet.url_site ? "/sitemap.xml" : false),
};

export function render({ cabinet, collections }) {
  const base = cabinet.url_site.replace(/\/$/, "");
  const urls = collections.all
    .filter((p) => p.url && !p.data.horsPlan)
    .map((p) => {
      const date = p.data.pub?.date ? `<lastmod>${new Date(p.data.pub.date).toISOString().slice(0, 10)}</lastmod>` : "";
      return `  <url><loc>${base}${p.url}</loc>${date}</url>`;
    });
  return `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
