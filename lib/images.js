// Prépare les images du cabinet (cabinets/<nom>/medias/) avant chaque
// construction : WebP + JPEG, plusieurs largeurs, dimensions connues.
// Les gabarits appellent ensuite le filtre « image », qui est synchrone.
import fs from "node:fs";
import path from "node:path";
import Image, { generateHTML } from "@11ty/eleventy-img";

const LARGEURS = [480, 800, 1200, 1600];
const TRAITABLES = /\.(jpe?g|png|webp)$/i;
const preparees = new Map(); // "medias/x.jpg" -> métadonnées eleventy-img

export async function preparerImages(dossierCabinet, dossierSortie) {
  const dossierMedias = path.join(dossierCabinet, "medias");
  preparees.clear();
  if (!fs.existsSync(dossierMedias)) return;
  const fichiers = fs.readdirSync(dossierMedias, { recursive: true }).map(String).filter((f) => TRAITABLES.test(f));
  await Promise.all(
    fichiers.map(async (f) => {
      const meta = await Image(path.join(dossierMedias, f), {
        widths: [...LARGEURS, "auto"],
        formats: ["webp", "jpeg"],
        outputDir: path.join(dossierSortie, "img"),
        urlPath: "/img/",
        sharpJpegOptions: { quality: 78, mozjpeg: true },
        sharpWebpOptions: { quality: 72 },
      });
      // eleventy-img n'agrandit jamais : les largeurs supérieures à l'original sont ignorées
      preparees.set(`medias/${f.split(path.sep).join("/")}`, meta);
    })
  );
}

// <picture> complet ; repli sur une simple <img> si l'image n'a pas été préparée (SVG…)
export function imageHtml(src, alt = "", sizes = "100vw", attributs = {}) {
  if (!src) return "";
  const meta = preparees.get(src);
  if (!meta) {
    const extra = Object.entries(attributs).map(([k, v]) => ` ${k}="${v}"`).join("");
    return `<img src="/${src}" alt="${alt}"${extra}>`;
  }
  return generateHTML(meta, { alt, sizes, loading: "lazy", decoding: "async", ...attributs });
}

// Adresse du JPEG le plus proche de la largeur voulue (image de partage)
export function imageUrl(src, largeur = 1200) {
  const meta = preparees.get(src);
  if (!meta) return src ? `/${src}` : "";
  const jpeg = meta.jpeg ?? meta.webp;
  const choisi = jpeg.find((e) => e.width >= largeur) ?? jpeg[jpeg.length - 1];
  return choisi.url;
}
