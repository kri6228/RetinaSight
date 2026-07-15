import { Eye, ShieldCheck, Activity, Users, Award } from 'lucide-react'

export default function ClinicalImpact() {
  const outcomes = [
    {
      title: 'Faster Screening Workflow',
      description: 'Streamline patient triage. High-speed neural preprocessing and batch diagnostics slash patient turnaround times from days to minutes.',
      icon: <Activity className="w-5 h-5 text-medicalBlue" />,
      align: 'text-right'
    },
    {
      title: 'Explainable AI Assistance',
      description: 'Strengthen diagnostic trust. Grad-CAM visual traces highlight focal lesions to provide auditable validation for clinicians.',
      icon: <Eye className="w-5 h-5 text-[#238B8E]" />,
      align: 'text-right'
    },
    {
      title: 'Centralized Patient Records',
      description: 'Maintain screening history. Keep track of previous diagnostic results, visual scans, and clinical notes in one secure interface.',
      icon: <Users className="w-5 h-5 text-primaryNavy" />,
      align: 'text-left'
    },
    {
      title: 'Scalable Organization Scope',
      description: 'Support multi-facility clinics. Role-based accounts, audit trail logging, and HL7 export integrations keep your network synced.',
      icon: <ShieldCheck className="w-5 h-5 text-[#C58A3B]" />,
      align: 'text-left'
    }
  ]

  return (
    <section className="py-20 bg-warmWhite border-b border-clinicalBorder" id="about">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/10 border border-success/20 text-success text-[11px] font-semibold tracking-wider uppercase mb-4">
            <Award className="w-3.5 h-3.5" />
            Clinical Outcomes
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-primaryNavy tracking-tight mb-4">
            Systematic impact on healthcare delivery.
          </h2>
          <p className="text-[15px] md:text-[16px] text-secondaryText">
            RetinaSight goes beyond simple model predictions to empower clinical staff and raise screening safety standards.
          </p>
        </div>

        {/* Asymmetric Connected Grid (Desktop) */}
        <div className="hidden lg:grid grid-cols-12 gap-8 items-center relative">
          
          {/* Background Connecting Lines */}
          <div className="absolute inset-0 z-0 pointer-events-none">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              {/* Left connections */}
              <line x1="360" y1="180" x2="480" y2="280" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="360" y1="380" x2="480" y2="280" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Right connections */}
              <line x1="770" y1="180" x2="650" y2="280" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="770" y1="380" x2="650" y2="280" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
          </div>

          {/* Left Column outcomes (4 cols) */}
          <div className="col-span-4 space-y-20 relative z-10">
            <div className="space-y-3 text-right">
              <div className="flex items-center gap-2 justify-end">
                <h4 className="text-[16px] font-bold text-primaryNavy">{outcomes[0].title}</h4>
                <div className="p-2 rounded-lg bg-lightClinicalBlue border border-clinicalBorder text-medicalBlue">
                  {outcomes[0].icon}
                </div>
              </div>
              <p className="text-[13px] text-secondaryText leading-relaxed">
                {outcomes[0].description}
              </p>
            </div>

            <div className="space-y-3 text-right">
              <div className="flex items-center gap-2 justify-end">
                <h4 className="text-[16px] font-bold text-primaryNavy">{outcomes[1].title}</h4>
                <div className="p-2 rounded-lg bg-lightClinicalBlue border border-clinicalBorder text-mutedTeal">
                  {outcomes[1].icon}
                </div>
              </div>
              <p className="text-[13px] text-secondaryText leading-relaxed">
                {outcomes[1].description}
              </p>
            </div>
          </div>

          {/* Center Column Visual (4 cols) */}
          <div className="col-span-4 flex justify-center relative z-10">
            <div className="w-[240px] h-[240px] rounded-full border border-clinicalBorder bg-lightClinicalBlue/40 flex items-center justify-center relative p-3">
              <div className="w-full h-full rounded-full border-2 border-dashed border-medicalBlue/30 flex items-center justify-center animate-spin-slow">
                {/* SVG Stylized Scanning Retina / Eye representation */}
                <svg className="w-[82%] h-[82%] rounded-full bg-deepNavy border border-clinicalBorder" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="#a7432f" opacity="0.8" />
                  <circle cx="75" cy="50" r="8" fill="#ffd190" opacity="0.6" />
                  <path d="M75,50 Q65,45 50,35 T20,38" fill="none" stroke="#5d160b" strokeWidth="1.5" />
                  <path d="M75,50 Q68,55 58,65 T35,70" fill="none" stroke="#5d160b" strokeWidth="1.2" />
                  {/* Crosshair indicator */}
                  <circle cx="50" cy="50" r="14" fill="none" stroke="#72B7C9" strokeWidth="0.8" strokeDasharray="2 2" />
                </svg>
              </div>

              {/* Central text node overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-transparent pointer-events-none">
                <span className="bg-primaryNavy text-white font-mono text-[9px] font-bold tracking-wider px-2 py-0.5 rounded border border-white/10 uppercase">
                  RS_ENGINE
                </span>
              </div>
            </div>
          </div>

          {/* Right Column outcomes (4 cols) */}
          <div className="col-span-4 space-y-20 relative z-10">
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-2 justify-start">
                <div className="p-2 rounded-lg bg-lightClinicalBlue border border-clinicalBorder text-primaryNavy">
                  {outcomes[2].icon}
                </div>
                <h4 className="text-[16px] font-bold text-primaryNavy">{outcomes[2].title}</h4>
              </div>
              <p className="text-[13px] text-secondaryText leading-relaxed">
                {outcomes[2].description}
              </p>
            </div>

            <div className="space-y-3 text-left">
              <div className="flex items-center gap-2 justify-start">
                <div className="p-2 rounded-lg bg-lightClinicalBlue border border-clinicalBorder text-[#C58A3B]">
                  {outcomes[3].icon}
                </div>
                <h4 className="text-[16px] font-bold text-primaryNavy">{outcomes[3].title}</h4>
              </div>
              <p className="text-[13px] text-secondaryText leading-relaxed">
                {outcomes[3].description}
              </p>
            </div>
          </div>

        </div>

        {/* Mobile View outcome list */}
        <div className="lg:hidden space-y-6">
          <div className="flex justify-center mb-8">
            <div className="w-[160px] h-[160px] rounded-full border border-clinicalBorder bg-lightClinicalBlue/45 flex items-center justify-center p-2">
              <svg className="w-[88%] h-[88%] rounded-full bg-deepNavy border border-clinicalBorder" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="#a7432f" opacity="0.8" />
                <circle cx="75" cy="50" r="8" fill="#ffd190" opacity="0.6" />
                <path d="M75,50 Q65,45 50,35 T20,38" fill="none" stroke="#5d160b" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          <div className="space-y-5">
            {outcomes.map((out, idx) => (
              <div
                key={idx}
                className="bg-[#FAFBFA] border border-clinicalBorder rounded-xl p-5 text-left space-y-3 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-lightClinicalBlue border shrink-0 text-primaryNavy">
                    {out.icon}
                  </div>
                  <h4 className="text-[15px] font-bold text-primaryNavy">{out.title}</h4>
                </div>
                <p className="text-[13px] text-secondaryText leading-relaxed">
                  {out.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}
