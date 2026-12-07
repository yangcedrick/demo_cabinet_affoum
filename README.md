# Modèle de site pour cabinets juridiques

Un seul modèle (`gabarit/`), un dossier par cabinet (`cabinets/<nom>/`).
Le contenu n'est jamais écrit dans les gabarits.

## Construire un site

    npm install
    npm run build:affoum      # résultat dans dist/affoum/
    npm run dev:affoum        # aperçu local avec rechargement

## Ajouter un cabinet

1. Copier `cabinets/_exemple/` sous un nouveau nom (ex. `cabinets/dupont/`).
2. Remplacer chaque contenu par les seules informations fournies par le cabinet,
   et passer `"demonstration": false` dans `cabinet.json`.
3. Ajouter dans `package.json` les scripts `build:dupont` et `dev:dupont`.

À chaque construction, la liste des informations manquantes s'affiche. Un champ
vide n'est jamais affiché ni inventé : le bloc correspondant disparaît.

## Le dossier d'un cabinet

    cabinet.json            nom, logotype, accroche, avocats, coordonnées, réseaux
    theme.css               couleurs, polices, formes (rôles lus par le gabarit)
    presentation.md         page « Le Cabinet » (titre et résumé en tête du fichier)
    avocats/<nom>.md        biographie de chaque avocat
    domaines/NN-<slug>.md   un domaine par fichier : titre, resume, ordre
    publications/AAAA-MM-<slug>.md   titre, date, categorie, auteur, resume, image
    legal/mentions-legales.md, legal/confidentialite.md
    medias/                 logo, portraits, images des publications

Dans l'accroche d'accueil, un mot entre *astérisques* s'affiche en italique doré.

## Organisation

    gabarit/layouts/   structure HTML commune (<head>, SEO)
    gabarit/partials/  en-tête, pied, cartes, appel, icônes
    gabarit/pages/     les pages du site
    gabarit/css/       style commun, ne lit que les rôles du thème
    lib/contenu.js     lit le dossier du cabinet
    dist/<nom>/        site construit, prêt à mettre en ligne
