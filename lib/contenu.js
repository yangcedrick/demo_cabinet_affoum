// Lit le dossier d'un cabinet (cabinets/<nom>/) et rend tout son contenu
// prêt pour les gabarits : la fiche, les textes Markdown, les domaines,
// les publications et les pages légales. Rien n'est inventé : ce qui manque
// est simplement absent, et listé dans `manquants`.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({ html: true, linkify: true, typographer: false });

export function rendreMarkdown(texte) {
  return texte ? md.render(texte) : "";
}

function lireMarkdown(fichier) {
  if (!fs.existsSync(fichier)) return null;
  const { data, content } = matter(fs.readFileSync(fichier, "utf8"));
  const corps = content.trim();
  return { meta: data, html: corps ? md.render(corps) : "", mots: corps.split(/\s+/).filter(Boolean).length };
}

// "02-droit-des-affaires.md" -> "droit-des-affaires" ; "2026-11-titre.md" -> "titre"
function slugDepuisFichier(nom) {
  return nom.replace(/\.md$/, "").replace(/^(\d{4}-\d{2}(-\d{2})?|\d+)[-_]/, "");
}

function lireDossierMarkdown(dossier) {
  if (!fs.existsSync(dossier)) return [];
  return fs
    .readdirSync(dossier)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .sort()
    .map((f) => ({ fichier: f, slug: slugDepuisFichier(f), ...lireMarkdown(path.join(dossier, f)) }));
}

// Liste les champs vides de la fiche (les clés qui commencent par _ sont des notes)
function champsVides(objet, prefixe = "") {
  const vides = [];
  for (const [cle, valeur] of Object.entries(objet ?? {})) {
    if (cle.startsWith("_")) continue;
    const chemin = prefixe ? `${prefixe}.${cle}` : cle;
    if (valeur === "" || valeur === null || (Array.isArray(valeur) && valeur.length === 0)) {
      vides.push(chemin);
    } else if (typeof valeur === "object" && !Array.isArray(valeur)) {
      vides.push(...champsVides(valeur, chemin));
    }
  }
  return vides;
}

export function lireCabinet(racine, nom) {
  const dossier = path.join(racine, "cabinets", nom);
  const fiche = path.join(dossier, "cabinet.json");
  if (!fs.existsSync(fiche)) {
    const disponibles = fs
      .readdirSync(path.join(racine, "cabinets"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .join(", ");
    throw new Error(`Cabinet « ${nom} » introuvable : ${fiche} n'existe pas. Cabinets disponibles : ${disponibles}.`);
  }
  const cabinet = JSON.parse(fs.readFileSync(fiche, "utf8"));

  // Textes de présentation du cabinet (page « Le Cabinet »)
  const presentation = lireMarkdown(path.join(dossier, "presentation.md"));

  // Avocats : la fiche donne nom, titre, photo ; la biographie est dans avocats/<slug>.md
  const avocats = (cabinet.avocats ?? []).map((a) => {
    const bio = a.biographie ? lireMarkdown(path.join(dossier, a.biographie)) : null;
    return { ...a, biographie_html: bio?.html ?? "" };
  });

  const domaines = lireDossierMarkdown(path.join(dossier, "domaines"))
    .map((d) => ({ ...d, titre: d.meta.titre ?? d.slug, resume: d.meta.resume ?? "", ordre: d.meta.ordre ?? 999 }))
    .sort((a, b) => a.ordre - b.ordre);

  const publications = lireDossierMarkdown(path.join(dossier, "publications"))
    .filter((p) => p.meta.brouillon !== true)
    .map((p) => ({
      ...p,
      titre: p.meta.titre ?? p.slug,
      resume: p.meta.resume ?? "",
      date: p.meta.date ? new Date(p.meta.date) : null,
      categorie: p.meta.categorie ?? "",
      auteur: p.meta.auteur ?? "",
      image: p.meta.image ?? "",
      image_alt: p.meta.image_alt ?? "",
      lecture: Math.max(1, Math.round(p.mots / 200)),
    }))
    .sort((a, b) => (b.date ?? 0) - (a.date ?? 0));

  const pagesLegales = [
    { slug: "mentions-legales", titre: "Mentions légales", fichier: "mentions-legales.md" },
    { slug: "confidentialite", titre: "Politique de confidentialité", fichier: "confidentialite.md" },
  ]
    .map((p) => ({ ...p, ...lireMarkdown(path.join(dossier, "legal", p.fichier)) }))
    .filter((p) => p.html);

  const manquants = champsVides(cabinet);
  if (!presentation?.html) manquants.push("presentation.md (texte de la page « Le Cabinet »)");
  if (!domaines.length) manquants.push("domaines/ (aucun domaine de compétences)");
  if (!pagesLegales.find((p) => p.slug === "mentions-legales")) manquants.push("legal/mentions-legales.md");
  if (!pagesLegales.find((p) => p.slug === "confidentialite")) manquants.push("legal/confidentialite.md");

  return {
    dossier,
    cabinet: { ...cabinet, avocats },
    contenu: {
      presentation: presentation ?? { meta: {}, html: "" },
      domaines,
      publications,
      pagesLegales,
    },
    manquants,
  };
}
