import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Brain, Palette, Type, Mic, Trash2, Save } from 'lucide-react';
import type { CreativeDNA } from '../types';
import { saveDNA, clearDNA } from '../services/storage';

interface DNAPanelProps {
  dna: CreativeDNA | null;
  onUpdate: (dna: CreativeDNA | null) => void;
  onClose: () => void;
}

const DNAPanel: React.FC<DNAPanelProps> = ({ dna, onUpdate, onClose }) => {
  const [form, setForm] = useState<Omit<CreativeDNA, 'savedAt'>>({
    brandColors: dna?.brandColors || '',
    typography: dna?.typography || '',
    tone: dna?.tone || '',
    references: dna?.references || '',
  });
  const [saved, setSaved] = useState(false);

  const set = (key: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    const newDNA: CreativeDNA = { ...form, savedAt: new Date().toISOString() };
    saveDNA(newDNA);
    onUpdate(newDNA);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    clearDNA();
    onUpdate(null);
    setForm({ brandColors: '', typography: '', tone: '', references: '' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2,2,3,0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          overflow: 'auto',
          position: 'relative',
          boxShadow: '0 0 60px rgba(0,0,0,0.8)',
        }}
      >
        {/* Top accent */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, var(--accent), var(--neon))', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'rgba(124, 58, 237, 0.15)', border: '1px solid rgba(124, 58, 237, 0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Brain size={18} color="var(--accent)" />
            </div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>
                ADN de Marque
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Mémorisé et injecté dans chaque génération
              </p>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '8px', minHeight: '36px', width: '36px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <DNAField
            icon={<Palette size={14} color="var(--neon)" />}
            label="Couleurs de marque"
            placeholder="Ex: Noir #0A0A0A, Vert néon #00FF88, Or satiné — éviter le rouge"
            value={form.brandColors}
            onChange={v => set('brandColors', v)}
            hint="Codes HEX, noms, associations, couleurs interdites"
          />
          <DNAField
            icon={<Type size={14} color="var(--gold)" />}
            label="Typographie & Style visuel"
            placeholder="Ex: Sans-serif bold, Grotesk, uppercase, minimal spacing, pas de serif"
            value={form.typography}
            onChange={v => set('typography', v)}
            hint="Familles de polices préférées, traitements typographiques"
          />
          <DNAField
            icon={<Mic size={14} color="#EC4899" />}
            label="Ton de voix & Positionnement"
            placeholder="Ex: Direct, haut de gamme, underground mais accessible, jamais corporate"
            value={form.tone}
            onChange={v => set('tone', v)}
            hint="Manière de parler, niveau de langage, valeurs à transmettre"
          />
          <DNAField
            icon={<Brain size={14} color="var(--accent)" />}
            label="Références permanentes"
            placeholder="Ex: Virgil Abloh, Supreme era 2015-2020, Son of Nun, Drake Certified Lover Boy"
            value={form.references}
            onChange={v => set('references', v)}
            hint="Artistes, marques, œuvres, moments culturels fondateurs"
            textarea
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <motion.button
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={handleSave}
            whileTap={{ scale: 0.98 }}
          >
            {saved ? (
              <><span>✓</span> ADN Sauvegardé!</>
            ) : (
              <><Save size={14} /> Sauvegarder l'ADN</>
            )}
          </motion.button>
          {dna && (
            <button
              className="btn btn-ghost"
              onClick={handleClear}
              style={{ minHeight: '44px', padding: '0 14px' }}
              title="Effacer l'ADN"
            >
              <Trash2 size={14} color="#EF4444" />
            </button>
          )}
        </div>

        {dna?.savedAt && (
          <p style={{ textAlign: 'center', fontSize: '10px', color: 'var(--text-muted)', marginTop: '12px', fontFamily: 'var(--font-mono)' }}>
            Dernier enregistrement : {new Date(dna.savedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </motion.div>
    </motion.div>
  );
};

const DNAField: React.FC<{
  icon: React.ReactNode;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  textarea?: boolean;
}> = ({ icon, label, placeholder, value, onChange, hint, textarea }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      {icon}
      <label className="input-label" style={{ margin: 0 }}>{label}</label>
    </div>
    {hint && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{hint}</span>}
    {textarea ? (
      <textarea
        className="input"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={3}
        style={{ resize: 'vertical', minHeight: '72px' }}
      />
    ) : (
      <input
        className="input"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    )}
  </div>
);

export default DNAPanel;
