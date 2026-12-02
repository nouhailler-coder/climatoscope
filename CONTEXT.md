# 🌍 CONTEXT — Projet ClimatOSCOPE

> **Document de référence architectural, scientifique et fonctionnel**  
> *Dernière mise à jour : 2 décembre 2026 (Version v0.8.0)*

---

## 1. Vision & Objectifs du Projet

**ClimatOSCOPE** est une application web progressive (PWA) conçue comme un **observatoire scientifique ouvert**. Son objectif est de permettre à tout citoyen, étudiant, enseignant ou chercheur de consulter les séries instrumentales climatiques officielles sans bruit visuel, sans intermédiaire et sans altération des données sources.

### Principes Directeurs
1. **Less Information Noise, More Scientific Clarity :** Direction artistique *Light Scientific* minimaliste et éditoriale (`#F7F8F5` / `#FFFFFF` / `#365C4A`), doublée d'un thème sombre haute lisibilité (*Dark Observatory*).
2. **Zéro Donnée Fictive :** Toutes les séries proviennent exclusivement des dépôts publics des organismes de recherche internationaux (NASA GISS, NASA Langley CERES/POWER, NOAA NCEI, NOAA GML, Berkeley Earth, LASP LISIRD, WDC-SILSO, NSIDC, Copernicus ECMWF).
3. **Épistémologie Rigoureuse :** Corrélation n'est pas causalité. Chaque comparaison mathématique (Pearson $r$, $R^2$, Z-score) est accompagnée de garde-fous et de rappels de physique radiative.
4. **Autonomie & Résilience (Offline-First) :** Persistance locale des jeux de données dans **IndexedDB** (`idb`) et mise en cache applicative via Service Worker Workbox (`vite-plugin-pwa`).
5. **Déploiement Statique Universel :** Optimisé pour **Cloudflare Pages** avec standard `npm`.

---

## 2. Architecture UI/UX & Fonctionnalités Clés (v0.8.0)

### 🎨 Identité Visuelle Light Scientific & Dark Observatory
- **Thème clair par défaut (`Light Scientific`) :** Fond `#F7F8F5`, surfaces `#FFFFFF`, bordures `#E7EBE6`, texte principal `#26352F`, accents vert forêt (`#365C4A`), vert sauge (`#789681`), bleu scientifique (`#719DB5`), terracotta douce (températures), ocre (soleil) et bleu glacier (cryosphère).
- **Thème sombre (`Dark Observatory`) :** Fond `#111614`, cartes `#1D2522`, contrastes ajustés dans `src/styles/themeTokens.ts`.
- **Synchronisation :** `ThemeContext` persiste le choix dans `localStorage` et actualise dynamiquement `<meta name="theme-color">`.

### 🌐 Interface Bilingue Français / Anglais (`LanguageContext`)
- Bascule instantanée `FR` ↔ `EN` dans l'en-tête (`Header.tsx`) et dans le menu Hamburger (`NavDrawer.tsx`).
- Traduction complète des pages, graphiques, unités, contrôles interactifs, métadonnées de datasets (`src/i18n/datasetTranslations.ts`), guides contextuels et modales système.

### 🍔 Navigation Structurée : Menu Hamburger + Barre d'Outils Rapide
- **`NavDrawer` (`HamburgerMenuDrawer`) :** Tiroir latéral regroupant les **15 modules** (dont l'Encyclopédie du climat) en **6 catégories** (*Températures & Climat*, *Atmosphère & Gaz à Effet de Serre*, *Soleil & Énergie*, *Océans & Cryosphère*, *Phénomènes naturels*, *Outils d'analyse et documentation*), plus accès direct aux **Paramètres système**, au bouton **Installer l'application** et aux **Mentions légales**.
- **`ToolIconBar` :** Ruban d'icônes visuelles placé sous l'en-tête permettant de basculer en un clic vers chacun des 15 modules sans perdre de vue les outils disponibles.

### ⚙️ Paramètres Système & Mises à Jour Automatiques en Arrière-Plan
- **Service centralisé (`src/services/update-service.ts`) :**
  - Version courante : `APP_VERSION = 'v0.8.0'`, date de sortie : `2 décembre 2026`, identifiant de build : `cf-pages-20261202`.
  - **Double sonde :** Contrôle le cycle de vie du Service Worker (`registration.update()` + `SKIP_WAITING` automatique) et interroge le manifeste statique `/version.json` sans cache (`Cache-Control: no-cache`).
  - **Déclencheurs automatiques en arrière-plan :**
    1. Vérification initiale au démarrage (délai 3,5 s) ;
    2. Vérification périodique toutes les **30 minutes** ;
    3. Contrôle lors du retour de focus sur l'onglet (`visibilitychange` si > 10 min) ;
    4. Contrôle lors du rétablissement réseau (`online`).
  - **Installation silencieuse automatique :** Activation immédiate des Service Workers en attente (`activateWaitingWorker`) avec journalisation de l'horodatage `lastAutoInstallDate`.
- **Modale `SystemSettingsModal.tsx` :**
  - Affiche la **date de sortie**, la **date de la dernière vérification**, l'état du statut en direct/hors ligne, la **dernière mise à jour installée automatiquement**, le bouton **« Vérifier les mises à jour »**, le bouton **« Forcer la mise à jour »** et le raccourci d'installation PWA.

### 🛡️ Onboarding Légal en 2 Étapes (`LegalOnboardingModal.tsx`)
- Affiché automatiquement à la première visite (clé `climatoscope_onboarding_v2_accepted`) et ré-ouvrable depuis le menu Hamburger ou le pied de page.
- **Étape 1 (Bienvenue) :** Présentation visuelle du menu catégorisé, des mises à jour automatiques, du mode bilingue/thèmes et de la rigueur méthodologique.
- **Étape 2 (Mentions légales) :** Clause expresse de non-responsabilité à la première personne précisant que l'auteur et éditeur n'est en aucun cas responsable des données fournies, de leur exactitude ou des décisions prises sur leur base, suivie de la liste transparente des organismes émetteurs.

### 📚 Encyclopédie Complète du Climat (`src/pages/EncyclopediaPage.tsx` & `src/data/encyclopedia.ts`)
- **21 dossiers thématiques en 7 domaines :** Fondamentaux du climat, Rayonnement & Bilan énergétique, Chimie atmosphérique & Gaz, Océans & Cryosphère, Rétroactions & Sensibilité, Paléoclimat & Éruptions, Mesures, Satellites & Épistémologie.
- **Passerelles directes vers les données réelles :** Chaque dossier expose des formules physiques, des repères quantitatifs, un comparatif *Idée reçue vs Réalité physique*, le suivi de progression local et des boutons ouvrant directement les courbes correspondantes dans ClimatOSCOPE.
- **Schémas interactifs, Glossaire A–Z & Quiz :** Explorateur SVG du bilan radiatif terrestre (flux en $\text{W/m}^2$ et EEI), comparateur d'échelles temporelles (14 jours à 100 000 ans), glossaire filtrable (20 concepts clés) et quiz d'auto-évaluation en 8 questions.

### 🧭 Onboarding Contextuel & Infobulles sur Tous les Écrans
- **`ContextualBanner.tsx` :** Présent sur **la totalité des 15 pages** (y compris `DashboardPage` et `EncyclopediaPage`), dépliable via *« Comment fonctionne cet écran ? »* avec 4 rubriques :
  1. *Comment utiliser cet écran* (`howItWorks`) ;
  2. *Ce que mesure cet écran* (`summary`) ;
  3. *Source officielle & Méthode* (`sourceOrg`, `methodologyNote`) ;
  4. *Repère d'interprétation* (`keyTakeaway`).
- **`HelpTooltip.tsx` :** Infobulles accessibles (clic/survol/`Échap`) positionnées sur chaque `PageHeader`, sélecteur d'indicateur, onglet de gaz/composante, filtre de profondeur, curseur interactif (CH₄, albédo, SO₂, dépollution CAMS), champ de coordonnées `Lat / Lon`, champ de recherche, bouton de cache et panneau du comparateur.

### 📲 Installation PWA Universelle & Logo Dédié
- **Bouton `PWAInstallButton.tsx` :** Affiché en permanence dans l'en-tête et le menu Hamburger pour les utilisateurs novices (se masque automatiquement en mode `standalone`).
  - Sur navigateur compatible `beforeinstallprompt` : lance l'invite native en un clic ;
  - Sinon (Safari iOS, Firefox, desktop sans invite active) : ouvre `PWAInstallModal.tsx` avec l'aperçu du logo PWA et le guide illustré Desktop / Android / iOS.
- **Icônes & Manifeste (`vite.config.ts` & `scripts/generate-icons.js`) :**
  - `public/icon.svg`, `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png` (zone de sécurité 74 %), `public/apple-touch-icon.png` (180×180 opaque), `public/favicon.ico`.
  - `theme_color: '#365C4A'`, `background_color: '#F7F8F5'`.

---

## 3. Historique des Défis Techniques Résolus

1. **NOAA GlobalTemp dynamique (`src/api/adapters/gistemp.ts`) :** Générateur dynamique d'intervalles annuels avec repli en cascade si l'année courante n'est pas encore clôturée par la NOAA.
2. **Transparence `embedded_historical` :** Marquage explicite des archives embarquées hors ligne sans jamais les présenter comme des flux temps réel.
3. **Parseur Banquise NSIDC (`parseNsidcMonthlyCsv`) :** Conservation des clés mensuelles `YYYY-MM` sans collision et agrégation annuelle explicite.
4. **React Hydration / Accessibilité (`<button>` imbriqués) :** Remplacement des boutons imbriqués par des conteneurs sémantiques valides dans les cartes et listes cliquables.
5. **Déploiement Cloudflare Pages :** Suppression de `bun.lock`, standardisation `npm` + `package-lock.json`, configuration `public/_redirects` et `public/_headers` (dont `no-cache` sur `/version.json`).

---

## 4. Architecture Technique & Stack

```
┌────────────────────────────────────────────────────────────────┐
│                       ClimatOSCOPE SPA                         │
│     React 19 · Vite 8 · TypeScript 5.8 · Tailwind CSS 4        │
├─────────────────────────────┬──────────────────────────────────┤
│ Présentation & Navigation   │ 14 Pages · NavDrawer · ToolIconBar│
│ Graphiques & Interactions   │ Recharts · Lucide · Motion       │
│ Contextes Globaux           │ ThemeContext · LanguageContext   │
│ Services & Persistance      │ DatasetService · UpdateService   │
│ Stockage & PWA              │ IndexedDB (idb) · Workbox SW     │
│ Déploiement Statique        │ Cloudflare Pages (dist/)         │
└─────────────────────────────┴──────────────────────────────────┘
```

---

<div align="center">
  <sub>Document d'architecture ClimatOSCOPE v0.8.0 · 2 décembre 2026</sub>
</div>
