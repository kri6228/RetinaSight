import React from 'react';
import { motion } from 'framer-motion';
import { X, Check, HelpCircle, Activity } from 'lucide-react';

interface ComparisonRow {
  feature: string;
  traditional: {
    text: string;
    status: 'bad' | 'neutral';
  };
  ai: {
    text: string;
    status: 'good';
  };
}

export const Comparison: React.FC = () => {
  const comparisons: ComparisonRow[] = [
    {
      feature: 'Diagnosis Time',
      traditional: { text: '2 to 7 Business Days (ophthalmologist queue)', status: 'bad' },
      ai: { text: 'Real-time prediction under 1.8 seconds', status: 'good' },
    },
    {
      feature: 'Sensitivity Rate',
      traditional: { text: 'Manual grading ranges between 74% - 88%', status: 'bad' },
      ai: { text: '99.4% AUC clinical-grade sensitivity', status: 'good' },
    },
    {
      feature: 'Localization / Auditing',
      traditional: { text: 'Subjective comments, no specific vascular overlays', status: 'bad' },
      ai: { text: 'Grad-CAM highlight mapping for every prediction', status: 'good' },
    },
    {
      feature: 'Operational Efficiency',
      traditional: { text: 'Requires full specialist hours per grading sheet', status: 'bad' },
      ai: { text: 'Fully automated batching & local CSV/PDF logs', status: 'good' },
    },
    {
      feature: 'Clinical Scalability',
      traditional: { text: 'Limited by geographical ophthalmologist availability', status: 'neutral' },
      ai: { text: 'Deployable on any local PC or micro-clinic camera', status: 'good' },
    },
  ];

  return (
    <section className="py-24 px-6 relative bg-brand-navy/30">
      {/* Background soft glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[700px] rounded-full bg-brand-blue/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-5xl mx-auto">
        
        {/* Title */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-brand-textPrimary mb-4">
            Setting a New Clinical Baseline
          </h2>
          <p className="text-brand-textSecondary text-base md:text-lg">
            Compare traditional manual diagnostic pipelines against RetinaSight's autonomous deep learning assistance.
          </p>
        </div>

        {/* Comparison grid / cards */}
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-8 lg:gap-4 items-stretch relative">
          
          {/* Traditional Card (cols 1 to 5) */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 glass p-6 sm:p-8 rounded-2xl border-white/5 bg-gradient-to-br from-brand-secondaryBg/20 to-transparent flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 text-brand-danger text-xs font-mono font-bold tracking-wider uppercase mb-2">
                <span>Legacy Pipeline</span>
              </div>
              <h3 className="text-2xl font-bold font-display text-brand-textPrimary mb-8">
                Traditional Screening
              </h3>

              <div className="space-y-6">
                {comparisons.map((row, idx) => (
                  <div key={`trad-${idx}`} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                    <div className="text-xs font-display font-semibold text-brand-textSecondary mb-1">
                      {row.feature}
                    </div>
                    <div className="flex items-start gap-2.5 text-sm">
                      {row.traditional.status === 'bad' ? (
                        <X className="w-4.5 h-4.5 text-brand-danger shrink-0 mt-0.5" />
                      ) : (
                        <HelpCircle className="w-4.5 h-4.5 text-brand-textSecondary shrink-0 mt-0.5" />
                      )}
                      <span className="text-brand-textSecondary">{row.traditional.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-8 pt-4 border-t border-white/5 text-[10px] font-mono text-brand-textSecondary text-center">
              Requires specialist manual review for every image
            </div>
          </motion.div>

          {/* Vertical Glowing Divider (col 6) */}
          <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-center relative">
            <div className="w-[1px] h-full bg-gradient-to-b from-brand-blue via-brand-cyan to-brand-purple opacity-30 shadow-[0_0_10px_rgba(6,182,212,0.3)]" />
            <div className="absolute w-8 h-8 rounded-full bg-brand-navy border border-brand-cyan/40 flex items-center justify-center shadow-lg">
              <Activity className="w-4 h-4 text-brand-cyan animate-pulse" />
            </div>
          </div>

          {/* RetinaSight AI Card (cols 7 to 11) */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 glass p-6 sm:p-8 rounded-2xl border-brand-blue/20 bg-gradient-to-br from-brand-blue/10 to-transparent flex flex-col justify-between shadow-[0_0_30px_rgba(37,99,235,0.1)]"
          >
            <div>
              <div className="flex items-center gap-2 text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase mb-2">
                <span>Autonomous Support</span>
              </div>
              <h3 className="text-2xl font-bold font-display text-brand-textPrimary mb-8">
                RetinaSight AI
              </h3>

              <div className="space-y-6">
                {comparisons.map((row, idx) => (
                  <div key={`ai-${idx}`} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                    <div className="text-xs font-display font-semibold text-brand-cyan mb-1">
                      {row.feature}
                    </div>
                    <div className="flex items-start gap-2.5 text-sm">
                      <div className="w-5 h-5 rounded-full bg-brand-success/15 border border-brand-success/40 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5 text-brand-success" />
                      </div>
                      <span className="text-brand-textPrimary font-semibold">{row.ai.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 text-[10px] font-mono text-brand-cyan text-center">
              FDA-aligned clinical support neural architecture
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
};
