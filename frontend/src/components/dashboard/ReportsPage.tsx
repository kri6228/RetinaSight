import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Printer, FileText, ShieldAlert } from 'lucide-react'
import { dbSim, Screening, Patient } from './mockData'
import { SeverityBadge } from './shared/StatusBadges'
import logo from '../../assets/logo.png'
import retinaFundus from '../../assets/retina_fundus.png'

export default function ReportsPage() {
  const [searchParams] = useSearchParams()
  const activeScreeningId = searchParams.get('screeningId')

  const [screenings, setScreenings] = useState<Screening[]>([])
  const [activeScr, setActiveScr] = useState<Screening | null>(null)
  const [activePat, setActivePat] = useState<Patient | null>(null)

  useEffect(() => {
    // Only display reports for reviewed screenings
    const reviewed = dbSim.getScreenings().filter((s) => s.status === 'REVIEWED')
    setScreenings(reviewed)
  }, [])

  useEffect(() => {
    if (activeScreeningId) {
      const scr = dbSim.getScreeningById(activeScreeningId)
      if (scr) {
        setActiveScr(scr)
        const p = dbSim.getPatientById(scr.patientId)
        if (p) setActivePat(p)
      }
    } else {
      setActiveScr(null)
      setActivePat(null)
    }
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

  // If a specific report is selected, render the document layout
  if (activeScr && activePat) {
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
              <div>REPORT_NO: #{activeScr.id.toUpperCase()}-RP</div>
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
                <strong className="col-span-2 text-primaryNavy">Metro Eye Hospital</strong>
                
                <span className="text-secondaryText">Ophthalmologist:</span>
                <strong className="col-span-2 text-primaryNavy">{activeScr.reviewedBy || 'Unassigned'}</strong>
                
                <span className="text-secondaryText">Screen Date:</span>
                <span className="col-span-2">{new Date(activeScr.date).toLocaleDateString()}</span>
                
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
                    {drClassificationLabels[activeScr.predictedClass]}
                  </strong>
                  <div className="mt-1">
                    <SeverityBadge severity={activeScr.predictedClass} />
                  </div>
                </div>

                <div className="flex gap-8 border-t border-clinicalBg pt-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Prediction Confidence</span>
                    <strong className="text-lg font-extrabold text-[#238B8E] font-mono">{(activeScr.confidence * 100).toFixed(1)}%</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Model Version</span>
                    <span className="font-mono text-secondaryText text-[12px] block mt-1">1.0.4_RESNET</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center gap-1.5">
              <div className="w-28 h-28 rounded-full overflow-hidden border border-clinicalBorder relative bg-black shrink-0">
                <img src={retinaFundus} alt="Raw Scan" className="w-full h-full object-cover" />
              </div>
              <span className="text-[9px] text-secondaryText/60 font-mono uppercase tracking-wider">Fundus Scan Image</span>
            </div>

          </div>

          {/* Section 3: Clinical Review Sign-off */}
          <div className="border-t border-clinicalBorder/80 pt-4 space-y-2">
            <h3 className="text-[11.5px] font-bold text-primaryNavy uppercase tracking-wider">Ophthalmologist Assessment Notes</h3>
            <div className="bg-[#FAFBFA] border border-clinicalBorder rounded p-4 text-[12.5px] text-secondaryText italic leading-relaxed min-h-[80px]">
              {activeScr.clinicalNotes ? `"${activeScr.clinicalNotes}"` : 'No clinical review notes attached.'}
            </div>
          </div>

          {/* Section 4: Signature fields */}
          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-clinicalBg">
            <div className="text-left text-[11px] text-secondaryText/70 space-y-1">
              <div>Verification timestamp:</div>
              <div className="font-mono font-bold text-primaryNavy">
                {activeScr.reviewedAt ? new Date(activeScr.reviewedAt).toLocaleString() : 'Pending verification'}
              </div>
            </div>

            <div className="text-right flex flex-col items-end justify-end space-y-2">
              <div className="border-t border-clinicalBorder/80 w-44 pt-1.5 text-center text-[11px] text-secondaryText font-bold">
                Clinical Signature Sign-Off
              </div>
              <span className="text-[10px] text-secondaryText/50 uppercase font-mono tracking-widest">{activeScr.reviewedBy || 'Dr. Sarah Jenkins'}</span>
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

      {/* Reports Listing Grid */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden">
        
        {screenings.length === 0 ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">
            No reviewed screening cases are currently available to generate reports. Mark screenings as Reviewed first.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-clinicalBorder/80 bg-clinicalBg/30 text-secondaryText font-bold">
                  <th className="py-3 px-4">Report No</th>
                  <th className="py-3 px-4">Patient Name</th>
                  <th className="py-3 px-4">Patient ID</th>
                  <th className="py-3 px-4">Review Date</th>
                  <th className="py-3 px-4">AI Diagnosis</th>
                  <th className="py-3 px-4">Ophthalmologist</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinicalBg">
                {screenings.map((s) => (
                  <tr key={s.id} className="hover:bg-clinicalBg/45 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#2878A5]">#{s.id.toUpperCase()}-RP</td>
                    <td className="py-3.5 px-4 font-bold text-primaryNavy">{s.patientName}</td>
                    <td className="py-3.5 px-4 font-mono text-secondaryText">{s.patientCode}</td>
                    <td className="py-3.5 px-4 text-secondaryText">
                      {s.reviewedAt ? new Date(s.reviewedAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4">
                      <SeverityBadge severity={s.predictedClass} />
                    </td>
                    <td className="py-3.5 px-4 text-secondaryText font-semibold">
                      {s.reviewedBy}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/dashboard/reports?screeningId=${s.id}`}
                        className="inline-flex items-center gap-1.5 text-[#238B8E] hover:text-primaryNavy font-bold transition-all text-[12.5px]"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Inspect Report</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  )
}
