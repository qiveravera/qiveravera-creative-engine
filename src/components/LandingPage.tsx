import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ArrowRight, ExternalLink, Code2 } from 'lucide-react';

// Honest use cases — labeled as simulated scenarios
const USE_CASES = [
  {
    id: 'uc1',
    label: 'Scénario Simulé',
    brand: 'VAGUE STUDIO',
    projectType: 'Drop Streetwear',
    style: 'Luxe Sombre',
    scenario: 'Capsule 80 pièces, budget 8K€, deadline 3 semaines',
    concept: '« L\'OMBRE QUI PORTE » — Une collection autour du vide et du manque. Chaque pièce est volontairement incomplète : coutures apparentes, teintures délavées par sections. Le vide comme statement de luxe.',
    angle: 'Pré-vente via formulaire manuscrit uniquement. Zéro communication digitale pendant 48h post-annonce.',
    impact: 'Sold-out hypothétique estimé : <48h | ROI potentiel: ×3.2',
  },
  {
    id: 'uc2',
    label: 'Scénario Simulé',
    brand: 'NO_PLAN',
    projectType: 'Sortie Musicale',
    style: 'Futuriste',
    scenario: 'EP 6 titres, artiste émergent, budget 3K€',
    concept: '« SIGNAL PERDU » — L\'EP comme transmission d\'un monde parallèle. Artwork généré via fréquences audio, distribution par codes QR gravés sur vinyles fictifs distribués dans 5 villes.',
    angle: 'Chaque titre sort à une heure différente sur 6 jours. Pas d\'EP complet en écoute avant J+30.',
    impact: 'Streaming estimé potentiel : 80-150K sur 30 jours | TikTok viral likelihood: High',
  },
  {
    id: 'uc3',
    label: 'Exemple Conceptuel',
    brand: 'CHROME INSIGHTS',
    projectType: 'Lancement Marque',
    style: 'Street Brutaliste',
    scenario: 'Agence créative, repositionnement B2B vers B2B2C',
    concept: '« CHROME BRUT » — Identité basée sur l\'honnêteté radicale. Chaque brief client publié anonymement (avec accord). Les process internes montrés en temps réel sur un feed live.',
    angle: 'Anti-portfolio : montrer aussi les projets refusés et expliquer pourquoi. Transparence comme différenciation.',
    impact: 'Lead gen potentiel : +200% inbound | Taux de conversion estimé : ×2.5',
  },
];

interface LandingPageProps {
  onEnterStudio: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnterStudio }) => {
  const [activeCase, setActiveCase] = React.useState<string | null>(null);

  // Dynamic deadline: always end of next month
  const getDeadline = () => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    return nextMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).toUpperCase();
  };

  const getDaysLeft = () => {
    const now = new Date();
    const deadline = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    return Math.ceil((deadline.getTime() - now.getTime()) / 86400000);
  };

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
              Moteur Créatif IA · Culture Urbaine · 2026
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
              maxWidth: '600px',
              margin: '0 auto 16px',
              lineHeight: 1.5,
            }}
          >
            Génère un dossier créatif complet pour artistes et marques urbaines — concept, stratégie, direction artistique, plan de contenu — en 60 secondes.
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
            Ce que produit une agence créative en 2-3 semaines. Vous, en moins d'une minute.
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
              { value: '<60s', label: 'Temps de génération' },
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
              { num: '01', title: 'Concept Créatif', desc: 'Le grand concept fondateur. L\'angle disruptif. Les références culturelles.', color: '#7C3AED' },
              { num: '02', title: 'Offre Stratégique', desc: 'Positionnement, livrables, structure tarifaire, partenariats.', color: 'var(--gold)' },
              { num: '03', title: 'Direction Artistique', desc: 'Palette, typographie, imagerie, motion, déclinaisons plateforme.', color: '#EC4899' },
              { num: '04', title: 'Plan de Contenu', desc: 'Timeline, stratégie hype, influenceurs, KPIs, activation bonus.', color: 'var(--neon)' },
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

      {/* Pricing */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 5vw, 42px)', marginBottom: '12px' }}>
              Plans Tarifaires
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Choisissez la puissance adaptée à votre structure
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <PricingCard
              name="Starter"
              price="490"
              desc="Pour artistes et créateurs indépendants"
              features={[
                '1 campagne / mois',
                'Pipeline IA 4 étapes',
                'Export Markdown',
                'Support email',
              ]}
              cta="Démarrer"
              onClick={onEnterStudio}
            />
            <PricingCard
              name="Pro"
              price="990"
              desc="Pour labels et petites marques"
              features={[
                '3 campagnes / mois',
                'Creative DNA (mémoire marque)',
                'Mode Agence + Export PDF',
                'Historique des projets',
                'Predictive ROI Score',
              ]}
              cta="Choisir Pro"
              featured
              onClick={onEnterStudio}
            />
            <PricingCard
              name="Agency"
              price="2 490"
              desc="Pour agences et équipes créatives"
              features={[
                'Campagnes illimitées',
                'Génération omnicanal',
                'Marque blanche',
                'API accès',
                'Support prioritaire',
              ]}
              cta="Nous contacter"
              onClick={() => window.open('mailto:shop@qiveravera.com?subject=Offre Agency QIVERA VERA', '_blank')}
            />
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
              Ces exemples sont des <strong style={{ color: 'var(--text-secondary)' }}>scénarios simulés</strong> générés par QIVERA VERA Creative Engine à titre illustratif. Les marques et métriques sont fictives. Ils démontrent la structure et la qualité des outputs produits par le moteur.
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
                          Concept généré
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
                        }}>
                          {uc.impact}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {activeCase !== uc.id && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    <span>Voir le concept</span>
                    <ArrowRight size={11} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pilot Offer */}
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

            {/* Countdown badge */}
            <motion.div
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '99px',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: '#EF4444',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: '24px',
              }}
            >
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} />
              3 PLACES PILOTE · {getDaysLeft()} JOURS RESTANTS · FIN {getDeadline()}
            </motion.div>

            <h2 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: '12px', lineHeight: 1.1 }}>
              Offre Pilote<br />
              <span style={{ color: 'var(--neon)' }}>Fondateurs 2026</span>
            </h2>

            <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '440px', margin: '0 auto 28px', lineHeight: 1.6 }}>
              Rejoignez les premières marques et artistes à bénéficier de QIVERA VERA Creative Engine à tarif préférentiel de lancement.
            </p>

            <ul style={{ listStyle: 'none', padding: 0, marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' }}>
              {[
                '–30% sur votre premier projet complet',
                '3 tours de révision (au lieu de 2)',
                'Support prioritaire direct avec le fondateur',
                'Accès en avant-première aux nouvelles fonctionnalités',
                'Votre logo dans la section "Partenaires fondateurs"',
              ].map(item => (
                <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--neon)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                  {item}
                </li>
              ))}
            </ul>

            <a
              href="mailto:shop@qiveravera.com?subject=Candidature Offre Pilote QIVERA VERA 2026"
              className="btn btn-primary btn-lg"
              style={{ display: 'inline-flex', width: '100%', justifyContent: 'center', gap: '10px' }}
            >
              <ExternalLink size={16} />
              Postuler à l'Offre Pilote — shop@qiveravera.com
            </a>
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

// Pricing card sub-component
const PricingCard: React.FC<{
  name: string;
  price: string;
  desc: string;
  features: string[];
  cta: string;
  featured?: boolean;
  onClick: () => void;
}> = ({ name, price, desc, features, cta, featured, onClick }) => (
  <motion.div
    whileHover={{ y: -4 }}
    className="card"
    style={{
      padding: '24px',
      position: 'relative',
      border: featured ? '1px solid rgba(0,255,136,0.3)' : undefined,
      boxShadow: featured ? '0 0 40px rgba(0,255,136,0.08)' : undefined,
    }}
  >
    {featured && (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'var(--neon)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0' }} />
    )}
    {featured && (
      <div style={{
        position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)',
        background: 'var(--neon)', color: '#000',
        padding: '2px 12px', borderRadius: '99px',
        fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
        whiteSpace: 'nowrap',
      }}>
        Le plus populaire
      </div>
    )}
    <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>
      {name}
    </div>
    <div style={{ marginBottom: '8px' }}>
      <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, color: featured ? 'var(--neon)' : 'var(--text-primary)' }}>
        {price}€
      </span>
      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>/mois</span>
    </div>
    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.5 }}>{desc}</p>
    <ul style={{ listStyle: 'none', padding: 0, marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {features.map(f => (
        <li key={f} style={{ display: 'flex', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
          <span style={{ color: 'var(--neon)', fontWeight: 700, flexShrink: 0 }}>✓</span>
          {f}
        </li>
      ))}
    </ul>
    <button
      onClick={onClick}
      className={`btn ${featured ? 'btn-primary' : 'btn-ghost'}`}
      style={{ width: '100%', justifyContent: 'center' }}
    >
      {cta}
    </button>
  </motion.div>
);

export default LandingPage;
