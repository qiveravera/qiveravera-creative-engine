# QIVERA VERA Creative Engine

## 🚀 Démarrage rapide

### 1. Configuration de la clé API

Créez un fichier `.env.local` à la racine du projet :

```
VITE_GEMINI_API_KEY=votre_clé_gemini_ici
```

Obtenez une clé gratuite sur : https://aistudio.google.com/app/apikey

### 2. Installation et lancement

```bash
npm install
npm run dev
```

L'app sera disponible sur `http://localhost:5173`

---

## Architecture du projet

```
src/
├── components/
│   ├── Logo.tsx          # Logo animé QIVERA VERA
│   ├── LandingPage.tsx   # Page d'accueil avec pricing, cas d'usage
│   ├── BriefForm.tsx     # Formulaire de brief créatif
│   ├── PipelineDisplay.tsx # Affichage des 4 étapes avec streaming
│   └── DNAPanel.tsx      # Panneau ADN de marque
├── services/
│   ├── gemini.ts         # Intégration Gemini 2.0 avec streaming
│   ├── storage.ts        # localStorage (projets + DNA)
│   └── pdf.ts            # Export PDF branded
├── types.ts              # Types TypeScript
├── App.tsx               # Orchestrateur principal
├── index.css             # Design system complet
└── main.tsx              # Entry point
```

## Fonctionnalités

- **Pipeline IA en 4 étapes** avec streaming en temps réel
- **ADN de Marque** — style mémorisé et injecté automatiquement
- **Mode Agence** — output reformaté pour présentation client
- **Export PDF** — dossier branded complet
- **Historique** — projets sauvegardés en localStorage
- **Creative Score** — score de potentiel de chaque génération
- **Cas d'usage honnêtes** — exemples clairement labelisés comme simulés
- **Countdown dynamique** — deadline calculée automatiquement

## Variables d'environnement

| Variable | Description | Requis |
|----------|-------------|--------|
| `VITE_GEMINI_API_KEY` | Clé API Google Gemini | ✅ Oui |

## Contact

shop@qiveravera.com  
© 2026 QIVERA VERA — Tous droits réservés
