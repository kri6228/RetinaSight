import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import logoImg from '../../assets/logo.png';

export const RetinaScanHUD: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="hidden lg:flex lg:col-span-5 flex-col justify-center items-start text-left space-y-6 max-h-full overflow-hidden"
    >
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 group py-1">
        <div className="relative flex items-center h-9 transition-transform duration-300 group-hover:scale-105">
          <img src={logoImg} className="h-full w-auto object-contain drop-shadow-[0_0_6px_rgba(6,182,212,0.3)]" alt="RetinaSight Logo" />
        </div>
        <span className="font-display text-xl font-bold tracking-tight text-brand-textPrimary bg-gradient-to-r from-brand-textPrimary to-brand-textPrimary group-hover:from-brand-blue group-hover:to-brand-cyan bg-clip-text transition-all duration-300">
          Retina<span className="text-brand-cyan">Sight</span>
        </span>
      </Link>

      {/* Heading & Supporting Paragraph */}
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold leading-tight tracking-tight text-brand-textPrimary">
          Secure Access to{' '}
          <span className="bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple bg-clip-text text-transparent text-gradient-animate">
            AI-Powered
          </span>{' '}
          Retinal Intelligence
        </h1>
        <p className="text-brand-textSecondary text-xs md:text-sm leading-relaxed max-w-md font-normal">
          Access automated diabetic retinopathy classification, microaneurysm heatmaps, and secure patient data pipelines in a CDSS platform.
        </p>
      </div>

      {/* Animated SVG Retina HUD Scanning Interface (Enlarged) */}
      <div className="relative w-full max-w-[340px] aspect-square mx-auto lg:mx-0 flex items-center justify-center rounded-2xl bg-brand-secondaryBg/40 border border-brand-textSecondary/15 shadow-sm p-4 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-0 bg-radial-glow bg-brand-blue/5 opacity-40 pointer-events-none" />
        
        <svg viewBox="0 0 300 300" className="w-full h-full relative z-10">
          <defs>
            <filter id="hud-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="scanline-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0" />
              <stop offset="90%" stopColor="#06B6D4" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.6" />
            </linearGradient>
          </defs>

          <circle cx="150" cy="150" r="130" fill="none" stroke="#2563EB" strokeWidth="0.75" strokeDasharray="2,8" className="opacity-30" />

          <motion.circle 
            cx="150" cy="150" r="115" fill="none" stroke="#06B6D4" strokeWidth="1" strokeDasharray="30 140 60 30"
            className="opacity-50"
            animate={{ rotate: -360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '150px 150px' }}
          />

          <motion.circle 
            cx="150" cy="150" r="102" fill="none" stroke="#8B5CF6" strokeWidth="0.75" strokeDasharray="80 30 15 60"
            className="opacity-40"
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '150px 150px' }}
          />

          <circle cx="150" cy="150" r="75" fill="none" stroke="var(--grid-color)" strokeWidth="0.75" />
          <line x1="150" y1="50" x2="150" y2="250" stroke="var(--grid-color)" strokeWidth="0.75" strokeDasharray="3 3" />
          <line x1="50" y1="150" x2="250" y2="150" stroke="var(--grid-color)" strokeWidth="0.75" strokeDasharray="3 3" />

          <motion.path 
            d="M125,135 Q140,125 150,150 T175,165 M135,160 Q150,168 165,148 T180,135" 
            fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"
            className="opacity-60"
            filter="url(#hud-glow)"
            animate={{ opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />

          <circle cx="150" cy="150" r="18" fill="none" stroke="#06B6D4" strokeWidth="0.75" strokeDasharray="4 2" className="opacity-70" />
          <circle cx="150" cy="150" r="2" fill="#06B6D4" />

          <motion.circle cx="138" cy="130" r="3" fill="#10B981" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }} />
          <motion.circle cx="168" cy="142" r="3" fill="#EF4444" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.8, repeat: Infinity, delay: 0.6 }} />
          <motion.circle cx="145" cy="170" r="3" fill="#06B6D4" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.4, repeat: Infinity, delay: 0.8 }} />

          <path d="M80,95 L80,80 L95,80" fill="none" stroke="#06B6D4" strokeWidth="2" />
          <path d="M220,95 L220,80 L205,80" fill="none" stroke="#06B6D4" strokeWidth="2" />
          <path d="M80,205 L80,220 L95,220" fill="none" stroke="#06B6D4" strokeWidth="2" />
          <path d="M220,205 L220,220 L205,220" fill="none" stroke="#06B6D4" strokeWidth="2" />

          <text x="60" y="45" fill="#94A3B8" className="font-mono text-[7px] font-bold tracking-widest opacity-50">SYS_CDSS: OK</text>
          <text x="185" y="45" fill="#10B981" className="font-mono text-[7px] font-bold tracking-widest">SYS_LOCKED</text>

          <motion.rect 
            x="65" y="65" width="170" height="6" fill="url(#scanline-grad)"
            animate={{ y: [10, 160, 10] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </motion.div>
  );
};
