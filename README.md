# Portfolio

Site statique (HTML / CSS / JS) déployé sur Vercel. Tout le contenu vient de **`data/portfolio.json`** : pour modifier un texte, un projet, une compétence ou une expérience, on édite ce fichier, pas le code.

## Structure

| Fichier | Rôle |
| --- | --- |
| `index.html` | Squelette de la page |
| `style.css` | Design (couleurs en variables au début du fichier) |
| `app.js` | Construit la page à partir du JSON |
| `data/portfolio.json` | Tout le contenu du portfolio |
| `vercel.json` | Configuration Vercel |
| `template/template.html` | Maquette statique de référence (non publiée) |
| `cv/` | CV en PDF (non publié) |

## Ajouter ta photo

Dépose ton image dans `assets/` sous le nom **`photo.jpg`** (format portrait conseillé, ex. 800 × 1000 px, moins de 300 Ko). Pour un autre nom ou format, change `profile.photo` dans le JSON. Sans photo, un cadre avec tes initiales s'affiche à la place.

## Modifier le contenu

- **Profil** : bloc `profile` (titre, texte, légende de la photo `alt`, et liste `facts`). Supprime le bloc `profile` pour masquer la section.
- **Projets** : liste `projects.items`. `theme` vaut `"dark"` (carte sombre), `"soft"` (carte grise) ou `""` (carte à contour). Un `link` renseigné rend la carte cliquable.
- **Compétences, parcours, à propos** : listes dans `skills.groups`, `experience.items`, `about.groups`.
- **Textes avec gras** : seul `about.paragraphs` accepte du HTML simple (`<strong>`).

## Tester en local

Le JSON est chargé par le navigateur, donc il faut un petit serveur (l'ouverture directe du fichier ne marche pas) :

```
npx serve
```

## Déployer

Pousser sur GitHub, importer le dépôt sur vercel.com, preset « Other », sans commande de build. Chaque `git push` redéploie le site.
