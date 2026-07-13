import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, BookOpen } from 'lucide-react';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  color: string;
}

export const CTASection: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [particles, setParticles] = useState<BurstParticle[]>([]);

  // Generate random burst particles on hover trigger
  const triggerBurst = () => {
    setIsHovered(true);
    const count = 10;
    const newParticles: BurstParticle[] = [];
    const colors = ['#06B6D4', '#2563EB', '#8B5CF6', '#10B981'];

    for (let i = 0; i < count; i++) {
      // Calculate random polar coordinates to shoot outwards
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 60 + 40; // distance to travel
      newParticles.push({
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    setParticles(newParticles);
  };

  const clearBurst = () => {
    setIsHovered(false);
    setParticles([]);
  };

  return (
    <section id="demo" className="py-32 px-6 relative overflow-hidden">
      {/* Background backing glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] max-w-[900px] rounded-full bg-brand-blue/10 blur-[150px] -z-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[700px] rounded-full bg-brand-purple/5 blur-[120px] -z-20 pointer-events-none" />

      <div className="w-full max-w-4xl mx-auto text-center relative z-10 glass p-8 sm:p-16 rounded-3xl border-brand-blue/20 bg-gradient-to-b from-brand-secondaryBg/40 to-transparent shadow-[0_30px_70px_rgba(37,99,235,0.06)]">
        
        {/* Decorative Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/30 text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase mb-6"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Instant Integration</span>
        </motion.div>

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="font-display text-3xl sm:text-5xl md:text-6xl font-bold leading-tight text-brand-textPrimary mb-6"
        >
          Bring Next-Gen{' '}
          <span className="bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple bg-clip-text text-transparent text-gradient-animate">
            Retina Diagnostics
          </span>{' '}
          to Your Clinic
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-base sm:text-lg text-brand-textSecondary max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Optimize client throughput, reduce screening costs, and eliminate diagnostic delays. Get started in minutes.
        </motion.p>

        {/* Primary Action Trigger Button with Magnetic Particles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto"
        >
          <div className="relative group w-full sm:w-auto">
            
            {/* Pulsing button glow */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-blue to-brand-cyan blur-md opacity-50 group-hover:opacity-100 group-hover:blur-lg transition-all duration-300 -z-10" />

            <button
              onMouseEnter={triggerBurst}
              onMouseLeave={clearBurst}
              className="relative w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 rounded-full overflow-visible bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-base font-semibold shadow-lg transition-transform duration-300 active:scale-95"
            >
              <span>Start Screening Demo</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />

              {/* Particle Burst Elements */}
              {isHovered &&
                particles.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 0.8 }}
                    animate={{ x: p.x, y: p.y, scale: [0.8, 1, 0], opacity: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="absolute w-2 h-2 rounded-full pointer-events-none"
                    style={{ backgroundColor: p.color, left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                  />
                ))}
            </button>
          </div>

          <a
            href="#tech"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-white/10 hover:border-brand-cyan/40 text-brand-textPrimary font-semibold transition-all hover:bg-white/5"
          >
            <BookOpen className="w-4 h-4" />
            <span>Developer SDK docs</span>
          </a>
        </motion.div>

        {/* Integration Stats */}
        <div className="grid grid-cols-3 gap-4 mt-16 pt-8 border-t border-white/5 max-w-lg mx-auto">
          <div>
            <span className="block font-mono text-xl sm:text-2xl font-bold text-brand-cyan">100%</span>
            <span className="text-[10px] text-brand-textSecondary uppercase font-semibold">Client-Side PHI</span>
          </div>
          <div>
            <span className="block font-mono text-xl sm:text-2xl font-bold text-brand-success">API</span>
            <span className="text-[10px] text-brand-textSecondary uppercase font-semibold">FastAPI Ready</span>
          </div>
          <div>
            <span className="block font-mono text-xl sm:text-2xl font-bold text-brand-purple">Docker</span>
            <span className="text-[10px] text-brand-textSecondary uppercase font-semibold">Deploy Standard</span>
          </div>
        </div>

      </div>
    </section>
  );
};
