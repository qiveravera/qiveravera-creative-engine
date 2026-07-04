import type { SavedProject, CreativeDNA } from '../types';

const PROJECTS_KEY = 'qivera_projects_v2';
const DNA_KEY = 'qivera_dna_v2';

export const saveProject = (project: SavedProject): void => {
  try {
    const existing = getProjects();
    const updated = [project, ...existing].slice(0, 20); // keep last 20
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  } catch {
    console.warn('Failed to save project to localStorage');
  }
};

export const getProjects = (): SavedProject[] => {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const deleteProject = (id: string): void => {
  const updated = getProjects().filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
};

export const saveDNA = (dna: CreativeDNA): void => {
  localStorage.setItem(DNA_KEY, JSON.stringify(dna));
};

export const getDNA = (): CreativeDNA | null => {
  try {
    const raw = localStorage.getItem(DNA_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearDNA = (): void => {
  localStorage.removeItem(DNA_KEY);
};
