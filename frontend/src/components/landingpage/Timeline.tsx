import React from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Aperture, Cpu, Compass, Activity, FileCheck2 } from 'lucide-react';

interface Step {
  num: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
}

export const Timeline: React.FC = () => {
  const steps: Step[] = [
    {
      num: '01',
      title: 'Fundus Image Upload',
      desc: 'Clinicians upload high-resolution retinal fundus scans directly via DICOM interface or browser drag-and-drop.',
      icon: <UploadCloud className="w-6 h-6 text-brand-blue" />,
      color: 'from-brand-blue/20 to-transparent',
    },
    {
      num: '02',
      title: 'Automated Preprocessing',
      desc: 'The pipeline crops the macula/optic disc region, resizes aspect ratios, and applies CLAHE contrast filtering.',
      icon: <Aperture className="w-6 h-6 text-brand-cyan" />,
      color: 'from-brand-cyan/20 to-transparent',
    },
    {
      num: '03',
      title: 'Deep Learning Analysis',
      desc: 'Dual CNN structures parse structural microaneurysms, hemorrhages, and vascular anomalies in milliseconds.',
      icon: <Cpu className="w-6 h-6 text-brand-purple" />,
      color: 'from-brand-purple/20 to-transparent',
    },
    {
      num: '04',
      title: 'Grad-CAM Generation',
      desc: 'Heatmaps highlight exactly where the model detects pathologies, creating a fully auditable decision path.',
      icon: <Compass className="w-6 h-6 text-brand-cyan" />,
      color: 'from-brand-cyan/20 to-transparent',
    },
    {
      num: '05',
      title: 'Severity Prediction',
      desc: 'The model resolves the classification output into five clinical stages of Diabetic Retinopathy.',
      icon: <Activity className="w-6 h-6 text-brand-success" />,
      color: 'from-brand-success/20 to-transparent',
    },
    {
      num: '06',
      title: 'Clinical Decision Report',
      desc: 'Ophthalmologists review findings, sign off on recommendations, and export a certified PDF summary.',
      icon: <FileCheck2 className="w-6 h-6 text-brand-blue" />,
      color: 'from-brand-blue/20 to-transparent',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 px-6 relative bg-brand-navy/20 overflow-hidden">
      {/* Background purple glow */}
      <div className="absolute top-1/2 left-0 w-[50vw] h-[50vw] max-w-[500px] rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto">
        
        {/* Title */}
        <div className="max-w-2xl text-left mb-16">
          <h2 className="text-3xl md:text-5xl font-bold font-display text-brand-textPrimary mb-4">
            The Screening Pipeline
          </h2>
          <p className="text-brand-textSecondary text-base md:text-lg">
            Understand how RetinaSight processes retinal images from raw sensor acquisition to clinical decision support in under 2 seconds.
          </p>
        </div>

        {/* Horizontal Timeline Container */}
        <div className="relative pt-8 pb-4">
          
          {/* Horizontal Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-[88px] left-[50px] right-[50px] h-[2px] bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple opacity-30 shadow-[0_0_10px_rgba(6,182,212,0.5)]" />

          {/* Cards Flex Row */}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-6 overflow-x-visible">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: idx * 0.1, type: 'spring', damping: 20 }}
                className="flex-1 min-w-[280px] relative group"
              >
                {/* Connector dot */}
                <div className="hidden lg:flex absolute top-[44px] left-[32px] w-6 h-6 rounded-full bg-brand-navy border-2 border-brand-cyan/40 items-center justify-center z-20 group-hover:border-brand-cyan transition-all duration-300">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand-cyan group-hover:scale-125 transition-transform" />
                </div>

                {/* Milestone Card */}
                <div className="lg:mt-16 glass p-6 rounded-2xl border-white/8 hover:border-brand-blue/30 bg-gradient-to-b from-brand-secondaryBg/30 to-transparent group-hover:shadow-[0_10px_30px_rgba(37,99,235,0.08)] transition-all duration-300 h-full flex flex-col justify-between">
                  <div>
                    {/* Header: icon and number */}
                    <div className="flex justify-between items-center mb-6">
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-brand-blue/10 transition-colors">
                        {step.icon}
                      </div>
                      <span className="font-mono text-2xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent opacity-40 group-hover:opacity-100 transition-opacity">
                        {step.num}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-brand-textPrimary mb-3 group-hover:text-brand-cyan transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-xs text-brand-textSecondary leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
