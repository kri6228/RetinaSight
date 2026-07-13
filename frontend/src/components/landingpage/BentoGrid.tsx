import React, { useState, useRef } from 'react';
import Tilt from 'react-parallax-tilt';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, FileText, Lock, Zap, Sliders, ToggleLeft, ToggleRight, Sparkles, Download, Check, ShieldCheck } from 'lucide-react';

// Reusable Spotlight Card wrapper
interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
}

const BentoCard: React.FC<BentoCardProps> = ({ children, className = '' }) => {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCoords({ x, y });
  };

  return (
    <Tilt
      tiltMaxAngleX={4}
      tiltMaxAngleY={4}
      perspective={1000}
      scale={1.01}
      transitionSpeed={1500}
      className={`h-full ${className}`}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className="relative h-full w-full rounded-2xl glass border-white/8 overflow-hidden bg-brand-secondaryBg/40 group p-6 transition-all duration-300 hover:border-brand-blue/30"
      >
        {/* Spotlight overlay */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100"
          style={{
            background: `radial-gradient(250px circle at ${coords.x}px ${coords.y}px, rgba(37, 99, 235, 0.08), transparent 80%)`,
          }}
        />
        {/* Spotlight border glow overlay */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100"
          style={{
            background: `radial-gradient(150px circle at ${coords.x}px ${coords.y}px, rgba(6, 182, 212, 0.15), transparent 80%)`,
            maskImage: 'linear-gradient(black, black) content-box, linear-gradient(black, black)',
            WebkitMaskImage: 'linear-gradient(black, black) content-box, linear-gradient(black, black)',
            maskComposite: 'exclude',
            WebkitMaskComposite: 'xor',
            padding: '1px',
          }}
        />
        
        {/* Card Content */}
        <div className="relative z-10 h-full flex flex-col">
          {children}
        </div>
      </div>
    </Tilt>
  );
};

export const BentoGrid: React.FC = () => {
  // Card-specific interactive states
  const [gradCamActive, setGradCamActive] = useState(true);
  const [imageSliderPos, setImageSliderPos] = useState(50); // percentage 0-100
  const sliderContainerRef = useRef<HTMLDivElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const offset = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (offset / rect.width) * 100));
    setImageSliderPos(percentage);
  };

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2000);
    }, 1500);
  };

  return (
    <section id="features" className="py-24 px-6 relative">
      <div className="absolute top-1/3 right-1/4 w-[60vw] h-[60vw] max-w-[700px] rounded-full bg-brand-cyan/5 blur-[130px] pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="max-w-3xl mb-16 text-left">
          <h2 className="text-3xl md:text-5xl font-bold font-display text-brand-textPrimary mb-4">
            Autonomous Diagnostic Intelligence
          </h2>
          <p className="text-brand-textSecondary text-base md:text-lg">
            RetinaSight wraps cutting-edge clinical tools inside a unified dashboard. Exploring vascular lesions, checking diagnostics, and generating export-ready reports.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[220px]">
          
          {/* Card 1: AI Prediction Output (Large, 7 cols / 2 rows) */}
          <div className="md:col-span-7 md:row-span-2">
            <BentoCard>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Neural Network Diagnostic</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold font-display text-brand-textPrimary">
                    Automated Stage Classification
                  </h3>
                </div>
                <span className="text-[10px] font-mono glass px-2 py-1 rounded text-brand-textSecondary">
                  ResNet + EfficientNet-B5
                </span>
              </div>
              
              <div className="flex-1 flex flex-col justify-between mt-4">
                <div className="space-y-3.5">
                  {[
                    { stage: 'No Diabetic Retinopathy (No DR)', conf: '1.2%', color: 'bg-brand-success' },
                    { stage: 'Mild Non-Proliferative DR', conf: '3.5%', color: 'bg-brand-warning' },
                    { stage: 'Moderate Non-Proliferative DR', conf: '8.4%', color: 'bg-brand-warning' },
                    { stage: 'Severe Non-Proliferative DR', conf: '86.9%', color: 'bg-brand-danger' },
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-brand-textSecondary">{item.stage}</span>
                        <span className="font-mono text-brand-textPrimary">{item.conf}</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: item.conf }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.2, ease: 'easeOut', delay: idx * 0.1 }}
                          className={`${item.color} h-full rounded-full`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-brand-textSecondary">
                  <span>Sensitivity: 98.4%</span>
                  <span>Specificity: 97.2%</span>
                  <span>Accuracy: 99.4%</span>
                </div>
              </div>
            </BentoCard>
          </div>

          {/* Card 2: Image Enhancement Slider (1 row, 5 cols) */}
          <div className="md:col-span-5 md:row-span-2">
            <BentoCard>
              <div className="mb-4">
                <div className="flex items-center gap-2 text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Preprocessing Pipeline</span>
                </div>
                <h3 className="text-lg md:text-xl font-bold font-display text-brand-textPrimary">
                  CLAHE Fundus Enhancement
                </h3>
                <p className="text-xs text-brand-textSecondary mt-1">
                  Drag the slider to compare raw fundus quality against adaptive contrast mapping.
                </p>
              </div>

              {/* Slider Image Container */}
              <div 
                ref={sliderContainerRef}
                onMouseMove={handleSliderMove}
                onTouchMove={handleSliderMove}
                className="flex-1 min-h-[180px] relative rounded-xl border border-white/10 overflow-hidden cursor-ew-resize bg-black/40"
              >
                {/* Background (Enhanced CLAHE) */}
                <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-amber-800 to-red-950 flex items-center justify-center">
                  {/* Stylized high contrast vessels */}
                  <svg className="w-4/5 h-4/5 text-amber-500 opacity-90 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.8" />
                    <circle cx="70" cy="40" r="6" fill="#FBBF24" />
                    <path d="M 70,40 Q 55,42 45,55 T 25,60" fill="none" stroke="#EF4444" strokeWidth="1.5" />
                    <path d="M 70,40 Q 60,65 40,75 T 20,80" fill="none" stroke="#EF4444" strokeWidth="2.2" />
                    <path d="M 70,40 Q 75,25 65,15" fill="none" stroke="#B91C1C" strokeWidth="1" />
                    {/* Lesions highlighted */}
                    <circle cx="35" cy="50" r="1.5" fill="#EF4444" className="animate-pulse" />
                    <circle cx="45" cy="65" r="1" fill="#EF4444" />
                    <circle cx="50" cy="72" r="1.5" fill="#EF4444" />
                    <circle cx="30" cy="62" r="2.5" fill="#FBBF24" />
                  </svg>
                  
                  {/* Label */}
                  <span className="absolute bottom-2 right-3 font-mono text-[9px] bg-brand-cyan/20 border border-brand-cyan/30 text-brand-cyan px-1.5 py-0.5 rounded backdrop-blur">
                    CLAHE ENHANCED
                  </span>
                </div>

                {/* Foreground Overlay (Raw blur image) */}
                <div 
                  className="absolute inset-0 h-full overflow-hidden transition-all pointer-events-none"
                  style={{ width: `${imageSliderPos}%` }}
                >
                  <div 
                    className="absolute inset-0 w-[350px] md:w-[450px] h-full bg-gradient-to-br from-amber-950 to-red-950 flex items-center justify-center filter blur-[1.5px]"
                    style={{ width: sliderContainerRef.current?.getBoundingClientRect().width }}
                  >
                    {/* Blurry low contrast vessels */}
                    <svg className="w-4/5 h-4/5 text-amber-800 opacity-60" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.5" />
                      <circle cx="70" cy="40" r="6" fill="#D97706" />
                      <path d="M 70,40 Q 55,42 45,55 T 25,60" fill="none" stroke="#7F1D1D" strokeWidth="1" />
                      <path d="M 70,40 Q 60,65 40,75 T 20,80" fill="none" stroke="#7F1D1D" strokeWidth="1.5" />
                    </svg>
                    
                    {/* Label */}
                    <span className="absolute bottom-2 left-3 font-mono text-[9px] bg-black/60 border border-white/5 text-brand-textSecondary px-1.5 py-0.5 rounded backdrop-blur">
                      RAW INPUT
                    </span>
                  </div>
                </div>

                {/* Slider bar and handle */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] pointer-events-none"
                  style={{ left: `${imageSliderPos}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-brand-blue flex items-center justify-center shadow-lg">
                    <Sliders className="w-3.5 h-3.5 text-brand-blue" />
                  </div>
                </div>
              </div>
            </BentoCard>
          </div>

          {/* Card 3: Grad-CAM Explainability (1 row, 5 cols) */}
          <div className="md:col-span-5 md:row-span-2">
            <BentoCard>
              <div className="flex justify-between items-center mb-3">
                <div>
                  <div className="flex items-center gap-2 text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase mb-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Explainable AI (XAI)</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-bold font-display text-brand-textPrimary">
                    Grad-CAM Localization
                  </h3>
                </div>
                
                {/* Switch Button */}
                <button 
                  onClick={() => setGradCamActive(!gradCamActive)}
                  className="text-brand-cyan hover:text-white transition-colors"
                >
                  {gradCamActive ? (
                    <ToggleRight className="w-9 h-9" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-brand-textSecondary" />
                  )}
                </button>
              </div>
              <p className="text-xs text-brand-textSecondary mb-4">
                Activates a thermal heatmap locating vascular anomalies. Translates weights into visual regions.
              </p>

              {/* Fundus Screen with dynamic Heatmap Overlay */}
              <div className="flex-1 bg-black/60 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-center">
                <svg className="w-1/2 h-1/2 text-red-950" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
                  <path d="M 50,50 Q 30,30 20,40" fill="none" stroke="#7F1D1D" strokeWidth="1.2" />
                  <path d="M 50,50 Q 40,70 30,80" fill="none" stroke="#7F1D1D" strokeWidth="1.5" />
                </svg>

                {/* Heatmap overlay */}
                <AnimatePresence>
                  {gradCamActive && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.65 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 bg-radial pointer-events-none"
                      style={{
                        background: 'radial-gradient(circle at 45% 45%, #EF4444 0%, #F59E0B 35%, #06B6D4 70%, transparent 100%)',
                      }}
                    />
                  )}
                </AnimatePresence>
                
                {/* HUD markings */}
                <div className="absolute inset-2 border border-brand-cyan/15 rounded-lg pointer-events-none flex items-end justify-between p-2">
                  <span className="font-mono text-[8px] text-brand-textSecondary">ATTN_MAP: ACTIVE</span>
                  <span className="font-mono text-[8px] text-brand-cyan">WEIGHT: 0.942</span>
                </div>
              </div>
            </BentoCard>
          </div>

          {/* Card 4: Clinical Reports & PDF Export (2 rows, 7 cols) */}
          <div className="md:col-span-7 md:row-span-2">
            <BentoCard>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase mb-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Clinical Workflow Integration</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold font-display text-brand-textPrimary">
                    Automated Reports Generation
                  </h3>
                </div>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] font-bold shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
                >
                  {isExporting ? (
                    <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
                  ) : exportSuccess ? (
                    <Check className="w-3.5 h-3.5 text-brand-success" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{isExporting ? 'EXPORTING...' : exportSuccess ? 'EXPORTED' : 'EXPORT PDF'}</span>
                </button>
              </div>

              {/* Sample PDF Report mockup */}
              <div className="flex-1 bg-white/5 rounded-xl border border-white/5 p-4 flex flex-col justify-between font-mono text-[10px]">
                <div className="space-y-2">
                  <div className="flex justify-between border-b border-white/10 pb-1.5 text-brand-textSecondary">
                    <span>PATIENT ID: #RS-7721</span>
                    <span>DATE: 2026-07-12</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div>
                      <span className="text-brand-textSecondary block">ACQUISITION:</span>
                      <span className="text-brand-textPrimary font-semibold">Canon CR-2 Retinal Camera</span>
                    </div>
                    <div>
                      <span className="text-brand-textSecondary block">DIAGNOSIS:</span>
                      <span className="text-brand-danger font-bold">Severe NPDR Stage III</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <span className="text-brand-textSecondary block">CLINICAL RECOMMENDATION:</span>
                    <span className="text-brand-textPrimary italic">Urgent referral to retina specialist for optical coherence tomography (OCT) mapping and focal photocoagulation evaluation.</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-4 pt-2 border-t border-white/10 text-brand-cyan">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Report verified with encrypted digital signature metadata.</span>
                </div>
              </div>
            </BentoCard>
          </div>

          {/* Card 5: HIPAA & Security (1 row, 4 cols) */}
          <div className="md:col-span-4 md:row-span-1">
            <BentoCard>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-brand-success/15 border border-brand-success/35 flex items-center justify-center text-brand-success">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-display text-brand-textPrimary">
                    HIPAA Compliance
                  </h3>
                  <p className="text-xs text-brand-textSecondary">
                    AES-256 local client data encryption.
                  </p>
                </div>
              </div>
              <p className="text-xs text-brand-textSecondary mt-3.5">
                No patient health information (PHI) is cached or processed on public servers. Safe clinical integrations.
              </p>
            </BentoCard>
          </div>

          {/* Card 6: Fast Processing (1 row, 4 cols) */}
          <div className="md:col-span-4 md:row-span-1">
            <BentoCard>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-brand-cyan/15 border border-brand-cyan/35 flex items-center justify-center text-brand-cyan">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-display text-brand-textPrimary">
                    Real-time Pipeline
                  </h3>
                  <p className="text-xs text-brand-textSecondary">
                    Optimized CUDA models.
                  </p>
                </div>
              </div>
              
              <div className="flex-1 flex flex-col justify-end mt-4">
                <div className="flex justify-between items-center text-[10px] font-mono text-brand-textSecondary mb-1.5">
                  <span>Preprocessing: 320ms</span>
                  <span>CNN Inference: 640ms</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-brand-cyan h-full rounded-full w-[85%]" />
                </div>
              </div>
            </BentoCard>
          </div>

          {/* Card 7: Model Precision metrics (1 row, 4 cols) */}
          <div className="md:col-span-4 md:row-span-1">
            <BentoCard>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-brand-purple/15 border border-brand-purple/35 flex items-center justify-center text-brand-purple">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-display text-brand-textPrimary">
                    Sensor Agnostic
                  </h3>
                  <p className="text-xs text-brand-textSecondary">
                    Universal camera compatibility.
                  </p>
                </div>
              </div>
              <p className="text-xs text-brand-textSecondary mt-3.5">
                Automatically formats, scales, and aligns macula and optic disk locations from any fundus setup.
              </p>
            </BentoCard>
          </div>

        </div>

      </div>
    </section>
  );
};
