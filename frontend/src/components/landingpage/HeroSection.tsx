import { Activity, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HeroSection() {
  return (
    <section className="relative pt-20 pb-20 md:pt-28 md:pb-28 bg-paleBlue/40 overflow-hidden" id="hero">
      {/* Background Retinal Lines Vector Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M -100 200 C 100 150, 200 400, 450 300 C 600 220, 800 450, 1100 350 C 1300 280, 1400 500, 1600 400"
            fill="none"
            stroke="#2878A5"
            strokeWidth="1.5"
          />
          <path
            d="M 100 600 C 300 500, 400 700, 700 600 C 900 520, 1100 750, 1300 650"
            fill="none"
            stroke="#238B8E"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle cx="450" cy="300" r="180" fill="none" stroke="#72B7C9" strokeWidth="0.5" strokeDasharray="5 15" />
          <circle cx="450" cy="300" r="300" fill="none" stroke="#72B7C9" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Side: Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-medicalBlue/10 border border-medicalBlue/20 text-medicalBlue text-[12px] font-semibold tracking-wider uppercase mb-6">
              <Activity className="w-3.5 h-3.5" />
              AI-Assisted Retinal Screening
            </span>
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-primaryNavy leading-tight tracking-tight mb-6">
              See diabetic retinopathy earlier. <br />
              <span className="text-mutedTeal">Understand every AI-assisted result.</span>
            </h1>
            
            <p className="text-[16px] md:text-[17px] text-secondaryText leading-relaxed mb-8 max-w-xl">
              RetinaSight helps clinical teams manage retinal screening workflows, analyze fundus images, classify diabetic retinopathy severity, and inspect AI-assisted visual explanations with clinical grade transparency.
            </p>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-8">
              <Link
                to="/authentication?mode=login"
                className="bg-medicalBlue hover:bg-primaryNavy text-white font-semibold text-center px-8 py-3.5 rounded-lg shadow-sm transition-all duration-200"
              >
                Start Screening
              </Link>
              <a
                href="#workflow"
                className="border border-clinicalBorder bg-warmWhite hover:bg-lightClinicalBlue text-primaryNavy font-semibold text-center px-8 py-3.5 rounded-lg shadow-sm transition-all duration-200"
              >
                Explore the Platform
              </a>
            </div>
            
            <div className="flex items-start gap-2.5 max-w-md border-t border-clinicalBorder/60 pt-6">
              <ShieldAlert className="w-5 h-5 text-secondaryText/80 shrink-0 mt-0.5" />
              <p className="text-[12px] text-secondaryText leading-normal">
                Designed to support clinical decision-making — not replace professional medical judgment.
              </p>
            </div>
          </div>
          
          {/* Right Side: Retina Analysis Interface */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[480px] bg-warmWhite border border-clinicalBorder rounded-2xl p-4 shadow-md">
              {/* Inner Scan View Frame */}
              <div className="relative aspect-square w-full rounded-xl bg-deepNavy overflow-hidden border border-clinicalBorder flex items-center justify-center">
                
                {/* Simulated Fundus Scan Image */}
                <div className="relative w-[85%] h-[85%] rounded-full bg-[#1F100A] border-4 border-white/5 flex items-center justify-center overflow-hidden">
                  {/* Styled Retinal Blood Vessels (clinical styling) */}
                  <svg className="w-full h-full absolute inset-0 opacity-80" viewBox="0 0 200 200">
                    {/* Optic Disc */}
                    <circle cx="150" cy="100" r="16" fill="#F4CB90" opacity="0.6" className="filter blur-[1px]" />
                    
                    {/* Blood Vessel Paths */}
                    <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke="#a7432f" strokeWidth="2.5" opacity="0.85" />
                    <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke="#a7432f" strokeWidth="2" opacity="0.85" />
                    <path d="M115,130 Q120,160 110,180" fill="none" stroke="#a7432f" strokeWidth="1.5" opacity="0.75" />
                    <path d="M150,100 Q145,70 130,50 T95,30" fill="none" stroke="#a7432f" strokeWidth="2" opacity="0.85" />
                    <path d="M100,70 Q95,50 85,35" fill="none" stroke="#a7432f" strokeWidth="1.5" opacity="0.75" />
                    
                    {/* Tiny Lesions / Microaneurysms Indicators (Visual cues) */}
                    <circle cx="80" cy="80" r="2" fill="#B75454" className="animate-pulse" />
                    <circle cx="95" cy="110" r="2.5" fill="#B75454" />
                    <circle cx="70" cy="120" r="2" fill="#B75454" />
                    
                    {/* Crosshair / Scan Target overlay */}
                    <circle cx="90" cy="105" r="24" fill="none" stroke="#72B7C9" strokeWidth="1" strokeDasharray="3 3" />
                    <path d="M90,75 L90,135 M60,105 L120,105" fill="none" stroke="#72B7C9" strokeWidth="0.5" opacity="0.5" />
                  </svg>
                  
                  {/* AI attention region highlighted box */}
                  <div className="absolute top-[35%] left-[28%] w-[26%] h-[26%] border-2 border-[#C58A3B] rounded-lg">
                    <span className="absolute -top-5 left-0 bg-[#C58A3B] text-[8px] font-bold text-white px-1 py-0.5 rounded">
                      Model Attention
                    </span>
                  </div>
                  
                  {/* Rotating Analysis Marker */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[90%] h-[90%] border border-[#72B7C9]/20 rounded-full animate-spin-slow" style={{ borderStyle: 'dashed' }} />
                  </div>

                  {/* Scan Laser Line Overlay */}
                  <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-softCyan to-transparent opacity-80 animate-scan" style={{ top: 0 }} />
                </div>

                {/* Floating Scanner Metrics */}
                <div className="absolute top-4 left-4 bg-deepNavy/85 backdrop-blur-sm border border-white/10 rounded px-2.5 py-1 text-[10px] text-white/80 font-mono">
                  REF_SCAN_NO: 84092_DR
                </div>
                
                <div className="absolute bottom-4 right-4 bg-deepNavy/85 backdrop-blur-sm border border-white/10 rounded px-2.5 py-1 text-[10px] text-white/80 font-mono flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  ANALYSIS RUNNING
                </div>
              </div>

              {/* Dynamic Classification Results Panel */}
              <div className="mt-4 border border-clinicalBorder bg-lightClinicalBlue rounded-xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-warning" />
                    <span className="text-[12px] font-bold uppercase text-primaryNavy tracking-wide">Severity Level</span>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-[#C58A3B]/10 text-warning text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-warning/20">
                    Moderate DR
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-clinicalBorder/60 pt-3 text-[13px]">
                  <div>
                    <span className="text-secondaryText block text-[11px]">Confidence Rate</span>
                    <strong className="text-primaryNavy text-[15px] font-bold">96.8%</strong>
                  </div>
                  <div>
                    <span className="text-secondaryText block text-[11px]">Explainability</span>
                    <span className="text-success flex items-center gap-1 text-[12px] font-semibold mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Grad-CAM Available
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-clinicalBorder/60 flex items-center justify-between text-[11px] text-secondaryText">
                  <span className="flex items-center gap-1 text-success">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    AI Diagnostics Completed
                  </span>
                  <span>v1.4.2-clinical</span>
                </div>
              </div>
              
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
