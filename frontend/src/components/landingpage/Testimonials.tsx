import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Landmark } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  institution: string;
  quote: string;
  avatarColor: string; // Dynamic placeholder colors
  avatarLetter: string;
}

export const Testimonials: React.FC = () => {
  const testimonials: Testimonial[] = [
    {
      id: 0,
      name: 'Dr. Marcus Vance, MD',
      role: 'Chief of Ophthalmology',
      institution: 'Metro Health Diagnostics',
      quote: "RetinaSight's Grad-CAM heatmap localization has transformed my grading workflow. The neural network's visual explanations let us audit predictions in seconds.",
      avatarColor: 'from-blue-600 to-cyan-500',
      avatarLetter: 'MV',
    },
    {
      id: 1,
      name: 'Dr. Elena Rostova, PhD',
      role: 'Clinical Retina Researcher',
      institution: 'St. Jude Optima Foundation',
      quote: 'We compared the CNN architecture against 1,400 manual screenings. RetinaSight achieved 99.4% AUC sensitivity, flagging early microaneurysms that are easily overlooked.',
      avatarColor: 'from-purple-600 to-pink-500',
      avatarLetter: 'ER',
    },
    {
      id: 2,
      name: 'Dr. Sarah Jenkins, MD',
      role: 'Director of Community Vision',
      institution: 'CareFirst Outreach Group',
      quote: 'Deploying RetinaSight in our regional screening vans reduced specialist diagnostic delays by 72%. It provides critical decision support right at the point of care.',
      avatarColor: 'from-emerald-600 to-teal-500',
      avatarLetter: 'SJ',
    },
  ];

  const [activeIdx, setActiveIdx] = useState(0);

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Compute position indices relative to the active card
  const getCardPosition = (idx: number) => {
    const total = testimonials.length;
    const diff = (idx - activeIdx + total) % total;
    
    if (diff === 0) return 'center';
    if (diff === 1) return 'right';
    return 'left';
  };

  return (
    <section id="testimonials" className="py-24 px-6 relative overflow-hidden">
      {/* Glow backgrounds */}
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] max-w-[500px] rounded-full bg-brand-cyan/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-5xl mx-auto relative z-10 text-center">
        
        {/* Title */}
        <div className="max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-brand-textPrimary mb-4">
            Validated by Clinical Professionals
          </h2>
          <p className="text-brand-textSecondary text-base md:text-lg">
            Hear from ophthalmologists and medical researchers using our AI-driven clinical grading metrics.
          </p>
        </div>

        {/* Carousel Deck */}
        <div className="relative h-[400px] sm:h-[350px] flex items-center justify-center max-w-4xl mx-auto mb-8">
          
          {testimonials.map((test, idx) => {
            const position = getCardPosition(idx);

            const cardStyles = {
              center: {
                scale: 1,
                x: 0,
                zIndex: 3,
                opacity: 1,
                pointerEvents: 'auto' as const,
              },
              right: {
                scale: 0.85,
                x: '30%',
                zIndex: 2,
                opacity: 0.4,
                pointerEvents: 'none' as const,
              },
              left: {
                scale: 0.85,
                x: '-30%',
                zIndex: 2,
                opacity: 0.4,
                pointerEvents: 'none' as const,
              },
            };

            return (
              <motion.div
                key={test.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={cardStyles[position]}
                transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                className="absolute w-[85%] max-w-[540px] h-full sm:h-auto"
              >
                <div className={`h-full glass p-6 sm:p-8 rounded-3xl border-white/8 bg-gradient-to-b from-brand-secondaryBg/40 to-transparent flex flex-col justify-between shadow-[0_20px_50px_rgba(11,17,32,0.6)] ${
                  position === 'center' ? 'border-brand-blue/30 shadow-[0_20px_50px_rgba(37,99,235,0.1)]' : ''
                }`}>
                  <div>
                    {/* Quote mark and header */}
                    <div className="flex justify-between items-center mb-6">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${test.avatarColor} flex items-center justify-center text-white font-mono font-bold text-sm shadow-md`}>
                        {test.avatarLetter}
                      </div>
                      <Quote className="w-8 h-8 text-brand-cyan opacity-20" />
                    </div>

                    {/* Quote Text */}
                    <p className="text-brand-textPrimary text-sm sm:text-base leading-relaxed text-left italic mb-6">
                      "{test.quote}"
                    </p>
                  </div>

                  {/* Doctor Info */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-white/5 pt-4 text-left gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold text-brand-textPrimary">
                        {test.name}
                      </h4>
                      <p className="text-[10px] text-brand-textSecondary tracking-wider uppercase font-semibold">
                        {test.role}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-brand-cyan text-xs font-mono">
                      <Landmark className="w-3.5 h-3.5" />
                      <span>{test.institution}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Carousel Navigation Buttons */}
        <div className="flex justify-center items-center gap-6 mt-8">
          <button
            onClick={handlePrev}
            className="w-11 h-11 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-brand-cyan/40 text-brand-textSecondary hover:text-brand-textPrimary flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          {/* Dot indicators */}
          <div className="flex gap-2.5">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIdx(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  activeIdx === idx ? 'w-6 bg-brand-cyan' : 'bg-white/20'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="w-11 h-11 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-brand-cyan/40 text-brand-textSecondary hover:text-brand-textPrimary flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </section>
  );
};
