import React from 'react';
import { motion } from 'framer-motion';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', animated = true }) => {
  const sizes = {
    sm: { text: '16px', sub: '8px', dot: 6 },
    md: { text: '22px', sub: '9px', dot: 8 },
    lg: { text: '32px', sub: '11px', dot: 11 },
  };

  const s = sizes[size];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      {/* Animated orb */}
      <motion.div
        style={{
          width: s.dot,
          height: s.dot,
          borderRadius: '50%',
          background: 'var(--neon)',
          boxShadow: '0 0 10px var(--neon-glow)',
          flexShrink: 0,
        }}
        animate={animated ? {
          boxShadow: [
            '0 0 8px rgba(0,255,136,0.4)',
            '0 0 20px rgba(0,255,136,0.7)',
            '0 0 8px rgba(0,255,136,0.4)',
          ],
        } : undefined}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Wordmark */}
      <div>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: s.text,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}>
          QIVERA <span style={{ color: 'var(--neon)' }}>VERA</span>
        </div>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: s.sub,
          color: 'var(--text-muted)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          lineHeight: 1.4,
        }}>
          Creative Engine
        </div>
      </div>
    </div>
  );
};

export default Logo;
