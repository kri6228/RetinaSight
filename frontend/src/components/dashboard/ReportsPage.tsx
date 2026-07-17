import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Printer, FileText, ShieldAlert, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { api } from '../../lib/api'
import { SeverityBadge } from './shared/StatusBadges'
import logo from '../../assets/logo.png'

export default function ReportsPage() {
  const [searchParams] = useSearchParams()
  const activeScreeningId = searchParams.get('screeningId') || searchParams.get('caseId')

  const [cases, setCases] = useState<any[]>([])
  const [activeCase, setActiveCase] = useState<any | null>(null)
  const [activePat, setActivePat] = useState<any | null>(null)
  const [activePred, setActivePred] = useState<any | null>(null)
  const [activeReview, setActiveReview] = useState<any | null>(null)
  const [rawImageSrc, setRawImageSrc] = useState<string>('')

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [expandedPatients, setExpandedPatients] = useState<Record<string, boolean>>({})

  const toggleExpand = (patientId: string) => {
    setExpandedPatients((prev) => ({
      ...prev,
      [patientId]: !prev[patientId]
    }))
  }

  const fetchScreenings = async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await api.getCases({ page: 1, limit: 100 })
      if (res.success && res.data) {
        const reviewed = (res.data.cases || []).filter(
          (c: any) => c.status === 'REVIEWED' || c.status === 'COMPLETED'
        )
        setCases(reviewed)
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to retrieve clinical reports directory.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchScreenings()
  }, [])

  useEffect(() => {
    if (cases.length > 0) {
      const firstPatientId = cases[0].patient?.id
      if (firstPatientId) {
        setExpandedPatients((prev) => ({ ...prev, [firstPatientId]: true }))
      }
    }
  }, [cases])

  useEffect(() => {
    const fetchActiveReportData = async () => {
      if (!activeScreeningId) {
        setActiveCase(null)
        setActivePat(null)
        setActivePred(null)
        setActiveReview(null)
        setRawImageSrc('')
        return
      }
      setLoading(true)
      try {
        const caseRes = await api.getCase(activeScreeningId)
        if (caseRes.success && caseRes.data?.case) {
          const c = caseRes.data.case
          setActiveCase(c)
          setActivePred(c.prediction || null)
          setActiveReview(c.doctorReview || null)
          
          if (c.patient) {
            setActivePat(c.patient)
          } else if (c.patientId) {
            const pRes = await api.getPatient(c.patientId)
            if (pRes.success && pRes.data?.patient) {
              setActivePat(pRes.data.patient)
            }
          }

          try {
            const preferredImageType = c.images?.find((image: any) => image.type === 'RAW')?.type
              || c.images?.find((image: any) => image.type === 'PREPROCESSED')?.type
              || c.images?.find((image: any) => image.type === 'GRADCAM')?.type
              || 'RAW'
            const url = await api.getCaseImageUrl(c.id, preferredImageType)
            setRawImageSrc(url)
          } catch (e) {
            console.warn('Failed to load raw image for report', e)
          }
        }
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to load report document details.')
      } finally {
        setLoading(false)
      }
    }

    fetchActiveReportData()
  }, [activeScreeningId])

  const handlePrint = () => {
    window.print()
  }

  const drClassificationLabels = [
    'No Diabetic Retinopathy (Healthy)',
    'Mild Non-Proliferative DR',
    'Moderate Non-Proliferative DR',
    'Severe Non-Proliferative DR',
    'Proliferative Diabetic Retinopathy'
  ]

  if (loading && !cases.length && !activeCase) {
    return (
      <div className="py-24 text-center text-secondaryText flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
        <span className="text-[13px] font-medium">Compiling report details...</span>
      </div>
    )
  }

  // If a specific report is selected, render the document layout
  if (activeCase && activePat) {
    const predClass = activePred ? activePred.predictedClass : 0
    const confidence = activePred ? activePred.confidence : 0
    const notes = activeReview?.notes || 'No clinical review notes attached.'
    const reviewerName = activeReview && activeReview.doctor 
      ? `Dr. ${activeReview.doctor.firstName} ${activeReview.doctor.lastName}`
      : 'Ophthalmologist'
    const reviewDate = activeReview?.createdAt || activeCase.updatedAt

    return (
      <div className="space-y-6 text-left pb-10 max-w-4xl mx-auto print:bg-white print:p-0 select-none">
        
        {/* Navigation control (hidden on print) */}
        <div className="flex items-center justify-between border-b border-clinicalBorder/50 pb-5 print:hidden">
          <Link
            to="/dashboard/reports"
            className="inline-flex items-center gap-1.5 text-secondaryText hover:text-primaryNavy text-[12px] font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Reports Directory</span>
          </Link>

          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2 rounded shadow-sm text-[12.5px] transition-all"
            >
              <Printer className="w-4.5 h-4.5" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* Printable Report Document Card Frame */}
        <div className="bg-white border border-clinicalBorder rounded-lg p-8 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
          
          {/* Document Header */}
          <div className="flex items-center justify-between border-b-2 border-primaryNavy pb-4">
            <div className="flex items-center gap-2.5">
              <img src={logo} alt="RetinaSight Logo" className="w-10 h-10 object-contain shrink-0" />
              <div className="text-left">
                <span className="font-heading font-extrabold text-[18px] text-primaryNavy tracking-tight">
                  Retina<span className="text-[#2878A5]">Sight</span>
                </span>
                <span className="text-[8px] font-bold text-secondaryText/60 tracking-wider block uppercase">
                  AI-Assisted Retinal Diagnostic Suite
                </span>
              </div>
            </div>
            
            <div className="text-right font-mono text-[10px] text-secondaryText">
              <div>REPORT_NO: #{activeCase.id.substring(0, 8).toUpperCase()}-RP</div>
              <div>DATE GENERATED: {new Date().toLocaleDateString()}</div>
            </div>
          </div>

          <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight uppercase text-center">
            DIABETIC RETINOPATHY SCREENING REPORT
          </h2>

          {/* Section 1: Demographics metadata */}
          <div className="grid grid-cols-2 gap-6 bg-clinicalBg/30 border border-clinicalBorder rounded-lg p-4 text-[12px]">
            <div className="space-y-1.5">
              <h4 className="text-[10px] font-bold text-primaryNavy uppercase tracking-wider">Patient Details</h4>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-secondaryText">Name:</span>
                <strong className="col-span-2 text-primaryNavy">{activePat.firstName} {activePat.lastName}</strong>
                
                <span className="text-secondaryText">Patient ID:</span>
                <strong className="col-span-2 text-primaryNavy font-mono">{activePat.patientCode}</strong>
                
                <span className="text-secondaryText">DOB:</span>
                <span className="col-span-2">{activePat.dateOfBirth}</span>
                
                <span className="text-secondaryText">Gender:</span>
                <span className="col-span-2 capitalize">{activePat.gender.toLowerCase()}</span>
              </div>
            </div>

            <div className="space-y-1.5 border-l border-clinicalBorder/60 pl-6">
              <h4 className="text-[10px] font-bold text-primaryNavy uppercase tracking-wider">Clinical Context</h4>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-secondaryText">Facility:</span>
                <strong className="col-span-2 text-primaryNavy">{activePat.organizationName || 'RetinaSight Affiliated Clinic'}</strong>
                
                <span className="text-secondaryText">Ophthalmologist:</span>
                <strong className="col-span-2 text-primaryNavy">{reviewerName}</strong>
                
                <span className="text-secondaryText">Screen Date:</span>
                <span className="col-span-2">{new Date(activeCase.createdAt).toLocaleDateString()}</span>
                
                <span className="text-secondaryText">Status:</span>
                <span className="col-span-2 text-success font-bold">Clinical Sign-Off Completed</span>
              </div>
            </div>
          </div>

          {/* Section 2: AI assessment results & Visual attachment */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
            
            <div className="md:col-span-8 space-y-4">
              <h3 className="text-[11.5px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2">
                Diagnostic Outcome
              </h3>
              
              <div className="space-y-3.5 text-[12.5px]">
                <div>
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">AI Screening Inference</span>
                  <strong className="text-[14px] text-primaryNavy block mt-0.5">
                    {drClassificationLabels[predClass]}
                  </strong>
                  <div className="mt-1">
                    <SeverityBadge severity={predClass} />
                  </div>
                </div>

                <div className="flex gap-8 border-t border-clinicalBg pt-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Prediction Confidence</span>
                    <strong className="text-lg font-extrabold text-[#238B8E] font-mono">{(confidence * 100).toFixed(1)}%</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Model Version</span>
                    <span className="font-mono text-secondaryText text-[12px] block mt-1">1.0.4_RESNET</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center gap-1.5">
              <div className="w-28 h-28 rounded-full overflow-hidden border border-clinicalBorder relative bg-black shrink-0 flex items-center justify-center">
                {rawImageSrc ? (
                  <img src={rawImageSrc} alt="Raw Scan" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white/40 text-[9px]">Loading scan...</span>
                )}
              </div>
              <span className="text-[9px] text-secondaryText/60 font-mono uppercase tracking-wider">Fundus Scan Image</span>
            </div>

          </div>

          {/* Section 3: Clinical Review Sign-off */}
          <div className="border-t border-clinicalBorder/80 pt-4 space-y-2">
            <h3 className="text-[11.5px] font-bold text-primaryNavy uppercase tracking-wider">Ophthalmologist Assessment Notes</h3>
            <div className="bg-[#FAFBFA] border border-clinicalBorder rounded p-4 text-[12.5px] text-secondaryText italic leading-relaxed min-h-[80px]">
              "{notes}"
            </div>
          </div>

          {/* Section 4: Signature fields */}
          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-clinicalBg">
            <div className="text-left text-[11px] text-secondaryText/70 space-y-1">
              <div>Verification timestamp:</div>
              <div className="font-mono font-bold text-primaryNavy">
                {new Date(reviewDate).toLocaleString()}
              </div>
            </div>

            <div className="text-right flex flex-col items-end justify-end space-y-2">
              <div className="border-t border-clinicalBorder/80 w-44 pt-1.5 text-center text-[11px] text-secondaryText font-bold">
                Clinical Signature Sign-Off
              </div>
              <span className="text-[10px] text-secondaryText/50 uppercase font-mono tracking-widest">{reviewerName}</span>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="border-t border-clinicalBorder/60 pt-4 text-left">
            <p className="text-[9px] text-secondaryText/50 leading-relaxed italic flex items-start gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-secondaryText/40 shrink-0 mt-0.5" />
              <span>
                Disclaimer: RetinaSight diagnostic predictions are computed using deep convolutional neural networks to support decisions. Final diagnoses must always be checked and authorized by qualified clinical professionals.
              </span>
            </p>
          </div>

        </div>

      </div>
    )
  }

  // Otherwise, render list directory of reports available
  return (
    <div className="space-y-6 text-left pb-10 select-none">
      
      {/* Header title */}
      <div className="border-b border-clinicalBorder/50 pb-5">
        <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Diagnostic Clinical Reports</h1>
        <p className="text-[13px] text-secondaryText mt-0.5">Generate, audit, and print report summaries for reviewed cases.</p>
      </div>

      {errorMessage && (
        <div className="bg-critical/10 border border-critical/20 text-critical text-[13px] p-3.5 rounded-lg font-medium">
          {errorMessage}
        </div>
      )}

      {/* Reports Listing Grid grouped by patient */}
      <div className="space-y-4 min-h-[200px] relative">
        
        {loading ? (
          <div className="bg-white border border-clinicalBorder rounded-lg flex flex-col items-center justify-center py-20 gap-2 text-secondaryText shadow-sm">
            <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
            <span className="text-[13px] font-medium">Loading reports directory...</span>
          </div>
        ) : cases.length === 0 ? (
          <div className="bg-white border border-clinicalBorder rounded-lg py-16 text-center text-secondaryText text-[13.5px] shadow-sm">
            No reviewed screening cases are currently available to generate reports. Mark screenings as Reviewed first.
          </div>
        ) : (
          (() => {
            // Group cases by patient
            const patientGroups: Record<string, { patient: any; cases: any[] }> = {}
            cases.forEach((c) => {
              const pId = c.patient?.id || 'unknown'
              if (!patientGroups[pId]) {
                patientGroups[pId] = {
                  patient: c.patient || { firstName: 'Unknown', lastName: 'Patient', patientCode: 'N/A', id: 'unknown' },
                  cases: []
                }
              }
              patientGroups[pId].cases.push(c)
            })
            const groupedPatients = Object.values(patientGroups)

            return groupedPatients.map((group) => {
              const p = group.patient
              const isExpanded = !!expandedPatients[p.id]

              return (
                <div key={p.id} className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden text-left transition-all duration-200">
                  {/* Patient Accordion Header Row */}
                  <button
                    onClick={() => toggleExpand(p.id)}
                    className="w-full bg-clinicalBg/20 hover:bg-clinicalBg/35 border-b border-clinicalBorder/80 px-4 py-3.5 flex items-center justify-between transition-colors focus:outline-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#2878A5] text-white flex items-center justify-center font-bold text-[13.5px] uppercase">
                        {p.lastName?.[0] || 'P'}
                      </div>
                      <div className="text-left">
                        <h3 className="font-extrabold text-primaryNavy text-[14px] leading-snug">
                          {p.firstName} {p.lastName}
                        </h3>
                        <span className="text-[10.5px] font-mono font-bold text-secondaryText/75">
                          Patient ID: {p.patientCode}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className="text-[11px] bg-[#EAF3F7] text-[#2878A5] font-extrabold px-2.5 py-0.5 rounded border border-[#2878A5]/10">
                        {group.cases.length} {group.cases.length === 1 ? 'Report' : 'Reports'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-secondaryText/70" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-secondaryText/70" />
                      )}
                    </div>
                  </button>

                  {/* Expandable Case list inside this patient */}
                  {isExpanded && (
                    <div className="overflow-x-auto animate-in fade-in slide-in-from-top-1 duration-150">
                      <table className="w-full text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-clinicalBorder bg-[#FAFBFA] text-secondaryText text-[11px] font-bold tracking-wide uppercase">
                            <th className="py-2.5 px-4">Report No</th>
                            <th className="py-2.5 px-4">Review Date</th>
                            <th className="py-2.5 px-4">AI Diagnosis</th>
                            <th className="py-2.5 px-4">Ophthalmologist</th>
                            <th className="py-2.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-clinicalBg">
                          {group.cases.map((s) => {
                            const predClass = s.prediction?.predictedClass || 0
                            const doctorName = s.doctorReview && s.doctorReview.doctor
                              ? `Dr. ${s.doctorReview.doctor.firstName} ${s.doctorReview.doctor.lastName}`
                              : 'Ophthalmologist'
                            
                            return (
                              <tr key={s.id} className="hover:bg-clinicalBg/25 transition-colors">
                                <td className="py-3 px-4 font-mono font-bold text-[#2878A5]">
                                  #{s.id.substring(0, 8).toUpperCase()}-RP
                                </td>
                                <td className="py-3 px-4 text-secondaryText">
                                  {s.doctorReview?.createdAt ? new Date(s.doctorReview.createdAt).toLocaleDateString() : 'N/A'}
                                </td>
                                <td className="py-3 px-4">
                                  <SeverityBadge severity={predClass} />
                                </td>
                                <td className="py-3 px-4 text-secondaryText font-semibold">
                                  {doctorName}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <Link
                                    to={`/dashboard/reports?caseId=${s.id}`}
                                    className="inline-flex items-center gap-1 text-[#238B8E] hover:text-primaryNavy font-bold transition-all text-[12px]"
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>Inspect Report</span>
                                  </Link>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )
            })
          })()
        )}

      </div>

    </div>
  )
}
