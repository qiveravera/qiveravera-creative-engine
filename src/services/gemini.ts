import type { BriefFormData, PipelineStep, CreativeDNA } from '../types';

const API_ENDPOINT = '/api/generate';

export const generatePipelineStep = async (
  step: PipelineStep,
  brief: BriefFormData,
  dna?: CreativeDNA,
  previousResults?: string,
  onChunk?: (text: string) => void
): Promise<string> => {
  let response: Response;

  try {
    response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        step,
        brief,
        dna,
        previousResults,
      }),
    });
  } catch {
    throw new Error('Impossible de joindre le serveur de génération. Vérifiez votre connexion.');
  }

  if (!response.ok) {
    let errorMessage = `Erreur serveur (${response.status}). Merci de réessayer.`;
    try {
      const payload = (await response.json()) as { error?: unknown };
      if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
        errorMessage = payload.error.trim();
      }
    } catch {
      // Fallback to status-based error message
    }
    throw new Error(errorMessage);
  }

  if (response.body && onChunk) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let fullText = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunkText = decoder.decode(value, { stream: true });
      if (chunkText) {
        fullText += chunkText;
        onChunk(chunkText);
      }
    }

    const trailing = decoder.decode();
    if (trailing) {
      fullText += trailing;
      onChunk(trailing);
    }

    return fullText;
  }

  const text = await response.text();
  if (text && onChunk) {
    onChunk(text);
  }
  return text;
};

const RUBRIC_CRITERIA_PATTERNS: RegExp[] = [
  /Pertinence\s+culturelle[^0-9\n]*?(\d+(?:[.,]\d+)?)\s*(?:\/|sur)\s*10/i,
  /Diff[ée]renciation\s+cr[ée]ative[^0-9\n]*?(\d+(?:[.,]\d+)?)\s*(?:\/|sur)\s*10/i,
  /Coh[ée]rence\s+avec\s+le\s+brief[^0-9\n]*?(\d+(?:[.,]\d+)?)\s*(?:\/|sur)\s*10/i,
];

/**
 * Extrait un score uniquement lorsqu'il provient de la grille explicite
 * renvoyée par le modèle à l'étape "concept".
 * Retourne undefined dans tous les autres cas (aucun score fabriqué).
 */
export const extractCreativeScore = (
  step: PipelineStep,
  content: string
): { score: number; scoreSource: 'model-rubric' } | undefined => {
  if (step !== 'concept' || !content) {
    return undefined;
  }

  const parsedScores: number[] = [];

  for (const pattern of RUBRIC_CRITERIA_PATTERNS) {
    const match = content.match(pattern);
    if (!match) {
      return undefined;
    }
    const raw = Number.parseFloat(match[1].replace(',', '.'));
    if (!Number.isFinite(raw) || raw < 0 || raw > 10) {
      return undefined;
    }
    parsedScores.push(raw);
  }

  const sum = parsedScores.reduce((acc, value) => acc + value, 0);
  const score = Math.round((sum / 30) * 100);
  return { score, scoreSource: 'model-rubric' };
};
