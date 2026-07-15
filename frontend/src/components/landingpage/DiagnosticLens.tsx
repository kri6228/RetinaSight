import { useState } from 'react'
import { Sparkles, Sliders, AlertCircle } from 'lucide-react'

export default function DiagnosticLens() {
  const [sliderPos, setSliderPos] = useState(50)

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPos(Number(e.target.value))
  }

  return (
    <section className="py-20 bg-lightClinicalBlue/50 border-b border-clinicalBorder" id="technology">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold text-primaryNavy tracking-tight mb-4">
            Look beyond the prediction.
          </h2>
          <p className="text-[15px] md:text-[16px] text-secondaryText">
            Clinicians require visual evidence alongside numerical output. Use the interactive diagnostic lens to inspect how our model highlights region-specific microaneurysms and exudate formations.
          </p>
        </div>

        {/* Diagnostic Lens Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left panel: Info & annotations */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-warmWhite border border-clinicalBorder rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-[15px] font-bold text-primaryNavy flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-mutedTeal" />
                Explainability Overlay
              </h3>
              <p className="text-[13px] text-secondaryText leading-relaxed">
                By sliding the lens, you can overlay the AI's focal attention map directly on top of the original fundus image.
              </p>

              <div className="space-y-3 pt-3 border-t border-clinicalBorder/60 text-[12px]">
                <div className="flex justify-between items-center">
                  <span className="text-secondaryText font-medium">Model Focus Layer</span>
                  <span className="bg-mutedTeal/10 text-mutedTeal border border-mutedTeal/25 px-2 py-0.5 rounded font-semibold text-[11px]">
                    Grad-CAM (Active)
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-secondaryText font-medium">Attention Region</span>
                  <span className="text-primaryNavy font-semibold">Inferotemporal Arcade</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-secondaryText font-medium">Peak Heatmap Temp</span>
                  <span className="text-critical font-semibold">98.4% Focus Intensity</span>
                </div>
              </div>
            </div>

            <div className="bg-[#CEDDE3]/30 border border-clinicalBorder/80 rounded-xl p-4 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-secondaryText shrink-0 mt-0.5" />
              <p className="text-[11px] text-secondaryText leading-normal">
                This slider demonstrates a diagnostic mockup. Real patient evaluations should always cross-reference diagnostic criteria.
              </p>
            </div>
          </div>

          {/* Right panel: Draggable slider container */}
          <div className="lg:col-span-8 flex justify-center">
            <div className="relative w-full max-w-[580px] bg-deepNavy border border-clinicalBorder rounded-2xl p-4 shadow-md">
              
              {/* Draggable Viewport */}
              <div className="relative w-full aspect-[4/3] rounded-xl bg-black overflow-hidden select-none">
                
                {/* Background Layer: Original Scan */}
                <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#180a06]">
                  <svg className="w-[82%] h-[82%] rounded-full bg-[#180a06]" viewBox="0 0 200 150">
                    <circle cx="100" cy="75" r="62" fill="#933621" opacity="0.9" />
                    <circle cx="140" cy="75" r="10" fill="#e8bb82" opacity="0.6" className="filter blur-[0.5px]" />
                    {/* Vessels */}
                    <path d="M140,75 Q125,65 100,50 T50,55" fill="none" stroke="#5d160b" strokeWidth="2.5" />
                    <path d="M140,75 Q128,82 110,95 T70,105" fill="none" stroke="#5d160b" strokeWidth="2" />
                    <path d="M140,75 Q135,55 120,40 T90,25" fill="none" stroke="#5d160b" strokeWidth="1.5" />
                    {/* Lesions */}
                    <circle cx="85" cy="55" r="1.5" fill="#e54a4a" />
                    <circle cx="92" cy="78" r="2.2" fill="#e54a4a" />
                    <circle cx="68" cy="84" r="1.8" fill="#e54a4a" />
                    <circle cx="105" cy="98" r="1.5" fill="#e54a4a" />
                  </svg>
                  <span className="absolute bottom-3 left-4 bg-deepNavy/80 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] text-white/80 font-mono tracking-wider border border-white/15">
                    ORIGINAL FUNDUS SCAN
                  </span>
                </div>

                {/* Foreground Layer: Attention Map (Clips width based on sliderPos) */}
                <div
                  className="absolute inset-0 h-full flex items-center justify-center bg-[#180a06] transition-all overflow-hidden border-r-2 border-white/90"
                  style={{ width: `${sliderPos}%` }}
                >
                  {/* Container must have static width matching the parent viewport to prevent scaling */}
                  <div className="absolute inset-0 w-full h-[100%] flex items-center justify-center" style={{ width: '548px' }}>
                    <svg className="w-[82%] h-[82%] rounded-full bg-[#180a06]" viewBox="0 0 200 150">
                      <circle cx="100" cy="75" r="62" fill="#933621" opacity="0.9" />
                      <circle cx="140" cy="75" r="10" fill="#e8bb82" opacity="0.6" />
                      {/* Same vessels */}
                      <path d="M140,75 Q125,65 100,50 T50,55" fill="none" stroke="#5d160b" strokeWidth="2.5" />
                      <path d="M140,75 Q128,82 110,95 T70,105" fill="none" stroke="#5d160b" strokeWidth="2" />
                      <path d="M140,75 Q135,55 120,40 T90,25" fill="none" stroke="#5d160b" strokeWidth="1.5" />
                      
                      {/* HEATMAP / Grad-CAM Attention Circles */}
                      <circle cx="88" cy="68" r="22" fill="#238B8E" opacity="0.65" className="filter blur-[6px]" />
                      <circle cx="88" cy="68" r="12" fill="#C58A3B" opacity="0.7" className="filter blur-[3px]" />
                      <circle cx="92" cy="78" r="5" fill="#B75454" opacity="0.85" className="filter blur-[1px]" />
                    </svg>
                    <span className="absolute bottom-3 left-4 bg-mutedTeal/90 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] text-white font-mono tracking-wider border border-mutedTeal/30">
                      AI ATTENTION (GRAD-CAM)
                    </span>
                  </div>
                </div>

                {/* Range Input Slider Overlaid */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPos}
                  onChange={handleSliderChange}
                  className="absolute inset-0 w-full h-full cursor-ew-resize opacity-0 z-20"
                  aria-label="Drag to compare original and attention scans"
                />

                {/* Drag Indicator Overlay Bar (visual indicator) */}
                <div
                  className="absolute top-0 bottom-0 pointer-events-none z-10 w-0.5 bg-white"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-medicalBlue border-2 border-white flex items-center justify-center shadow-md">
                    <Sliders className="w-4 h-4 text-white" />
                  </div>
                </div>

              </div>

              {/* Annotation stats footer */}
              <div className="mt-4 flex flex-wrap justify-between gap-3 text-[11px] text-white/70 font-mono">
                <span>SEVERITY CLASS: MODERATE DR</span>
                <span>CONFIDENCE: 96.8%</span>
                <span>MODEL RUN: SUCCESS</span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
