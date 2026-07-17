import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, FileText, Check, ShieldAlert, Loader2, ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react'
import { api } from '../../lib/api'
import { SeverityBadge, CaseStatusBadge } from './shared/StatusBadges'

export default function ScreeningResultPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [caseObj, setCaseObj] = useState<any | null>(null)
  const [patient, setPatient] = useState<any | null>(null)
  const [prediction, setPrediction] = useState<any | null>(null)
  const [review, setReview] = useState<any | null>(null)

  const [rawImageSrc, setRawImageSrc] = useState<string>('')
  const [gradcamImageSrc, setGradcamImageSrc] = useState<string>('')

  // Interactive slider position
  const [sliderPos, setSliderPos] = useState(50)
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider')

  // Image quality viewer zoom and rotation states
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)

  // Review states
  const [notes, setNotes] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  // Active user role to restrict clinical submit reviews to DOCTOR only
  const role = localStorage.getItem('retinasight_role') || 'DOCTOR'

  // Prediction trigger states for Doctors
  const [runningPrediction, setRunningPrediction] = useState(false)
  const [predictionError, setPredictionError] = useState('')

  // Deletion states
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const handleDeleteCase = async () => {
    if (!id) return
    const confirmed = window.confirm(
      'Are you sure you want to cancel and delete this screening case? This action will permanently remove this case and its uploaded images, and cannot be undone.'
    )
    if (!confirmed) return

    setDeleting(true)
    setDeleteError('')
    try {
      await api.deleteCase(id)
      navigate(`/dashboard/patients/${patient?.id || ''}`)
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to cancel the screening case.')
      setDeleting(false)
    }
  }

  const handleTriggerPrediction = async () => {
    if (!id) return
    setRunningPrediction(true)
    setPredictionError('')
    try {
      await api.triggerPrediction(id)
      await fetchScreeningDetails()
    } catch (err: any) {
      setPredictionError(err.message || 'Failed to trigger AI diagnostic inference.')
    } finally {
      setRunningPrediction(false)
    }
  }

  const fetchScreeningDetails = async () => {
    if (!id) return
    setLoading(true)
    setErrorMessage('')
    try {
      const caseRes = await api.getCase(id)
      if (caseRes.success && caseRes.data?.case) {
        const c = caseRes.data.case
        setCaseObj(c)
        
        // Prefer the patient included in the case payload to avoid a second lookup.
        if (c.patient) {
          setPatient(c.patient)
        } else if (c.patientId) {
          const pRes = await api.getPatient(c.patientId)
          if (pRes.success && pRes.data?.patient) {
            setPatient(pRes.data.patient)
          }
        }

        // Fetch RAW image URL
        try {
          const rawUrl = await api.getCaseImageUrl(c.id, 'RAW')
          setRawImageSrc(rawUrl)
        } catch (e) {
          console.warn('Failed to load raw image', e)
        }

        // If prediction exists, fetch prep, gradcam, and review details
        if (c.status === 'PREDICTED' || c.status === 'REVIEWED' || c.status === 'COMPLETED') {
          try {
            const predRes = await api.getCaseReview(c.id)
            if (predRes.success && predRes.data) {
              setPrediction(predRes.data.prediction)
              setReview(predRes.data.review)
              setNotes(predRes.data.review?.notes || '')
            }
          } catch (e) {
            console.warn('Failed to load predictions', e)
          }

          try {
            const gradcamUrl = await api.getCaseImageUrl(c.id, 'GRADCAM')
            setGradcamImageSrc(gradcamUrl)
          } catch (e) {
            console.warn('Failed to load gradcam image', e)
          }
        }
      } else {
        navigate('/dashboard/history')
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load case screening details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchScreeningDetails()
  }, [id])

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPos(Number(e.target.value))
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !prediction) return
    setSubmittingReview(true)
    setSuccessMsg('')
    try {
      await api.submitReview(id, {
        doctorDiagnosis: prediction.prediction, // Match prediction diagnosis
        agreementWithAI: true,
        notes: notes || undefined
      })
      
      // Also complete the case workflow
      await api.completeCase(id)

      setSuccessMsg('Clinical review signed off successfully and saved to patient record.')
      fetchScreeningDetails()
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit clinical review.')
    } finally {
      setSubmittingReview(false)
    }
  }

  const drClassificationLabels = [
    'No Diabetic Retinopathy (Healthy)',
    'Mild Non-Proliferative DR',
    'Moderate Non-Proliferative DR',
    'Severe Non-Proliferative DR',
    'Proliferative Diabetic Retinopathy'
  ]

  if (loading) {
    return (
      <div className="py-24 text-center text-secondaryText flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
        <span className="text-[13px] font-medium">Loading screening diagnostic results...</span>
      </div>
    )
  }

  if (errorMessage || !caseObj || !patient) {
    return (
      <div className="py-12 text-center max-w-md mx-auto space-y-4">
        <div className="bg-critical/10 border border-critical/20 text-critical text-[13px] p-3.5 rounded-lg font-medium">
          {errorMessage || 'Clinical screening case details could not be loaded.'}
        </div>
        <Link to="/dashboard/history" className="inline-flex items-center gap-1.5 text-medicalBlue hover:underline text-[13px] font-bold">
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Screening History</span>
        </Link>
      </div>
    )
  }

  const predClass = prediction ? prediction.predictedClass : 0
  const confidence = prediction ? prediction.confidence : 0
  const isReviewed = caseObj.status === 'REVIEWED' || caseObj.status === 'COMPLETED'
  const reviewerName = review && review.doctor ? `Dr. ${review.doctor.firstName} ${review.doctor.lastName}` : 'Ophthalmologist'

  if (role === 'LAB_ASSISTANT') {
    const isReviewed = caseObj.status === 'REVIEWED' || caseObj.status === 'COMPLETED'
    const docName = caseObj.assignedDoctor
      ? `Dr. ${caseObj.assignedDoctor.firstName} ${caseObj.assignedDoctor.lastName}`
      : 'Ophthalmologist'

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
            CASE_ID: #{caseObj.id.toUpperCase()}
          </span>
        </div>

        {/* Main visual comparison grid layout (simplified) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Image viewer workspace */}
          <div className="lg:col-span-7 bg-[#0b0504] border border-clinicalBorder rounded-xl p-5 flex flex-col justify-between items-center min-h-[440px] relative">
            <div className="w-full flex items-center justify-between text-white border-b border-white/10 pb-3 mb-4">
              <span className="text-[12px] font-bold tracking-wide">Patient Retinal Scan</span>
            </div>

            {/* Viewer viewport */}
            <div className="flex-1 w-full flex items-center justify-center relative py-4">
              <div className="relative w-72 h-72 rounded-full overflow-hidden border-2 border-white/20 select-none bg-black shrink-0">
                {rawImageSrc ? (
                  <img
                    src={rawImageSrc}
                    alt="Raw Fundus Scan"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transition: 'transform 0.1s ease-out'
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-white/50 text-[11px] font-semibold">
                    Loading retinal scan...
                  </div>
                )}

                {/* Crosshair overlay */}
                <div className="absolute inset-0 border border-white/5 pointer-events-none flex items-center justify-center">
                  <div className="w-48 h-48 border border-white/10 rounded-full" />
                  <div className="absolute h-full w-[0.5px] bg-white/5" />
                  <div className="absolute w-full h-[0.5px] bg-white/5" />
                </div>
              </div>

              {/* Hover tools bar */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-deepNavy/85 backdrop-blur-sm border border-white/15 rounded-lg px-3 py-1.5 flex items-center gap-3 text-white">
                <button
                  type="button"
                  onClick={() => setZoom(Math.min(zoom + 0.25, 3))}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(Math.max(zoom - 0.25, 0.75))}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRotation(rotation + 90)}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Rotate 90"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { setZoom(1); setRotation(0) }}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Reset view"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <span className="text-[9.5px] text-white/40 font-mono tracking-wider">
              Quality Assurance view only. AI analytical models are restricted to Doctor views.
            </span>
          </div>

          {/* Right Column: Case Summary */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-4">
              <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
                Retinal Case Summary
              </h3>

              <div className="space-y-3.5 text-[12.5px]">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9.5px] uppercase font-bold text-secondaryText/50 block">Patient Name</span>
                    <strong className="text-primaryNavy block font-bold mt-0.5">{patient.firstName} {patient.lastName}</strong>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase font-bold text-secondaryText/50 block">Patient Code</span>
                    <strong className="text-primaryNavy font-mono block font-bold mt-0.5">{patient.patientCode}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-clinicalBg pt-3">
                  <div>
                    <span className="text-[9.5px] uppercase font-bold text-secondaryText/50 block">Case Status</span>
                    <div className="mt-1"><CaseStatusBadge status={caseObj.status} /></div>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase font-bold text-secondaryText/50 block">Assigned Doctor</span>
                    <strong className="text-primaryNavy block font-bold mt-0.5">{docName}</strong>
                  </div>
                </div>

                <div className="border-t border-clinicalBg pt-3">
                  <span className="text-[9.5px] uppercase font-bold text-secondaryText/50 block">Uploaded On</span>
                  <span className="text-secondaryText font-semibold block mt-0.5">
                    {new Date(caseObj.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Doctor Clinical Notes Summary */}
            <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-3">
              <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
                Ophthalmologist Clinical Review
              </h3>

              {isReviewed ? (
                <div className="space-y-3 text-left">
                  <div className="p-3 bg-[#EAF3F7] rounded border border-clinicalBorder/55">
                    <span className="text-[9px] uppercase font-bold text-[#2878A5] block mb-1">Final Diagnosis Notes / Summary</span>
                    <p className="text-[13px] text-primaryNavy font-medium leading-relaxed italic">
                      "{notes || 'No assessment notes written.'}"
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-secondaryText/80">
                    <span>Reviewed by: {docName}</span>
                    {review?.reviewedAt && (
                      <span>{new Date(review.reviewedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#FAFBFA] border border-clinicalBorder rounded text-center space-y-2">
                  <ShieldAlert className="w-6 h-6 text-warning mx-auto" />
                  <p className="text-[12.5px] text-secondaryText font-bold">
                    Clinical Review Pending
                  </p>
                  <p className="text-[11.5px] text-secondaryText/65 leading-relaxed">
                    Retinal scan has been safely assigned to <strong>{docName}</strong>. Once reviewed, doctor prescription summaries will be displayed here.
                  </p>
                </div>
              )}
            </div>

            {/* Cancel Screening button for Lab Assistants */}
            {!isReviewed && (
              <div className="pt-3">
                <button
                  onClick={handleDeleteCase}
                  disabled={deleting}
                  className="w-full h-10 border border-critical/35 bg-critical/5 hover:bg-critical/10 text-critical font-bold rounded shadow-sm text-[12.5px] transition-all flex items-center justify-center gap-1.5"
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldAlert className="w-4 h-4" />
                  )}
                  <span>{deleting ? 'Cancelling...' : 'Cancel & Delete Screening'}</span>
                </button>
                {deleteError && (
                  <div className="text-[11.5px] text-critical font-bold mt-2 text-center">
                    {deleteError}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ── DOCTOR / HOSPITAL_ADMIN View (Full diagnostics & ML trigger control) ──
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
          CASE_ID: #{caseObj.id.toUpperCase()}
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
                {rawImageSrc ? (
                  <img
                    src={rawImageSrc}
                    alt="Raw Fundus"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-white/50 text-[11px] font-semibold">
                    Loading retinal scan...
                  </div>
                )}
                
                {/* Foreground Layer: Clipped Grad-CAM Attention Map */}
                <div
                  className="absolute inset-0 h-full overflow-hidden transition-all pointer-events-none border-r border-white/80"
                  style={{ width: `${sliderPos}%` }}
                >
                  <div className="absolute inset-0 w-72 h-72 bg-black shrink-0">
                    {gradcamImageSrc ? (
                      <img
                        src={gradcamImageSrc}
                        alt="Grad-CAM Image"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-white/50 text-[11px] font-semibold">
                        {prediction ? 'Loading Grad-CAM attention...' : 'AI Prediction Pending'}
                      </div>
                    )}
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
                  <div className="w-52 h-52 rounded-full overflow-hidden border border-white/10 relative bg-black shrink-0 flex items-center justify-center">
                    {rawImageSrc ? (
                      <img src={rawImageSrc} alt="Raw View" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white/40 text-[10px]">No raw scan loaded</span>
                    )}
                  </div>
                  <span className="text-[10px] text-white/50 font-mono tracking-widest uppercase">Raw Fundus Image</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-52 h-52 rounded-full overflow-hidden border border-white/10 relative bg-black shrink-0 flex items-center justify-center">
                    {gradcamImageSrc ? (
                      <img src={gradcamImageSrc} alt="Heat Map View" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white/40 text-[10px]">
                        {prediction ? 'Loading Grad-CAM...' : 'No AI Grad-CAM output'}
                      </span>
                    )}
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
                  {prediction ? drClassificationLabels[predClass] : 'Awaiting Inference Trigger'}
                </strong>
                <div className="mt-1">
                  {prediction && <SeverityBadge severity={predClass} />}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-clinicalBg pt-3.5">
                <div>
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">AI Confidence</span>
                  <strong className="text-xl font-extrabold text-[#238B8E] font-mono">
                    {prediction ? `${(confidence * 100).toFixed(1)}%` : '—'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Review Status</span>
                  <div className="mt-1">
                    <CaseStatusBadge status={caseObj.status} />
                  </div>
                </div>
              </div>

            </div>

            {/* Severity level indicator spectrum track bar */}
            {prediction && (
              <div className="space-y-1.5 border-t border-clinicalBg pt-4">
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">DR Severity spectrum</span>
                <div className="flex h-2 rounded bg-clinicalBg overflow-hidden border">
                  <div className={`flex-1 ${predClass === 0 ? 'bg-success' : 'bg-success/20'}`} title="No DR" />
                  <div className={`flex-1 ${predClass === 1 ? 'bg-medicalBlue' : 'bg-medicalBlue/20'}`} title="Mild" />
                  <div className={`flex-1 ${predClass === 2 ? 'bg-warning' : 'bg-warning/20'}`} title="Moderate" />
                  <div className={`flex-1 ${predClass === 3 ? 'bg-[#B75454]/60' : 'bg-[#B75454]/15'}`} title="Severe" />
                  <div className={`flex-1 ${predClass === 4 ? 'bg-[#B75454]' : 'bg-[#B75454]/20'}`} title="Proliferative" />
                </div>
                <div className="flex justify-between text-[8.5px] font-bold text-secondaryText/60 font-mono">
                  <span>HEALTHY</span>
                  <span>PROLIFERATIVE</span>
                </div>
              </div>
            )}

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
                  placeholder={prediction ? "Input detailed diagnostic notes, lesion observations, microaneurysm details, or specialized treatment referrals..." : "Awaiting AI inference prediction results first..."}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isReviewed || !prediction || role !== 'DOCTOR'}
                  className="w-full p-2.5 border border-clinicalBorder rounded bg-[#FAFBFA] text-[12.5px] focus:outline-none focus:border-medicalBlue focus:ring-1 focus:ring-medicalBlue disabled:opacity-75 disabled:cursor-not-allowed"
                />
              </div>

              {!prediction ? (
                role === 'DOCTOR' ? (
                  <div className="p-4 border-2 border-dashed border-medicalBlue/40 bg-medicalBlue/5 rounded-lg text-center space-y-3">
                    <p className="text-[12.5px] text-primaryNavy font-semibold leading-relaxed">
                      AI diagnostic inference is pending for this scan. Trigger prediction to analyze severity and generate attention maps.
                    </p>
                    {predictionError && (
                      <div className="text-[11.5px] text-critical font-bold">{predictionError}</div>
                    )}
                    <button
                      type="button"
                      onClick={handleTriggerPrediction}
                      disabled={runningPrediction}
                      className="w-full h-10 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm text-[12.5px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {runningPrediction ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Running ML Inference...</span>
                        </>
                      ) : (
                        <span>Run AI Diagnostic Inference</span>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-[#FAFBFA] border border-clinicalBorder text-secondaryText text-center rounded text-[12px] italic">
                    Waiting for assigned Doctor to trigger AI diagnostics.
                  </div>
                )
              ) : !isReviewed ? (
                role === 'DOCTOR' ? (
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full h-10 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm text-[12.5px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {submittingReview ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>Submit Clinical Sign-Off</span>
                  </button>
                ) : (
                  <div className="p-3 bg-[#FAFBFA] border border-clinicalBorder text-secondaryText text-center rounded text-[12px] italic">
                    Clinical sign-off can only be submitted by registered Doctors.
                  </div>
                )
              ) : (
                <div className="p-3 bg-[#EAF3F7] border border-clinicalBorder text-primaryNavy rounded text-[12px] font-semibold flex items-center justify-between">
                  <span>Sign-Off completed by {reviewerName}</span>
                  <Check className="w-4 h-4 text-success" />
                </div>
              )}
            </form>
          </div>

          {/* Action triggers list */}
          <div className="flex flex-col sm:flex-row gap-3">
            {role !== 'LAB_ASSISTANT' && (
              <Link
                to={`/dashboard/reports?caseId=${caseObj.id}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 border border-clinicalBorder bg-white hover:bg-clinicalBg text-primaryNavy font-semibold p-2.5 rounded shadow-sm text-[12px] transition-colors"
              >
                <FileText className="w-4 h-4 text-[#2878A5]" />
                <span>Generate Diagnostic Report</span>
              </Link>
            )}

            {!isReviewed && (
              <button
                onClick={handleDeleteCase}
                disabled={deleting}
                className="flex-1 inline-flex items-center justify-center gap-1.5 border border-critical/35 bg-critical/5 hover:bg-critical/10 text-critical font-bold p-2.5 rounded shadow-sm text-[12px] transition-all"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <span>{deleting ? 'Cancelling...' : 'Cancel & Delete Screening'}</span>
              </button>
            )}
          </div>
          {deleteError && (
            <div className="text-[11.5px] text-critical font-bold mt-2 text-center">
              {deleteError}
            </div>
          )}

        </div>

      </div>

    </div>
  )
}
