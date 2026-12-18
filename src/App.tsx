import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, FolderOpen, Download, Copy, Check, ToggleLeft, ToggleRight,
  ArrowLeft, Trash2, Zap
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

const restoreProjectResults = (project: SavedProject): PipelineResults => {
  const base = initResults();

  for (const step of STEP_ORDER) {
    const savedStep = project.results?.[step];
    if (!savedStep) continue;

    const content = typeof savedStep.content === 'string' ? savedStep.content : '';
    const hasContent = content.trim().length > 0;
    const rubricScore = hasContent ? extractCreativeScore(step, content) : undefined;

    base[step] = {
      ...base[step],
      content,
      isLoading: false,
      isComplete: hasContent && Boolean(savedStep.isComplete ?? true),
      score: rubricScore?.score,
      scoreSource: rubricScore?.scoreSource,
      error: !hasContent && savedStep.error ? savedStep.error : undefined,
    };
  }

  return base;
};

const countSavedSteps = (project: SavedProject): number =>
  STEP_ORDER.filter(step => {
    const stepData = project.results?.[step];
    return Boolean(stepData?.content && stepData.content.trim().length > 0);
  }).length;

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
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);

  const updateStep = useCallback((step: PipelineStep, updates: Partial<StepResult>) => {
    setResults(prev => ({
      ...prev,
      [step]: { ...prev[step], ...updates },
    }));
  }, []);

  const runPipeline = async (briefData: BriefFormData) => {
    const accumulatedResults = initResults();

    setBrief(briefData);
    setResults(initResults());
    setActiveProjectId(null);
    setIsRunning(true);
    setServiceError(null);

    let previousContext = '';

    for (const step of STEP_ORDER) {
      setCurrentStep(step);
      updateStep(step, { isLoading: true, content: '', error: undefined, score: undefined, scoreSource: undefined });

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

        const rubricScore = extractCreativeScore(step, streamedContent);
        const completedStep: StepResult = {
          ...accumulatedResults[step],
          isLoading: false,
          isComplete: true,
          content: streamedContent,
          score: rubricScore?.score,
          scoreSource: rubricScore?.scoreSource,
          error: undefined,
        };

        accumulatedResults[step] = completedStep;
        updateStep(step, completedStep);

        previousContext += `\n\n### ${step.toUpperCase()}:\n${streamedContent.slice(0, 800)}...`;
      } catch (error: unknown) {
        const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
        const failedStep: StepResult = {
          ...accumulatedResults[step],
          isLoading: false,
          isComplete: false,
          error: errorMsg,
        };

        accumulatedResults[step] = failedStep;
        updateStep(step, failedStep);

        if (
          /limite d'utilisation|quota|indisponible|configuration serveur/i.test(errorMsg)
        ) {
          setServiceError(errorMsg);
          break;
        }
      }
    }

    setCurrentStep(null);
    setIsRunning(false);

    // Auto-save to history only when at least one step actually generated content
    const hasGeneratedContent = STEP_ORDER.some(
      s => accumulatedResults[s].isComplete && accumulatedResults[s].content.trim().length > 0
    );

    if (hasGeneratedContent) {
      try {
        const project: SavedProject = {
          id: Date.now().toString(),
          brandName: briefData.brandName,
          projectType: briefData.projectType,
          visualStyle: briefData.visualStyle,
          createdAt: new Date().toISOString(),
          brief: briefData,
          results: accumulatedResults,
          agencyMode,
        };
        saveProject(project);
        setProjects(getProjects());
        setActiveProjectId(project.id);
      } catch {
        // Silent fail on save
      }
    }
  };

  const handleOpenProject = (project: SavedProject) => {
    if (isRunning) return;

    const restoredResults = restoreProjectResults(project);
    const restoredBrief: BriefFormData = project.brief ?? {
      brandName: project.brandName,
      artistName: '',
      projectType: project.projectType,
      visualStyle: project.visualStyle,
      objective: '',
      targetAudience: '',
      budget: 'Non défini',
      deadline: '',
      inspirations: '',
    };

    setBrief(restoredBrief);
    setResults(restoredResults);
    setAgencyMode(project.agencyMode);
    setCurrentStep(null);
    setServiceError(null);
    setActiveProjectId(project.id);
    setShowProjects(false);
    setView('studio');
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
  const hasAnyOutput = STEP_ORDER.some(s => results[s].isComplete || Boolean(results[s].error));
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
                {/* Service / Rate-limit Error */}
                {serviceError && (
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
                      ⚠ Génération interrompue
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      {serviceError}
                    </p>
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
                      {allComplete ? '✓ Complet' : isRunning ? 'En cours...' : 'Partiel'}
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
                    {hasAnyResult && !isRunning && (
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
              {!hasAnyOutput && !isRunning && (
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
              {(hasAnyOutput || isRunning) && (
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
                  projects.map(project => {
                    const savedCount = countSavedSteps(project);
                    const isSelected = activeProjectId === project.id;
                    return (
                      <motion.div
                        key={project.id}
                        layout
                        onClick={() => handleOpenProject(project)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleOpenProject(project);
                          }
                        }}
                        style={{
                          padding: '14px',
                          background: isSelected ? 'rgba(0,255,136,0.06)' : 'var(--bg-surface)',
                          border: `1px solid ${isSelected ? 'rgba(0,255,136,0.35)' : 'var(--border)'}`,
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          gap: '10px',
                          alignItems: 'flex-start',
                          cursor: isRunning ? 'not-allowed' : 'pointer',
                          opacity: isRunning ? 0.6 : 1,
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
                            {new Date(project.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })} · {savedCount}/4 étapes
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                            <span className="tag tag-accent" style={{ fontSize: '9px' }}>
                              {project.visualStyle}
                            </span>
                            <span style={{ fontSize: '10px', color: 'var(--neon)', fontFamily: 'var(--font-mono)' }}>
                              {isSelected ? 'Ouvert' : 'Ouvrir →'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteProject(project.id);
                            setProjects(getProjects());
                            if (activeProjectId === project.id) {
                              setActiveProjectId(null);
                            }
                          }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: '4px', flexShrink: 0 }}
                          title="Supprimer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    );
                  })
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
