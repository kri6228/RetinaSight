import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Cpu, Database, Compass, CheckCircle2, ShieldAlert } from 'lucide-react';

interface StatItem {
  label: string;
  value: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
  angle: number; // in degrees for circular layout
}

export const OrbitStats: React.FC = () => {
  const stats: StatItem[] = [
    {
      label: 'Model Accuracy',
      value: '99.4%',
      desc: 'AUC Sensitivity',
      icon: <CheckCircle2 className="w-5 h-5 text-brand-cyan" />,
      color: 'from-brand-cyan/20 to-brand-blue/5',
      angle: 0,
    },
    {
      label: 'Training Dataset',
      value: '150K+',
      desc: 'Expert-labeled fundus',
      icon: <Database className="w-5 h-5 text-brand-purple" />,
      color: 'from-brand-purple/20 to-brand-blue/5',
      angle: 72,
    },
    {
      label: 'Inference Speed',
      value: '<1.8s',
      desc: 'Real-time diagnosis',
      icon: <Cpu className="w-5 h-5 text-brand-success" />,
      color: 'from-brand-success/20 to-brand-blue/5',
      angle: 144,
    },
    {
      label: 'Explainability',
      value: 'Grad-CAM',
      desc: 'Pathology localization',
      icon: <Compass className="w-5 h-5 text-brand-cyan" />,
      color: 'from-brand-cyan/20 to-brand-purple/5',
      angle: 216,
    },
    {
      label: 'Precision Rate',
      value: '98.7%',
      desc: 'Minimizing false positives',
      icon: <ShieldAlert className="w-5 h-5 text-brand-danger" />,
      color: 'from-brand-danger/20 to-brand-blue/5',
      angle: 288,
    },
  ];

  // Circle radius configurations
  const radius = 210; // distance from center

  return (
    <section className="relative py-24 px-6 overflow-hidden bg-brand-navy/30">
      {/* Background soft glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[800px] rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto text-center relative z-10">
        
        {/* Title */}
        <div className="max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-brand-textPrimary mb-4">
            Validated by Clinical Standards
          </h2>
          <p className="text-brand-textSecondary text-base md:text-lg">
            RetinaSight runs on advanced neural architectures trained on verified clinical datasets, delivering robust support metrics.
          </p>
        </div>

        {/* Orbit Visualization for Large Screens (md+) */}
        <div className="hidden md:flex justify-center items-center h-[520px] relative">
          
          {/* Rotating Container */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
            className="w-full h-full absolute inset-0 flex items-center justify-center"
          >
            {/* SVG Connecting Lines */}
            <svg className="absolute w-full h-full top-0 left-0 pointer-events-none overflow-visible">
              <defs>
                <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              
              {/* Outer orbit circle line */}
              <circle
                cx="50%"
                cy="50%"
                r={radius}
                fill="none"
                stroke="rgba(255, 255, 255, 0.04)"
                strokeWidth="1.5"
                strokeDasharray="5 10"
              />

              {stats.map((stat, i) => {
                const rad = (stat.angle * Math.PI) / 180;
                // Calculate position relative to center (50% x 50%)
                // We'll draw lines from center of SVG to the coordinates
                return (
                  <line
                    key={`line-${i}`}
                    x1="50%"
                    y1="50%"
                    x2={`calc(50% + ${radius * Math.cos(rad)}px)`}
                    y2={`calc(50% + ${radius * Math.sin(rad)}px)`}
                    stroke="url(#glowGrad)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    className="opacity-70"
                  />
                );
              })}
            </svg>

            {/* Orbiting Cards */}
            {stats.map((stat, i) => {
              const rad = (stat.angle * Math.PI) / 180;
              const tx = radius * Math.cos(rad);
              const ty = radius * Math.sin(rad);

              return (
                <div
                  key={`stat-card-${i}`}
                  style={{
                    position: 'absolute',
                    transform: `translate(${tx}px, ${ty}px)`,
                  }}
                >
                  {/* Opposite rotation to keep text vertical */}
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
                    className={`w-[190px] glass p-4 rounded-xl border border-white/8 hover:border-brand-cyan/30 bg-gradient-to-br ${stat.color} shadow-lg hover:shadow-[0_0_20px_rgba(6,182,212,0.1)] transition-all duration-300 flex flex-col items-center text-center`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                      {stat.icon}
                    </div>
                    <div className="font-mono text-2xl font-bold text-brand-textPrimary tracking-tight">
                      {stat.value}
                    </div>
                    <div className="font-display text-xs font-semibold text-brand-textPrimary mt-1">
                      {stat.label}
                    </div>
                    <div className="text-[10px] text-brand-textSecondary mt-1">
                      {stat.desc}
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>

          {/* Central AI Brain Hub */}
          <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center border border-white/20 shadow-[0_0_40px_rgba(37,99,235,0.4)]">
            <motion.div
              animate={{
                scale: [1, 1.08, 1],
                opacity: [0.8, 1, 0.8],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-blue to-brand-purple blur-md -z-10"
            />
            <Brain className="w-10 h-10 text-white" />
            
            {/* Pulsing orbital rings right around the brain */}
            <div className="absolute inset-[-10px] rounded-full border border-brand-cyan/20 animate-ping opacity-25" style={{ animationDuration: '3s' }} />
          </div>

        </div>

        {/* Grid Fallback for Mobile Devices (<md) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
          {stats.map((stat, i) => (
            <div
              key={`mobile-stat-${i}`}
              className={`glass p-5 rounded-xl border border-white/8 bg-gradient-to-br ${stat.color} flex items-center gap-4 text-left`}
            >
              <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-brand-textPrimary tracking-tight">
                  {stat.value}
                </div>
                <div className="font-display text-sm font-semibold text-brand-textPrimary">
                  {stat.label}
                </div>
                <div className="text-xs text-brand-textSecondary mt-0.5">
                  {stat.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
