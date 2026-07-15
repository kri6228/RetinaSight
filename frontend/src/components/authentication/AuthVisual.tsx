import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, Brain, Shield, ShieldAlert, Award } from 'lucide-react'
import logo from '../../assets/logo.png'
import retinaFundus from '../../assets/retina_fundus.png'

export default function AuthVisual() {
  const trustRows = [
    {
      icon: <Brain className="w-4 h-4 text-softCyan" />,
      title: 'AI-Driven Accuracy',
      desc: 'Advanced deep learning model trained for 5-level DR classification.'
    },
    {
      icon: <Eye className="w-4 h-4 text-softCyan" />,
      title: 'Explainable Results',
      desc: 'Grad-CAM heatmaps highlight areas influencing AI decisions.'
    },
    {
      icon: <Shield className="w-4 h-4 text-softCyan" />,
      title: 'Secure & Compliant',
      desc: 'Built with enterprise-grade security and privacy best practices.'
    }
  ]

  return (
    <div className="hidden lg:flex lg:col-span-6 bg-[#0a1c2e] text-warmWhite p-8 flex-col justify-between relative overflow-hidden select-none border-r border-white/5 h-full">
      
      {/* Background medical grid design & curved data lines */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="diag-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="24" y2="0" stroke="#FFFFFF" strokeWidth="0.5" />
              <line x1="0" y1="0" x2="0" y2="24" stroke="#FFFFFF" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#diag-grid)" />
          
          {/* Diagnostic dotted medical-data lines */}
          <path d="M-80,450 C180,380 250,550 480,420 C580,370 700,520 900,450" fill="none" stroke="#72B7C9" strokeWidth="1" strokeDasharray="3 6" />
          <path d="M120,520 C220,480 320,630 460,560" fill="none" stroke="#238B8E" strokeWidth="1.25" strokeDasharray="4 8" />
        </svg>
      </div>

      {/* Grid labels */}
      <div className="absolute top-2 left-3 text-[8px] text-white/20 font-mono">SYS_STATUS: ACTIVE</div>
      <div className="absolute top-2 right-3 text-[8px] text-white/20 font-mono">LATENCY: 12ms</div>

      {/* Top Header: Logo, tagline and Return Anchor */}
      <div className="flex items-center justify-between z-10 shrink-0">
        <div className="flex flex-col text-left">
          <Link to="/" className="flex items-center gap-2 text-white">
            <img
              src={logo}
              alt="RetinaSight Logo"
              className="w-8 h-8 object-contain shrink-0"
            />
            <span className="font-heading font-extrabold text-[15px] tracking-tight">
              Retina<span className="text-softCyan">Sight</span>
            </span>
          </Link>
          <span className="text-[7.5px] font-bold text-white/40 tracking-widest mt-1 uppercase font-mono pl-10">
            AI-Powered Retinal Intelligence
          </span>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-paleBlue/65 text-[11px] font-semibold hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to home</span>
        </Link>
      </div>

      {/* Center split grid: Text rows on left, Retinal scanner on right */}
      <div className="grid grid-cols-12 gap-4 items-center my-auto z-10 flex-1 py-4">
        
        {/* Left: Heading and Capabilities list */}
        <div className="col-span-7 flex flex-col text-left space-y-4 pr-2">
          
          <div className="flex">
            <span className="inline-flex items-center bg-white/5 border border-white/10 rounded px-2.5 py-0.5 text-[8.5px] text-softCyan uppercase tracking-widest font-mono">
              Clinical Portal
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-extrabold text-white leading-snug tracking-tight">
            Clinical intelligence for <span className="text-[#238B8E]">every</span> retinal screening.
          </h2>
          
          <p className="text-[12px] text-paleBlue/70 leading-relaxed">
            Review AI-assisted diabetic retinopathy classifications, inspect explainable visual attention maps, and manage patient screenings from one secure portal.
          </p>

          {/* Icon + text features stacked vertically */}
          <div className="space-y-3.5 pt-2">
            {trustRows.map((row, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-softCyan shrink-0 mt-0.5">
                  {row.icon}
                </div>
                <div className="text-left">
                  <h4 className="text-[12px] font-bold text-white tracking-wide">{row.title}</h4>
                  <p className="text-[10.5px] text-paleBlue/60 leading-normal">{row.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right: Realistic retinal/fundus image with concentric scanner rings */}
        <div className="col-span-5 flex items-center justify-center relative">
          <div className="relative w-56 h-56 flex items-center justify-center shrink-0">
            
            {/* SVG Scanner HUD rings */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 224 224">
              {/* Outer scanning ring with dashed gaps */}
              <circle cx="112" cy="112" r="102" fill="none" stroke="#72B7C9" strokeWidth="0.5" opacity="0.3" />
              <circle cx="112" cy="112" r="94" fill="none" stroke="#238B8E" strokeWidth="0.75" strokeDasharray="3 6" opacity="0.6" />
              
              {/* Intermediate rings */}
              <circle cx="112" cy="112" r="86" fill="none" stroke="#72B7C9" strokeWidth="0.5" opacity="0.2" />
              <circle cx="112" cy="112" r="76" fill="none" stroke="#238B8E" strokeWidth="0.5" strokeDasharray="10 30" opacity="0.4" />
              
              {/* Scanner ticks */}
              <path d="M112,4 L112,12 M112,212 L112,220 M4,112 L12,112 M212,112 L220,112" stroke="#72B7C9" strokeWidth="1" opacity="0.5" />
            </svg>

            {/* Main realistic fundus photo centerpiece */}
            <div className="w-[144px] h-[144px] rounded-full overflow-hidden border border-white/25 z-0 relative flex items-center justify-center bg-black">
              <img
                src={retinaFundus}
                alt="Retina Fundus Scan"
                className="w-full h-full object-cover scale-110"
              />
              
              {/* Target lines overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="w-16 h-16 border border-softCyan/30 rounded-full flex items-center justify-center">
                  <div className="w-6 h-6 border border-softCyan/40 rounded-full" />
                </div>
                <div className="absolute top-[48%] left-[28%] w-[12%] h-[12%] border border-warning rounded shrink-0" />
              </div>
            </div>

            {/* Scan Laser Line Indicator */}
            <div className="absolute left-8 right-8 h-[1px] bg-softCyan/50 top-[40%] animate-scan z-10" />

            {/* Floating HUD AI analysis dashboard panel */}
            <div className="absolute bottom-2 -left-6 bg-[#0d2238] border border-white/10 rounded-lg p-2.5 shadow-md text-left font-mono text-[9px] w-[148px] space-y-1 z-20">
              <div className="flex items-center gap-1.5 text-paleBlue/50 uppercase text-[7px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-softCyan animate-pulse" />
                AI Analysis
              </div>
              <div className="text-warning font-bold text-[10px]">Moderate DR</div>
              <div className="text-white text-[8.5px]">Confidence 96.8%</div>
              
              <div className="h-px bg-white/10 my-1" />
              
              <div className="flex items-center gap-1 text-paleBlue/70 text-[8px]">
                <Award className="w-3 h-3 text-softCyan shrink-0" />
                <span>5-Level Classification</span>
              </div>
              <div className="flex items-center gap-1 text-paleBlue/70 text-[8px]">
                <Eye className="w-3 h-3 text-softCyan shrink-0" />
                <span>Explainability Available</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Section: Shield disclaimer */}
      <div className="border-t border-white/10 pt-4 text-left z-10 shrink-0">
        <div className="flex items-start gap-2.5 max-w-lg">
          <div className="w-5 h-5 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-paleBlue/50 shrink-0 mt-0.5">
            <ShieldAlert className="w-3 h-3" />
          </div>
          <p className="text-[9.5px] text-paleBlue/50 leading-normal">
            Designed to support qualified healthcare professionals in clinical decision-making — not a substitute for professional medical judgment.
          </p>
        </div>
      </div>

    </div>
  )
}
