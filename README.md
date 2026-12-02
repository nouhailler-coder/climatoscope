<div align="center">

  <img src="public/icon.svg" alt="Logo ClimatOSCOPE" width="96" height="96" />

  # 🌍 ClimatOSCOPE

  ### *Observatoire scientifique open-data · Moins de bruit visuel, plus de clarté scientifique*

  **Séries instrumentales directes d'instituts internationaux · Interface bilingue FR/EN · Progressive Web App (PWA) Offline-First**

  [![Version](https://img.shields.io/badge/Version-v0.8.0-365C4A.svg?style=flat-square)](CHANGELOG.md)
  [![Cloudflare Pages](https://img.shields.io/badge/Deploy-Cloudflare%20Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://climatoscope.pages.dev/)
  [![PWA Ready](https://img.shields.io/badge/PWA-Installable%20%26%20Offline-789681?style=flat-square&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
  [![Langues](https://img.shields.io/badge/Langues-FR%20%7C%20EN-719DB5?style=flat-square)](README.md)
  [![Vitest](https://img.shields.io/badge/Vitest-27%20tests%20valid%C3%A9s-365C4A?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev)
  [![Licence](https://img.shields.io/badge/Licence-MIT%20%2F%20Open%20Data-26352F?style=flat-square)](LICENSE)

  <br />

  <img src="public/screenshot-dashboard.jpg" alt="Capture d'écran du tableau de bord ClimatOSCOPE" width="100%" style="border-radius: 16px; border: 1px solid #E7EBE6;" />

  <br />
  <sub><em>Tableau de bord Light Scientific de ClimatOSCOPE : navigation par catégories, barre d'outils rapide, thème Clair/Sombre, guides contextuels et traçabilité scientifique complète.</em></sub>

</div>

---

## 📌 Sommaire

- [✨ Points Forts & Nouveautés (v0.8.0)](#-points-forts--nouveautés-v080)
- [📲 Bouton « Installer l'application » & Logo PWA](#-bouton-installer-lapplication--logo-pwa)
- [🍔 Menu Hamburger Catégorisé & Navigation](#-menu-hamburger-catégorisé--navigation)
- [⚙️ Paramètres Système & Mises à Jour Automatiques](#️-paramètres-système--mises-à-jour-automatiques)
- [🌓 Thèmes Light Scientific & Dark Observatory](#-thèmes-light-scientific--dark-observatory)
- [🧭 Onboarding Légal, Guides Contextuels & Infobulles](#-onboarding-légal-guides-contextuels--infobulles)
- [🔬 Catalogue des 14 Modules Scientifiques](#-catalogue-des-14-modules-scientifiques)
- [☁️ Déploiement Cloudflare Pages](#️-déploiement-cloudflare-pages)
- [💻 Développement & Commandes](#-développement--commandes)
- [⚖️ Clause de Non-Responsabilité](#️-clause-de-non-responsabilité)

---

## ✨ Points Forts & Nouveautés (v0.8.0)

| Pilier | Description |
| :--- | :--- |
| 📊 **Zéro Donnée Fictive** | 100 % des séries proviennent des dépôts publics vérifiables (NASA, NOAA, Berkeley Earth, LASP, SILSO, NSIDC, Copernicus ECMWF). |
| 🎨 **Direction Light Scientific** | Design éditorial lumineux (`#F7F8F5`) inspiré des revues scientifiques modernes, avec bascule instantanée vers le **Thème Sombre**. |
| 🍔 **Menu Hamburger Catégorisé** | Tiroir latéral structuré par thématique scientifique + barre d'icônes d'accès rapide sous l'en-tête. |
| 🔄 **Auto-Actualisation Silencieuse** | Détection régulière et installation automatique en arrière-plan via Service Worker (`SKIP_WAITING`) et manifeste `/version.json`. |
| 📲 **Bouton « Installer l'application »** | Accès permanent dans l'en-tête et le menu pour installer ClimatOSCOPE sur mobile (iOS/Android) ou ordinateur en un geste. |
| 🧭 **Onboarding & Infobulles Partout** | Accueil en 2 étapes avec clause de non-responsabilité + bandeau contextuel et infobulles `?` sur **chacun des 15 écrans**. |
| 📚 **Encyclopédie Complète du Climat** | 21 dossiers scientifiques en 7 domaines, bilan radiatif interactif SVG, échelles temporelles, glossaire A–Z et quiz d'auto-évaluation. |
| 🌐 **Bilingue Français / Anglais** | Traduction intégrale de l'interface, des graphiques, des métadonnées et des guides pédagogiques. |
| 📡 **Architecture Offline-First** | Persistance locale via **IndexedDB** et mise en cache Workbox pour consulter toutes les séries même hors ligne. |

---

## 📲 Bouton « Installer l'application » & Logo PWA

ClimatOSCOPE embarque un logo dédié (**Light Scientific** : anneau de calibration vert sauge, globe océanique bleu scientifique, courbe ascendante vert forêt et point de mesure terracotta) généré aux formats **SVG**, **PNG 192×192**, **512×512**, **Maskable 512×512** et **Apple Touch Icon 180×180**.

Pour aider les utilisateurs novices à ajouter l'observatoire sur leur écran d'accueil :

* 🖥️ **Ordinateur (Chrome, Edge, Brave, macOS, Windows) :** Cliquez sur le bouton **« Installer l'app »** directement visible dans la barre supérieure (ou dans le menu Hamburger). Si le navigateur supporte l'invite native, l'installation démarre en 1 clic ; sinon, un guide pas-à-pas s'ouvre.
* 📱 **Android (Chrome / Samsung Internet) :** Déclenche l'installation native sur l'écran d'accueil en mode autonome plein écran (`standalone`).
* 🍏 **iPhone / iPad (Safari iOS) :** Ouvre une modale pédagogique illustrée (*Bouton Partager* <kbd>⎙</kbd> → *Sur l'écran d'accueil* <kbd>＋</kbd>).
* ✨ Une fois l'application lancée depuis votre bureau ou téléphone en mode installé (`standalone`), le bouton d'installation s'efface automatiquement pour laisser place aux données.

---

## 🍔 Menu Hamburger Catégorisé & Navigation

L'accès à l'ensemble de l'observatoire s'appuie sur deux niveaux ergonomiques complémentaires :

1. **Menu Hamburger latéral (`NavDrawer`) :** Organise les 14 modules en **6 catégories scientifiques** (*Observatoire*, *Températures & Climat*, *Atmosphère & Gaz à Effet de Serre*, *Cycles Naturels & Énergie*, *Océans & Cryosphère*, *Outils & Méthode*) et centralise les raccourcis vers **Installer l'app**, **Paramètres système** et **Mentions légales**.
2. **Barre d'outils rapide (`ToolIconBar`) :** Située juste sous la barre supérieure, elle affiche en un coup d'œil les icônes de tous les modules pour éviter d'oublier un outil d'exploration.

---

## ⚙️ Paramètres Système & Mises à Jour Automatiques

Accessible via l'icône <kbd>⚙️</kbd> dans l'en-tête ou depuis le menu Hamburger, la fenêtre **Paramètres système** fournit :

| Contrôle / Indicateur | Rôle |
| :--- | :--- |
| 📅 **Date de sortie** | Affiche la date officielle de la version déployée (`2 décembre 2026` · `v0.8.0`). |
| 🕒 **Dernière vérification** | Horodatage exact du dernier contrôle effectué auprès du serveur. |
| 📥 **Dernière mise à jour auto** | Horodatage de la dernière installation silencieuse appliquée en arrière-plan. |
| 🔍 **Bouton « Vérifier les mises à jour »** | Interroge immédiatement le Service Worker et le manifeste distant `/version.json`. |
| ⚡ **Bouton « Forcer la mise à jour »** | Purge l'intégralité des caches (`CacheStorage` + Service Worker) et recharge proprement la dernière version. |
| 🤖 **Moteur en arrière-plan** | Vérifie automatiquement la disponibilité d'une nouvelle version **toutes les 30 minutes**, lors du retour sur l'onglet (`visibilitychange`) et à la reconnexion Internet (`online`), puis l'installe automatiquement. |

---

## 🌓 Thèmes Light Scientific & Dark Observatory

- ☀️ **Thème Light Scientific (par défaut) :** Fond minéral apaisant (`#F7F8F5`), surfaces blanches (`#FFFFFF`), accents vert forêt (`#365C4A`), vert sauge (`#789681`), bleu scientifique (`#719DB5`) et terracotta douce.
- 🌙 **Thème Sombre Observatoire :** Bascule instantanée sur des tons ardoise sombre (`#111614` / `#1D2522`) adaptés au travail de nuit ou aux écrans OLED.
- 💾 Persistance automatique dans `localStorage` et mise à jour dynamique de la balise `<meta name="theme-color">`.

---

## 🧭 Onboarding Légal, Guides Contextuels & Infobulles

1. **Onboarding initial en 2 étapes :**
   - *Étape 1 — Bienvenue :* Présentation guidée du menu par catégories, des mises à jour automatiques, du sélecteur bilingue et de la rigueur méthodologique.
   - *Étape 2 — Mentions légales :* Affichage explicite de la clause de non-responsabilité précisant que l'auteur et éditeur n'est pas responsable des données fournies ni des décisions prises à partir des séries affichées.
2. **Onboarding contextuel sur chaque écran (`ContextualBanner`) :**
   - Dépliable à la demande via *« Comment fonctionne cet écran ? »*, il explique en 4 rubriques claires : **Comment utiliser cet écran**, **Ce que mesure cet écran**, **Source officielle & Méthode** et **Repère d'interprétation**.
3. **Infobulles interactives (`HelpTooltip` `?`) :**
   - Présentes sur les en-têtes, les sélecteurs d'indicateurs, les curseurs de simulation (méthane CH₄, albédo, SO₂ volcanique, dépollution CAMS), les champs de coordonnées GPS (`Lat / Lon`), les filtres de profondeur, les modes de normalisation et la barre de recherche du registre.

---

## 🔬 Catalogue des 14 Modules Scientifiques

| Catégorie | Module | Sources Officielles |
| :--- | :--- | :--- |
| 🧭 **Vue d'ensemble** | **Observatoire général** | Synthèse multi-indicateurs (NASA, NOAA, NSIDC) |
| 🌡️ **Températures & Climat** | **Température globale** | NASA GISTEMP v4 · NOAA GlobalTemp · Berkeley Earth |
| 🧭 **Températures & Climat** | **Températures zonales** | Copernicus ERA5 · NASA GISS (amplification arctique) |
| 🧪 **Atmosphère & GES** | **CO₂ & gaz à effet de serre** | NOAA GML Mauna Loa · Scripps Keeling · CH₄ · N₂O · AGGI |
| 🌫️ **Atmosphère & GES** | **Aérosols troposphériques** | Copernicus CAMS · CEDS (effet Twomey & OMI 2020) |
| ☀️ **Cycles Naturels** | **Activité & cycles solaires** | LASP LISIRD (TSI) · WDC-SILSO (taches solaires) |
| 🌋 **Cycles Naturels** | **Volcanisme & SAOD** | NASA GISS · Smithsonian GVP (Sato & Hansen) |
| ☀️ **Cycles Naturels** | **Rayonnement au sol (POWER)** | NASA Langley POWER (`ALLSKY_SFC_SW_DWN` sur carte monde) |
| 🌊 **Océans & Cryosphère** | **Contenu thermique océanique** | Réseau Argo · NOAA NCEI (0–2000 m & 0–700 m) |
| 🧊 **Océans & Cryosphère** | **Banquise polaire** | NSIDC Sea Ice Index (Arctique sept. & Antarctique févr.) |
| 🌐 **Océans & Cryosphère** | **Bilan radiatif CERES** | NASA Langley CERES EBAF (TOA Net, OLR, Albédo) |
| ⚖️ **Outils & Méthode** | **Comparateur multi-séries** | Z-Score, Indice 100, Pearson r, nuage de dispersion |
| 📚 **Outils & Méthode** | **Sources & traçabilité** | Registre Open Data, filtres de provenance & cache IndexedDB |
| 📚 **Outils & Méthode** | **Encyclopédie du climat** | 21 dossiers (7 domaines), bilan radiatif SVG, glossaire & quiz |
| 📖 **Outils & Méthode** | **Comprendre les graphiques** | 11 fiches épistémologiques (anomalies, forçage, causalité) |

---

## ☁️ Déploiement Cloudflare Pages

Le dépôt est configuré pour un déploiement statique fiable sur **Cloudflare Pages** (`npm run build` → `dist/`) :

* **Standard `npm` strict :** Suppression de `bun.lock` et présence de `package-lock.json` + `.npmrc`.
* **Routage SPA (`public/_redirects`) :** Redirection `/* /index.html 200`.
* **En-têtes HTTP (`public/_headers`) :**
  * Cache immutable (`max-age=31536000`) sur `/assets/*` ;
  * Pas de mise en cache (`no-cache, max-age=0`) sur `/version.json`, `/sw.js` et `/manifest.webmanifest` pour garantir la détection et l'installation immédiates des mises à jour automatiques ;
  * Protection navigateur : `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`.

---

## 💻 Développement & Commandes

```bash
# 1. Installer les dépendances npm
npm install

# 2. Démarrer le serveur de développement (port 3000)
npm run dev

# 3. Exécuter la suite complète de tests (27 tests Vitest)
npm test

# 4. Vérifier TypeScript (sans émission)
npm run lint

# 5. Vérifier types + tests + build de production + régénérer les icônes PWA
npm run check
npm run generate-icons
```

---

## ⚖️ Clause de Non-Responsabilité

> **Mentions légales :** L'auteur et éditeur de ClimatOSCOPE décline formellement toute responsabilité quant aux données fournies dans l'application, ainsi que quant à leur exactitude, complétude, pérennité ou mise à jour. L'application est mise à disposition « en l'état » à des fins éducatives, scientifiques et informatives ; toutes les séries brutes restent la propriété de leurs organismes producteurs respectifs (NASA, NOAA, Berkeley Earth, LASP, SILSO, NSIDC, Copernicus ECMWF).

---

<div align="center">
  <sub>ClimatOSCOPE v0.8.0 · 2 décembre 2026 · Accès ouvert, sobre et vérifiable aux observations climatiques</sub>
</div>
