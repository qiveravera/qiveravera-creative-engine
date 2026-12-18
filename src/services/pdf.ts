import jsPDF from 'jspdf';
import type { PipelineResults, BriefFormData } from '../types';

const NEON = [0, 255, 136] as const;
const BG = [7, 7, 10] as const;
const CARD = [17, 17, 24] as const;
const WHITE = [244, 244, 246] as const;
const MUTED = [120, 120, 140] as const;

const addPageBackground = (doc: jsPDF) => {
  doc.setFillColor(...BG);
  doc.rect(0, 0, 210, 297, 'F');
  // Grid lines
  doc.setDrawColor(0, 255, 136, 0.05);
  doc.setLineWidth(0.1);
  for (let x = 0; x < 210; x += 20) {
    doc.line(x, 0, x, 297);
  }
  for (let y = 0; y < 297; y += 20) {
    doc.line(0, y, 210, y);
  }
};

const addNeonLine = (doc: jsPDF, y: number) => {
  doc.setDrawColor(...NEON);
  doc.setLineWidth(0.5);
  doc.line(15, y, 195, y);
};

const stripMarkdown = (text: string): string => {
  return text
    .replace(/#{1,6}\s+/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .replace(/>\s+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
};

export const exportBriefPDF = (
  brief: BriefFormData,
  results: PipelineResults,
  agencyMode: boolean
): void => {
  const doc = new jsPDF('p', 'mm', 'a4');
  let currentY = 20;

  const newPage = () => {
    doc.addPage();
    addPageBackground(doc);
    currentY = 20;
  };

  const writeText = (
    text: string,
    x: number,
    fontSize: number,
    color: readonly number[],
    maxWidth?: number,
    fontStyle: 'normal' | 'bold' = 'normal'
  ) => {
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFont('Helvetica', fontStyle);
    if (maxWidth) {
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, currentY);
      currentY += lines.length * (fontSize * 0.45);
    } else {
      doc.text(text, x, currentY);
      currentY += fontSize * 0.55;
    }
  };

  // --- PAGE 1: Cover ---
  addPageBackground(doc);

  // Accent corner
  doc.setFillColor(...NEON);
  doc.rect(0, 0, 3, 297, 'F');

  // Brand name
  currentY = 40;
  writeText('QIVERA VERA', 15, 32, WHITE, undefined, 'bold');
  writeText('CREATIVE ENGINE', 15, 14, NEON, undefined, 'bold');

  currentY += 10;
  addNeonLine(doc, currentY);
  currentY += 10;

  // Brief metadata
  doc.setFillColor(...CARD);
  doc.roundedRect(15, currentY, 180, 60, 3, 3, 'F');
  currentY += 10;

  writeText('DOSSIER CRÉATIF', 25, 8, NEON, undefined, 'bold');
  currentY += 4;
  writeText(`CLIENT : ${brief.brandName.toUpperCase()}`, 25, 11, WHITE, 165, 'bold');
  if (brief.artistName) writeText(`ARTISTE : ${brief.artistName.toUpperCase()}`, 25, 9, [...MUTED], 165);
  writeText(`PROJET : ${brief.projectType}`, 25, 9, [...MUTED], 165);
  writeText(`STYLE : ${brief.visualStyle}`, 25, 9, [...MUTED], 165);
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  writeText(`GÉNÉRÉ LE : ${dateStr.toUpperCase()}`, 25, 9, [...MUTED], 165);
  currentY += 15;

  // Objective
  writeText('OBJECTIF', 15, 8, NEON, undefined, 'bold');
  currentY += 3;
  writeText(brief.objective, 15, 10, [...WHITE], 180);

  currentY += 10;
  addNeonLine(doc, currentY);
  currentY += 8;

  if (agencyMode) {
    writeText('DOCUMENT CONFIDENTIEL — USAGE INTERNE AGENCE', 15, 7, [...MUTED], 180);
    writeText('Réf: QIVERA-VERA-' + Date.now().toString(36).toUpperCase(), 15, 7, [...MUTED]);
    currentY += 10;
  }

  // Footer page 1
  writeText('QIVERA VERA Creative Engine · shop@qiveravera.com', 15, 7, [...MUTED]);
  writeText('© 2026 QIVERA VERA — Tous droits réservés', 15, 7, [...MUTED]);

  // --- PAGES: Each step ---
  const stepOrder = ['concept', 'offer', 'direction', 'content'] as const;
  const stepTitles: Record<string, string> = {
    concept: '01 — CONCEPT CRÉATIF',
    offer: '02 — OFFRE STRATÉGIQUE',
    direction: '03 — DIRECTION ARTISTIQUE',
    content: '04 — PLAN DE CONTENU',
  };

  for (const stepKey of stepOrder) {
    const stepResult = results[stepKey];
    if (!stepResult?.isComplete || !stepResult.content) continue;

    newPage();

    // Accent
    doc.setFillColor(...NEON);
    doc.rect(0, 0, 3, 297, 'F');

    // Step title
    writeText('QIVERA VERA CREATIVE ENGINE', 15, 7, NEON, undefined, 'bold');
    currentY += 2;
    writeText(stepTitles[stepKey], 15, 18, WHITE, undefined, 'bold');
    currentY += 4;
    addNeonLine(doc, currentY);
    currentY += 8;

    // Content
    const rawContent = stripMarkdown(stepResult.content);
    const lines = rawContent.split('\n').filter(l => l.trim());

    for (const line of lines) {
      if (currentY > 270) newPage();

      const trimmed = line.trim();
      if (!trimmed) { currentY += 3; continue; }

      if (trimmed.startsWith('##') || trimmed.startsWith('#')) {
        currentY += 5;
        writeText(trimmed.replace(/^#+\s*/, ''), 15, 11, NEON, 180, 'bold');
        currentY += 2;
      } else if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
        doc.setFillColor(...NEON);
        doc.circle(19, currentY - 1.5, 0.8, 'F');
        writeText(trimmed.replace(/^[-•]\s*/, ''), 23, 9, [...WHITE], 170);
        currentY += 1;
      } else {
        writeText(trimmed, 15, 9, [...WHITE], 180);
      }
    }

    // Estimation IA issue de la grille explicite uniquement
    if (typeof stepResult.score === 'number' && stepResult.scoreSource === 'model-rubric') {
      currentY += 8;
      doc.setFillColor(...CARD);
      doc.roundedRect(15, currentY, 110, 18, 2, 2, 'F');
      currentY += 6;
      writeText(`ESTIMATION IA (GRILLE) : ${stepResult.score}/100`, 20, 8, NEON, undefined, 'bold');
      currentY += 6;
    }

    // Page footer
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(`QIVERA VERA · ${brief.brandName} · ${dateStr}`, 15, 289);
  }

  const filename = `QIVERA_VERA_BRIEF_${brief.brandName.replace(/\s+/g, '_').toUpperCase()}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};
