import { useState } from 'react'

interface RetinalLesion {
  cx: number;
  cy: number;
  r: number;
  type?: 'hem' | 'neo' | 'aneurysm';
}

export default function SeverityExplorer() {
  const [selectedStage, setSelectedStage] = useState(2) // Default is Moderate (index 2)

  const stages: {
    label: string;
    title: string;
    indicator: string;
    color: string;
    badgeColor: string;
    explanation: string;
    clinicalNotes: string;
    pathology: string;
    vesselsStroke: string;
    vesselsCount: number;
    lesions: RetinalLesion[];
  }[] = [
    {
      label: 'No DR',
      title: 'No Diabetic Retinopathy',
      indicator: 'healthy',
      color: 'border-success text-success bg-success/5',
      badgeColor: 'bg-success text-white',
      explanation: 'No abnormalities or retinal lesions are visible in the fundus. The vascular structures show normal integrity without microaneurysms, hemorrhages, or lipid exudation.',
      clinicalNotes: 'Follow-up screening recommended in 12 months. Routine diabetic monitoring.',
      pathology: 'Retinal vessels appear uniform. Macular and foveal zones show optimal definition.',
      vesselsStroke: '#a7432f',
      vesselsCount: 4,
      lesions: []
    },
    {
      label: 'Mild',
      title: 'Mild Non-Proliferative DR',
      indicator: 'early-stage',
      color: 'border-[#C58A3B]/45 text-[#C58A3B] bg-[#C58A3B]/5',
      badgeColor: 'bg-[#C58A3B] text-white',
      explanation: 'Early microvascular changes. Tiny red dots representing localized balloon-like swellings in the walls of the retina\'s blood vessels (microaneurysms) begin to emerge.',
      clinicalNotes: 'Re-screen in 6-12 months. Focus on blood glucose, lipid, and blood pressure control.',
      pathology: 'Presence of isolated microaneurysms (< 5) without hemorrhages or lipid exudates.',
      vesselsStroke: '#a7432f',
      vesselsCount: 4,
      lesions: [{ cx: 80, cy: 60, r: 2 }]
    },
    {
      label: 'Moderate',
      title: 'Moderate Non-Proliferative DR',
      indicator: 'progression',
      color: 'border-[#C58A3B] text-[#C58A3B] bg-[#C58A3B]/10',
      badgeColor: 'bg-[#C58A3B] text-white',
      explanation: 'Pathology advances beyond microaneurysms. The blood vessels may swell, distort, and show signs of leakage, impairing their ability to transport blood efficiently.',
      clinicalNotes: 'Close clinical observation. Referral to ophthalmologist depending on macular edema.',
      pathology: 'Multiple microaneurysms, intraretinal hemorrhages, and early hard exudates present.',
      vesselsStroke: '#a7432f',
      vesselsCount: 5,
      lesions: [
        { cx: 80, cy: 60, r: 2.2 },
        { cx: 95, cy: 85, r: 2.5 },
        { cx: 120, cy: 50, r: 1.8 }
      ]
    },
    {
      label: 'Severe',
      title: 'Severe Non-Proliferative DR',
      indicator: 'high-risk',
      color: 'border-critical/60 text-critical bg-critical/5',
      badgeColor: 'bg-critical text-white',
      explanation: 'Many more blood vessels become blocked, cutting off blood supply to areas of the retina. The retina is stimulated to grow new, fragile vessels (ischemia).',
      clinicalNotes: 'Urgent ophthalmological referral. Risk of progression to proliferative stage is high.',
      pathology: 'Extensive intraretinal hemorrhages in all 4 quadrants, prominent venous beading.',
      vesselsStroke: '#801a15',
      vesselsCount: 5,
      lesions: [
        { cx: 80, cy: 60, r: 2.5, type: 'hem' },
        { cx: 95, cy: 85, r: 3, type: 'hem' },
        { cx: 120, cy: 50, r: 2.2, type: 'hem' },
        { cx: 70, cy: 110, r: 3.5, type: 'hem' },
        { cx: 135, cy: 110, r: 2, type: 'hem' }
      ]
    },
    {
      label: 'Proliferative DR',
      title: 'Proliferative Diabetic Retinopathy',
      indicator: 'critical',
      color: 'border-critical text-critical bg-critical/10',
      badgeColor: 'bg-critical text-white',
      explanation: 'Advanced stage. Severe ischemia triggers neovascularization—the growth of abnormal, fragile new vessels on the retina. These vessels can leak fluid, causing severe vision loss.',
      clinicalNotes: 'Immediate ophthalmology referral. Likely candidate for panretinal photocoagulation (PRP) or anti-VEGF.',
      pathology: 'Active neovascularization, vitreous/preretinal hemorrhage, fibrous tissue growth.',
      vesselsStroke: '#650f0b',
      vesselsCount: 6,
      lesions: [
        { cx: 80, cy: 60, r: 3.5, type: 'hem' },
        { cx: 95, cy: 85, r: 4, type: 'hem' },
        { cx: 120, cy: 50, r: 3, type: 'hem' },
        { cx: 70, cy: 110, r: 4.5, type: 'hem' },
        { cx: 135, cy: 110, r: 3.5, type: 'hem' },
        { cx: 100, cy: 125, r: 4, type: 'neo' } // custom new vessel cluster
      ]
    }
  ]

  const active = stages[selectedStage]

  return (
    <section className="py-20 bg-warmWhite border-b border-clinicalBorder" id="severity-explorer">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold text-primaryNavy tracking-tight mb-4">
            One workflow. Five levels of severity.
          </h2>
          <p className="text-[15px] md:text-[16px] text-secondaryText">
            RetinaSight classifies fundus scans into five clinical severity tiers defined by international screening standards, providing detailed insight at every step.
          </p>
        </div>

        {/* Severity Spectrum Track */}
        <div className="mb-12">
          <div className="bg-lightClinicalBlue p-2 rounded-xl border border-clinicalBorder flex flex-row gap-1.5 overflow-x-auto scrollbar-none">
            {stages.map((stage, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedStage(idx)}
                className={`flex-1 min-w-[120px] text-center py-3.5 px-3 rounded-lg font-bold text-[13px] transition-all focus-visible:outline-none ${
                  selectedStage === idx
                    ? 'bg-primaryNavy text-white shadow-sm'
                    : 'text-secondaryText hover:bg-white hover:text-primaryNavy'
                }`}
                aria-label={`Select ${stage.title} severity view`}
              >
                {stage.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Severity Content Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#FAFBFA] border border-clinicalBorder rounded-2xl p-6 lg:p-8 shadow-sm">
          
          {/* Diagnostic Info Card: Left (7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="flex items-center gap-3">
              <span className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded border ${active.color}`}>
                {active.indicator}
              </span>
              <h3 className="text-xl md:text-2xl font-extrabold text-primaryNavy">
                {active.title}
              </h3>
            </div>

            <p className="text-[14px] md:text-[15px] text-secondaryText leading-relaxed">
              {active.explanation}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-clinicalBorder/80">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-secondaryText tracking-wide block">
                  Pathological Indicators
                </span>
                <p className="text-[13px] text-primaryNavy leading-snug">
                  {active.pathology}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-secondaryText tracking-wide block">
                  Clinical Action Guideline
                </span>
                <p className="text-[13px] text-secondaryText leading-snug">
                  {active.clinicalNotes}
                </p>
              </div>
            </div>
          </div>

          {/* Retinal Representation Mock Frame: Right (5 cols) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[320px] aspect-square bg-deepNavy border border-clinicalBorder rounded-xl p-3 flex flex-col justify-between overflow-hidden shadow-inner">
              
              {/* Scan viewport */}
              <div className="relative w-full h-[85%] rounded bg-[#1C0D08] flex items-center justify-center overflow-hidden">
                <svg className="w-[88%] h-[88%] rounded-full bg-[#1C0D08]" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="82" fill="#933621" opacity="0.9" />
                  
                  {/* Vessels */}
                  <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke={active.vesselsStroke} strokeWidth={selectedStage >= 3 ? "3" : "2.5"} />
                  <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke={active.vesselsStroke} strokeWidth="2" />
                  <path d="M150,100 Q145,70 130,50 T95,30" fill="none" stroke={active.vesselsStroke} strokeWidth="2" />
                  {selectedStage >= 4 && (
                    <path d="M115,130 Q125,160 105,185" fill="none" stroke="#500906" strokeWidth="2.5" strokeDasharray="1 1" opacity="0.8" />
                  )}

                  {/* Dynamic Lesions representing severity */}
                  {active.lesions.map((les, idx) => {
                    if (les.type === 'hem') {
                      return (
                        <circle key={idx} cx={les.cx} cy={les.cy} r={les.r} fill="#7e1713" opacity="0.95" />
                      )
                    }
                    if (les.type === 'neo') {
                      // Proliferative vessel tangle
                      return (
                        <g key={idx} opacity="0.9">
                          <path d="M100,125 Q95,120 90,128 T85,122" fill="none" stroke="#500906" strokeWidth="1.5" />
                          <circle cx="100" cy="125" r="4.5" fill="#500906" opacity="0.6" className="filter blur-[1px]" />
                        </g>
                      )
                    }
                    return (
                      <circle key={idx} cx={les.cx} cy={les.cy} r={les.r} fill="#C58A3B" />
                    )
                  })}
                  
                  {/* Optic Disc */}
                  <circle cx="150" cy="100" r="13" fill="#ffd190" opacity="0.75" />
                </svg>

                {/* Laser scanline pulse */}
                <div className="absolute left-0 right-0 h-[1.5px] bg-[#72B7C9]/40 top-[45%]" />
              </div>

              {/* Status indicator bar */}
              <div className="flex justify-between items-center text-[10px] text-white/60 font-mono pt-1">
                <span>SIMULATION PATHOLOGY</span>
                <span className="text-white/80 font-bold uppercase">{active.label}</span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
