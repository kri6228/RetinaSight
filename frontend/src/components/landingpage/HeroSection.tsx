import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Shield, Zap, ArrowRight, Activity, Cpu } from 'lucide-react';

export const HeroSection: React.FC = () => {
  // Animation presets
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', damping: 25, stiffness: 100 },
    },
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-32 pb-20 px-6 overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[900px] rounded-full bg-brand-blue/5 blur-[150px] -z-20 pointer-events-none" />

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center z-10">
        
        {/* Left Side: Content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border-brand-cyan/20 text-brand-cyan text-xs font-semibold uppercase tracking-wider mb-6 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
          >
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>FDA-Ready AI Diagnostic Assistant</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] text-brand-textPrimary mb-6"
          >
            AI-Powered{' '}
            <span className="bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple bg-clip-text text-transparent text-gradient-animate">
              Diabetic Retinopathy
            </span>{' '}
            Detection
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg text-brand-textSecondary max-w-xl mb-8 leading-relaxed"
          >
            RetinaSight is an advanced Clinical Decision Support System (CDSS). 
            Empowering ophthalmologists with state-of-the-art deep learning for early-stage 
            vascular lesion detection and automated screening workflows.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap gap-4 mb-10 w-full sm:w-auto"
          >
            <Link
              to="/authentication"
              className="relative flex items-center justify-center gap-2 px-8 py-3.5 rounded-full overflow-hidden group bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-blue bg-[length:200%_auto] text-white font-medium shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:shadow-[0_4px_30px_rgba(6,182,212,0.6)] hover:bg-[right_center] transition-all duration-500 w-full sm:w-auto text-center"
            >
              <span>Try Live Demo</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#features"
              className="px-8 py-3.5 rounded-full glass border-white/10 hover:border-brand-cyan/40 text-brand-textPrimary font-medium transition-all duration-300 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] w-full sm:w-auto text-center hover:bg-white/5"
            >
              Learn More
            </a>
          </motion.div>

          {/* Small Feature Badges */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap gap-x-6 gap-y-3 pt-6 border-t border-white/5 w-full"
          >
            <div className="flex items-center gap-2 text-brand-textSecondary text-sm font-medium">
              <Shield className="w-4.5 h-4.5 text-brand-cyan" />
              <span>Clinical Decision Support</span>
            </div>
            <div className="flex items-center gap-2 text-brand-textSecondary text-sm font-medium">
              <Zap className="w-4.5 h-4.5 text-brand-success" />
              <span>Fast Prediction (&lt;2s)</span>
            </div>
            <div className="flex items-center gap-2 text-brand-textSecondary text-sm font-medium">
              <Cpu className="w-4.5 h-4.5 text-brand-purple" />
              <span>Explainable AI (Grad-CAM)</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side: Retina Scanning Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 80, delay: 0.4 }}
          className="lg:col-span-5 flex justify-center items-center relative aspect-square w-full max-w-[450px] mx-auto"
        >
          {/* Glowing Radial backings */}
          <div className="absolute inset-0 rounded-full bg-brand-blue/10 blur-[50px] animate-pulse-slow pointer-events-none" />

          {/* Medical HUD SVG */}
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full drop-shadow-[0_0_25px_rgba(6,182,212,0.3)] z-10 overflow-visible"
          >
            {/* Outer Slow Rotating Dotted Circle */}
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="origin-center"
            >
              <circle
                cx="250"
                cy="250"
                r="220"
                fill="none"
                stroke="rgba(6, 182, 212, 0.2)"
                strokeWidth="1.5"
                strokeDasharray="4 8"
              />
            </motion.g>

            {/* Inner Fast Rotating Segmented HUD Ring */}
            <motion.g
              animate={{ rotate: -360 }}
              transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
              className="origin-center"
            >
              <circle
                cx="250"
                cy="250"
                r="190"
                fill="none"
                stroke="rgba(37, 99, 235, 0.4)"
                strokeWidth="2.5"
                strokeDasharray="40 15 8 15 120 20"
              />
            </motion.g>

            {/* Cyan HUD Tick Ring */}
            <motion.g
              animate={{ rotate: 180 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              className="origin-center"
            >
              <circle
                cx="250"
                cy="250"
                r="170"
                fill="none"
                stroke="rgba(6, 182, 212, 0.5)"
                strokeWidth="1"
                strokeDasharray="2 4"
              />
            </motion.g>

            {/* Fundus Retina Core */}
            <motion.g
              animate={{ rotate: 15 }}
              transition={{ duration: 12, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
              className="origin-center"
            >
              {/* Retina Base Circle */}
              <defs>
                <radialGradient id="retinaGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#7F1D1D" stopOpacity="0.95" /> {/* Dark red center */}
                  <stop offset="70%" stopColor="#450A0A" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1E0707" stopOpacity="1" />
                </radialGradient>
              </defs>
              <circle
                cx="250"
                cy="250"
                r="150"
                fill="url(#retinaGrad)"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="3"
              />

              {/* Optic Disc */}
              <circle
                cx="310"
                cy="230"
                r="22"
                fill="#FCD34D"
                className="opacity-75 blur-[3px]"
              />
              <circle
                cx="310"
                cy="230"
                r="16"
                fill="#EF4444"
                className="opacity-20 blur-[1px]"
              />

              {/* Major Blood Vessels */}
              <path
                d="M 310,230 Q 280,200 240,210 T 170,220"
                fill="none"
                stroke="#EF4444"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="opacity-70"
              />
              <path
                d="M 310,230 Q 270,260 220,270 T 160,310"
                fill="none"
                stroke="#EF4444"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="opacity-80"
              />
              <path
                d="M 310,230 Q 320,180 300,140 T 260,110"
                fill="none"
                stroke="#B91C1C"
                strokeWidth="2"
                strokeLinecap="round"
                className="opacity-60"
              />
              <path
                d="M 310,230 Q 340,270 360,320 T 400,350"
                fill="none"
                stroke="#991B1B"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="opacity-70"
              />

              {/* Minor Capillaries */}
              <path d="M 240,210 q -10,-15 -25,-10" fill="none" stroke="#EF4444" strokeWidth="1" className="opacity-50" />
              <path d="M 220,270 q -20,5 -30,-15" fill="none" stroke="#EF4444" strokeWidth="1.2" className="opacity-60" />
              <path d="M 170,220 q -15,10 -5,25" fill="none" stroke="#EF4444" strokeWidth="0.8" className="opacity-40" />
              <path d="M 300,140 q -10,-20 -30,-10" fill="none" stroke="#B91C1C" strokeWidth="0.9" className="opacity-50" />

              {/* Simulated Microaneurysms (Lesions) */}
              <circle cx="200" cy="180" r="3" fill="#EF4444" className="animate-pulse shadow-sm" />
              <circle cx="215" cy="185" r="2.5" fill="#EF4444" />
              <circle cx="260" cy="300" r="4" fill="#EF4444" className="animate-pulse" />
              
              {/* Hard Exudates (yellow speckles) */}
              <circle cx="170" cy="270" r="2" fill="#F59E0B" className="opacity-80" />
              <circle cx="178" cy="265" r="1.5" fill="#F59E0B" className="opacity-70" />
              <circle cx="182" cy="275" r="2.5" fill="#F59E0B" className="opacity-90" />
              
              {/* Soft Exudates (fuzzy yellow patch) */}
              <circle cx="280" cy="290" r="8" fill="#FEF08A" className="opacity-30 blur-[2px]" />
            </motion.g>

            {/* AI Diagnosis HUD Overlays - Bounding Boxes */}
            {/* Box 1: Microaneurysms */}
            <g className="translate-x-[20px] translate-y-[20px]">
              <rect
                x="165"
                y="150"
                width="60"
                height="50"
                fill="none"
                stroke="#06B6D4"
                strokeWidth="1.5"
                strokeDasharray="2 2"
                className="opacity-70"
              />
              <path d="M165,155 L165,150 L170,150" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
              <path d="M225,155 L225,150 L220,150" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
              <path d="M165,195 L165,200 L170,200" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
              <path d="M225,195 L225,200 L220,200" fill="none" stroke="#06B6D4" strokeWidth="2.5" />
              
              {/* Label */}
              <text x="165" y="142" fill="#06B6D4" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">
                MA Detected [94.8%]
              </text>
            </g>

            {/* Box 2: Hemorrhage */}
            <g className="translate-x-[-10px] translate-y-[15px]">
              <rect
                x="240"
                y="265"
                width="65"
                height="65"
                fill="none"
                stroke="#EF4444"
                strokeWidth="1.5"
                strokeDasharray="2 2"
                className="opacity-75"
              />
              <path d="M240,270 L240,265 L245,265" fill="none" stroke="#EF4444" strokeWidth="2.5" />
              <path d="M305,270 L305,265 L300,265" fill="none" stroke="#EF4444" strokeWidth="2.5" />
              <path d="M240,325 L240,330 L245,330" fill="none" stroke="#EF4444" strokeWidth="2.5" />
              <path d="M305,325 L305,330 L300,330" fill="none" stroke="#EF4444" strokeWidth="2.5" />
              
              {/* Label */}
              <text x="240" y="258" fill="#EF4444" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">
                HEM Detected [98.1%]
              </text>
            </g>

            {/* HUD Scan Line */}
            <motion.line
              x1="90"
              y1="100"
              x2="410"
              y2="100"
              stroke="#06B6D4"
              strokeWidth="2.5"
              className="drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] opacity-70 pointer-events-none"
              animate={{
                y: [0, 300, 0],
              }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Corner HUD Bracket Labels */}
            {/* Top-Left */}
            <path d="M 60,90 H 40 V 110" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <text x="40" y="80" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="JetBrains Mono">
              SYS_REF: RS-998
            </text>
            
            {/* Top-Right */}
            <path d="M 440,90 H 460 V 110" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <text x="410" y="80" fill="#06B6D4" fontSize="9" fontFamily="JetBrains Mono" className="animate-pulse">
              RESOLVING_HEATMAP...
            </text>

            {/* Bottom-Left */}
            <path d="M 60,410 H 40 V 390" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <text x="40" y="427" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="JetBrains Mono">
              ZOOM: 1.8X
            </text>

            {/* Bottom-Right */}
            <path d="M 440,410 H 460 V 390" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <text x="405" y="427" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="JetBrains Mono">
              FPS: 60.00 // DR_NET
            </text>
          </svg>
          
          {/* Floating UI HUD Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="absolute bottom-[-15px] right-[-10px] glass px-4 py-2.5 rounded-lg border-brand-cyan/20 shadow-lg text-left max-w-[200px] z-20"
          >
            <div className="text-[10px] font-mono text-brand-cyan tracking-wider uppercase font-semibold mb-1">
              Diagnosis Result
            </div>
            <div className="text-sm font-display font-bold text-brand-textPrimary">
              Proliferative DR
            </div>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-1.5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '91.8%' }}
                transition={{ duration: 1.2, delay: 1 }}
                className="bg-gradient-to-r from-brand-blue to-brand-cyan h-full rounded-full" 
              />
            </div>
            <div className="flex justify-between items-center mt-1 text-[9px] font-mono text-brand-textSecondary">
              <span>Confidence:</span>
              <span className="text-brand-success font-bold">91.8%</span>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
};
