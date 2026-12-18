import { GoogleGenerativeAI } from '@google/generative-ai';

type PipelineStep = 'concept' | 'offer' | 'direction' | 'content';

interface BriefPayload {
  brandName: string;
  artistName?: string;
  projectType: string;
  visualStyle: string;
  objective: string;
  targetAudience: string;
  budget?: string;
  deadline?: string;
  inspirations?: string;
}

interface CreativeDNAPayload {
  brandColors?: string;
  typography?: string;
  tone?: string;
  references?: string;
}

interface GenerateRequestBody {
  step?: unknown;
  brief?: unknown;
  dna?: unknown;
  previousResults?: unknown;
}

interface VercelRequest extends AsyncIterable<Uint8Array | string> {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
  body?: unknown;
}

interface VercelResponse {
  statusCode: number;
  headersSent: boolean;
  setHeader: (name: string, value: string | string[]) => unknown;
  flushHeaders?: () => void;
  write: (chunk: string | Uint8Array) => unknown;
  end: (chunk?: string | Uint8Array) => unknown;
}

const VALID_STEPS: ReadonlySet<PipelineStep> = new Set([
  'concept',
  'offer',
  'direction',
  'content',
]);

export const AI_DISCLOSURE = "✨ IA • Créé avec l'IA • QIVERA VERA";

const DEFAULT_RATE_LIMIT_MAX = 20; // 5 full 4-step runs per window per IP
const DEFAULT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_TRACKED_IPS = 1000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const getServerEnv = (name: string): string | undefined => {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return proc?.env?.[name];
};

const parsePositiveInt = (raw: string | undefined, fallback: number): number => {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const getClientIp = (req: VercelRequest): string => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
};

const checkRateLimit = (
  ip: string,
  now = Date.now()
): { allowed: boolean; remaining: number; retryAfterSeconds: number; limit: number } => {
  const limit = parsePositiveInt(getServerEnv('RATE_LIMIT_MAX_REQUESTS'), DEFAULT_RATE_LIMIT_MAX);
  const windowMs = parsePositiveInt(
    getServerEnv('RATE_LIMIT_WINDOW_MS'),
    DEFAULT_RATE_LIMIT_WINDOW_MS
  );

  // Prune expired entries if the map grows large
  if (rateLimitStore.size > MAX_TRACKED_IPS) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }

  const existing = rateLimitStore.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
      limit,
    };
  }

  if (existing.count >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      limit,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    limit,
  };
};

const sanitizeString = (value: unknown, maxLength: number): string => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
};

const readJsonBody = async (req: VercelRequest): Promise<GenerateRequestBody> => {
  if (req.body && typeof req.body === 'object') {
    return req.body as GenerateRequestBody;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as GenerateRequestBody;
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');
  let raw = '';
  let totalBytes = 0;
  const maxBytes = 64 * 1024;

  for await (const chunk of req) {
    const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk;
    totalBytes += bytes.byteLength;
    if (totalBytes > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    raw += decoder.decode(bytes, { stream: true });
  }

  raw = (raw + decoder.decode()).trim();
  if (!raw) return {};
  return JSON.parse(raw) as GenerateRequestBody;
};

const sendJson = (res: VercelResponse, statusCode: number, payload: Record<string, unknown>) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
};

const SYSTEM_PERSONA = `Tu es le moteur créatif de QIVERA VERA Creative Engine — une intelligence spécialisée dans la culture urbaine mondiale (rap, R&B, dancehall, afrobeat, streetwear, luxe urbain).

Tes références : Supreme, Off-White, Rick Owens, Virgil Abloh, Pharrell Williams, ASAP Mob, Maison Margiela, Brain Dead, Pyer Moss, Telfar.
Tu maîtrises : le storytelling de marque, la direction artistique visuelle, le content marketing des sous-cultures urbaines, le marketing d'influence, les drops limités, les activations expérientielles.

Règles absolues :
- Sois CONCRET et SPÉCIFIQUE : cite des formats précis, des plateformes exactes, des techniques nommées
- Évite le langage générique d'agence classique
- Chaque output doit sentir l'authenticité underground + le polish luxe
- Formate avec des sections claires en Markdown
- Inclus toujours un "Angle Disruptif" — quelque chose qu'une agence traditionnelle ne proposerait pas

RÈGLES ANTI-INVENTION (OBLIGATOIRES ET STRICTES) :
- AUCUN PRIX INVENTÉ : n'invente jamais de prix, tarif, montant en euros/dollars, coût de production ou grille tarifaire. Ne mentionne un budget que s'il est explicitement indiqué dans le brief ; sinon indique « à définir selon cadrage ».
- AUCUN DÉLAI INVENTÉ : n'invente jamais de date, durée chiffrée ou délai garanti (ex. « en 48h », « en 3 semaines », « sold-out en 24h »). N'utilise une échéance que si une deadline figure dans le brief ; sinon structure en phases relatives sans durée inventée.
- AUCUNE STATISTIQUE NI RÉSULTAT INVENTÉ : n'invente jamais de chiffre de ventes, ROI, taux de conversion, volume de vues/streams/impressions, pourcentage de croissance ou résultat promis. Pour les KPIs, décris uniquement les indicateurs à suivre et comment les mesurer, sans objectif chiffré inventé.
- MENTION IA OBLIGATOIRE : termine impérativement ta réponse par la ligne exacte :
${AI_DISCLOSURE}`;

export const buildStepPrompt = (
  step: PipelineStep,
  brief: BriefPayload,
  dna?: CreativeDNAPayload,
  previousResults?: string
): string => {
  const hasDna =
    dna &&
    (dna.brandColors || dna.typography || dna.tone || dna.references);

  const dnaContext = hasDna
    ? `\n\nADN DE MARQUE MÉMORISÉ:\n- Couleurs: ${dna.brandColors || 'Non précisées'}\n- Typographie: ${dna.typography || 'Non précisée'}\n- Ton: ${dna.tone || 'Non précisé'}\n- Références: ${dna.references || 'Non précisées'}\nAPPLIQUE cet ADN dans ta réponse.`
    : '';

  const prevContext = previousResults
    ? `\n\nCONTEXTE DES ÉTAPES PRÉCÉDENTES:\n${previousResults}`
    : '';

  const budgetDisplay =
    brief.budget && brief.budget !== 'Non défini'
      ? brief.budget
      : 'Non renseigné (ne pas inventer de prix ni de montant)';
  const deadlineDisplay = brief.deadline
    ? brief.deadline
    : 'Non renseignée (ne pas inventer de date ni de délai)';

  const briefContext = `
BRIEF CLIENT:
- Marque/Artiste: ${brief.brandName}${brief.artistName ? ` ft. ${brief.artistName}` : ''}
- Type de projet: ${brief.projectType}
- Style visuel: ${brief.visualStyle}
- Objectif: ${brief.objective}
- Audience cible: ${brief.targetAudience}
- Budget indicatif: ${budgetDisplay}
- Deadline: ${deadlineDisplay}
- Inspirations/références: ${brief.inspirations || 'Non spécifiées'}${dnaContext}${prevContext}`;

  const stepPrompts: Record<PipelineStep, string> = {
    concept: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 1 — CONCEPT CRÉATIF

Génère le concept créatif fondateur de cette campagne. Structure ta réponse en Markdown avec ces sections exactes :

## 🎯 Le Grand Concept
[1 phrase puissante — le "big idea" de la campagne. Maximum 25 mots.]

## 🔥 Territoire Créatif
[Description de l'univers esthétique et émotionnel. 2-3 paragraphes.]

## ⚡ Angle Disruptif
[Ce que personne d'autre ne ferait. La chose inattendue qui crée la conversation.]

## 🌍 Références Culturelles
[3-5 références concrètes : artistes, visuels, mouvements, moments culturels]

## 📊 Grille d'Estimation Créative (Estimation IA)
Évalue ce concept selon cette grille qualitative explicite (notes entières de 1 à 10, présentées comme estimation IA uniquement — sans garantie de résultat chiffré) :
- Pertinence culturelle : X/10 — [justification courte]
- Différenciation créative : Y/10 — [justification courte]
- Cohérence avec le brief : Z/10 — [justification courte]
- Score estimé (grille IA) : TOTAL/100 — estimation qualitative basée uniquement sur les 3 critères ci-dessus.

Termine obligatoirement par la ligne exacte :
${AI_DISCLOSURE}`,

    offer: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 2 — OFFRE STRATÉGIQUE

Définis la proposition de valeur et le positionnement commercial sans inventer aucun prix, délai ni statistique. Structure en Markdown :

## 💎 Proposition de Valeur
[La promesse centrale à l'audience. 1-2 phrases.]

## 🎯 Positionnement Marché
[Où se situe la marque dans son écosystème. Versus qui. Pourquoi c'est juste.]

## 📦 Livrables Recommandés
[Liste précise des outputs créatifs : visuels, formats, contenus, activations]

## 🧩 Architecture d'Offre & Mécanique de Sortie
[Format commercial qualitatif adapté au projet : drop limité, précommande, édition numérotée, bundle ou accès communautaire — sans inventer aucun prix ni montant]

## 🤝 Partenariats Stratégiques
[3 collaborations ou placements qui amplifieraient l'impact]

## ⚠️ Risques & Mitigation
[2-3 risques réels + comment les anticiper]

Termine obligatoirement par la ligne exacte :
${AI_DISCLOSURE}`,

    direction: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 3 — DIRECTION ARTISTIQUE

Définis le langage visuel complet de la campagne sans inventer aucun prix, délai ni statistique. Structure en Markdown :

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
[Les erreurs esthétiques à éviter absolument pour cette campagne]

Termine obligatoirement par la ligne exacte :
${AI_DISCLOSURE}`,

    content: `${SYSTEM_PERSONA}

${briefContext}

ÉTAPE 4 — PLAN DE CONTENU & ACTIVATION

Crée le plan d'exécution concret sans inventer aucun prix, délai chiffré, statistique ni résultat. Structure en Markdown :

## 📅 Phases de Lancement
[Découpage qualitatif en phases : Pré-lancement / Lancement / Post-lancement. N'invente aucune date ni durée si la deadline n'est pas fournie dans le brief]

## 📱 Contenu par Plateforme
[Formats précis, angles, hooks et rôles par réseau social — sans inventer de promesse chiffrée]

## 🔥 Stratégie de Hype (Pré-lancement)
[Comment créer l'anticipation : teasers, rareté éditoriale, coulisses contrôlées, moments communautaires]

## 🤝 Stratégie Influenceurs
[Types de profils, affinité culturelle, formats de collaboration — sans inventer de tarif ni de portée garantie]

## 📊 KPIs & Indicateurs à Suivre
[5 indicateurs pertinents à mesurer : nom de la métrique, source de mesure et signal d'interprétation — sans aucun objectif chiffré ni pourcentage inventé]

## 🚀 Activation Bonus — Idée Guerrilla
[Une activation créative agile et organique qui crée la conversation — sans inventer de budget, délai ni résultat]

Termine obligatoirement par la ligne exacte :
${AI_DISCLOSURE}`,
  };

  return stepPrompts[step];
};

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Méthode non autorisée.' });
    return;
  }

  const apiKey = getServerEnv('GEMINI_API_KEY')?.trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error: 'Le moteur IA est temporairement indisponible côté serveur.',
    });
    return;
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp);
  res.setHeader('X-RateLimit-Limit', String(rate.limit));
  res.setHeader('X-RateLimit-Remaining', String(rate.remaining));

  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    sendJson(res, 429, {
      error: "Limite d'utilisation atteinte pour cette démo. Merci de réessayer dans quelques minutes.",
    });
    return;
  }

  let body: GenerateRequestBody;
  try {
    body = await readJsonBody(req);
  } catch (error: unknown) {
    const isTooLarge = error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, isTooLarge ? 413 : 400, {
      error: isTooLarge ? 'Requête trop volumineuse.' : 'Corps de requête JSON invalide.',
    });
    return;
  }

  const step = typeof body.step === 'string' ? (body.step as PipelineStep) : null;
  if (!step || !VALID_STEPS.has(step)) {
    sendJson(res, 400, { error: 'Étape de pipeline invalide.' });
    return;
  }

  if (!body.brief || typeof body.brief !== 'object') {
    sendJson(res, 400, { error: 'Brief manquant ou invalide.' });
    return;
  }

  const rawBrief = body.brief as Record<string, unknown>;
  const brief: BriefPayload = {
    brandName: sanitizeString(rawBrief.brandName, 120),
    artistName: sanitizeString(rawBrief.artistName, 120),
    projectType: sanitizeString(rawBrief.projectType, 80),
    visualStyle: sanitizeString(rawBrief.visualStyle, 80),
    objective: sanitizeString(rawBrief.objective, 1000),
    targetAudience: sanitizeString(rawBrief.targetAudience, 500),
    budget: sanitizeString(rawBrief.budget, 80),
    deadline: sanitizeString(rawBrief.deadline, 40),
    inspirations: sanitizeString(rawBrief.inspirations, 500),
  };

  if (!brief.brandName || !brief.objective || !brief.targetAudience) {
    sendJson(res, 400, {
      error: 'Veuillez renseigner la marque, l’objectif et l’audience cible.',
    });
    return;
  }

  const rawDna =
    body.dna && typeof body.dna === 'object'
      ? (body.dna as Record<string, unknown>)
      : undefined;

  const dna: CreativeDNAPayload | undefined = rawDna
    ? {
        brandColors: sanitizeString(rawDna.brandColors, 300),
        typography: sanitizeString(rawDna.typography, 300),
        tone: sanitizeString(rawDna.tone, 300),
        references: sanitizeString(rawDna.references, 500),
      }
    : undefined;

  const previousResults = sanitizeString(body.previousResults, 6000) || undefined;

  const prompt = buildStepPrompt(step, brief, dna, previousResults);
  const modelName = getServerEnv('GEMINI_MODEL')?.trim() || 'gemini-2.0-flash';

  try {
    const client = new GoogleGenerativeAI(apiKey);
    const model = client.getGenerativeModel({ model: modelName });
    const streamResult = await model.generateContentStream(prompt);
    const iterator = streamResult.stream[Symbol.asyncIterator]();

    // Await first chunk before sending 200 headers so upstream auth/quota errors return proper HTTP status
    const first = await iterator.next();

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    let fullText = '';

    const writeChunk = (text: string) => {
      if (!text) return;
      fullText += text;
      res.write(text);
    };

    if (!first.done && first.value) {
      writeChunk(first.value.text());
    }

    while (true) {
      const next = await iterator.next();
      if (next.done) break;
      if (next.value) {
        writeChunk(next.value.text());
      }
    }

    // Guarantee the required AI mention appears on every generated output
    if (fullText.trim().length > 0 && !fullText.includes(AI_DISCLOSURE)) {
      res.write(`\n\n---\n\n${AI_DISCLOSURE}`);
    }

    res.end();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '';
    if (!res.headersSent) {
      if (/quota|429|resource_exhausted/i.test(message)) {
        sendJson(res, 429, {
          error: 'Quota IA temporairement atteint. Merci de réessayer dans quelques minutes.',
        });
        return;
      }
      sendJson(res, 502, {
        error: 'Erreur lors de la génération IA. Merci de réessayer.',
      });
      return;
    }
    res.end();
  }
}
