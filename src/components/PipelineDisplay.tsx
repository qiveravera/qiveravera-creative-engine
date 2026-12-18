import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { CheckCircle, Loader2, AlertTriangle, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import type { StepResult, PipelineStep } from '../types';

const STEP_META: Record<PipelineStep, { label: string; emoji: string; color: string }> = {
  concept: { label: 'Concept Créatif', emoji: '💡', color: '#7C3AED' },
  offer: { label: 'Offre Stratégique', emoji: '🎯', color: '#F59E0B' },
  direction: { label: 'Direction Artistique', emoji: '🎨', color: '#EC4899' },
  content: { label: 'Plan de Contenu', emoji: '📱', color: 'var(--neon)' },
};

const STEP_ORDER: PipelineStep[] = ['concept', 'offer', 'direction', 'content'];

interface PipelineDisplayProps {
  results: Partial<Record<PipelineStep, StepResult>>;
  agencyMode: boolean;
  currentStep: PipelineStep | null;
}

const PipelineDisplay: React.FC<PipelineDisplayProps> = ({ results, agencyMode, currentStep }) => {
  const [expanded, setExpanded] = React.useState<Record<PipelineStep, boolean>>({
    concept: true,
    offer: true,
    direction: true,
    content: true,
  });

  const toggleExpand = (step: PipelineStep) => {
    setExpanded(prev => ({ ...prev, [step]: !prev[step] }));
  };

  const copyStep = async (content: string) => {
    await navigator.clipboard.writeText(content);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Agency Mode Header */}
      {agencyMode && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: '16px 20px',
            background: 'var(--bg-card)',
            border: '1px solid rgba(124, 58, 237, 0.3)',
            borderRadius: 'var(--radius-lg)',
            borderTop: '3px solid var(--accent)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '4px' }}>
                Mode Agence — Document Client
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>
                QIVERA VERA Creative Engine
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Dossier créatif généré le {new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
            </div>
            <div style={{
              padding: '6px 12px',
              background: 'rgba(124, 58, 237, 0.1)',
              border: '1px solid rgba(124, 58, 237, 0.2)',
              borderRadius: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--accent)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}>
              Réf: QV-{Date.now().toString(36).toUpperCase().slice(-6)}
            </div>
          </div>
        </motion.div>
      )}

      {/* Steps */}
      {STEP_ORDER.map((step, index) => {
        const result = results[step];
        const meta = STEP_META[step];
        const isActive = currentStep === step;
        const isDone = result?.isComplete;
        const isLoading = result?.isLoading;
        const hasError = !!result?.error;
        const stepNum = String(index + 1).padStart(2, '0');

        return (
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${isActive ? meta.color : isDone ? 'rgba(0,255,136,0.15)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              transition: 'border-color 0.3s ease',
              boxShadow: isActive ? `0 0 30px ${meta.color}20` : undefined,
            }}
          >
            {/* Step Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 18px',
                cursor: isDone ? 'pointer' : 'default',
                background: isActive ? `${meta.color}08` : 'transparent',
                transition: 'background 0.2s ease',
              }}
              onClick={() => isDone && toggleExpand(step)}
            >
              {/* Step number / status */}
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isDone ? 'rgba(0,255,136,0.1)' : isLoading ? `${meta.color}15` : 'var(--bg-surface)',
                border: `1px solid ${isDone ? 'rgba(0,255,136,0.3)' : isLoading ? meta.color : 'var(--border)'}`,
                flexShrink: 0,
                fontSize: '14px',
                transition: 'all 0.3s ease',
              }}>
                {isLoading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}>
                    <Loader2 size={14} color={meta.color} />
                  </motion.div>
                ) : isDone ? (
                  <CheckCircle size={14} color="var(--neon)" />
                ) : hasError ? (
                  <AlertTriangle size={14} color="#EF4444" />
                ) : (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                    {stepNum}
                  </span>
                )}
              </div>

              {/* Step info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px' }}>{meta.emoji}</span>
                  <span style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: isDone ? 'var(--text-primary)' : isLoading ? meta.color : 'var(--text-muted)',
                  }}>
                    {agencyMode ? `${stepNum}. ${meta.label.toUpperCase()}` : meta.label}
                  </span>
                  {isDone && typeof result?.score === 'number' && result?.scoreSource === 'model-rubric' && (
                    <ScoreBadge score={result.score} />
                  )}
                </div>
                {isLoading && (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ fontSize: '11px', color: meta.color, fontFamily: 'var(--font-mono)', marginTop: '2px' }}
                  >
                    Génération en cours...
                  </motion.div>
                )}
              </div>

              {/* Actions */}
              {isDone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); copyStep(result!.content); }}
                    className="btn btn-ghost"
                    style={{ padding: '6px 10px', fontSize: '11px', minHeight: '32px' }}
                    title="Copier"
                  >
                    <Copy size={12} />
                  </button>
                  {expanded[step] ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
                </div>
              )}
            </div>

            {/* Progress bar */}
            {isLoading && (
              <motion.div
                style={{ height: '2px', background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }}
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
            )}

            {/* Content */}
            <AnimatePresence>
              {hasError && !isLoading && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div className="divider" />
                  <div style={{ padding: '16px 18px' }}>
                    <div style={{
                      padding: '12px',
                      background: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      borderRadius: '8px',
                      color: '#EF4444',
                      fontSize: '13px',
                    }}>
                      {result!.error}
                    </div>
                  </div>
                </motion.div>
              )}

              {isDone && !hasError && expanded[step] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  {/* Separator */}
                  <div className="divider" />
                  
                  {/* Completed content */}
                  <div style={{ padding: '16px 18px' }}>
                    <div className="prose">
                      <ReactMarkdown>{result!.content}</ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Streaming preview (partial content while loading) */}
              {isLoading && result?.content && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ padding: '0 18px 14px', overflow: 'hidden' }}
                >
                  <div className="divider" style={{ marginBottom: '14px' }} />
                  <div className="prose" style={{ opacity: 0.6 }}>
                    <ReactMarkdown>{result.content}</ReactMarkdown>
                  </div>
                  {/* Cursor blink */}
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    style={{ display: 'inline-block', width: '8px', height: '14px', background: meta.color, borderRadius: '1px', verticalAlign: 'middle' }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};

const ScoreBadge: React.FC<{ score: number }> = ({ score }) => {
  const color = score >= 80 ? 'var(--neon)' : score >= 60 ? 'var(--gold)' : '#EF4444';
  return (
    <div
      title="Estimation qualitative issue de la grille explicite du modèle (non contractuelle)"
      style={{
        padding: '2px 8px',
        borderRadius: '99px',
        background: `${color}15`,
        border: `1px solid ${color}30`,
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color,
        fontWeight: 700,
      }}
    >
      Estimation IA : {score}/100
    </div>
  );
};

export default PipelineDisplay;
