import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Zap, Music, Shirt, Globe, Users, Sparkles } from 'lucide-react';
import type { BriefFormData, ProjectType, VisualStyle } from '../types';
import type { CreativeDNA } from '../types';

const PROJECT_TYPES: { value: ProjectType; icon: React.ReactNode; desc: string }[] = [
  { value: 'Drop Streetwear', icon: <Shirt size={14} />, desc: 'Collection, capsule, collab' },
  { value: 'Sortie Musicale', icon: <Music size={14} />, desc: 'Single, EP, album, clip' },
  { value: 'Lancement Marque', icon: <Zap size={14} />, desc: 'Brand identity, go-to-market' },
  { value: 'Campagne Réseaux Sociaux', icon: <Globe size={14} />, desc: 'Content strategy, paid social' },
  { value: 'Expérientiel Urbain', icon: <Users size={14} />, desc: 'Pop-up, event, activation' },
  { value: 'Collaboration Artiste', icon: <Sparkles size={14} />, desc: 'Feat, collab, co-branding' },
];

const VISUAL_STYLES: { value: VisualStyle; palette: string[]; desc: string }[] = [
  { value: 'Luxe Sombre', palette: ['#0A0A0A', '#1A1A1A', '#D4AF37'], desc: 'Noir, or, profondeur' },
  { value: 'Futuriste', palette: ['#020220', '#00FFFF', '#7C3AED'], desc: 'Cyber, néon, techno' },
  { value: 'Street Brutaliste', palette: ['#F5F5F0', '#FF2D00', '#000000'], desc: 'Raw, fort, direct' },
  { value: 'Minimal Clean', palette: ['#FAFAFA', '#E5E5E5', '#000000'], desc: 'Épuré, précis, élégant' },
  { value: 'Afro-Urbain', palette: ['#8B4513', '#FF6B35', '#2D5016'], desc: 'Culturel, riche, vibrant' },
];

const BUDGETS = [
  'Moins de 2 000€',
  '2 000€ — 5 000€',
  '5 000€ — 15 000€',
  '15 000€ — 50 000€',
  'Plus de 50 000€',
  'Non défini',
];

interface BriefFormProps {
  onSubmit: (data: BriefFormData) => void;
  isLoading: boolean;
  dna: CreativeDNA | null;
}

const BriefForm: React.FC<BriefFormProps> = ({ onSubmit, isLoading, dna }) => {
  const [form, setForm] = useState<BriefFormData>({
    brandName: '',
    artistName: '',
    projectType: 'Drop Streetwear',
    visualStyle: 'Luxe Sombre',
    objective: '',
    targetAudience: '',
    budget: '5 000€ — 15 000€',
    deadline: '',
    inspirations: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof BriefFormData, string>>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  const set = (key: keyof BriefFormData, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof BriefFormData, string>> = {};
    if (!form.brandName.trim()) newErrors.brandName = 'Champ requis';
    if (!form.objective.trim()) newErrors.objective = 'Décrivez votre objectif';
    if (!form.targetAudience.trim()) newErrors.targetAudience = 'Définissez votre audience';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* DNA Banner */}
      {dna && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: '10px 14px',
            background: 'rgba(0,255,136,0.06)',
            border: '1px solid rgba(0,255,136,0.2)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Sparkles size={13} color="var(--neon)" />
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--neon)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            ADN de marque actif — style mémorisé sera appliqué
          </span>
        </motion.div>
      )}

      {/* Brand / Artist */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <FieldGroup label="Marque / Label *" error={errors.brandName}>
          <input
            className="input"
            placeholder="Ex: VAGUE STUDIO"
            value={form.brandName}
            onChange={e => set('brandName', e.target.value)}
            style={errors.brandName ? { borderColor: '#EF4444' } : undefined}
          />
        </FieldGroup>
        <FieldGroup label="Artiste / Nom scénique">
          <input
            className="input"
            placeholder="Ex: KILIMANDJARO"
            value={form.artistName}
            onChange={e => set('artistName', e.target.value)}
          />
        </FieldGroup>
      </div>

      {/* Project Type */}
      <FieldGroup label="Type de projet *">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {PROJECT_TYPES.map(pt => (
            <ProjectTypeCard
              key={pt.value}
              {...pt}
              selected={form.projectType === pt.value}
              onClick={() => set('projectType', pt.value)}
            />
          ))}
        </div>
      </FieldGroup>

      {/* Visual Style */}
      <FieldGroup label="Style visuel *">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {VISUAL_STYLES.map(vs => (
            <StyleCard
              key={vs.value}
              {...vs}
              selected={form.visualStyle === vs.value}
              onClick={() => set('visualStyle', vs.value)}
            />
          ))}
        </div>
      </FieldGroup>

      {/* Objective */}
      <FieldGroup label="Objectif principal *" error={errors.objective}
        hint="Soyez précis : chiffre de vente, reach, awareness, lancement...">
        <textarea
          className="input"
          placeholder="Ex: Sold-out 200 pièces en 48h, atteindre 50K impressions sur le drop..."
          value={form.objective}
          onChange={e => set('objective', e.target.value)}
          rows={3}
          style={{
            resize: 'vertical',
            minHeight: '80px',
            ...(errors.objective ? { borderColor: '#EF4444' } : undefined),
          }}
        />
      </FieldGroup>

      {/* Audience */}
      <FieldGroup label="Audience cible *" error={errors.targetAudience}>
        <input
          className="input"
          placeholder="Ex: 18-28 ans, amateurs de rap drill et streetwear premium"
          value={form.targetAudience}
          onChange={e => set('targetAudience', e.target.value)}
          style={errors.targetAudience ? { borderColor: '#EF4444' } : undefined}
        />
      </FieldGroup>

      {/* Advanced toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(v => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          cursor: 'pointer',
          padding: 0,
          alignSelf: 'flex-start',
        }}
      >
        <motion.span animate={{ rotate: showAdvanced ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={12} />
        </motion.span>
        Options avancées (budget, délai, inspirations)
      </button>

      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <FieldGroup label="Budget estimé">
                <select
                  className="input"
                  value={form.budget}
                  onChange={e => set('budget', e.target.value)}
                  style={{ cursor: 'pointer' }}
                >
                  {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </FieldGroup>
              <FieldGroup label="Deadline souhaitée">
                <input
                  type="date"
                  className="input"
                  value={form.deadline}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => set('deadline', e.target.value)}
                />
              </FieldGroup>
            </div>
            <FieldGroup label="Références & Inspirations" hint="Artistes, marques, visuels, moments culturels">
              <input
                className="input"
                placeholder="Ex: Travis Scott x McDonald's, Virgil Abloh pour LV, Club Galactica..."
                value={form.inspirations}
                onChange={e => set('inspirations', e.target.value)}
              />
            </FieldGroup>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit */}
      <motion.button
        type="submit"
        className="btn btn-primary btn-lg"
        style={{ width: '100%', marginTop: '8px' }}
        disabled={isLoading}
        whileHover={isLoading ? undefined : { scale: 1.01 }}
        whileTap={isLoading ? undefined : { scale: 0.99 }}
      >
        {isLoading ? (
          <>
            <div className="spinner" style={{ width: '16px', height: '16px' }} />
            Pipeline en cours...
          </>
        ) : (
          <>
            <Zap size={16} />
            Lancer le Pipeline Créatif IA
          </>
        )}
      </motion.button>
    </form>
  );
};

// Sub-components
const FieldGroup: React.FC<{
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, error, hint, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <label className="input-label">{label}</label>
    {hint && <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '-2px' }}>{hint}</span>}
    {children}
    {error && <span style={{ fontSize: '11px', color: '#EF4444', fontFamily: 'var(--font-mono)' }}>⚠ {error}</span>}
  </div>
);

const ProjectTypeCard: React.FC<{
  value: ProjectType;
  icon: React.ReactNode;
  desc: string;
  selected: boolean;
  onClick: () => void;
}> = ({ value, icon, desc, selected, onClick }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '10px 12px',
      background: selected ? 'rgba(0,255,136,0.08)' : 'var(--bg-surface)',
      border: `1px solid ${selected ? 'rgba(0,255,136,0.4)' : 'var(--border)'}`,
      borderRadius: '10px',
      cursor: 'pointer',
      textAlign: 'left',
      transition: 'all 0.15s ease',
      color: selected ? 'var(--neon)' : 'var(--text-secondary)',
      minHeight: '44px',
    }}
  >
    <span style={{ opacity: selected ? 1 : 0.5 }}>{icon}</span>
    <div>
      <div style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {value}
      </div>
      <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '1px' }}>{desc}</div>
    </div>
  </motion.button>
);

const StyleCard: React.FC<{
  value: VisualStyle;
  palette: string[];
  desc: string;
  selected: boolean;
  onClick: () => void;
}> = ({ value, palette, desc, selected, onClick }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileHover={{ x: 2 }}
    whileTap={{ scale: 0.99 }}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 12px',
      background: selected ? 'rgba(0,255,136,0.06)' : 'transparent',
      border: `1px solid ${selected ? 'rgba(0,255,136,0.3)' : 'var(--border)'}`,
      borderRadius: '8px',
      cursor: 'pointer',
      textAlign: 'left',
      transition: 'all 0.15s ease',
      minHeight: '44px',
    }}
  >
    {/* Color swatches */}
    <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
      {palette.map((c, i) => (
        <div key={i} style={{
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          background: c,
          border: '1px solid rgba(255,255,255,0.1)',
        }} />
      ))}
    </div>
    <div>
      <div style={{
        fontSize: '12px',
        fontWeight: 700,
        fontFamily: 'var(--font-display)',
        color: selected ? 'var(--neon)' : 'var(--text-primary)',
      }}>
        {value}
      </div>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>{desc}</div>
    </div>
    {selected && (
      <div style={{ marginLeft: 'auto', color: 'var(--neon)' }}>
        <Sparkles size={12} />
      </div>
    )}
  </motion.button>
);

export default BriefForm;
