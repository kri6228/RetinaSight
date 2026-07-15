import {
  FileText,
  Image as ImageIcon,
  Brain,
  CheckSquare,
  FileBarChart,
  Network
} from 'lucide-react'

export default function ClinicalWorkflow() {
  const steps = [
    {
      title: 'Patient Record',
      detail: 'Demographics & History logs',
      icon: <FileText className="w-5 h-5 text-primaryNavy" />,
      color: 'bg-paleBlue border-clinicalBorder'
    },
    {
      title: 'Retinal Image',
      detail: 'Standardized Bell/CLAHE crop',
      icon: <ImageIcon className="w-5 h-5 text-[#238B8E]" />,
      color: 'bg-lightClinicalBlue border-mutedTeal/30'
    },
    {
      title: 'AI Analysis',
      detail: 'Severity & Grad-CAM map',
      icon: <Brain className="w-5 h-5 text-white" />,
      color: 'bg-medicalBlue text-white border-medicalBlue'
    },
    {
      title: 'Clinical Review',
      detail: 'Clinician approval log',
      icon: <CheckSquare className="w-5 h-5 text-[#C58A3B]" />,
      color: 'bg-[#FAFBFA] border-[#C58A3B]/45'
    },
    {
      title: 'Diagnostic Report',
      detail: 'Auditable clinical PDF export',
      icon: <FileBarChart className="w-5 h-5 text-success" />,
      color: 'bg-success/15 border-success/35'
    }
  ]

  return (
    <section className="py-20 bg-lightClinicalBlue/20 border-b border-clinicalBorder" id="workflow">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primaryNavy/5 border border-primaryNavy/10 text-primaryNavy text-[11px] font-semibold tracking-wider uppercase mb-4">
            <Network className="w-3.5 h-3.5" />
            Connected Infrastructure
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-primaryNavy tracking-tight mb-4">
            Built around the clinical workflow.
          </h2>
          <p className="text-[15px] md:text-[16px] text-secondaryText">
            Integrate screening results directly with patient profiles, administrative reviews, audit logs, and diagnostic history.
          </p>
        </div>

        {/* Desktop View: Connected Node SVG Flow Map */}
        <div className="hidden lg:block relative bg-warmWhite border border-clinicalBorder rounded-2xl p-10 shadow-sm overflow-hidden">
          
          <div className="relative w-full h-[320px]">
            {/* SVG Connecting Paths with Directional Flow */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#CEDDE3" />
                </marker>
              </defs>

              {/* Main horizontal line flow */}
              <path
                d="M 120 160 H 940"
                fill="none"
                stroke="#CEDDE3"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />
              
              {/* Animated overlay dashes showing data travel */}
              <path
                d="M 120 160 H 940"
                fill="none"
                stroke="#2878A5"
                strokeWidth="2"
                strokeDasharray="8 12"
                className="animate-flow-line"
              />

              {/* Branching flows */}
              {/* Preprocessing branch */}
              <path d="M 330 160 V 80 H 420" fill="none" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Explainability branching paths */}
              <path d="M 545 160 V 80 H 635" fill="none" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
              <path d="M 545 160 V 240 H 635" fill="none" stroke="#CEDDE3" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>

            {/* Main Nodes */}
            {/* Node 1: Patient Record */}
            <div className="absolute left-[30px] top-[115px] w-[180px] bg-paleBlue border border-clinicalBorder rounded-xl p-4 shadow-sm text-left">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1.5 rounded-lg bg-white/70 border border-clinicalBorder shrink-0">
                  <FileText className="w-4 h-4 text-primaryNavy" />
                </div>
                <h4 className="text-[13px] font-bold text-primaryNavy">Patient Record</h4>
              </div>
              <p className="text-[11px] text-secondaryText">Demographics & clinical history records</p>
            </div>

            {/* Preprocessing Ancillary Branch */}
            <div className="absolute left-[420px] top-[40px] w-[160px] bg-lightClinicalBlue/70 border border-clinicalBorder/60 rounded-xl p-2.5 shadow-sm text-left">
              <div className="text-[11px] font-bold text-[#238B8E] mb-0.5">Image Processing</div>
              <p className="text-[10px] text-secondaryText">CLAHE contrast correction & circular crop</p>
            </div>

            {/* Node 2: Retinal Scan Image */}
            <div className="absolute left-[240px] top-[115px] w-[180px] bg-lightClinicalBlue border border-mutedTeal/30 rounded-xl p-4 shadow-sm text-left">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1.5 rounded-lg bg-white shrink-0">
                  <ImageIcon className="w-4 h-4 text-[#238B8E]" />
                </div>
                <h4 className="text-[13px] font-bold text-primaryNavy">Retinal Image</h4>
              </div>
              <p className="text-[11px] text-secondaryText">Digital fundus uploads & metadata logs</p>
            </div>

            {/* Node 3: AI Classifier Analysis */}
            <div className="absolute left-[455px] top-[115px] w-[180px] bg-medicalBlue border border-medicalBlue rounded-xl p-4 shadow-md text-left text-white">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1.5 rounded-lg bg-white/10 shrink-0">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <h4 className="text-[13px] font-bold text-white">AI Analysis</h4>
              </div>
              <p className="text-[11px] text-paleBlue/80">Classification and Grad-CAM visualization</p>
            </div>

            {/* Explainability Ancillary Branches */}
            <div className="absolute left-[635px] top-[40px] w-[160px] bg-warmWhite border border-clinicalBorder/80 rounded-xl p-2.5 shadow-sm text-left">
              <div className="text-[11px] font-bold text-medicalBlue mb-0.5">Prediction Confidence</div>
              <p className="text-[10px] text-secondaryText">Multi-class probability mapping metrics</p>
            </div>

            <div className="absolute left-[635px] top-[200px] w-[160px] bg-[#122b42] border border-white/5 rounded-xl p-2.5 shadow-sm text-left text-white/95">
              <div className="text-[11px] font-bold text-softCyan mb-0.5">Grad-CAM Overlay</div>
              <p className="text-[10px] text-paleBlue/65">Visual model tracking details & heatmaps</p>
            </div>

            {/* Node 4: Clinician Review */}
            <div className="absolute left-[670px] top-[115px] w-[180px] bg-[#FAFBFA] border border-[#C58A3B]/45 rounded-xl p-4 shadow-sm text-left">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1.5 rounded-lg bg-warmWhite border shrink-0">
                  <CheckSquare className="w-4 h-4 text-[#C58A3B]" />
                </div>
                <h4 className="text-[13px] font-bold text-primaryNavy">Clinical Review</h4>
              </div>
              <p className="text-[11px] text-secondaryText">Physician review & verification sign-off</p>
            </div>

            {/* Node 5: Report Export */}
            <div className="absolute left-[880px] top-[115px] w-[180px] bg-success/10 border border-success/35 rounded-xl p-4 shadow-sm text-left">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1.5 rounded-lg bg-white shrink-0">
                  <FileBarChart className="w-4 h-4 text-success" />
                </div>
                <h4 className="text-[13px] font-bold text-primaryNavy">Clinical Report</h4>
              </div>
              <p className="text-[11px] text-secondaryText">PDF report compiling patient records & results</p>
            </div>

          </div>

        </div>

        {/* Mobile View: Vertical Process timeline */}
        <div className="lg:hidden relative space-y-4">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-warmWhite border border-clinicalBorder rounded-xl p-5 flex gap-4 text-left items-start shadow-sm"
            >
              <div className={`p-2.5 rounded-lg border shrink-0 ${step.color.includes('text-white') ? 'bg-medicalBlue text-white border-medicalBlue' : 'bg-lightClinicalBlue border-clinicalBorder'}`}>
                {step.icon}
              </div>
              <div>
                <h4 className="text-[14px] font-bold text-primaryNavy mb-1">
                  {step.title}
                </h4>
                <p className="text-[12px] text-secondaryText">
                  {step.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
