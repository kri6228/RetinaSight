import { useState } from 'react'
import {
  UploadCloud,
  Cpu,
  Eye,
  CheckCircle2,
  FileCheck2,
  ChevronRight
} from 'lucide-react'

export default function DiagnosticJourney() {
  const [activeStep, setActiveStep] = useState(0)

  const steps = [
    {
      num: '01',
      title: 'Upload',
      label: 'Fundus Ingestion',
      description: 'The raw digital fundus image enters the HIPAA-compliant platform.',
      icon: <UploadCloud className="w-5 h-5" />,
      color: 'bg-medicalBlue/10 text-medicalBlue border-medicalBlue/30'
    },
    {
      num: '02',
      title: 'Prepare',
      label: 'Image Standardization',
      description: 'The retinal scan undergoes standardized preprocessing (Bell crop, CLAHE contrast scaling).',
      icon: <Cpu className="w-5 h-5" />,
      color: 'bg-mutedTeal/10 text-mutedTeal border-mutedTeal/30'
    },
    {
      num: '03',
      title: 'Analyze',
      label: 'Neural Evaluation',
      description: 'Our convolutional neural network evaluates microscopic diabetic retinopathy lesions.',
      icon: <Eye className="w-5 h-5" />,
      color: 'bg-softCyan/10 text-softCyan border-softCyan/30'
    },
    {
      num: '04',
      title: 'Understand',
      label: 'Explainable AI',
      description: 'Severity classification (5 classes) is mapped alongside confidences and Grad-CAM layers.',
      icon: <CheckCircle2 className="w-5 h-5" />,
      color: 'bg-[#C58A3B]/10 text-[#C58A3B] border-[#C58A3B]/30'
    },
    {
      num: '05',
      title: 'Review',
      label: 'Clinician Verification',
      description: 'The attending clinician reviews and logs the prediction within the patient profile history.',
      icon: <FileCheck2 className="w-5 h-5" />,
      color: 'bg-success/10 text-success border-success/30'
    }
  ]

  // Render the central retina visualization based on the selected step
  const renderVisualState = () => {
    switch (activeStep) {
      case 0:
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#150905]">
            <circle cx="100" cy="100" r="85" className="fill-[#5C2719] opacity-70 filter blur-sm" />
            {/* Raw slightly blurry retina */}
            <svg className="w-64 h-64 opacity-50 filter blur-[1px]" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="80" fill="#9c3f2b" />
              <circle cx="150" cy="100" r="16" fill="#F4CB90" opacity="0.4" />
              <path d="M150,100 Q130,95 100,80 T50,85" fill="none" stroke="#702213" strokeWidth="2" />
              <path d="M150,100 Q120,120 80,130" fill="none" stroke="#702213" strokeWidth="1.5" />
            </svg>
            <div className="absolute bottom-4 bg-black/60 px-3 py-1 rounded text-[11px] text-white/90 font-mono border border-white/10">
              RAW_INGEST_SCAN.png
            </div>
          </div>
        )
      case 1:
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#0d0502]">
            {/* Bell Cropped & High Contrast CLAHE Preprocessing */}
            <div className="w-64 h-64 rounded-full border-4 border-medicalBlue/40 overflow-hidden relative flex items-center justify-center bg-black">
              <svg className="w-full h-full scale-[1.05]" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="95" fill="#a7432f" />
                <circle cx="150" cy="100" r="14" fill="#FDE1AC" opacity="0.8" className="filter blur-[0.5px]" />
                {/* High Contrast Vessels */}
                <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke="#500e04" strokeWidth="3" />
                <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke="#500e04" strokeWidth="2.5" />
                <path d="M150,100 Q145,70 130,50 T95,30" fill="none" stroke="#500e04" strokeWidth="2.5" />
              </svg>
            </div>
            <div className="absolute bottom-4 bg-medicalBlue/90 px-3 py-1 rounded text-[11px] text-white font-mono border border-medicalBlue/30">
              CROP & CLAHE COMPLETE
            </div>
          </div>
        )
      case 2:
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#0d0502]">
            <div className="w-64 h-64 rounded-full border-4 border-mutedTeal/40 overflow-hidden relative flex items-center justify-center bg-black">
              <svg className="w-full h-full" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="95" fill="#a7432f" opacity="0.9" />
                <circle cx="150" cy="100" r="14" fill="#FDE1AC" opacity="0.8" />
                <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke="#500e04" strokeWidth="3" />
                <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke="#500e04" strokeWidth="2.5" />
                
                {/* CNN Scanning Matrix Overlay */}
                <rect x="50" y="60" width="40" height="40" fill="none" stroke="#238B8E" strokeWidth="1.5" className="animate-pulse" />
                <rect x="80" y="100" width="50" height="50" fill="none" stroke="#238B8E" strokeWidth="1.5" opacity="0.6" />
                <line x1="0" y1="100" x2="200" y2="100" stroke="#72B7C9" strokeWidth="1" opacity="0.5" />
              </svg>
            </div>
            <div className="absolute bottom-4 bg-mutedTeal/90 px-3 py-1 rounded text-[11px] text-white font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              CNN EVALUATION
            </div>
          </div>
        )
      case 3:
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#0d0502]">
            <div className="w-64 h-64 rounded-full border-4 border-[#C58A3B]/40 overflow-hidden relative flex items-center justify-center bg-black">
              <svg className="w-full h-full" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="95" fill="#a7432f" opacity="0.9" />
                <circle cx="150" cy="100" r="14" fill="#FDE1AC" opacity="0.8" />
                <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke="#500e04" strokeWidth="3" />
                <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke="#500e04" strokeWidth="2.5" />
                
                {/* Heatmap overlay (Grad-CAM visualizer) */}
                <circle cx="90" cy="95" r="28" fill="#C58A3B" opacity="0.6" className="filter blur-[8px]" />
                <circle cx="90" cy="95" r="14" fill="#B75454" opacity="0.5" className="filter blur-[4px]" />
                <path d="M90,95 M70,95 L110,95 M90,75 L90,115" stroke="white" strokeWidth="1" opacity="0.5" />
              </svg>
            </div>
            <div className="absolute bottom-4 bg-[#C58A3B] px-3 py-1 rounded text-[11px] text-white font-mono">
              MODERATE DR — CONFIDENCE 96.8%
            </div>
          </div>
        )
      case 4:
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#172A3A]">
            {/* Structured Report overlay */}
            <div className="w-[80%] bg-warmWhite border border-clinicalBorder rounded-lg p-4 shadow-md text-left text-[12px] text-primaryNavy">
              <div className="border-b border-clinicalBorder pb-2 mb-2 flex justify-between items-center">
                <span className="font-bold uppercase tracking-wider text-[10px] text-secondaryText">Diagnostic Summary</span>
                <span className="bg-success/10 text-success border border-success/20 px-2 py-0.5 rounded text-[10px] font-bold">Approved</span>
              </div>
              <div className="space-y-1">
                <div><strong>Patient ID:</strong> #RS-84092</div>
                <div><strong>Findings:</strong> Moderate Non-Proliferative DR</div>
                <div><strong>Attention Area:</strong> Macula/inferomedial arcade</div>
                <div className="mt-3 pt-2 border-t border-clinicalBorder/60 flex justify-between items-center text-[10px] text-secondaryText">
                  <span>Sign-off: Dr. A. Carter</span>
                  <span>July 15, 2026</span>
                </div>
              </div>
            </div>
            <div className="absolute bottom-4 bg-success px-3 py-1 rounded text-[11px] text-white font-mono">
              COMMIT TO SCREENING RECORD
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <section className="py-20 bg-warmWhite border-b border-clinicalBorder" id="product">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl md:text-3xl font-extrabold text-primaryNavy tracking-tight mb-4">
            From retinal image to clinical insight.
          </h2>
          <p className="text-[15px] md:text-[16px] text-secondaryText">
            Our optimized screening workflow takes raw fundus uploads and standardizes them into explainable, reviewable diagnostic recommendations.
          </p>
        </div>

        {/* Core Layout: Steps left, Visual right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Timeline steps: left */}
          <div className="lg:col-span-7 space-y-6">
            <div className="hidden lg:block relative pl-10 border-l border-clinicalBorder/80 space-y-8 py-2">
              {steps.map((step, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left relative flex items-start gap-4 p-4 rounded-xl border transition-all duration-200 outline-none ${
                    activeStep === idx
                      ? 'bg-lightClinicalBlue border-clinicalBorder shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-lightClinicalBlue/40'
                  }`}
                >
                  {/* Step Connector Indicator node */}
                  <div
                    className={`absolute -left-[51px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      activeStep === idx
                        ? 'bg-medicalBlue border-medicalBlue text-white'
                        : 'bg-warmWhite border-clinicalBorder text-secondaryText'
                    }`}
                  >
                    <span className="text-[9px] font-bold">{step.num}</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border shrink-0 ${step.color}`}>
                    {step.icon}
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-secondaryText/80 uppercase tracking-wider block mb-1">
                      Stage {step.num} — {step.label}
                    </span>
                    <h3 className="text-[16px] font-bold text-primaryNavy mb-1">
                      {step.title}
                    </h3>
                    <p className="text-[13px] text-secondaryText leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 ml-auto text-secondaryText/40 transition-transform ${
                      activeStep === idx ? 'translate-x-1 opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Mobile Vertical Timeline */}
            <div className="lg:hidden space-y-4">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`cursor-pointer flex flex-col gap-3 p-5 border rounded-xl transition-all ${
                    activeStep === idx
                      ? 'bg-lightClinicalBlue border-clinicalBorder shadow-sm'
                      : 'bg-transparent border-clinicalBorder/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-medicalBlue text-[14px]">{step.num}</span>
                    <div className={`p-2 rounded-lg border shrink-0 ${step.color}`}>
                      {step.icon}
                    </div>
                    <h3 className="text-[15px] font-bold text-primaryNavy">
                      {step.title}
                    </h3>
                  </div>
                  {activeStep === idx && (
                    <p className="text-[13px] text-secondaryText leading-relaxed pl-8">
                      {step.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Central Visual Panel: right */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[360px] aspect-square rounded-2xl border border-clinicalBorder bg-deepNavy overflow-hidden shadow-md">
              {renderVisualState()}
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
