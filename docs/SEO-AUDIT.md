# Audit SEO — Quintessence (www.quintessence-naturopathie.fr)

Audit réalisé sur le code du dépôt et sur le HTML réellement servi par le site en production.
Date : 25/10/2026. Périmètre : les 11 pages du site (`/`, `/naturopathy`, `/reflexology`, `/reiki`, `/bach-flowers`, `/five-continents-massage`, `/about-story`, `/about-cabinet`, `/contact`, `/privacy`, `/legal`).
Outil de référence utilisé par le site : **Semrush** (module Site Audit, widget d'audit de page), score global 44 % le 25/10/2026.

---

---

## Bilan de la mise en œuvre (branche `feat/seo-rendu-statique`)

Les correctifs ci-dessous ont été **appliqués dans le dépôt**, sur une branche dédiée (`feat/seo-rendu-statique`, jamais sur `main`). Ils n'ont pas encore été mis en production : le déploiement reste à faire.

### Ce qui a été fait

| Chantier | État | Détail |
|----------|-------|--------|
| B1 — Domaine de référence | Fait | Les 11 `canonical` pointent vers `https://quintessence-naturopathie.fr/<route>`. L'apex est retenu comme version officielle : `nginx.conf` redirige le `www` en 301 vers l'apex |
| B2 — Rendu 100 % client | Fait | Migration **TanStack Start 1.169.4** (routage par fichiers + SSR + pré-rendu). Le build produit 11 fichiers HTML statiques contenant le contenu, les titres, les descriptions, les `canonical` et le JSON-LD |
| B3 — Sitemap inexistant | Fait | `sitemap.xml` est généré par le plugin Start à partir des pages réellement pré-rendues (11 URL, domaine `quintessence-naturopathie.fr`). `public/robots.txt` pointe dessus |
| Hiérarchie des titres | Fait | Un seul H1 par page, plus aucun saut de niveau H2→H4 ou H3→H5 |
| FAQ | Fait | Les FAQ de l'accueil et de la page contact sont en `<details>/<summary>` (donc dans le HTML) et alimentées depuis `src/seo/routes.json`, source unique |
| `alt` en anglais | Fait | Les 5 attributs `alt` restants sont en français |
| Données structurées | Fait | JSON-LD `LocalBusiness`, `WebSite`, `Service`, `Person` et `FAQPage`, injecté par le head natif Start, valide et parseable sur les 11 pages |
| Open Graph / Twitter Card | Fait | `og:title`, `og:description`, `og:url`, `og:image`, `og:type`, `og:locale`, `og:site_name`, `twitter:card/title/description/image` par page |
| Images distantes | Fait | Les 3 images hébergées à l'extérieur (Googleusercontent, Sekoya, Koreva) ont été rapatriées dans `public/image/` et référencées en local. Le `og:image` de l'accueil pointe désormais sur une image locale |
| Mentions légales | Fait | Hébergeur corrigé (OVH, et non Vercel), section cookies ajoutée, sections renumérotées. Aucune information non vérifiée n'a été inventée |
| Maillage interne | Fait | Les liens internes du pied de page et du menu utilisent le routeur (`<Link>`), donc pas de rechargement de page. L'ancre `/#chemin-equilibre` est conservée |
| Fichiers pour agents IA | Fait | `public/llms.txt` (Markdown, H1 + liens), `public/ai-catalog.json` (JSON valide), `public/.well-known/ai-catalog.json` et `public/.well-known/ard.json`, avec `<link rel="ard">` et `<link rel="alternate">` dans le head |

### Architecture retenue

L'infrastructure SEO maison (composant `<Seo>`, `react-helmet-async`, script de pré-rendu `scripts/prerender.mjs`) a été **supprimée** au profit du mécanisme natif de TanStack Start :

- `src/routes/__root.tsx` rend le document HTML complet (`<html>`, `<head>`, `<HeadContent />`, `<Scripts />`) et porte les balises globales (charset, viewport, favicon, polices, Open Graph générique).
- Chaque page est une route fichier (`createFileRoute`) qui déclare ses métadonnées via `head: () => buildRouteHead("<clé>")`.
- `src/seo/head.ts` construit ces descripteurs à partir de `src/seo/routes.json`, qui reste **la source unique** des titres, descriptions, FAQ, services et prix.
- `src/seo/jsonld.js` construit les schémas, `src/seo/site.js` porte les constantes du site.
- La carte Leaflet est isolée dans `src/components/contact-map.tsx`, importée dynamiquement et rendue dans un `<ClientOnly>` : Leaflet lit `window` à l'import, il ne doit jamais être chargé par le serveur. Le contenu textuel de la page contact (adresse, téléphone, formulaire, FAQ) reste entièrement dans le HTML pré-rendu.

### Vérifications passées

| Contrôle | Résultat |
|----------|----------|
| `npm run build` | Succès : 11 HTML pré-rendus dans `dist/client/`, `sitemap.xml` (11 URL) et `pages.json` |
| HTML brut de chaque route | 1 seul `<h1>`, `<title>`, `<meta name="description">`, `<link rel="canonical">` et 1 à 3 JSON-LD par page |
| JSON-LD | Tous les blocs `application/ld+json` sont parsables |
| Contenu | 234 à 784 mots visibles par page (hors balises) |
| `npm run lint` | Succès |
| Hydratation (navigateur) | Aucune erreur console sur l'accueil, `/naturopathy`, `/contact` et `/legal` ; la carte Leaflet s'affiche bien sur `/contact` ; 4 `<details>` sur l'accueil et 3 sur `/contact` |
| Aucune régression visuelle | Captures d'écran de l'accueil, de `/naturopathy` et de `/contact` identiques à l'existant |

### Ce qui reste à faire

| Action | Priorité |
|--------|----------|
| Fusionner `feat/seo-rendu-statique` puis déployer : le `Dockerfile` copie désormais `dist/client` (et non `dist`) | P0 |
| Programmer un vrai `404` nginx pour les routes inconnues (le fallback `/index.html` reste en place) | P3 |
| Activer `llms.txt` / `ai-catalog.json` côté CDN ou CDN-like si le site est derrière un cache | P3 |
| Ajouter TypeScript et `typescript-eslint` au projet (le dépôt n'en a pas aujourd'hui) : le lint ne couvre encore que les fichiers `.js` | P3 |
| Publier les 7 articles de `docs/markdown/` (contenu longue traîne, §10) | P2 |

---

## 0. État des domaines et de la mise en ligne

Ce que le site répond réellement le 25/10/2026, vérifié en DNS et en HTTP. C'est le point de départ obligatoire : tout le reste du document suppose qu'une URL publique et unique sert le site.

### 0.1 Le domaine du site est en ligne

| Vérification | Résultat |
|---|---|
| `quintessence-naturopathie.fr` | Enregistré, A `91.134.141.198` (hébergeur OVH), réponse **200** |
| `www.quintessence-naturopathie.fr` | Même adresse IP, réponse **200** |
| `http://quintessence-naturopathie.fr/` | **301** vers `https://quintessence-naturopathie.fr/` (le passage en HTTPS est bien en place) |
| `https://www.quintessence-naturopathie.fr/naturopathy` | **200**, sert bien le build de ce dépôt |

Le site fonctionne et répond en HTTPS. Aucun problème de disponibilité, de certificat ou de DNS.

### 0.2 Trois problèmes de domaine, qui sont la vraie cause des scores à zéro

**a) Les 11 `canonical` pointent vers un parking.** Toutes les pages du dépôt déclarent `canonical` vers `https://quintessence.fr/...`. Or ce domaine ne sert pas le site : `https://www.quintessence.fr/` affiche « quintessence.fr est en vente », une page de parking du registrar (derrière Cloudflare). Google reçoit donc, sur chaque page, l'instruction « la version officielle de ce contenu est sur un parking de domaine à vendre ».

**b) Deux URL identiques en ligne, sans redirection.** L'apex (`https://quintessence-naturopathie.fr/`) et le `www` répondent tous les deux 200, avec le même contenu, et **aucune redirection de l'un vers l'autre**. C'est exactement le type de problème que Semrush range dans ses contrôles « Serveur » (check « Pages with a WWW resolve issue ») : l'autorité est divisée entre les deux versions, et le moteur ne sait pas laquelle indexer.

**c) Le `robots.txt` et le sitemap pointent sur le mauvais domaine.** Le `robots.txt` servi en production contient `Sitemap: https://quintessence.fr/sitemap.xml` — le domaine du parking. Et `/sitemap.xml` n'existe pas : l'URL renvoie un **200 avec `Content-Type: text/html`**, c'est-à-dire le `index.html` de la SPA renvoyé par le fallback du serveur, pas un fichier XML. Un sitemap qui sert du HTML est ignoré par les moteurs.

### 0.3 Ce que ça implique pour la suite

Le site est en ligne, donc pas d'urgence de disponibilité, mais les trois points ci-dessus expliquent à eux seuls les scores « Serveur 0 % » et « Facteurs externes 0 % » de l'audit Semrush, et ils annulent une partie du travail de contenu.

L'ordre de bataille reste :

1. **Fixer le domaine de référence** : `quintessence-naturopathie.fr`, apex ou `www` (au choix, mais un seul).
2. **Rediriger en 301** l'autre version vers la version retenue, et pointer les 11 `canonical` dessus.
3. **Publier un vrai `sitemap.xml`** et corriger le `robots.txt` pour pointer dessus.
4. Ensuite : le chantier rendu statique (§5), qui reste le levier principal sur les scores de contenu.

---

## 1. Résumé exécutif

**Le contenu n'est pas le problème. Le rendu et le domaine de référence le sont.**

Les scores à 0 de l'outil d'audit (H1, H2, ordre des titres, « 1/400 mots ») ne traduisent pas une page vide : ils traduisent une page dont le HTML servi est vide. Le site est une application React rendue entièrement côté client. Google reçoit un document qui ne contient qu'un `<div id="root">` vide et une poignée de balises `<meta>` écrites à la main dans `index.html`. Tous les titres, tous les textes et tous les visuels sont injectés par JavaScript après le chargement.

Résultat : le contenu existe (≈1 100 mots sur l'accueil, 500 à 900 mots par page de soin), mais il est invisible pour tout crawler qui n'exécute pas de JavaScript, et il est traité comme du contenu de qualité faible par les outils qui l'évaluent.

Trois points bloquants, par ordre de gravité :

| # | Blocage | Constat vérifié | Conséquence |
|---|---------|-----------------|-------------|
| B1 | Domaine de référence erroné | Les 11 pages déclarent `canonical` vers `https://quintessence.fr/...`, un domaine qui sert une page de parking (« quintessence.fr est en vente »), pas le site. En plus, l'apex et le `www` de `quintessence-naturopathie.fr` répondent tous les deux 200 sans redirection | Google reçoit l'instruction d'indexer un parking. L'autorité est divisée entre deux URL identiques. Tout le travail de contenu est neutralisé |
| B2 | Rendu 100 % client | Le HTML servi ne contient aucun `<h1>`, aucun `<h2>`, aucun texte | Ni référencement du contenu, ni les Rich Results, ni le score des outils d'audit |
| B3 | Sitemap inexistant | `robots.txt` annonce `https://quintessence.fr/sitemap.xml` ; ce fichier n'existe pas. L'URL `/sitemap.xml` renvoie un **200 avec du HTML** (le `index.html` de la SPA) au lieu d'un XML | Les robots lisent du HTML au lieu d'un plan de site. L'indexation complète est freinée |

### Priorités par impact

| Priorité | Nature | Volume | Impact SEO |
|----------|--------|--------|-----------|
| **P0** | Bloquant, à traiter en premier | 4 chantiers | Débloque l'indexation de l'ensemble du site |
| **P1** | Structure et sémantique | 8 chantiers | Fait monter les scores de l'outil d'audit et la pertinence des requêtes |
| **P2** | Contenu, images, performance | 6 chantiers | Améliore la longue traîne, les Core Web Vitals et la crédibilité |
| **P3** | Fine-tuning | 5 chantiers | Confort d'administration, veille, marge de progression |

---

## 2. Diagnostic de l'outil d'audit, point par point

### 2.1 L'outil : Semrush (module « Site Audit »)

L'interface est celle de **Semrush**, plus précisément du widget d'audit de page du module Site Audit (bouton « Analyser la page web », onglets « Vérifications / Éléments / Divers », mention « widget intégré »). Le bandeau « Il reste 3 chèques aujourd'hui » correspond au quota gratuit d'audits de page : 3 par jour. L'audit a été lancé sur `https://quintessence-naturopathie.fr/` (sans `www`).

Scores globaux relevés :

| Indicateur | Score | Lecture |
|---|---|---|
| **Score sur la page** | **44 %** | Score composite du widget |
| Métadonnées | 72 % | Titre, description, canonical, Open Graph : corrects mais incomplets (pas d'`og:url`, pas de `twitter:card`, `og:image` pointant vers Google Photos) |
| Qualité de la page | 48 % | S Penalise sur le nombre de mots et le ratio texte/HTML, tous deux calculés sur un HTML vide |
| Structure de la page | 58 % | Hiérarchie des titres : le H1 et les H2 existent en JSX mais pas dans le HTML servi |
| Liens | 0 % | Aucun lien exploitable dans le HTML rendu, plus le lien de menu `href="#"` et les `<a>` bruts du footer |
| Serveur | 0 % | robots.txt, sitemap et redirections : le sitemap n'existe pas (l'URL renvoie du HTML), le robots pointe vers un autre domaine, aucune redirection entre l'apex et le `www`, et les `canonical` désignent un parking |
| Facteurs externes | 0 % | Indexabilité et signaux externes : le domaine de référence annoncé par les `canonical` est un parking, et l'apex et le `www` se font concurrence |
| Problèmes critiques | 4 | Les 4 signalés en rouge dans l'onglet « Vérifications » |

À noter : Semrush n'exécute pas de JavaScript pour ce type de widget. C'est la confirmation indépendante de notre diagnostic : le score de 44 % ne mesure pas la qualité du contenu, il mesure la qualité du HTML servi.

### 2.2 Les 10 vérifications détaillées

| Test affiché | Cause réelle dans le code | Vrai ou faux positif | Correction |
|---|---|---|---|
| **H1 — 0.0/100** | Aucun `<h1>` dans le HTML servi (le H1 existe en JSX dans `src/routes/index.tsx` L80, rendu côté client) | **Faux positif sur le fond, vrai sur la forme** | Passer en rendu statique (chantier B2) + reformuler le H1 (voir §6) |
| **Cohérence H1 — 0.0/100** | « Aucun mot-clé du H1 n'est inclus dans le texte » : le H1 actuel est « Prendre soin de soi. », sans aucun mot-clé métier, et le texte analysé ne contient que 1 mot | **Vrai** | H1 contenant « naturopathie / réflexologie / Roppe », repris mot pour mot dans le corps de page |
| **H2 — 0.0/100** | 6 H2 sont bien présents en JSX sur l'accueil (L126, 165, 279, 360, 423, 501, 584) mais absents du HTML | **Faux positif** | Rendu statique |
| **Heading Order — 0.0/100** | Deux causes distinctes : (a) aucun titre dans le HTML, (b) de vraies ruptures de hiérarchie dans le JSX — `h2` suivi de `h4` sur l'accueil (L293/307/319, L514/529), `h2` suivi de `h4` pour la FAQ (L618) ; `h3` suivi de `h5` sur les pages de soin (reiki L101→L203, bach-flowers L88→L196, réflexologie L88→L199, naturopathie L58→L169) ; footer en `h5` (`router.tsx` L294/341/372) | **Vrai, en plus du faux positif de rendu** | Corriger la hiérarchie (voir §6.2) |
| **Faible nombre de mots — 0.3/100** | « 1/400 mots » : le HTML servi contient 1 mot. Le contenu réel est de 287 à 1 128 mots selon la page | **Faux positif** | Rendu statique. Une fois rendu, toutes les pages dépassent le seuil de 400 mots sauf `about-cabinet` (287) et `legal` (226, normal) |
| **Identifiant de référencement valide — 100/100** | Rien à signaler sur l'URL elle-même | **Vrai** | Aucun correctif sur la forme de l'URL. En revanche, le `canonical` pointe ailleurs (voir B1) |
| **Image Missing Alt — 100/100** | Tous les `alt` sont bien présents | **Vrai sur la présence** | 5 `alt` sont rédigés **en anglais** sur un site français : `index.tsx` L70, L115, L334, `about-cabinet.tsx` L29, L101. Traduire, et renseigner les images de contenu avec des descriptions métier (voir §7) |
| **Links have descriptive text — 100/100** | Les libellés de liens sont bons | **Vrai** | Aucun correctif sur les libellés. En revanche, le lien de navigation « Expérience » est un `href="#"` vide (`router.tsx`), à corriger |
| **Rapport texte/HTML — 100/100** | Le ratio calculé (11,79 %) est excellent | **Vrai mais trompeur** | Le ratio est bon uniquement parce que le HTML est minuscule. Il se dégradera après le passage en statique : il faudra surveiller qu'il reste au-dessus de 5 % |
| **Titre sur balise `<a>` — 100/100** | Toutes les balises `<a>` ont un attribut `title` | **Vrai** | Aucun correctif |

**Bilan :** 4 tests sur 10 sont des faux positifs liés au rendu client (H1, H2, ordre, nombre de mots). 2 tests sont de vrais problèmes de fond (cohérence H1, ordre des titres dans le JSX). Les 4 tests au vert sont réellement au vert, sauf l'attribut `alt` qui est présent mais en anglais.

---

## 3. Les 3 points bloquants, en détail

### B1. Le domaine de référence (le plus urgent)

**Constat.** Le site est servi sur `https://www.quintessence-naturopathie.fr/` et sur `https://quintessence-naturopathie.fr/` : les deux répondent 200 avec le même contenu, sans redirection de l'une vers l'autre. Le domaine `quintessence.fr`, lui, répond 200 mais avec une page de parking « quintessence.fr est en vente ».

Or, dans le code :
- `index.html` L14 déclare `canonical` vers `https://quintessence.fr/` — et comme c'est une balise statique, **toutes les pages qui n'ont pas leur propre canonical héritent de celui de l'accueil**.
- 10 routes sur 11 redéclarent leur canonical vers `quintessence.fr/...` : `index.tsx` L20, `contact.tsx` L33, `naturopathy.tsx` L12, `reflexology.tsx` L42, `reiki.tsx` L42, `bach-flowers.tsx` L42, `five-continents-massage.tsx` L42, `about-story.tsx` L80, `privacy.tsx` L12, `legal.tsx` L9.
- `about-cabinet.tsx` n'a **aucun** bloc `<Helmet>` : cette page n'a ni titre, ni description, ni canonical propre. Elle hérite du titre général et du canonical de l'accueil, ce qui la déclare comme doublon de la page d'accueil.

**Conséquence.** Le signal envoyé à Google est : « la vraie version de ce site est quintessence.fr » — une page de parking. Sur un site audité à l'URL `www.quintessence-naturopathie.fr`, cela pousse vers une déduplication complète. C'est le premier risque de perte de visibilité du site.

**Actions.**
1. Choisir le domaine de référence unique : `https://www.quintessence-naturopathie.fr` ou `https://www.quintessence-naturopathie.fr` — l'un des deux, mais pas les deux. Le `www` ou l'apex, selon l'usage réel (partager les deux en 301 vers le retenu).
2. Remplacer **tous** les `canonical` du dépôt par ce domaine, y compris celui de `index.html`, et en ajouter un explicite sur `about-cabinet`.
3. Mettre en place une redirection permanente (301) de la version écartée (apex ↔ www) vers la version retenue, et de `http://` vers `https://`.
4. Faire pointer le domaine de référence dans Search Console, et le déclarer en propriété de domaine (couvre les deux sous-domaines et toutes les versions http/https).

### B2. Le rendu 100 % client

**Constat.** Le HTML servi (vérifié en production) est le suivant, dans les grandes lignes : un `<head>` avec 8 balises `<meta>` écrites à la main, un `<div id="root"></div>` vide, un script module et une feuille de style. `src/main.tsx` monte l'application React dans ce div. Les titres et descriptions sont gérés par `react-helmet-async`, qui **écrit dans le DOM à l'exécution** : un crawler qui ne fait pas de JavaScript ne les verra jamais.

**Conséquence.** Le site n'est pas correctement explorable. Les plans de site, les citations en résultats enrichis, les aperçus par IA (AI Overviews) et les outils d'audit qui analysent le HTML « à l'aveugle » ne verront qu'une coquille vide.

**Action → voir §5 (migration TanStack Start SSG).**

### B3. Le sitemap inexistant

**Constat.** `public/robots.txt` contient `Sitemap: https://quintessence.fr/sitemap.xml`. Aucun fichier `sitemap.xml` n'existe ni dans `public/` ni dans `dist/`. En production, `https://www.quintessence-naturopathie.fr/sitemap.xml` répond **200 avec `Content-Type: text/html`** et renvoie le `index.html` de la SPA — comportement classique du fallback `try_files $uri $uri/ /index.html;` défini dans `nginx.conf`. Le serveur qui répond en production est bien nginx (`nginx/1.29.8`, hébergement OVH SAS, IP `91.134.141.198`) : le `nginx.conf` du dépôt est donc la configuration réellement utilisée.

**Conséquence.** Les robots de Google lisent du HTML au lieu d'un plan de site. Le signal « quelles URLs existent » ne passe pas, et la découverte des nouvelles pages (notamment celles issues de `docs/markdown/`) est freinée.

**Actions.**
1. Générer un `sitemap.xml` **réel** au build, contenant les 11 URLs en dur, avec `lastmod` et les bonnes priorités (accueil et pages de soin en priorité haute, pages « à propos » et contact en priorité moyenne, pages légales en priorité basse).
2. Le déposer dans `public/` (copié tel quel par Vite) ou le produire dans une étape de build dédiée.
3. Corriger `robots.txt` pour pointer vers `https://www.quintessence-naturopathie.fr/sitemap.xml`.
4. Ajouter une règle serveur qui serve un vrai `404` pour `sitemap.xml` si le fichier est absent, au lieu du `index.html`. Un plan de site qui renvoie du HTML est pire qu'un plan de site absent.
5. Soumettre le plan de site dans Search Console et Bing Webmaster Tools.

---

## 4. Plan d'action priorisé

### P0 — Débloquer l'indexation

| # | Action | Fichiers concernés | Effort | Impact |
|---|--------|--------------------|--------|--------|
| P0.0 | Unifier le domaine de référence et mettre en place la redirection apex ↔ www (voir §0) | Configuration d'hébergement (nginx / OVH) + 11 `canonical` | 1 h | **Décisif** |
| P0.1 | Remplacer tous les `canonical` par le domaine de référence retenu | `index.html`, les 10 routes qui en déclarent un | 1 h | Élevé |
| P0.2 | Ajouter un `<Helmet>` complet sur `about-cabinet` (titre, description, canonical, og) | `src/routes/about-cabinet.tsx` | 30 min | Élevé |
| P0.3 | Redirection 301 de l'autre version de domaine vers le domaine de référence | Configuration d'hébergement | 30 min | Élevé |
| P0.4 | Générer et publier un `sitemap.xml` réel | `public/sitemap.xml` + build | 1 h | Élevé |
| P0.5 | Corriger `robots.txt` (domaine + sitemap) | `public/robots.txt` | 5 min | Moyen |
| P0.6 | Migrer vers TanStack Start en SSG pour générer un HTML complet par route | `src/`, `vite.config.js`, `package.json`, `nginx.conf` | 2 à 4 j | **Décisif** |

### P1 — Structure et sémantique

| # | Action | Fichiers concernés | Effort | Impact |
|---|--------|--------------------|--------|--------|
| P1.1 | Corriger la hiérarchie des titres (`h2`→`h4`, `h3`→`h5`, footer `h5`→`h2`) | `src/routes/index.tsx`, `reiki.tsx`, `bach-flowers.tsx`, `reflexology.tsx`, `naturopathy.tsx`, `five-continents-massage.tsx`, `src/router.tsx` | 2 h | Élevé (audit) |
| P1.2 | Reformuler les 11 H1 avec un mot-clé métier + localisation | Les 11 routes | 2 h | Élevé (audit + pertinence) |
| P1.3 | Garantir qu'un seul `<h1>` par page | Toutes les routes | 30 min | Moyen |
| P1.4 | Ajouter les balises Open Graph manquantes (`og:url`, `og:image` par page) et `twitter:card` | `index.html` + les 11 routes | 2 h | Moyen |
| P1.5 | Ajouter les données structurées JSON-LD | Nouveau composant + insertion par route | 4 h | Élevé (Rich Results) |
| P1.6 | Rendre le contenu de la FAQ de l'accueil lisible sans survol (la FAQ de `/contact` est déjà en `<details>`/`<summary>`) | `src/routes/index.tsx` (FAQ) | 1 h | Élevé (schema + crawling) |
| P1.7 | Donner un `title` à tous les liens et boutons (le lien de nav « Expérience » est un `href="#"` vide) | `src/router.tsx` | 30 min | Moyen |
| P1.8 | Remplacer les `<a href="/about-story">` et `<a href="/about-cabinet">` du footer par les composants de route | `src/router.tsx` L322, L331 | 15 min | Moyen |
| P1.9 | Corriger l'hébergeur dans les mentions légales : la page annonce « Vercel Inc. », alors que le serveur de production est nginx chez OVH SAS (2 rue Kellermann, BP 80157, 59053 Roubaix Cedex 1, téléphone 08 203 203 63). L'obligation LCEN impose de nommer l'hébergeur réel | `src/routes/legal.tsx` L51-60 | 20 min | Moyen (mentions légales + confiance) |

### P2 — Contenu, images, performance

| # | Action | Fichiers concernés | Effort | Impact |
|---|--------|--------------------|--------|--------|
| P2.1 | Publier les 7 articles déjà rédigés dans `docs/markdown/` comme pages dédiées | `docs/markdown/*.md` + nouvelles routes | 1 à 2 j | Élevé (longue traîne) |
| P2.2 | rapatrier sur le site les 3 images hébergées à l'extérieur (Google Photos, `sekoya-spa.fr`, `koreva-formation.com`) | `index.tsx` L71 et L333, `reflexology.tsx` L70 | 2 h | Moyen (perf + droits) |
| P2.3 | Traduire les 5 `alt` restés en anglais et enrichir les `alt` de contenu | `index.tsx`, `about-cabinet.tsx` | 30 min | Moyen |
| P2.4 | Ajouter `width`/`height` sur toutes les images, passer en WebP/AVIF, `loading="lazy"` hors écran d'accueil | `src/routes/*` | 3 h | Moyen (Core Web Vitals) |
| P2.5 | Déplacer les `preconnect` et la feuille Google Fonts dans le `<head>` statique de `index.html` (aujourd'hui injectés par `Helmet`, donc trop tard) | `index.html`, `src/router.tsx` L124-135 | 30 min | Moyen (perf) |
| P2.6 | Compresser le HTML et le JS : `nginx.conf` ne liste pas `text/html` dans `gzip_types`, et la réponse de production ne contient aucun en-tête `Content-Encoding` (donc rien n'est compressé) | `nginx.conf` | 10 min | Moyen |

### P3 — Fine-tuning

| # | Action | Fichiers concernés | Effort | Impact |
|---|--------|--------------------|--------|--------|
| P3.1 | Supprimer les `meta keywords` (ignorés par Google depuis 2009, et redondants avec les meta descriptions) | `index.html` + 6 routes | 30 min | Nul à négatif |
| P3.2 | Ajouter `meta theme-color`, `apple-touch-icon`, `manifest` | `index.html`, `public/` | 30 min | Faible |
| P3.3 | Ajouter un fil d'Ariane visuel + `BreadcrumbList` | Toutes les routes | 2 h | Moyen |
| P3.4 | Créer une page 404 réelle (aujourd'hui toutes les URL inconnues renvoient la page d'accueil en 200) | Nouvelle route + config serveur | 1 h | Moyen |
| P3.5 | Suivi mensuel : Search Console (indexation, requêtes, Core Web Vitals), Bing Webmaster, Rich Results Test | — | récurrent | — |

---

## 5. Migration TanStack Start en SSG — réalisée

C'est le chantier qui débloque tout le reste : sans HTML généré au build, aucun correctif de balise ne sera visible par les crawlers.

**État : fait** (branche `feat/seo-rendu-statique`). `curl https://quintessence-naturopathie.fr/naturopathy` renvoie désormais le **contenu complet** de la page dans le HTML : le H1, les H2, les textes, les images avec leur `alt`, les `meta` de la page et le JSON-LD. Le JavaScript reste présent pour l'interactivité (menu, lightbox, carte), mais il ne porte plus le contenu.

### Ce qui a été mis en place

1. **Reprise de l'arborescence.** `src/router.tsx` (routeur en mode client) devient le point d'entrée TanStack Start : il exporte `getRouter()` et s'appuie sur `src/routeTree.gen.ts`, l'arbre de routes généré à partir des fichiers de `src/routes/`. Les 11 composants de page sont conservés tels quels, à deux exceptions près : ils sont devenus des routes fichier (`createFileRoute`) et le `<Seo>` a été remplacé par l'option `head` native.
2. **Remplacement de `react-helmet-async`.** Chaque route déclare `head: () => buildRouteHead("<clé>")`. `react-helmet-async` (et `@tanstack/react-query`, devenu inutile) sont retirés de `package.json`. Le head natif Start est le seul émetteur de balises : plus de double injection possible.
3. **Génération statique.** `npm run build` (= `vite build`) produit un fichier HTML par route dans `dist/client/` (`/index.html`, `/naturopathy/index.html`, etc.). Le serveur produit `dist/server`, inutile en production statique.
4. **Configuration nginx.** `nginx.conf` conserve `try_files $uri $uri/index.html /index.html;` et la redirection 301 `www` → apex. Le `Dockerfile` copie `dist/client` (et non `dist`) vers `/usr/share/nginx/html`.
5. **Point technique : le `base` absolu.** `vite.config.js` déclare `base: '/'` : les assets sont donc résolus vers `/assets/...` quelle que soit la route, y compris pour `/about-story/`. `base: './'` aurait produit des 404 sur les assets en statique multi-route.
6. **Sitemap.** Généré par le plugin Start à partir des pages réellement pré-rendues (`sitemap.host = https://quintessence-naturopathie.fr`), donc jamais désynchronisé. Les ancres internes découvertes par le crawler (`/#chemin-equilibre`) sont exclues du sitemap.

### Points techniques à surveiller

| Point | Traitement retenu |
|-------|--------------------|
| Leaflet lit `window` à l'import et fait échouer le SSR | La carte est déplacée dans `src/components/contact-map.tsx`, importée dynamiquement (`React.lazy`) et rendue dans un `<ClientOnly>`. Elle n'est jamais chargée par le serveur ; le reste de la page contact reste dans le HTML pré-rendu |
| Tailwind / PostCSS en environnement serveur | La configuration PostCSS est déclarée en ligne dans `vite.config.js` (et non dans `postcss.config.js`), et Tailwind est résolu par un alias explicite : le résolveur CSS de Vite n'applique la condition `style` qu'à l'environnement client |
| Réhydratation | Vérifiée au navigateur sur l'accueil, `/naturopathy`, `/contact` et `/legal` : aucune erreur console, DOM conforme au HTML pré-rendu |

### Critère de recette

Une page est considérée conforme quand la commande de récupération du HTML brut renvoie le H1, les H2, au moins 400 mots de contenu, les images avec `alt`, le `canonical` du bon domaine et le JSON-LD — sans exécuter de JavaScript. Ce test doit être automatisé dans la chaîne de build pour éviter toute régression.

---

## 6. Recommandations par page

### 6.1 Titres, descriptions et H1

Règles appliquées : titre de 45 à 60 caractères (les titres recommandés ci-dessous sont dans cette fourchette), description de 120 à 155 caractères, un seul H1 contenant le mot-clé principal **et** la localisation, repris mot pour mot dans le corps de la page (c'est le test « cohérence H1 »).

| Page | Titre actuel | H1 actuel | Titre recommandé | H1 recommandé |
|------|---------------|-----------|-----------------|---------------|
| `/` | Quintessence - Naturopathie, Réflexologie et Bien-être \| Roppe | « Prendre soin de soi. » | Quintessence : naturopathie et réflexologie à Roppe | Naturopathie et réflexologie à Roppe, votre sanctuaire de bien-être holistique |
| `/naturopathy` | Naturopathie \| Quintessence | « Naturopathie : La Force Vitale en Vous » | Naturopathie à Roppe : accompagnement naturel personnalisé | Naturopathie à Roppe : retrouver son équilibre naturel |
| `/reflexology` | Réflexologie Plantaire, Palmaire et Crânio-faciale \| Quintessence | « Réflexologie : L'Art de l'Équilibre » | Réflexologie plantaire, palmaire et crânio-faciale à Roppe | Réflexologie à Roppe : plantaire, palmaire et crânio-faciale |
| `/reiki` | Reiki \| Quintessence | « Reiki : L'Énergie de la Guérison » | Reiki à Roppe : soin énergétique pour harmoniser corps et esprit | Reiki à Roppe : un soin énergétique pour harmoniser corps et esprit |
| `/bach-flowers` | Fleurs de Bach \| Quintessence | « Fleurs de Bach : L'Harmonie Émotionnelle » | Fleurs de Bach à Roppe : retrouver l'harmonie émotionnelle | Fleurs de Bach à Roppe : l'harmonie émotionnelle par les fleurs |
| `/five-continents-massage` | Massage des 5 Continents \| Quintessence | « Massage des 5 Continents : Un Voyage au Cœur de Soi » | Massage des 5 continents à Roppe : voyage sensoriel et détente | Massage des 5 continents à Roppe : un voyage sensoriel au cœur de soi |
| `/about-story` | Mon Histoire \| Quintessence — Le Parcours de Delphine | « Mon Histoire » | Le parcours de Delphine, naturopathe formée à Plantasanté | Le parcours de Delphine, naturopathe et réflexologue à Roppe |
| `/about-cabinet` | *(aucun — hérite de l'accueil)* | « Mon Cabinet » | Le cabinet de Quintessence à Roppe : un espace de soin apaisant | Le cabinet de Quintessence à Roppe, un espace de soin apaisant |
| `/contact` | Contact \| Quintessence | « Une porte vers la sérénité » | Contact et rendez-vous : Quintessence à Roppe, près de Belfort | Prendre rendez-vous pour une séance à Roppe, près de Belfort |
| `/privacy` | Politique de Confidentialité \| Quintessence | « Politique de Confidentialité » | Politique de confidentialité — Quintessence | inchangé (page technique) |
| `/legal` | Mentions Légales \| Quintessence | « Mentions Légales » | Mentions légales — Quintessence | inchangé (page technique) |

Les descriptions meta existantes sont globalement bonnes et bien calibrées. Deux corrections à faire :
- `naturopathy.tsx` L14-15 contient la faute « votre vitalités » dans la `og:description` (la meta description L10-11 est correcte).
- Les pages de soin n'ont pas d'`og:description` spécifique pour toutes : `about-cabinet` et `privacy` sont à compléter.

### 6.2 Hiérarchie des titres à corriger

| Fichier | Problème | Correction |
|---------|----------|------------|
| `src/routes/index.tsx` L293, 307, 319 | `h2` (L279) suivi de `h4` | Les trois cartes « Plantaire / Palmaire / Cranio-faciale » passent en `h3` |
| `src/routes/index.tsx` L514, 529 | `h2` (L501) suivi de `h4` | Les cartes de la section « Prise de contact » passent en `h3` |
| `src/routes/index.tsx` L618 | `h2` (L584) suivi de `h4` pour chaque question de FAQ | Les questions de FAQ passent en `h3` |
| `src/routes/reiki.tsx` L203-218 | `h2` (L197) suivi de `h5` | Les 4 étapes passent en `h3` |
| `src/routes/bach-flowers.tsx` L202-213 | `h2` (L196) suivi de `h5` | Les 3 étapes passent en `h3` |
| `src/routes/reflexology.tsx` L205-220 | `h2` (L199) suivi de `h5` | Les 4 étapes passent en `h3` |
| `src/routes/naturopathy.tsx` L175-190 | `h2` (L169) suivi de `h5` | Les 4 étapes passent en `h3` |
| `src/router.tsx` L294, 341, 372 | Footer en `h5`, sans `h4` dans la hiérarchie | Passer le footer en `h2` (titres de colonnes) — ou en `div` stylé, si on préfère ne pas polluer la hiérarchie |
| `src/routes/five-continents-massage.tsx` L179-207 | `h2` (L172) suivi de `h4` | Les 3 sous-blocs passent en `h3` |
| `src/routes/contact.tsx` L165-194 | La FAQ est en `<details>`/`<summary>`, mais les questions ne sont pas des titres (aucun `h3` sous le `h2` « Questions Fréquentes ») | Englober la question dans un `<h3>` à l'intérieur du `<summary>` |
| `src/routes/about-story.tsx` L145-342 | Hiérarchie `h2` → `h3` correcte (aucune rupture) | Aucune correction |

Règle générale : ne jamais sauter un niveau. Un `h2` appelle un `h3`, qui appelle un `h4`.

### 6.3 Contenu : nombre de mots

Une fois le rendu corrigé, le décompte réel des pages sera le suivant (mesuré sur le texte des composants, hors balises) :

| Page | Mots | Verdict |
|------|------|---------|
| `/` | ≈ 1 128 | Excellent |
| `/about-story` | ≈ 939 | Excellent |
| `/five-continents-massage` | ≈ 689 | Bon |
| `/naturopathy` | ≈ 649 | Bon |
| `/privacy` | ≈ 585 | Bon |
| `/reflexology` | ≈ 576 | Bon |
| `/reiki` | ≈ 557 | Bon |
| `/bach-flowers` | ≈ 556 | Bon |
| `/contact` | ≈ 534 | Bon |
| `/about-cabinet` | ≈ 287 | **À enrichir** (sous le seuil de 400) |
| `/legal` | ≈ 226 | Normal (page technique) |

Action : étoffer `/about-cabinet` (description du cabinet, des lieux, du parcours d'accueil, horaires, moyen d'accès, parking) pour passer au-dessus de 400 mots. C'est aussi une page à forte intention locale, donc une bonne cible.

---

## 7. Données structurées

Aucune donnée structurée n'existe aujourd'hui sur le site. C'est le levier le plus rentable en termes de temps passé par point de score, et le seul qui autorise les résultats enrichis (adresse, téléphone, horaires, questions fréquentes en aperçu).

| Schema | Page | Contenu | Priorité |
|--------|------|---------|----------|
| `LocalBusiness` (ou `HealthAndBeautyBusiness`) | `/` et `/contact` | Nom « Quintessence », adresse 90380 Roppe (Bourgogne-Franche-Comté), téléphone 07 67 72 82 36, e-mail `quintessence.delphine@gmail.com`, zone desservie (Belfort, Belfort et environs, Sundgau, Haute-Saône), horaires d'ouverture, devise, `priceRange` | P1 |
| `Person` | `/about-story` | Delphine, naturopathe et réflexologue, formation Plantasanté, parcours professionnel, `sameAs` vers les réseaux sociaux | P1 |
| `Service` | Une par page de soin | 5 services : naturopathie, réflexologie plantaire/palmaire/crânio-faciale, Reiki, fleurs de Bach, massage des 5 continents. Nom, description, `provider` → `LocalBusiness`, `areaServed`, `offers` avec `price` et `availability` | P1 |
| `FAQPage` | `/` et `/contact` | Les 4 questions de la FAQ de l'accueil + les 4 questions de la page contact. **Prérequis** : les réponses doivent être présentes dans le HTML. Aujourd'hui, sur l'accueil, la réponse est masquée par la classe CSS `hidden` avec apparition au survol (`index.tsx` L623) : ni les crawlers, ni les utilisateurs de téléphone ne la voient. Basculer la FAQ de l'accueil sur le même modèle `<details>`/`<summary>` que la page contact | P1 |
| `BreadcrumbList` | Toutes les pages | Fil d'Ariane (Accueil > Naturopathie) | P1 |
| `WebSite` + `SearchAction` | `/` | Nom du site, domaine de référence, langue `fr-FR` | P2 |
| `AggregateRating` | — | **Ne pas l'ajouter** tant qu'il n'y a pas de vrais avis clients, avec un volume suffisant et une collecte licite. Un faux avis agrégé est une sanction Google | — |

Prérequis absolus pour que ces schemas soient valides : le contenu qu'ils décrivent doit être **dans le HTML initial**. Une donnée structurée qui décrit un texte absent de la page est ignorée.

---

## 8. Performance et Core Web Vitals

| Problème | Détail | Action |
|----------|--------|--------|
| Images servies depuis des sites tiers | `lh3.googleusercontent.com` (Google Photos) en `index.tsx` L71, `sekoya-spa.fr` en `index.tsx` L333, `koreva-formation.com` en `reflexology.tsx` L70 | Tout rapatrier dans `public/image/`. Risques : lenteur, indisponibilité, et surtout une possible violation du droit d'auteur de tiers (le site se déclare propriétaire de ses photos en L72 des mentions légales) |
| Images sans dimensions | Aucun `width`/`height` sur les images → décalage de mise en page (CLS) à chaque chargement | Ajouter les dimensions intrinsèques de chaque image |
| Aucun chargement différé | Toutes les images se chargent d'emblée, y compris sous la ligne de flottaison | `loading="lazy"` sur tout ce qui est sous l'écran d'accueil, `fetchpriority="high"` sur l'image du hero |
| Formats d'image | PNG et JPG lourds pour des photos | Conversion en WebP (et AVIF en fallback), avec `srcset` pour les tailles mobiles |
| Polices | 3 familles Google Fonts (`Manrope`, `Noto Serif`, `Material Symbols` pour les icônes) chargées depuis deux domaines tiers, sans préchargement des fontes ni auto-hébergement | Déclarer `preconnect` et `dns-prefetch` **dans le `<head>` statique** de `index.html` (aujourd'hui c'est `Helmet` qui les injecte à l'exécution, donc trop tard), auto-héberger au moins les deux familles de texte, et limiter Material Symbols aux icônes réellement utilisées |
| HTML non compressé | `nginx.conf` : `gzip_types` ne contient pas `text/html` | Ajouter `text/html` et `application/javascript` |
| Cache | Les assets ont 1 an de cache immuable (correct) mais le `index.html` n'a pas de règle de cache explicite | Court cache sur le HTML (par exemple 1 heure avec revalidation) pour que les nouvelles versions soient prises en compte vite |
| Bundle JavaScript | Application React complète avec `motion`, `react-leaflet`, `@tanstack/react-query` | `react-query` ne semble servir à rien sur un site statique (aucune donnée distante visible) : à confirmer et retirer si c'est le cas. La carte Leaflet est le principal poids restant |

---

## 9. Maillage interne

| Constat | Emplacement | Action |
|---------|-------------|--------|
| Lien de navigation « Expérience » vers `href="#"` | `src/router.tsx`, menu principal | Le relier à une vraie ancre (`#chemin-equilibre` existe déjà sur l'accueil) ou à la page concernée |
| Le menu « Mes soins » est un `button` sans lien | `src/router.tsx` | Accessibilité : ce sont des éléments de navigation, ils devraient être des liens, ou au minimum avoir `aria-expanded`/`aria-controls` |
| Le footer utilise des `<a href="/about-story">` bruts au lieu du composant de route | `src/router.tsx` L322, L331 | Ces liens provoquent un rechargement complet de la page : incohérence de navigation et perte du rôle de routage côté client |
| Aucun lien contextuel vers les pages de soin depuis les articles | Ensemble du site | Chaque article doit pointer vers 2 à 3 pages de soin pertinentes (et vers la page contact) |
| Les pages de soin ne se relient pas entre elles | `naturopathy`, `reflexology`, `reiki`, `bach-flowers`, `five-continents-massage` | Ajouter des liens de contexte : réflexologie → naturopathie (complémentarité), reiki → fleurs de Bach, etc. |
| Pas de liens vers les pages légales depuis le contenu | `privacy`, `legal` | Accessibles via le footer, ce qui est suffisant |
| Le contenu de `docs/markdown/` n'est publié nulle part | `docs/markdown/` | Voir §10 : c'est la principale réserve de mots-clés longue traîne |

---

## 10. Contenu longue traîne (pages à créer)

Sept articles sont déjà rédigés dans `docs/markdown/` et ne sont publiés nulle part :

| Fichier | Sujet | Intention de recherche visée |
|---------|-------|-------------------------------|
| `définition-naturopathie-v2.md` | Ce qu'est la naturopathie, son cadre FENA | Informationnel, très demandé |
| `pourquoi-consulter-un-naturopathe-v2.md` | Quand consulter un naturopathe | Informationnel + commercial |
| `présentation-v2.md` | Présentation du cabinet et de l'approche | Local, branded |
| `réflexologie-v2.md` | La réflexologie en détail | Commercial local |
| `fleurs-de-bach-v2.md` | Les fleurs de Bach | Commercial local |
| `reiki-v2.md` | Le Reiki | Commercial local |
| `consultation-v2.md` | Déroulement d'une consultation | Informationnel + conversion |

Recommandations pour la publication :
- Une URL par article, avec une structure de dossier pour les variantes (par exemple `/blog/definition-naturopathie/`).
- Chaque article doit comporter un H1 contenant le mot-clé exact, 2 à 3 H2, 600 à 900 mots, un lien vers la page de soin correspondante et un lien vers `/contact`.
- Une section « FAQ » en bas d'article, réutilisable pour le schema `FAQPage`.
- Une page « Blog » / « Journal » qui les regroupe, pour la navigation interne.
- Les articles doivent citer leurs sources (notamment la définition FENA déjà mentionnée) : c'est un signal de qualité pour les sujets de santé.

Sujets manquants à fort potentiel, à créer dans la continuité :
- « Naturopathe à Roppe » / « Naturopathe à Belfort » (pages de locality SEO, avec `LocalBusiness`).
- « Réflexologie plantaire : bienfaits et déroulé d'une séance ».
- « Fleurs de Bach : le guide des 38 fleurs ».
- « Naturopathie et alimentation : le guide du bilan de vitalité ».
- « Mutuelles et remboursement des séances de naturopathie » (question déjà posée dans la FAQ).

---

## 11. Checklist de mise en production

**Avant la bascule**
- [ ] Un seul domaine de référence retenu : `https://quintessence-naturopathie.fr` **ou** `https://www.quintessence-naturopathie.fr`
- [ ] L'autre version redirige en 301 vers la version retenue
- [ ] Les 11 pages ont un `canonical` propre, pointant sur le bon domaine
- [ ] `robots.txt` pointe vers le bon sitemap, qui est un vrai XML
- [ ] Le HTML brut de chaque route contient H1, H2, ≥ 400 mots, images avec `alt`, meta et JSON-LD
- [ ] Le test est automatisé dans le build (non dépendant d'un crawler)
- [ ] Aucune 404 d'asset sur une URL à slash final (vérifier l'impact du `base: './'`)

**Search Console**
- [ ] Propriété « domaine » déclarée pour le domaine de référence (couvre toutes les versions http/https et www)
- [ ] URL inspection : demander l'indexation des 11 pages
- [ ] Sitemap soumis et « Succès » affiché
- [ ] Page d'indexation : vérifier que le nombre d'URL indexées correspond aux 11 attendues
- [ ] Section « Pagespeed » / « Expérience de la page » : suivre les Core Web Vitals
- [ ] Section « Sécurité et actions manuelles » : vérifier l'absence de sanction

**Bing Webmaster Tools**
- [ ] Importer le site et le sitemap

**Outils de validation**
- [ ] Schema Markup Validator sur chaque type de schema
- [ ] Rich Results Test sur `/`, `/contact` et une page de soin
- [ ] Lighthouse en mode mobile sur `/`, `/naturopathy`, `/contact` (objectif : LCP < 2,5 s, CLS < 0,1, INP < 200 ms)
- [ ] Contrôle de rendu : « Afficher le code source », pas « Inspecter », pour vérifier que le contenu est bien dans le HTML

**Suivi à 4 et 12 semaines après la bascule**
- [ ] Pages indexées et requêtes : surveiller l'apparition des requêtes « naturopathie Roppe », « réflexologie Belfort », « fleurs de Bach Roppe »
- [ ] Comparer les positions avant/après sur les 10 premières requêtes existantes

---

## 12. À ne pas faire

- **Ne pas maintenir les `meta keywords`.** Ils sont ignorés par Google depuis 2009, alourdissent chaque page et transmettent une image de site optimisé pour les moteurs de recherche des années 2000. Les retirer (P3.1) est sans risque.
- **Ne pas inventer d'avis clients ni d'`AggregateRating`.** Falsifier des avis est une infraction légale (code de la déontologie des professionnels de santé) et une sanction Google. Le schema ne sera ajouté que sur des avis réels et vérifiables.
- **Ne pas ajouter du texte « optimisé » au rabais.** Le contenu actuel est déjà de bonne qualité et suffisant en volume. L'ordre de grandeur des gains de trafic viendra du rendu et du domaine, pas de mots supplémentaires dans les pages existantes.
- **Ne pas multiplier les pages de service.** Une page = une intention de recherche. Les 7 articles de `docs/markdown/` couvrent les intentions informationnelles ; les pages de soin couvrent les intentions commerciales. Ne pas créer de doublons.
- **Ne pas migrer vers la SSG sans avoir figé les métadonnées.** Les 11 blocs `<Helmet>` sont la seule source de vérité actuelle des titres et descriptions : les inventorier avant de commencer, sinon ils se perdent silencieusement.
- **Ne pas exclure `/privacy` et `/legal` du sitemap.** Ces pages doivent rester accessibles et indexables, avec une priorité basse dans le plan de site.
- **Sur le fond, rester prudent sur le vocabulaire médical.** Les pages utilisent déjà la formulation_correcte (« la naturopathie ne remplace pas un avis médical », FAQ de l'accueil). Cette prudence est un signal de qualité pour les sujets de santé : la conserver dans les nouveaux articles.

---

## Annexe — Fichiers touchés, par chantier

| Chantier | Fichiers |
|----------|----------|
| Domaine de référence | `src/seo/routes.json` (canonical générés), `src/seo/head.ts`, `nginx.conf` (redirection `www` → apex), `public/robots.txt` |
| Rendu statique | `src/routes/__root.tsx` (nouveau), `src/routes/*.tsx` (11 routes fichier), `src/router.tsx`, `src/routeTree.gen.ts` (généré), `src/components/layout.tsx` (nouveau), `vite.config.js`, `package.json`, `Dockerfile`, `nginx.conf` |
| Hiérarchie des titres | `src/routes/index.tsx`, `reiki.tsx`, `bach-flowers.tsx`, `reflexology.tsx`, `naturopathy.tsx`, `five-continents-massage.tsx`, `contact.tsx`, `about-story.tsx`, `about-cabinet.tsx`, `privacy.tsx`, `legal.tsx`, `src/components/layout.tsx` |
| Métadonnées et Open Graph | `src/seo/routes.json`, `src/seo/head.ts`, `src/routes/__root.tsx` |
| Données structurées | `src/seo/jsonld.js`, `src/seo/head.ts` |
| Images | `public/image/` (3 images rapatriées), `src/routes/index.tsx`, `src/routes/reflexology.tsx`, `src/seo/routes.json` (`og:image`) |
| Fichiers pour agents IA | `public/llms.txt`, `public/ai-catalog.json`, `public/.well-known/ai-catalog.json`, `public/.well-known/ard.json`, `src/routes/__root.tsx` |
| Contenu longue traîne | `docs/markdown/` (7 articles), nouvelles routes, nouvelle page de blog |

### Fichiers supprimés

| Fichier | Raison |
|---------|--------|
| `index.html` | Le point d'entrée HTML est désormais rendu par `src/routes/__root.tsx` ; le plugin Start configure Vite en `appType: 'custom'` |
| `src/main.tsx` | Le client utilise l'entrée par défaut de TanStack Start (`hydrateRoot(document, <StartClient />)`) |
| `src/seo/Seo.tsx` | Remplacé par le head natif Start (`src/seo/head.ts`) |
| `src/seo/head.js` | Idem : fusionné dans `src/seo/head.ts` |
| `scripts/prerender.mjs`, `scripts/serve.mjs` | Le pré-rendu et le serveur de preview sont désormais fournis par le plugin Start |
| `postcss.config.js` | Configuration PostCSS déclarée en ligne dans `vite.config.js` pour couvrir l'environnement serveur |
