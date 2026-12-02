# 📜 CHANGELOG — ClimatOSCOPE

Toutes les modifications notables apportées au projet **ClimatOSCOPE** sont consignées dans ce document.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/), et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

---

## [0.8.0] - 2026-12-02

### ✨ Refonte UX/UI, Encyclopédie du Climat & PWA Complète

- **📚 Encyclopédie Complète du Climat (`EncyclopediaPage` & `encyclopedia.ts`) :**
  - Ajout d'une encyclopédie bilingue FR/EN structurée en **7 domaines scientifiques** et **21 dossiers approfondis** (lois radiatives de Stefan-Boltzmann, spectroscopie infrarouge, cycle du carbone, vapeur d'eau & aérosols, OHC/AMOC/albédo, sensibilité climatique ECS/TCR, carottes glaciaires, cycles de Milankovitch, volcanisme, homogénéisation & réanalyses ERA5, corrélation vs causalité).
  - Explorateur SVG interactif du **bilan radiatif terrestre** ($\text{W/m}^2$ et déséquilibre EEI), explorateur des **échelles temporelles** du climat, **glossaire scientifique A–Z** (20 définitions), suivi de lecture local et **quiz d'auto-évaluation** (8 questions corrigées).
  - Passerelles directes entre chaque dossier et les modules de mesures en direct de ClimatOSCOPE, accessibles depuis l'en-tête, la barre d'outils rapide, le menu Hamburger et le pied de page.

- **🎨 Refonte Éditoriale *Light Scientific* & Thème Sombre :**
  - Adoption d'une identité visuelle claire et apaisée (*Light Scientific* : `#F7F8F5`, `#FFFFFF`, vert forêt `#365C4A`, vert sauge `#789681`, bleu scientifique `#719DB5`, terracotta douce) privilégiant la lisibilité scientifique.
  - Conservation et refonte harmonisée du **Thème Sombre Observatoire** (`#111614` / `#1D2522`) accessible en un clic depuis l'en-tête.
  - Correction d'erreurs HTML d'imbrication (`<button>` dans `<button>`) sur les cartes et contrôles interactifs.

- **🌐 Version Bilingue Français / Anglais :**
  - Ajout de `LanguageContext` et traduction intégrale de l'interface, des 14 pages, des graphiques, des métadonnées scientifiques (`datasetTranslations.ts`), des modales et des infobulles.

- **🍔 Menu Hamburger Catégorisé & Barre d'Icônes Rapide :**
  - Réorganisation du tiroir latéral `NavDrawer` en catégories thématiques avec recherche, accès rapide aux Paramètres système, Mentions légales et bouton d'installation PWA.
  - Ajout du ruban `ToolIconBar` sous la barre de menu principale pour visualiser d'un seul coup d'œil tous les outils scientifiques (Observatoire, Température, CO₂, Comparateur, Explorer, etc.).

- **⚙️ Paramètres Système & Mises à Jour Automatiques Silencieuses :**
  - Centralisation des indicateurs de connectivité (« En ligne / Hors ligne ») et de gestion de version dans `SystemSettingsModal`.
  - Ajout du manifeste statique `public/version.json` (avec en-têtes `no-cache` dans `public/_headers`) et activation automatique en arrière-plan des nouveaux Service Workers (`SKIP_WAITING`).
  - Vérification périodique toutes les 30 minutes, au retour sur l'onglet (`visibilitychange`) et à la reconnexion réseau (`online`), avec boutons **« Vérifier les mises à jour »** et **« Forcer la mise à jour »**.

- **🛡️ Onboarding Initial en 2 Étapes & Clause de Non-Responsabilité :**
  - Parcours d'accueil structuré : *1. Bienvenue & repères d'interface* → *2. Mentions légales*.
  - Clause expresse de non-responsabilité indiquant clairement que l'auteur n'est pas responsable des données fournies dans l'application ni des décisions prises sur leur base.

- **🧭 Onboarding Contextuel & Infobulles sur Chaque Écran :**
  - Enrichissement de `ContextualBanner` avec la rubrique *« Comment utiliser cet écran »* (`howItWorks`) et intégration systématique sur **les 14 écrans** (y compris `DashboardPage`).
  - Ajout d'infobulles `HelpTooltip` sur l'ensemble des sélecteurs, onglets, curseurs de simulation (CH₄, albédo, SO₂ volcanique, dépollution CAMS), champs de coordonnées NASA POWER (`Lat / Lon`), contrôles de normalisation du comparateur et recherche/cache des sources.

- **📲 Bouton « Installer l'application » & Nouveau Logo PWA :**
  - Exposition permanente du bouton **« Installer l'app »** dans l'en-tête (`Header.tsx`) et le menu Hamburger pour guider les utilisateurs novices (desktop, Android et Safari iOS), avec masquage automatique en mode installé (`standalone`).
  - Nouveau logo vectoriel *Light Scientific* (`public/icon.svg`) et régénération complète des icônes PWA (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`, `favicon.ico`).
  - Nouvelle capture d'écran du tableau de bord (`public/screenshot-dashboard.jpg`) et mise à jour complète de `README.md`, `CONTEXT.md` et `CHANGELOG.md`.

---

## [0.7.0] - 2026-10-20

### 🚀 Ajouts Majeurs & Ergonomie

- **🍔 Menu Hamburger Catégorisé :**
  - Tiroir de navigation latéral structuré en 6 catégories thématiques (*Vue d'ensemble*, *Climat & Températures*, *Gaz à Effet de Serre & Atmosphère*, *Cycles Naturels & Forçages*, *Océans & Glaces*, *Outils & Méthodologie*).
  - Accès direct aux 14 modules applicatifs, aux paramètres système, aux mentions légales et à l'installateur PWA.

- **⚙️ Paramètres Système & Mises à Jour Automatiques :**
  - Panneau modal affichant la date de sortie officielle, l'horodatage de la dernière vérification, et les boutons **« Vérifier les mises à jour »** et **« Forcer la mise à jour »**.
  - Service Worker & vérification automatique en arrière-plan toutes les 30 minutes.

- **🌓 Thème Sombre & Thème Clair :**
  - Intégration d'un `ThemeContext` complet avec bascule instantanée et mémorisation `localStorage`.

- **🛡️ Onboarding Légal & Guides Contextuels :**
  - Modale d'accueil avec clause de non-responsabilité et présentation des 7 organismes de recherche internationaux émetteurs.
  - Intégration de bandeaux contextuels `ContextualBanner` et infobulles `HelpTooltip`.

- **☁️ Compatibilité Déploiement Cloudflare Pages :**
  - Suppression définitive du fichier `bun.lock`, configuration de `public/_redirects` et `public/_headers`.

---

## [0.6.0] - 2026-10-19

### 🔧 Correctifs Scientifiques & Fiabilisation des Données

- **P0 — NOAA GlobalTemp Dynamique :** Générateur dynamique d'intervalles annuels s'adaptant à l'année courante avec repli progressif sur les années disponibles.
- **P0 — Traçabilité des Séries Historiques Embarquées :** Clarification du statut `embedded_historical` et harmonisation des dates de récupération (`retrievedAt`).
- **P0 — Parseur Banquise NSIDC :** Correction de la confusion mois/année dans `parseNsidcMonthlyCsv` et ajout d'une agrégation annuelle explicite.
- **P1 — Traçabilité de Bout en Bout :** Synchronisation stricte du statut des métadonnées lors des étapes de cache, de repli et de dérivation.

---

## [0.5.0] - 2026-10-15

### 📊 Nouveaux Modules & Comparateur Avancé

- Intégration des modules **CERES** (bilan radiatif TOA), **Océans Argo** (contenu thermique 0-2000m et 0-700m), **Réanalyses Copernicus ERA5**, **Aérosols Troposphériques CAMS** et **Volcanisme & SAOD**.

---

## [0.1.0] - 2026-09-30

### 🚀 Lancement Initial (MVP)

- Observatoire général multi-indicateurs, modules Solaire (TSI/SILSO), CO₂ Mauna Loa, Température Globale, NASA POWER, Comparateur multi-séries, cache IndexedDB et Service Worker PWA.
