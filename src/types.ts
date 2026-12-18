// Types for QIVERA VERA Creative Engine

export type ProjectType = 
  | 'Drop Streetwear'
  | 'Sortie Musicale'
  | 'Lancement Marque'
  | 'Campagne Réseaux Sociaux'
  | 'Expérientiel Urbain'
  | 'Collaboration Artiste';

export type VisualStyle = 
  | 'Luxe Sombre'
  | 'Futuriste'
  | 'Street Brutaliste'
  | 'Minimal Clean'
  | 'Afro-Urbain';

export type PipelineStep = 'concept' | 'offer' | 'direction' | 'content';

export interface BriefFormData {
  brandName: string;
  artistName: string;
  projectType: ProjectType;
  visualStyle: VisualStyle;
  objective: string;
  targetAudience: string;
  budget: string;
  deadline: string;
  inspirations: string;
}

export interface StepResult {
  step: PipelineStep;
  title: string;
  content: string;
  score?: number; // Estimation IA (0-100) uniquement si issue de la grille explicite du modèle
  scoreSource?: 'model-rubric';
  isLoading: boolean;
  isComplete: boolean;
  error?: string;
}

export interface PipelineResults {
  concept: StepResult;
  offer: StepResult;
  direction: StepResult;
  content: StepResult;
}

export interface CreativeDNA {
  brandColors: string;
  typography: string;
  tone: string;
  references: string;
  savedAt: string;
}

export interface SavedProject {
  id: string;
  brandName: string;
  projectType: ProjectType;
  visualStyle: VisualStyle;
  createdAt: string;
  brief?: BriefFormData;
  results: Partial<PipelineResults>;
  agencyMode: boolean;
}

export interface UseCase {
  id: string;
  label: string; // "Cas d'Usage Simulé" — honest labeling
  brand: string;
  projectType: string;
  scenario: string;
  outputs: {
    concept: string;
    impact: string;
  };
}

export type AppView = 'landing' | 'studio' | 'projects';
