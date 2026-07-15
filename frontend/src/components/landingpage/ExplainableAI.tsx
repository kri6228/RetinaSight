import { Sparkles, HelpCircle, Eye, Activity, ShieldCheck } from 'lucide-react'

export default function ExplainableAI() {
  return (
    <section className="py-20 bg-deepNavy text-warmWhite border-b border-clinicalBorder/20" id="explainable-ai">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-softCyan/10 border border-softCyan/20 text-softCyan text-[11px] font-semibold tracking-wider uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Explainable AI Framework
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-4 text-white">
            AI-assisted results clinicians can inspect.
          </h2>
          <p className="text-[14px] md:text-[15px] text-paleBlue/70 max-w-2xl mx-auto leading-relaxed">
            Neural networks are no longer a black box. RetinaSight uses Grad-CAM heatmaps to highlight visual cues and structural anomalies supporting the classifier\'s confidence rating.
          </p>
        </div>

        {/* Side-by-Side Retina and Stats Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Comparison Interface: Left (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#122b42] border border-white/10 rounded-2xl p-4 shadow-lg">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Left Card: Original Scan */}
                <div className="space-y-3">
                  <span className="block text-[11px] font-mono text-paleBlue/60 uppercase tracking-wider text-center">
                    Original Fundus Scan
                  </span>
                  <div className="aspect-square bg-black/40 rounded-xl border border-white/5 flex items-center justify-center relative overflow-hidden">
                    <svg className="w-[85%] h-[85%] rounded-full bg-[#180a06]" viewBox="0 0 200 200">
                      <circle cx="100" cy="100" r="82" fill="#933621" opacity="0.9" />
                      <circle cx="150" cy="100" r="14" fill="#ffd190" opacity="0.6" />
                      <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke="#5d160b" strokeWidth="2.5" />
                      <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke="#5d160b" strokeWidth="2" />
                      {/* Pathology circles */}
                      <circle cx="82" cy="70" r="2.2" fill="#e54a4a" />
                      <circle cx="95" cy="85" r="2.8" fill="#e54a4a" />
                      <circle cx="120" cy="55" r="1.8" fill="#e54a4a" />
                    </svg>
                    <div className="absolute top-3 left-3 bg-[#0d2235]/90 border border-white/10 px-2 py-0.5 rounded text-[9px] font-mono">
                      CH: RGB_NATIVE
                    </div>
                  </div>
                </div>

                {/* Right Card: Attention Map */}
                <div className="space-y-3">
                  <span className="block text-[11px] font-mono text-softCyan uppercase tracking-wider text-center">
                    AI Attention View
                  </span>
                  <div className="aspect-square bg-black/40 rounded-xl border border-white/5 flex items-center justify-center relative overflow-hidden">
                    <svg className="w-[85%] h-[85%] rounded-full bg-[#180a06]" viewBox="0 0 200 200">
                      <circle cx="100" cy="100" r="82" fill="#933621" opacity="0.9" />
                      <circle cx="150" cy="100" r="14" fill="#ffd190" opacity="0.6" />
                      <path d="M150,100 Q130,90 100,70 T60,80 T20,75" fill="none" stroke="#5d160b" strokeWidth="2.5" />
                      <path d="M150,100 Q135,110 115,130 T80,140 T30,150" fill="none" stroke="#5d160b" strokeWidth="2" />
                      
                      {/* Grad-CAM overlays */}
                      <circle cx="85" cy="75" r="24" fill="#238B8E" opacity="0.6" className="filter blur-[6px]" />
                      <circle cx="85" cy="75" r="12" fill="#C58A3B" opacity="0.75" className="filter blur-[2px]" />
                      <circle cx="95" cy="85" r="4.5" fill="#B75454" opacity="0.85" />
                    </svg>
                    <div className="absolute top-3 left-3 bg-mutedTeal/90 border border-white/10 px-2 py-0.5 rounded text-[9px] font-mono">
                      MAP: GRAD_CAM_V4
                    </div>
                  </div>
                </div>

              </div>

              {/* Technical indicators footer */}
              <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-[10px] text-paleBlue/50 font-mono">
                <span>INTERPOLATION: BILINEAR</span>
                <span>ATTENTION INDEX: FOCAL_ARC_MIN</span>
              </div>

            </div>
          </div>

          {/* Structured Result Summary: Right (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#122b42] border border-white/10 rounded-2xl p-6 shadow-md text-left space-y-5">
              <h3 className="text-[14px] font-bold uppercase text-softCyan tracking-widest border-b border-white/5 pb-3">
                Structured Result Summary
              </h3>

              <div className="space-y-4">
                <div>
                  <span className="text-[11px] text-paleBlue/60 uppercase tracking-wide block mb-1">
                    Classification Recommendation
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[17px] font-extrabold text-white">Moderate DR</span>
                    <span className="text-[11px] bg-[#C58A3B]/10 border border-[#C58A3B]/40 text-warning px-2.5 py-0.5 rounded font-bold">
                      Grade 3
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-paleBlue/60 uppercase tracking-wide block mb-1">
                    Model Confidence Rate
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[17px] font-extrabold text-white">96.8%</span>
                    <span className="text-[11px] text-success font-semibold flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5" />
                      Within High Confidence Tier
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-paleBlue/60 uppercase tracking-wide block mb-1">
                    Visual Explanation
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-white">Available</span>
                    <span className="text-[11px] text-softCyan font-semibold flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Grad-CAM Render Successful
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-paleBlue/60 uppercase tracking-wide block mb-1">
                    Review Status
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-white">Awaiting Clinical Review</span>
                    <span className="text-[11px] text-[#C58A3B] font-semibold flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" />
                      Pending Doctor Sign-off
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-3 border-l-2 border-softCyan/40 pl-4 py-1">
              <ShieldCheck className="w-5 h-5 text-softCyan shrink-0 mt-0.5" />
              <p className="text-[11px] text-paleBlue/60 leading-relaxed text-left">
                Visual explanation regions highlight neural network spatial focus to assist diagnostic traceability. They are provided as supporting context and are not stand-alone diagnostic assessments.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
