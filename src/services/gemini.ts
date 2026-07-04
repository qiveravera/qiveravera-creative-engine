/// <reference types="vite/client" />
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BriefFormData, PipelineStep, CreativeDNA } from '../types';

// Initialize Gemini
const getClient = () => {
  // In Vite, env vars are accessed via import.meta.env
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY manquante. Créez un fichier .env.local avec votre clé API.');
  }
  return new GoogleGenerativeAI(apiKey);
};

const SYSTEM_PERSONA = `Tu es le moteur créatif de QIVERA VERA Creative Engine — une intelligence spécialisée dans la culture urbaine mondiale (rap, R&B, dancehall, afrobeat, streetwear, luxe urbain). 

Tes références : Supreme, Off-White, Rick Owens, Virgil Abloh, Pharrell Williams, ASAP Mob, Maison Margiela, Brain Dead, Pyer Moss, Telfar.
Tu maîtrises : le storytelling de marque, la direction artistique visuelle, le content marketing des sous-cultures urbaines, le marketing d'influence, les drops limités, les activations expérientielles.

Règles absolues :
- Sois CONCRET et SPÉCIFIQUE : cite des formats précis, des plateformes exactes, des techniques nommées
- Évite le langage générique d'agence classique
- Chaque output doit sentir l'authenticité underground + le polish luxe
- Formate avec des sections claires en Markdown
- Inclus toujours un "Angle Disruptif" — quelque chose qu'une agence traditionnelle ne proposerait pas`;

const buildStepPrompt = (
  step: PipelineStep,
  brief: BriefFormData,
  dna?: CreativeDNA,
  previousResults?: string
): string => {
  const dnaContext = dna
    ? `\n\nADN DE MARQUE MÉMORISÉ:\n- Couleurs: ${dna.brandColors}\n- Typographie: ${dna.typography}\n- Ton: ${dna.tone}\n- Références: ${dna.references}\nAPPLIQUE cet ADN dans ta réponse.`
    : '';

  const prevContext = previousResults
    ? `\n\nCONTEXTE DES ÉTAPES PRÉCÉDENTES:\n${previousResults}`
    : '';

  const briefContext = `
BRIEF CLIENT:
- Marque/Artiste: ${brief.brandName}${brief.artistName ? ` ft. ${brief.artistName}` : ''}
- Type de projet: ${brief.projectType}
- Style visuel: ${brief.visualStyle}
- Objectif: ${brief.objective}
- Audience cible: ${brief.targetAudience}
- Budget indicatif: ${brief.budget}
- Deadline: ${brief.deadline || 'Non définie'}
- Inspirations/références: ${brief.inspirations || 'Non spécifiées'}${dnaContext}${prevContext}`;

  const stepPrompts: Record<PipelineStep, string> = {
    concept: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 1 — CONCEPT CRÉATIF

Génère le concept créatif fondateur de cette campagne. Structure ta réponse en Markdown avec ces sections exactes:

## 🎯 Le Grand Concept
[1 phrase puissante — le "big idea" de la campagne. Maximum 25 mots.]

## 🔥 Territoire Créatif
[Description de l'univers esthétique et émotionnel. 2-3 paragraphes.]

## ⚡ Angle Disruptif
[Ce que personne d'autre ne ferait. La chose inattendue qui crée la conversation.]

## 🌍 Références Culturelles
[3-5 références concrètes : artistes, visuels, mouvements, moments culturels]

## 📊 Score de Potentiel Viral
[Évalue de 1 à 10 avec justification courte : Buzz Potentiel, Authenticité Culturelle, Différenciation Marché]`,

    offer: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 2 — OFFRE STRATÉGIQUE

Définis la proposition de valeur et le positionnement commercial. Structure en Markdown:

## 💎 Proposition de Valeur
[La promesse centrale à l'audience. 1-2 phrases.]

## 🎯 Positionnement Marché
[Où se situe la marque dans son écosystème. Versus qui. Pourquoi c'est juste.]

## 📦 Livrables Recommandés
[Liste précise des outputs créatifs : visuels, formats, contenus, activations]

## 💰 Structure Tarifaire Suggérée
[Proposition pricing si applicable au type de projet]

## 🤝 Partenariats Stratégiques
[3 collaborations ou placements qui amplifieraient l'impact]

## ⚠️ Risques & Mitigation
[2-3 risques réels + comment les anticiper]`,

    direction: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 3 — DIRECTION ARTISTIQUE

Définis le langage visuel complet de la campagne. Structure en Markdown:

## 🎨 Palette Chromatique
[Couleurs exactes avec codes HEX si possible, associations, interdits chromatiques]

## ✍️ Typographie & Langage Visuel
[Familles de polices, graisses, traitements typographiques, mise en page]

## 📸 Imagerie & Photographie
[Style photo, éclairage, compositions, ambiances, références de shootings]

## 🎬 Motion & Vidéo
[Rythme de montage, effets, transitions, mood vidéo, références de clips/publicités]

## 🌐 Déclinaisons par Plateforme
[Instagram, TikTok, YouTube Shorts, Snapchat — les spécificités visuelles de chaque]

## 🚫 Ce Qu'il Ne Faut PAS Faire
[Les erreurs esthétiques à éviter absolument pour cette campagne]`,

    content: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 4 — PLAN DE CONTENU & ACTIVATION

Crée le plan d'exécution concret. Structure en Markdown:

## 📅 Timeline de Lancement
[Découpage en phases : Pre-drop / Jour J / Post-launch. Dates relatives si deadline connue]

## 📱 Contenu par Plateforme
[Posts précis, formats, hooks, fréquence — par réseau social]

## 🔥 Stratégie de Hype (Pre-lancement)
[Comment créer l'anticipation : teasers, FOMO, leaks contrôlés, countdown]

## 🤝 Stratégie Influenceurs
[Tiers d'influenceurs, types de profils, mode de collaboration, gifting vs paid]

## 📊 KPIs & Métriques de Succès
[5 métriques spécifiques avec objectifs chiffrés réalistes]

## 🚀 Activation Bonus — L'Idée Hors Budget
[Une activation low-cost / guerrilla marketing qui peut faire du bruit sans gros budget]`,
  };

  return stepPrompts[step];
};

export const generatePipelineStep = async (
  step: PipelineStep,
  brief: BriefFormData,
  dna?: CreativeDNA,
  previousResults?: string,
  onChunk?: (text: string) => void
): Promise<string> => {
  const client = getClient();
  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = buildStepPrompt(step, brief, dna, previousResults);

  try {
    if (onChunk) {
      // Streaming mode
      const result = await model.generateContentStream(prompt);
      let fullText = '';
      for await (const chunk of result.stream) {
        const text = chunk.text();
        fullText += text;
        onChunk(text);
      }
      return fullText;
    } else {
      const result = await model.generateContent(prompt);
      return result.response.text();
    }
  } catch (error: any) {
    if (error.message?.includes('API key')) {
      throw new Error('Clé API invalide. Vérifiez votre VITE_GEMINI_API_KEY dans .env.local');
    }
    if (error.message?.includes('quota')) {
      throw new Error('Quota API dépassé. Réessayez dans quelques minutes.');
    }
    throw new Error(`Erreur de génération : ${error.message}`);
  }
};

// Extract a creative score from the generated content
export const extractCreativeScore = (content: string): number => {
  const scoreMatch = content.match(/(\d+)(?:\/10|\s*sur\s*10)/i);
  if (scoreMatch) return Math.min(10, parseInt(scoreMatch[1])) * 10;
  // Default random-ish score based on content length as fallback
  return Math.min(95, Math.max(60, 60 + (content.length % 35)));
};
