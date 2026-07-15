import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, FileText, Check, ShieldAlert } from 'lucide-react'
import { dbSim, Screening, Patient } from './mockData'
import { SeverityBadge, CaseStatusBadge } from './shared/StatusBadges'
import retinaFundus from '../../assets/retina_fundus.png'

export default function ScreeningResultPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [screening, setScreening] = useState<Screening | null>(null)
  const [patient, setPatient] = useState<Patient | null>(null)

  // Interactive slider position
  const [sliderPos, setSliderPos] = useState(50)
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider')

  // Review states
  const [notes, setNotes] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const fetchScreeningDetails = () => {
    if (id) {
      const scr = dbSim.getScreeningById(id)
      if (scr) {
        setScreening(scr)
        setNotes(scr.clinicalNotes || '')
        const p = dbSim.getPatientById(scr.patientId)
        if (p) setPatient(p)
      } else {
        navigate('/dashboard/history')
      }
    }
  }

  useEffect(() => {
    fetchScreeningDetails()
  }, [id])

  if (!screening || !patient) {
    return (
      <div className="py-12 text-center text-secondaryText text-[14px]">
        Loading screening diagnostic results...
      </div>
    )
  }

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPos(Number(e.target.value))
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    dbSim.reviewScreening(screening.id, 'Dr. Sarah Jenkins', notes)
    setSuccessMsg('Clinical review signed off successfully and saved to patient record.')
    fetchScreeningDetails()
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const drClassificationLabels = [
    'No Diabetic Retinopathy (Healthy)',
    'Mild Non-Proliferative DR',
    'Moderate Non-Proliferative DR',
    'Severe Non-Proliferative DR',
    'Proliferative Diabetic Retinopathy'
  ]

  return (
    <div className="space-y-6 text-left pb-10 select-none">
      
      {/* Return link */}
      <div className="flex items-center justify-between border-b border-clinicalBorder/50 pb-5">
        <Link
          to={`/dashboard/patients/${patient.id}`}
          className="inline-flex items-center gap-1.5 text-secondaryText hover:text-primaryNavy text-[12px] font-bold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {patient.firstName}'s Profile</span>
        </Link>
        
        <span className="text-[12px] text-secondaryText font-mono uppercase tracking-wide">
          SCREENING_ID: #{screening.id.toUpperCase()}
        </span>
      </div>

      {/* Main visual diagnostic comparison grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Image viewer workspace */}
        <div className="lg:col-span-7 bg-[#0b0504] border border-clinicalBorder rounded-xl p-5 flex flex-col justify-between items-center min-h-[440px] relative">
          
          {/* Header toolbar */}
          <div className="w-full flex items-center justify-between text-white border-b border-white/10 pb-3 mb-4">
            <span className="text-[12px] font-bold tracking-wide">Model Attention Diagnostics</span>
            
            {/* View Switch */}
            <div className="bg-[#122b42] p-0.5 rounded border border-white/10 flex text-[11px] font-bold">
              <button
                onClick={() => setViewMode('slider')}
                className={`flex-3 px-3 py-1 rounded transition-all ${viewMode === 'slider' ? 'bg-[#238B8E] text-white' : 'text-paleBlue/65 hover:text-white'}`}
              >
                Slider Overlay
              </button>
              <button
                onClick={() => setViewMode('side-by-side')}
                className={`flex-3 px-3 py-1 rounded transition-all ${viewMode === 'side-by-side' ? 'bg-[#238B8E] text-white' : 'text-paleBlue/65 hover:text-white'}`}
              >
                Side-by-Side
              </button>
            </div>
          </div>

          {/* Interactive Screen Viewer viewport */}
          <div className="flex-1 w-full flex items-center justify-center relative py-4">
            
            {viewMode === 'slider' ? (
              /* SLIDER VIEW MODE */
              <div className="relative w-72 h-72 rounded-full overflow-hidden border-2 border-white/20 select-none bg-black shrink-0">
                {/* Background Layer: Raw Image */}
                <img
                  src={retinaFundus}
                  alt="Raw Fundus"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                
                {/* Foreground Layer: Clipped Grad-CAM Attention Map */}
                <div
                  className="absolute inset-0 h-full overflow-hidden transition-all pointer-events-none border-r border-white/80"
                  style={{ width: `${sliderPos}%` }}
                >
                  <div className="absolute inset-0 w-72 h-72 bg-black shrink-0">
                    <img
                      src={retinaFundus}
                      alt="Grad-CAM Image"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {/* Concentric Heat rings overlay */}
                    <div className="absolute inset-0 pointer-events-none mix-blend-color-dodge">
                      <div className="absolute top-[35%] left-[30%] w-24 h-24 bg-[#B75454] rounded-full opacity-60 filter blur-xl" />
                      <div className="absolute top-[38%] left-[35%] w-12 h-12 bg-warning rounded-full opacity-80 filter blur-lg" />
                      <div className="absolute top-[42%] left-[40%] w-6 h-6 bg-softCyan rounded-full opacity-95 filter blur-md" />
                    </div>
                  </div>
                </div>

                {/* Range Slider handle track overlay */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPos}
                  onChange={handleSliderChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
                />
              </div>
            ) : (
              /* SIDE-BY-SIDE VIEW MODE */
              <div className="flex flex-col sm:flex-row gap-6 w-full justify-center items-center shrink-0">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-52 h-52 rounded-full overflow-hidden border border-white/10 relative bg-black shrink-0">
                    <img src={retinaFundus} alt="Raw View" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[10px] text-white/50 font-mono tracking-widest uppercase">Raw Fundus Image</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-52 h-52 rounded-full overflow-hidden border border-white/10 relative bg-black shrink-0">
                    <img src={retinaFundus} alt="Heat Map View" className="w-full h-full object-cover" />
                    {/* Heat rings overlay */}
                    <div className="absolute inset-0 pointer-events-none mix-blend-color-dodge">
                      <div className="absolute top-[35%] left-[30%] w-20 h-20 bg-[#B75454] rounded-full opacity-60 filter blur-xl" />
                      <div className="absolute top-[38%] left-[35%] w-10 h-10 bg-warning rounded-full opacity-80 filter blur-lg" />
                      <div className="absolute top-[42%] left-[40%] w-5 h-5 bg-softCyan rounded-full opacity-95 filter blur-md" />
                    </div>
                  </div>
                  <span className="text-[10px] text-white/50 font-mono tracking-widest uppercase">Grad-CAM Model Attention</span>
                </div>
              </div>
            )}

          </div>

          <span className="text-[9.5px] text-white/40 font-mono tracking-wider">
            {viewMode === 'slider' ? 'Drag image slider left-to-right to overlay model attention maps.' : 'Side-by-side alignment comparison.'}
          </span>
        </div>

        {/* Right Column: AI predictions summary and doctor clinical sign-off */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Result statistics summary */}
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              AI Assessment Summary
            </h3>

            <div className="space-y-3.5">
              
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">DR Severity Diagnosis</span>
                <strong className="text-[15px] text-primaryNavy block mt-0.5">
                  {drClassificationLabels[screening.predictedClass]}
                </strong>
                <div className="mt-1">
                  <SeverityBadge severity={screening.predictedClass} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-clinicalBg pt-3.5">
                <div>
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">AI Confidence</span>
                  <strong className="text-xl font-extrabold text-[#238B8E] font-mono">
                    {(screening.confidence * 100).toFixed(1)}%
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Review Status</span>
                  <div className="mt-1">
                    <CaseStatusBadge status={screening.status} />
                  </div>
                </div>
              </div>

            </div>

            {/* Severity level indicator spectrum track bar */}
            <div className="space-y-1.5 border-t border-clinicalBg pt-4">
              <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">DR Severity spectrum</span>
              <div className="flex h-2 rounded bg-clinicalBg overflow-hidden border">
                <div className={`flex-1 ${screening.predictedClass === 0 ? 'bg-success' : 'bg-success/20'}`} title="No DR" />
                <div className={`flex-1 ${screening.predictedClass === 1 ? 'bg-medicalBlue' : 'bg-medicalBlue/20'}`} title="Mild" />
                <div className={`flex-1 ${screening.predictedClass === 2 ? 'bg-warning' : 'bg-warning/20'}`} title="Moderate" />
                <div className={`flex-1 ${screening.predictedClass === 3 ? 'bg-[#B75454]/60' : 'bg-[#B75454]/15'}`} title="Severe" />
                <div className={`flex-1 ${screening.predictedClass === 4 ? 'bg-[#B75454]' : 'bg-[#B75454]/20'}`} title="Proliferative" />
              </div>
              <div className="flex justify-between text-[8.5px] font-bold text-secondaryText/60 font-mono">
                <span>HEALTHY</span>
                <span>PROLIFERATIVE</span>
              </div>
            </div>

            <div className="border-t border-clinicalBg pt-4 text-left">
              <p className="text-[10px] text-secondaryText/70 leading-relaxed italic flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" />
                <span>AI-assisted result — requires verification review by a qualified ophthalmologist.</span>
              </p>
            </div>

          </div>

          {/* Clinical Sign-off review form */}
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              Ophthalmologist Clinical Review
            </h3>

            {successMsg && (
              <div className="bg-success/15 border border-success/35 text-success rounded p-3 flex items-start gap-2 text-[11px] leading-relaxed animate-in fade-in duration-150">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4 text-left">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Clinical Assessment Notes</label>
                <textarea
                  rows={3}
                  placeholder="Input detailed diagnostic notes, lesion observations, microaneurysm details, or specialized treatment referrals..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={screening.status === 'REVIEWED'}
                  className="w-full p-2.5 border border-clinicalBorder rounded bg-[#FAFBFA] text-[12.5px] focus:outline-none focus:border-medicalBlue focus:ring-1 focus:ring-medicalBlue disabled:opacity-75 disabled:cursor-not-allowed"
                />
              </div>

              {screening.status === 'PENDING' ? (
                <button
                  type="submit"
                  className="w-full h-10 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm text-[12.5px] transition-all flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Clinical Sign-Off</span>
                </button>
              ) : (
                <div className="p-3 bg-[#EAF3F7] border border-clinicalBorder text-primaryNavy rounded text-[12px] font-semibold flex items-center justify-between">
                  <span>Sign-Off completed by {screening.reviewedBy}</span>
                  <Check className="w-4 h-4 text-success" />
                </div>
              )}
            </form>
          </div>

          {/* Action triggers list */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to={`/dashboard/reports?screeningId=${screening.id}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 border border-clinicalBorder bg-white hover:bg-clinicalBg text-primaryNavy font-semibold p-2.5 rounded shadow-sm text-[12px] transition-colors"
            >
              <FileText className="w-4 h-4 text-[#2878A5]" />
              <span>Generate Diagnostic Report</span>
            </Link>
          </div>

        </div>

      </div>

    </div>
  )
}
