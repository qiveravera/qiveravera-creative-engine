import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ArrowRight, ExternalLink, Code2 } from 'lucide-react';

// Honest use cases — labeled as simulated scenarios, without invented prices or metrics
const USE_CASES = [
  {
    id: 'uc1',
    label: 'Scénario Simulé',
    brand: 'VAGUE STUDIO',
    projectType: 'Drop Streetwear',
    style: 'Luxe Sombre',
    scenario: 'Capsule streetwear limitée — lancement sélectif sur invitation',
    concept: '« L\'OMBRE QUI PORTE » — Une collection autour du vide et du manque. Chaque pièce est volontairement incomplète : coutures apparentes, teintures délavées par sections. Le vide comme statement de luxe.',
    angle: 'Pré-vente via formulaire manuscrit uniquement. Silence digital volontaire juste après l\'annonce pour nourrir le bouche-à-oreille.',
    impact: 'Exemple d\'output simulé : concept fondateur, offre stratégique, direction artistique et plan de lancement (sans chiffre garanti).',
  },
  {
    id: 'uc2',
    label: 'Scénario Simulé',
    brand: 'NO_PLAN',
    projectType: 'Sortie Musicale',
    style: 'Futuriste',
    scenario: 'EP 6 titres — artiste indépendant, sortie progressive',
    concept: '« SIGNAL PERDU » — L\'EP comme transmission d\'un monde parallèle. Artwork généré via fréquences audio, distribution par codes QR gravés sur vinyles conceptuels disséminés en ville.',
    angle: 'Chaque titre est révélé individuellement dans un ordre narratif, avant l\'ouverture de l\'écoute complète.',
    impact: 'Exemple d\'output simulé : territoire créatif, direction visuelle multi-plateformes et plan de teasers (sans prévision chiffrée).',
  },
  {
    id: 'uc3',
    label: 'Exemple Conceptuel',
    brand: 'CHROME INSIGHTS',
    projectType: 'Lancement Marque',
    style: 'Street Brutaliste',
    scenario: 'Studio créatif — repositionnement éditorial et communautaire',
    concept: '« CHROME BRUT » — Identité basée sur l\'honnêteté radicale. Chaque brief client publié anonymement (avec accord). Les coulisses créatives montrées sans filtre.',
    angle: 'Anti-portfolio : montrer aussi les pistes écartées et expliquer pourquoi. La transparence comme différenciation.',
    impact: 'Exemple d\'output simulé : positionnement de marque, charte éditoriale et plan de contenu organique (sans chiffre garanti).',
  },
];

const AVAILABLE_FEATURES = [
  {
    title: 'Pipeline IA en 4 étapes',
    desc: 'Concept créatif, offre stratégique, direction artistique et plan de contenu générés en streaming.',
  },
  {
    title: 'ADN de Marque (Creative DNA)',
    desc: 'Mémorisez localement vos couleurs, typographies, ton et références pour guider chaque génération.',
  },
  {
    title: 'Mode Agence & Export PDF',
    desc: 'Présentation structurée façon dossier client, copie Markdown et export PDF téléchargeable.',
  },
  {
    title: 'Historique local des projets',
    desc: 'Sauvegarde automatique dans votre navigateur pour rouvrir et relire vos dossiers générés.',
  },
];

interface LandingPageProps {
  onEnterStudio: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnterStudio }) => {
  const [activeCase, setActiveCase] = React.useState<string | null>(null);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '80px 24px 100px' }}>
        {/* Grid background */}
        <div className="grid-texture" style={{ position: 'absolute', inset: 0, opacity: 0.6 }} />

        {/* Gradient orbs */}
        <div style={{
          position: 'absolute', top: '-20%', left: '60%',
          width: '600px', height: '600px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', left: '-10%',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,255,136,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: '900px', margin: '0 auto', position: 'relative', textAlign: 'center' }}>
          {/* Top badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}
          >
            <span className="tag tag-neon">
              <Zap size={10} />
              Moteur Créatif IA · Culture Urbaine · Démo Publique
            </span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(48px, 8vw, 96px)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              marginBottom: '24px',
            }}
          >
            QIVERA <span style={{ color: 'var(--neon)' }}>VERA</span>
            <br />
            <span style={{ fontSize: '0.6em', color: 'var(--text-secondary)' }}>Creative Engine</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              fontSize: 'clamp(16px, 2.5vw, 22px)',
              color: 'var(--text-secondary)',
              maxWidth: '640px',
              margin: '0 auto 16px',
              lineHeight: 1.5,
            }}
          >
            Génère un dossier créatif structuré pour artistes et marques urbaines — concept, offre stratégique, direction artistique et plan de contenu — en temps réel.
          </motion.p>

          {/* Value prop */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: 'var(--text-muted)',
              marginBottom: '48px',
            }}
          >
            Une base créative complète générée par IA, prête à être relue, ajustée et exportée en PDF.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <motion.button
              className="btn btn-primary btn-lg"
              onClick={onEnterStudio}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{ gap: '10px' }}
            >
              <Zap size={18} />
              Lancer le Studio Créatif
              <ArrowRight size={16} />
            </motion.button>

            <a
              href="#use-cases"
              className="btn btn-ghost btn-lg"
              style={{ gap: '10px' }}
            >
              <Code2 size={16} />
              Voir les Exemples
            </a>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            style={{
              display: 'flex',
              gap: '32px',
              justifyContent: 'center',
              marginTop: '64px',
              flexWrap: 'wrap',
            }}
          >
            {[
              { value: '4 étapes', label: 'Pipeline créatif complet' },
              { value: 'Temps réel', label: 'Génération en streaming' },
              { value: 'Export PDF', label: 'Dossier client prêt' },
              { value: 'Gemini 2.0', label: 'Powered by Google AI' },
            ].map(({ value, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--neon)' }}>
                  {value}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '2px' }}>
                  {label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 24px', background: 'var(--bg-deep)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="tag tag-accent" style={{ marginBottom: '12px', display: 'inline-flex' }}>
              Pipeline IA
            </span>
            <h2 style={{ fontSize: 'clamp(28px, 5vw, 42px)' }}>
              4 étapes, 1 dossier complet
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            {[
              { num: '01', title: 'Concept Créatif', desc: 'Le grand concept fondateur, l\'angle disruptif et les références culturelles.', color: '#7C3AED' },
              { num: '02', title: 'Offre Stratégique', desc: 'Proposition de valeur, positionnement, livrables, partenariats et risques.', color: 'var(--gold)' },
              { num: '03', title: 'Direction Artistique', desc: 'Palette, typographie, imagerie, motion et déclinaisons plateforme.', color: '#EC4899' },
              { num: '04', title: 'Plan de Contenu', desc: 'Phases de lancement, contenus, stratégie hype, influenceurs et indicateurs.', color: 'var(--neon)' },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card"
                style={{ padding: '20px' }}
              >
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: step.color,
                  marginBottom: '8px',
                  fontWeight: 700,
                }}>
                  {step.num}
                </div>
                <h3 style={{ fontSize: '15px', marginBottom: '8px', color: 'var(--text-primary)' }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What is available in the demo */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 5vw, 42px)', marginBottom: '12px' }}>
              Fonctionnalités de la Démo
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Testez directement le moteur créatif avec les outils disponibles aujourd'hui
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {AVAILABLE_FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="card"
                style={{ padding: '22px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--neon)', fontWeight: 700 }}>✓</span>
                  <h3 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>
                    {feature.title}
                  </h3>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases — HONESTLY LABELED */}
      <section id="use-cases" style={{ padding: '80px 24px', background: 'var(--bg-deep)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 5vw, 42px)', marginBottom: '12px' }}>
              Exemples de Génération
            </h2>
          </div>
          {/* Honest disclaimer */}
          <div style={{
            padding: '10px 16px',
            background: 'rgba(245, 158, 11, 0.06)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            borderRadius: '10px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
          }}>
            <span style={{ color: 'var(--gold)', fontSize: '14px', flexShrink: 0 }}>ℹ</span>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Ces exemples sont des <strong style={{ color: 'var(--text-secondary)' }}>scénarios simulés</strong> créés à titre illustratif pour QIVERA VERA Creative Engine. Les marques présentées sont fictives et aucun résultat chiffré n'est garanti. Ils montrent la structure éditoriale des sorties du moteur.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {USE_CASES.map((uc, i) => (
              <motion.div
                key={uc.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card"
                style={{
                  padding: '20px',
                  cursor: 'pointer',
                  border: activeCase === uc.id ? '1px solid rgba(0,255,136,0.3)' : undefined,
                }}
                onClick={() => setActiveCase(activeCase === uc.id ? null : uc.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span className="tag" style={{
                    background: 'rgba(245,158,11,0.1)',
                    color: 'var(--gold)',
                    border: '1px solid rgba(245,158,11,0.2)',
                    fontSize: '9px',
                  }}>
                    {uc.label}
                  </span>
                  <span className="tag tag-accent" style={{ fontSize: '9px' }}>{uc.style}</span>
                </div>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', marginBottom: '4px', color: 'var(--text-primary)' }}>
                  {uc.brand}
                </h3>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '12px' }}>
                  {uc.projectType} · {uc.scenario}
                </p>

                <AnimatePresence>
                  {activeCase === uc.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                        <p style={{ color: 'var(--neon)', fontWeight: 700, marginBottom: '6px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '10px' }}>
                          Concept simulé
                        </p>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                          {uc.concept}
                        </p>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                          Angle disruptif
                        </p>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                          {uc.angle}
                        </p>
                        <div style={{
                          padding: '8px 12px',
                          background: 'rgba(0,255,136,0.05)',
                          border: '1px solid rgba(0,255,136,0.15)',
                          borderRadius: '8px',
                          fontSize: '11px',
                          color: 'var(--neon)',
                          fontFamily: 'var(--font-mono)',
                          lineHeight: 1.5,
                        }}>
                          {uc.impact}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {activeCase !== uc.id && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    <span>Voir le scénario simulé</span>
                    <ArrowRight size={11} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo & Contact CTA */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{
              padding: '40px',
              background: 'var(--bg-card)',
              border: '1px solid rgba(0,255,136,0.2)',
              borderRadius: 'var(--radius-xl)',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top neon line */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'var(--neon)' }} />

            <span className="tag tag-neon" style={{ marginBottom: '20px', display: 'inline-flex' }}>
              Démo interactive · Sur demande
            </span>

            <h2 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: '12px', lineHeight: 1.1 }}>
              Testez le Studio<br />
              <span style={{ color: 'var(--neon)' }}>QIVERA VERA</span>
            </h2>

            <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '460px', margin: '0 auto 28px', lineHeight: 1.6 }}>
              Essayez le générateur créatif sur votre propre brief ou contactez-nous pour discuter d'un accompagnement adapté à votre projet.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                type="button"
                onClick={onEnterStudio}
                className="btn btn-primary btn-lg"
                style={{ display: 'inline-flex', width: '100%', justifyContent: 'center', gap: '10px' }}
              >
                <Zap size={16} />
                Ouvrir le Studio Créatif
              </button>

              <a
                href="mailto:shop@qiveravera.com?subject=Contact%20QIVERA%20VERA%20Creative%20Engine"
                className="btn btn-ghost btn-lg"
                style={{ display: 'inline-flex', width: '100%', justifyContent: 'center', gap: '10px' }}
              >
                <ExternalLink size={16} />
                Nous contacter — shop@qiveravera.com
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '32px 24px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        background: 'var(--bg-deep)',
      }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
          © 2026 QIVERA VERA Creative Engine · Tous droits réservés
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', gap: '20px' }}>
          <a href="mailto:shop@qiveravera.com" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            shop@qiveravera.com
          </a>
          <span style={{ color: 'var(--border)' }}>·</span>
          <span>Powered by Gemini 2.0 Flash</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
