import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, FolderOpen, Download, Copy, Check, ToggleLeft, ToggleRight,
  ArrowLeft, Settings, Trash2, ExternalLink, Zap
} from 'lucide-react';
import Logo from './components/Logo';
import LandingPage from './components/LandingPage';
import BriefForm from './components/BriefForm';
import PipelineDisplay from './components/PipelineDisplay';
import DNAPanel from './components/DNAPanel';
import { generatePipelineStep, extractCreativeScore } from './services/gemini';
import { saveProject, getProjects, deleteProject, getDNA } from './services/storage';
import { exportBriefPDF } from './services/pdf';
import type {
  AppView, BriefFormData, PipelineStep, StepResult, PipelineResults,
  CreativeDNA, SavedProject
} from './types';

const STEP_ORDER: PipelineStep[] = ['concept', 'offer', 'direction', 'content'];

const initResults = (): PipelineResults => ({
  concept: { step: 'concept', title: 'Concept Créatif', content: '', isLoading: false, isComplete: false },
  offer: { step: 'offer', title: 'Offre Stratégique', content: '', isLoading: false, isComplete: false },
  direction: { step: 'direction', title: 'Direction Artistique', content: '', isLoading: false, isComplete: false },
  content: { step: 'content', title: 'Plan de Contenu', content: '', isLoading: false, isComplete: false },
});

function App() {
  const [view, setView] = useState<AppView>('landing');
  const [brief, setBrief] = useState<BriefFormData | null>(null);
  const [results, setResults] = useState<PipelineResults>(initResults());
  const [currentStep, setCurrentStep] = useState<PipelineStep | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showDNA, setShowDNA] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [agencyMode, setAgencyMode] = useState(false);
  const [dna, setDna] = useState<CreativeDNA | null>(() => getDNA());
  const [projects, setProjects] = useState<SavedProject[]>(() => getProjects());
  const [copied, setCopied] = useState(false);
  const [apiKeyError, setApiKeyError] = useState(false);

  const updateStep = useCallback((step: PipelineStep, updates: Partial<StepResult>) => {
    setResults(prev => ({
      ...prev,
      [step]: { ...prev[step], ...updates },
    }));
  }, []);

  const runPipeline = async (briefData: BriefFormData) => {
    setBrief(briefData);
    setResults(initResults());
    setIsRunning(true);
    setApiKeyError(false);

    let previousContext = '';

    for (const step of STEP_ORDER) {
      setCurrentStep(step);
      updateStep(step, { isLoading: true, content: '', error: undefined });

      try {
        let streamedContent = '';

        await generatePipelineStep(
          step,
          briefData,
          dna || undefined,
          previousContext || undefined,
          (chunk: string) => {
            streamedContent += chunk;
            updateStep(step, { content: streamedContent });
          }
        );

        const score = extractCreativeScore(streamedContent);
        updateStep(step, {
          isLoading: false,
          isComplete: true,
          content: streamedContent,
          score,
        });

        previousContext += `\n\n### ${step.toUpperCase()}:\n${streamedContent.slice(0, 800)}...`;

      } catch (error: any) {
        const errorMsg = error.message || 'Erreur inconnue';
        updateStep(step, {
          isLoading: false,
          isComplete: false,
          error: errorMsg,
        });

        if (errorMsg.includes('API key') || errorMsg.includes('manquante')) {
          setApiKeyError(true);
          break;
        }
        // Continue to next step even if one fails
      }
    }

    setCurrentStep(null);
    setIsRunning(false);

    // Auto-save to history
    try {
      const finalResults = results;
      const project: SavedProject = {
        id: Date.now().toString(),
        brandName: briefData.brandName,
        projectType: briefData.projectType,
        visualStyle: briefData.visualStyle,
        createdAt: new Date().toISOString(),
        results: finalResults,
        agencyMode,
      };
      saveProject(project);
      setProjects(getProjects());
    } catch {
      // Silent fail on save
    }
  };

  const copyAllResults = async () => {
    const all = STEP_ORDER
      .filter(s => results[s].isComplete)
      .map(s => `# ${results[s].title}\n\n${results[s].content}`)
      .join('\n\n---\n\n');
    await navigator.clipboard.writeText(all);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = () => {
    if (!brief) return;
    exportBriefPDF(brief, results, agencyMode);
  };

  const hasAnyResult = STEP_ORDER.some(s => results[s].isComplete);
  const allComplete = STEP_ORDER.every(s => results[s].isComplete);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)' }}>

      {/* ==== LANDING VIEW ==== */}
      {view === 'landing' && (
        <div>
          {/* Navigation */}
          <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 24px',
            background: 'rgba(2,2,3,0.8)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border)',
          }}>
            <Logo size="sm" />
            <button
              className="btn btn-primary"
              onClick={() => setView('studio')}
              style={{ gap: '8px' }}
            >
              <Zap size={14} />
              Ouvrir le Studio
            </button>
          </nav>
          <div style={{ paddingTop: '64px' }}>
            <LandingPage onEnterStudio={() => setView('studio')} />
          </div>
        </div>
      )}

      {/* ==== STUDIO VIEW ==== */}
      {view === 'studio' && (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          {/* Studio Header */}
          <header style={{
            position: 'sticky', top: 0, zIndex: 50,
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '12px 20px',
            background: 'rgba(7,7,10,0.9)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border)',
          }}>
            <button
              className="btn btn-ghost"
              onClick={() => setView('landing')}
              style={{ padding: '8px 12px', minHeight: '36px', gap: '6px', fontSize: '11px' }}
            >
              <ArrowLeft size={13} />
              <span className="hide-mobile">Landing</span>
            </button>

            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <Logo size="sm" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {/* Agency Mode Toggle */}
              <button
                className="btn btn-ghost"
                onClick={() => setAgencyMode(v => !v)}
                style={{
                  padding: '6px 12px',
                  minHeight: '36px',
                  gap: '6px',
                  fontSize: '10px',
                  color: agencyMode ? 'var(--accent)' : 'var(--text-muted)',
                  borderColor: agencyMode ? 'rgba(124, 58, 237, 0.4)' : undefined,
                  background: agencyMode ? 'rgba(124,58,237,0.08)' : undefined,
                }}
              >
                {agencyMode ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                <span className="hide-mobile">Agence</span>
              </button>

              {/* DNA */}
              <button
                className="btn btn-ghost"
                onClick={() => setShowDNA(true)}
                style={{
                  padding: '6px 12px',
                  minHeight: '36px',
                  gap: '6px',
                  fontSize: '10px',
                  color: dna ? 'var(--accent)' : undefined,
                  borderColor: dna ? 'rgba(124, 58, 237, 0.3)' : undefined,
                }}
                title="ADN de Marque"
              >
                <Brain size={14} />
                <span className="hide-mobile">ADN</span>
                {dna && (
                  <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
                )}
              </button>

              {/* Projects */}
              <button
                className="btn btn-ghost"
                onClick={() => setShowProjects(v => !v)}
                style={{ padding: '6px 12px', minHeight: '36px', gap: '6px', fontSize: '10px' }}
                title="Mes Projets"
              >
                <FolderOpen size={14} />
                <span className="hide-mobile">Projets</span>
              </button>
            </div>
          </header>

          {/* Studio Body */}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(300px, 380px) 1fr', gap: 0 }}>

            {/* Left Panel — Form */}
            <aside style={{
              borderRight: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}>
              <div style={{
                padding: '20px',
                flex: 1,
                overflowY: 'auto',
              }}>
                {/* API Key Error */}
                {apiKeyError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      padding: '14px',
                      background: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      borderRadius: '10px',
                      marginBottom: '16px',
                    }}
                  >
                    <p style={{ fontSize: '12px', color: '#EF4444', fontWeight: 700, marginBottom: '4px' }}>
                      ⚠ Clé API Gemini manquante
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      Créez un fichier <code style={{ background: 'rgba(239,68,68,0.1)', padding: '1px 5px', borderRadius: '3px' }}>.env.local</code> à la racine du projet avec :
                    </p>
                    <pre style={{
                      marginTop: '8px',
                      padding: '8px',
                      background: 'var(--bg-surface)',
                      borderRadius: '6px',
                      fontSize: '11px',
                      color: 'var(--neon)',
                      fontFamily: 'var(--font-mono)',
                    }}>
                      VITE_GEMINI_API_KEY=votre_clé_ici
                    </pre>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#60A5FA', marginTop: '6px', textDecoration: 'none' }}
                    >
                      <ExternalLink size={11} />
                      Obtenir une clé API Gemini gratuitement
                    </a>
                  </motion.div>
                )}

                <div style={{ marginBottom: '20px' }}>
                  <h2 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', marginBottom: '4px' }}>
                    Nouveau Brief
                  </h2>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Remplissez le brief · Le pipeline IA génère en temps réel
                  </p>
                </div>

                <BriefForm
                  onSubmit={runPipeline}
                  isLoading={isRunning}
                  dna={dna}
                />
              </div>
            </aside>

            {/* Right Panel — Results */}
            <main style={{ overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Result toolbar */}
              {hasAnyResult && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="tag tag-neon" style={{ fontSize: '10px' }}>
                      {allComplete ? '✓ Complet' : `En cours...`}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {brief?.brandName} · {brief?.projectType}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn btn-ghost"
                      onClick={copyAllResults}
                      style={{ padding: '6px 12px', minHeight: '32px', gap: '6px', fontSize: '11px' }}
                      disabled={!hasAnyResult}
                    >
                      {copied ? <Check size={12} color="var(--neon)" /> : <Copy size={12} />}
                      {copied ? 'Copié !' : 'Copier tout'}
                    </button>
                    {allComplete && (
                      <button
                        className="btn btn-accent"
                        onClick={handleExportPDF}
                        style={{ padding: '6px 12px', minHeight: '32px', gap: '6px', fontSize: '11px' }}
                      >
                        <Download size={12} />
                        Export PDF
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Empty state */}
              {!hasAnyResult && !isRunning && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '60px 24px',
                    gap: '16px',
                    color: 'var(--text-muted)',
                  }}
                >
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '20px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px',
                  }}>
                    🎨
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontFamily: 'var(--font-display)', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      Prêt à générer
                    </p>
                    <p style={{ fontSize: '12px' }}>
                      Remplissez le brief à gauche et lancez le pipeline
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Pipeline Display */}
              {(hasAnyResult || isRunning) && (
                <PipelineDisplay
                  results={results}
                  agencyMode={agencyMode}
                  currentStep={currentStep}
                />
              )}
            </main>
          </div>
        </div>
      )}

      {/* ==== DNA PANEL ==== */}
      <AnimatePresence>
        {showDNA && (
          <DNAPanel
            dna={dna}
            onUpdate={(newDna) => setDna(newDna)}
            onClose={() => setShowDNA(false)}
          />
        )}
      </AnimatePresence>

      {/* ==== PROJECTS PANEL ==== */}
      <AnimatePresence>
        {showProjects && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(2,2,3,0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 1000,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
            onClick={() => setShowProjects(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '360px',
                maxWidth: '90vw',
                height: '100%',
                background: 'var(--bg-card)',
                borderLeft: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 800 }}>Mes Projets</h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{projects.length} campagne{projects.length !== 1 ? 's' : ''} sauvegardée{projects.length !== 1 ? 's' : ''}</p>
                </div>
                <button className="btn btn-ghost" onClick={() => setShowProjects(false)} style={{ padding: '8px', minHeight: '36px', width: '36px' }}>
                  ✕
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {projects.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    <FolderOpen size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }} />
                    Aucun projet sauvegardé
                  </div>
                ) : (
                  projects.map(project => (
                    <motion.div
                      key={project.id}
                      layout
                      style={{
                        padding: '14px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {project.brandName}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {project.projectType}
                        </div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
                          {new Date(project.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                        <span className="tag tag-accent" style={{ fontSize: '9px', marginTop: '6px' }}>
                          {project.visualStyle}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          deleteProject(project.id);
                          setProjects(getProjects());
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: '4px', flexShrink: 0 }}
                        title="Supprimer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
