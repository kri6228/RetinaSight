import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle } from 'lucide-react'

export default function CTASection() {
  const points = [
    'Secure Patient Uploads',
    'Explainable Model Visuals',
    'Structured Clinician Sign-off',
    'Automatic Audit Trails'
  ]

  return (
    <section className="bg-primaryNavy text-warmWhite overflow-hidden relative py-20" id="cta-section">
      
      {/* Background Retinal Lines Drawing (Right Side) */}
      <div className="absolute top-0 right-0 bottom-0 left-1/2 pointer-events-none hidden lg:block opacity-15">
        <svg className="w-full h-full" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          {/* Stylized vascular tree branching */}
          <path d="M 200 400 Q 180 320 220 260 T 320 180 T 380 90" fill="none" stroke="#72B7C9" strokeWidth="2.5" />
          <path d="M 220 260 Q 260 210 280 140 T 260 60" fill="none" stroke="#238B8E" strokeWidth="2" />
          <path d="M 320 180 Q 300 130 330 90" fill="none" stroke="#72B7C9" strokeWidth="1.5" />
          <path d="M 200 400 Q 150 350 120 300 T 50 220" fill="none" stroke="#72B7C9" strokeWidth="2.5" />
          <path d="M 120 300 Q 80 250 100 180" fill="none" stroke="#238B8E" strokeWidth="1.5" />
          
          <circle cx="200" cy="400" r="120" fill="none" stroke="#72B7C9" strokeWidth="0.5" strokeDasharray="5 15" />
          <circle cx="200" cy="400" r="260" fill="none" stroke="#238B8E" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
          
          {/* CTA Message panel: Left (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white">
              Bring AI-assisted retinal screening into your clinical workflow.
            </h2>
            <p className="text-[14px] md:text-[15px] text-paleBlue/75 leading-relaxed max-w-xl">
              Equip ophthalmologists and technicians with a secure decision-support platform designed to accelerate patient screening, output visual validation indices, and centralize diagnostic tracking.
            </p>

            {/* List checklist points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 max-w-lg">
              {points.map((pt, idx) => (
                <div key={idx} className="flex items-center gap-2 text-[13px] text-paleBlue/90 font-medium">
                  <CheckCircle className="w-4 h-4 text-softCyan shrink-0" />
                  {pt}
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
              <Link
                to="/authentication?mode=login"
                className="bg-medicalBlue hover:bg-white hover:text-primaryNavy text-white font-semibold text-center px-8 py-3.5 rounded-lg shadow-sm transition-all duration-200"
              >
                Get Started
              </Link>
              <a
                href="#workflow"
                className="border border-white/20 bg-[#122b42]/60 hover:bg-[#122b42]/95 text-white font-semibold text-center px-8 py-3.5 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                Explore the Workflow
                <ArrowRight className="w-4 h-4 text-softCyan" />
              </a>
            </div>
          </div>

          {/* Right illustration panel: Right (5 cols - placeholder block for mobile) */}
          <div className="lg:col-span-5 hidden lg:flex justify-center">
            {/* Visual credential badge */}
            <div className="border border-white/10 bg-[#122b42]/65 backdrop-blur-sm rounded-2xl p-6 shadow-md w-full max-w-[320px] space-y-4">
              <span className="bg-success/20 border border-success/40 text-success text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded">
                HIPAA COMPLIANT
              </span>
              <h4 className="text-[14px] font-bold text-white leading-snug">
                Designed for Medical Enterprise Standards
              </h4>
              <p className="text-[11px] text-paleBlue/60 leading-normal">
                RetinaSight respects patient health information boundaries. Data transmission uses encryption protocols with local clinical sign-off constraints.
              </p>
              <div className="h-px bg-white/10 w-full" />
              <div className="text-[10px] text-paleBlue/40 font-mono">
                SECURE_HASH: SHA256_RSA2048
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
