import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CornerDownLeft, Eye, ShieldAlert, Cpu } from 'lucide-react';

interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  icon: React.ReactNode;
}

export const FaqPalette: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const faqs: FaqItem[] = [
    {
      id: 1,
      category: 'Model & Accuracy',
      question: 'How is the neural network trained and validated?',
      answer: 'RetinaSight is trained on over 150,000 expert-labeled fundus images across international registries. The model combines EfficientNet and custom feature fusion architectures, validated against gold-standard double-graded clinical panels.',
      icon: <Cpu className="w-4 h-4 text-brand-cyan" />,
    },
    {
      id: 2,
      category: 'Clinical Use',
      question: 'Does RetinaSight replace licensed ophthalmologists?',
      answer: 'No. RetinaSight is designed as a Clinical Decision Support System (CDSS) or "second opinion" assistant. It flags anomalies and generates visual explanations to speed up specialists workflows, not to replace clinical oversight.',
      icon: <ShieldAlert className="w-4 h-4 text-brand-warning" />,
    },
    {
      id: 3,
      category: 'Data & Privacy',
      question: 'How is patient data kept secure and HIPAA compliant?',
      answer: 'Our software implements strict local client-side execution parameters. Scans are preprocessed and analyzed on the local system RAM without upload caching, ensuring zero transmission of Protected Health Information (PHI).',
      icon: <ShieldAlert className="w-4 h-4 text-brand-success" />,
    },
    {
      id: 4,
      category: 'Integration',
      question: 'What types of fundus camera sensors are compatible?',
      answer: 'RetinaSight is sensor-agnostic. Our pre-processing pipeline automatically handles varying camera resolutions, crops the active macula/optic disk bounding sphere, and matches raw inputs to normalized neural weights.',
      icon: <Eye className="w-4 h-4 text-brand-blue" />,
    },
    {
      id: 5,
      category: 'Explainability',
      question: 'What is the utility of the Grad-CAM heatmap?',
      answer: 'Grad-CAM visualizes back-propagated weights to point out the localized microvascular hemorrhages or exudate clusters that triggered the DR stage diagnosis, solving the AI "black box" audit problem.',
      icon: <CornerDownLeft className="w-4 h-4 text-brand-purple" />,
    },
  ];

  // Filter FAQs based on query
  const filteredFaqs = useMemo(() => {
    return faqs.filter(
      (item) =>
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <section id="faq" className="py-24 px-6 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[800px] rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-3xl mx-auto relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-brand-textPrimary mb-4">
            System FAQs
          </h2>
          <p className="text-brand-textSecondary text-base">
            Explore technology compliance and operation metrics through our interactive command search window.
          </p>
        </div>

        {/* Command Palette Floating Window */}
        <div className="glass rounded-2xl border-white/10 bg-brand-secondaryBg/40 shadow-2xl overflow-hidden flex flex-col max-w-2xl mx-auto">
          
          {/* Search Header */}
          <div className="flex items-center px-4 py-4 border-b border-white/10 gap-3">
            <Search className="w-5 h-5 text-brand-textSecondary shrink-0" />
            <input
              type="text"
              placeholder="Search clinical topics (e.g. HIPAA, Grad-CAM, accuracy...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 outline-none text-brand-textPrimary placeholder-brand-textSecondary/60 w-full text-sm font-sans"
            />
            {/* Keyboard shortcut decoration */}
            <div className="hidden sm:flex items-center gap-1 shrink-0">
              <span className="font-mono text-[9px] bg-white/10 border border-white/10 text-brand-textSecondary px-1.5 py-0.5 rounded">
                Esc
              </span>
              <span className="font-mono text-[9px] text-brand-textSecondary">
                clear
              </span>
            </div>
          </div>

          {/* Palette Results List */}
          <div className="max-h-[380px] overflow-y-auto p-2.5 space-y-1">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => {
                const isOpen = expandedId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-xl transition-all duration-200 border ${
                      isOpen
                        ? 'bg-white/5 border-brand-blue/30 shadow-[0_0_15px_rgba(37,99,235,0.05)]'
                        : 'bg-transparent border-transparent hover:bg-white/[0.02] hover:border-white/5'
                    }`}
                  >
                    {/* Item Heading Trigger */}
                    <button
                      onClick={() => toggleExpand(faq.id)}
                      className="w-full flex items-center justify-between p-3.5 text-left gap-3 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/10 transition-colors ${
                          isOpen ? 'bg-brand-blue/15 border-brand-blue/30' : ''
                        }`}>
                          {faq.icon}
                        </div>
                        <div>
                          <span className="text-[9px] font-mono font-bold text-brand-cyan tracking-wider uppercase block mb-0.5">
                            {faq.category}
                          </span>
                          <span className="text-sm font-semibold text-brand-textPrimary leading-snug">
                            {faq.question}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isOpen ? (
                          <span className="font-mono text-[8px] bg-white/10 text-brand-textSecondary px-1 rounded uppercase">
                            Collapse
                          </span>
                        ) : (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="font-mono text-[8px] text-brand-textSecondary">Select</span>
                            <CornerDownLeft className="w-3 h-3 text-brand-textSecondary" />
                          </div>
                        )}
                      </div>
                    </button>

                    {/* Answer Block */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <div className="px-14 pb-4 pr-6 text-xs text-brand-textSecondary leading-relaxed border-t border-white/5 pt-3.5">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-brand-textSecondary text-xs">
                No matching clinical questions found. Try search query 'accuracy' or 'HIPAA'.
              </div>
            )}
          </div>

          {/* Palette Footer metadata */}
          <div className="px-4 py-2 bg-black/30 border-t border-white/5 flex justify-between items-center text-[9px] font-mono text-brand-textSecondary">
            <span>Found {filteredFaqs.length} results</span>
            <div className="flex gap-4">
              <span>↑↓ Navigate</span>
              <span>↵ Enter to select</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
