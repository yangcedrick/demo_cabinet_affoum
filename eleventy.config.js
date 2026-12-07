// Construit le site d'UN cabinet : celui dont le dossier est nommé par la
// variable CABINET (ex. CABINET=affoum). Les gabarits sont dans gabarit/,
// le contenu de chaque cabinet dans cabinets/<nom>/. Résultat : dist/<nom>/.
import fs from "node:fs";
import path from "node:path";
import MarkdownIt from "markdown-it";
import { lireCabinet } from "./lib/contenu.js";
import { preparerImages, imageHtml, imageUrl } from "./lib/images.js";

const RACINE = import.meta.dirname;
const mdLigne = new MarkdownIt({ html: false });

export default function (eleventyConfig) {
  const nom = process.env.CABINET || "_exemple";
  const { dossier } = lireCabinet(RACINE, nom); // échoue tout de suite si le cabinet n'existe pas

  // Relu à chaque construction : l'aperçu suit les modifications du contenu
  eleventyConfig.addGlobalData("cabinet", () => lireCabinet(RACINE, nom).cabinet);
  eleventyConfig.addGlobalData("contenu", () => lireCabinet(RACINE, nom).contenu);
  eleventyConfig.addGlobalData("construction", { cabinet: nom, annee: new Date().getFullYear() });

  // ---------- Images : préparées avant chaque construction ----------
  const sortie = path.join("dist", nom);
  eleventyConfig.on("eleventy.before", () => preparerImages(dossier, sortie));
  eleventyConfig.addFilter("image", (src, alt, sizes, attributs) => imageHtml(src, alt, sizes, attributs));
  eleventyConfig.addFilter("imageUrl", (src, largeur) => imageUrl(src, largeur));

  // ---------- CSS en ligne : polices + thème + style commun, sans requête bloquante ----------
  const fichiersCss = ["gabarit/polices/polices.css", path.join("cabinets", nom, "theme.css"), "gabarit/css/base.css"];
  // {% cssEnLigne %} : tout ; {% cssEnLigne "sans-polices" %} : quand les polices viennent de Google Fonts
  eleventyConfig.addShortcode("cssEnLigne", (mode) =>
    fichiersCss
      .filter((f, i) => mode !== "sans-polices" || i > 0)
      .map((f) => fs.readFileSync(f, "utf8"))
      .join("\n")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s*\n\s*/g, "\n")
      .trim()
  );
  for (const f of fichiersCss) eleventyConfig.addWatchTarget(f);

  // ---------- Filtres ----------
  // Markdown sur une ligne : « avec *rigueur* » -> « avec <em>rigueur</em> »
  eleventyConfig.addFilter("enLigne", (texte) => (texte ? mdLigne.renderInline(String(texte)) : ""));
  eleventyConfig.addFilter("dateFr", (date) =>
    date ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date)) : ""
  );
  eleventyConfig.addFilter("dateIso", (date) => (date ? new Date(date).toISOString().slice(0, 10) : ""));
  // Numéro pour wa.me et tel: : on ne garde que les chiffres
  eleventyConfig.addFilter("chiffres", (texte) => String(texte ?? "").replace(/\D/g, ""));
  eleventyConfig.addFilter("encoder", (texte) => encodeURIComponent(String(texte ?? "")));
  eleventyConfig.addFilter("deuxChiffres", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("assigner", (objet, ajout) => ({ ...objet, ...ajout }));
  // JSON sûr dans une balise <script> : on neutralise « </ »
  eleventyConfig.addFilter("jsonld", (objet) => JSON.stringify(objet).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("head", (liste, n) => (liste ?? []).slice(0, n));
  eleventyConfig.addFilter("sauf", (liste, slug) => (liste ?? []).filter((e) => e.slug !== slug));
  // Le menu : la page est-elle dans cette rubrique ?
  eleventyConfig.addFilter("actif", (urlPage, rubrique) =>
    rubrique === "/" ? urlPage === "/" : String(urlPage).startsWith(rubrique)
  );

  // ---------- Fichiers recopiés tels quels ----------
  eleventyConfig.addPassthroughCopy({ "gabarit/js": "js" });
  eleventyConfig.addPassthroughCopy({ "gabarit/polices": "polices" });
  if (fs.existsSync(path.join(dossier, "medias"))) {
    eleventyConfig.addPassthroughCopy({ [path.join("cabinets", nom, "medias")]: "medias" });
  }

  // Recharger l'aperçu quand on modifie le contenu du cabinet
  eleventyConfig.addWatchTarget(path.join("cabinets", nom));
  eleventyConfig.addWatchTarget("lib");

  eleventyConfig.on("eleventy.after", () => {
    const { manquants } = lireCabinet(RACINE, nom);
    if (manquants.length) {
      console.log(`\n[${nom}] ${manquants.length} information(s) à demander au cabinet (non affichées) :`);
      for (const champ of manquants) console.log(`  - ${champ}`);
      console.log("");
    }
  });

  return {
    dir: {
      input: "gabarit/pages",
      includes: "../partials",
      layouts: "../layouts",
      output: sortie,
    },
    templateFormats: ["njk", "11ty.js"],
    htmlTemplateEngine: "njk",
  };
}
