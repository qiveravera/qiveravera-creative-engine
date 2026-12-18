# QIVERA VERA Creative Engine

## 🚀 Démarrage rapide

### 1. Configuration côté serveur (Vercel)

La clé API Gemini est utilisée **uniquement côté serveur** par la fonction Vercel [`api/generate.ts`](api/generate.ts). Ne la préfixez jamais par `VITE_`.

Configurez les variables d'environnement dans Vercel (ou dans `.env.local` pour `vercel dev`) :

```bash
GEMINI_API_KEY=votre_clé_gemini_serveur
```

Consultez [`.env.example`](.env.example) pour les options facultatives (modèle et limite d'usage par IP).

### 2. Installation et build

```bash
npm install
npm run build
```

Pour tester le frontend et l'endpoint `/api/generate` ensemble en local, utilisez `vercel dev`.

---

## Architecture du projet

```
api/
└── generate.ts            # Endpoint serveur Vercel (appel Gemini, limite d'usage, règles prompts)
src/
├── components/
│   ├── Logo.tsx           # Logo animé QIVERA VERA
│   ├── LandingPage.tsx    # Page d'accueil démo avec scénarios simulés étiquetés
│   ├── BriefForm.tsx      # Formulaire de brief créatif
│   ├── PipelineDisplay.tsx # Affichage des 4 étapes avec streaming et estimation IA sourcée
│   └── DNAPanel.tsx       # Panneau ADN de marque
├── services/
│   ├── gemini.ts          # Client HTTP vers /api/generate + parsing strict de la grille d'estimation
│   ├── storage.ts         # localStorage (projets + DNA)
│   └── pdf.ts             # Export PDF branded
├── types.ts               # Types TypeScript
├── App.tsx                # Orchestrateur principal (pipeline + historique rouvrable)
├── index.css              # Design system complet
└── main.tsx               # Entry point
```

## Fonctionnalités

- **Proxy serveur sécurisé (`/api/generate`)** — la clé Gemini reste uniquement côté serveur, avec limite d'usage simple par IP
- **Pipeline IA en 4 étapes** avec streaming en temps réel et règles anti-invention
- **Estimation IA sourcée** — affichée uniquement si issue de la grille explicite du modèle, étiquetée comme estimation
- **ADN de Marque** — style mémorisé localement et injecté automatiquement
- **Mode Agence & Export PDF** — présentation dossier client et export PDF
- **Historique** — projets et contenus réellement générés sauvegardés en localStorage et rouvrables
- **Scénarios simulés honnêtes** — exemples clairement étiquetés comme simulés

## Variables d'environnement (serveur uniquement)

| Variable | Description | Requis |
|----------|-------------|--------|
| `GEMINI_API_KEY` | Clé API Google Gemini (serveur uniquement) | ✅ Oui |
| `GEMINI_MODEL` | Nom du modèle Gemini (défaut : `gemini-2.0-flash`) | Non |
| `RATE_LIMIT_MAX_REQUESTS` | Nombre max de requêtes par fenêtre et par IP (défaut : `20`) | Non |
| `RATE_LIMIT_WINDOW_MS` | Durée de la fenêtre de limite d'usage en ms (défaut : `900000`) | Non |

## Contact

shop@qiveravera.com  
© 2026 QIVERA VERA — Tous droits réservés
