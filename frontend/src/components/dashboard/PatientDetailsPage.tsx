import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, FilePlus, Calendar, Mail, Phone, MapPin, Clock, ArrowRight, User } from 'lucide-react'
import { dbSim, Patient, Screening } from './mockData'
import { SeverityBadge, CaseStatusBadge } from './shared/StatusBadges'

export default function PatientDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [patient, setPatient] = useState<Patient | null>(null)
  const [screenings, setScreenings] = useState<Screening[]>([])

  useEffect(() => {
    if (id) {
      const p = dbSim.getPatientById(id)
      if (p) {
        setPatient(p)
        setScreenings(dbSim.getScreeningsForPatient(id))
      } else {
        navigate('/dashboard/patients')
      }
    }
  }, [id, navigate])

  if (!patient) {
    return (
      <div className="py-12 text-center text-secondaryText text-[14px]">
        Loading patient profile details...
      </div>
    )
  }

  // Calculate Age
  const birthYear = new Date(patient.dateOfBirth).getFullYear()
  const age = new Date().getFullYear() - birthYear

  const latestScreening = screenings[0] // Sort is descending in dbSim simulator

  return (
    <div className="space-y-6 text-left pb-10">
      
      {/* Return link */}
      <Link
        to="/dashboard/patients"
        className="inline-flex items-center gap-1.5 text-secondaryText hover:text-primaryNavy text-[12px] font-bold transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Patient Directory</span>
      </Link>

      {/* Header Profile Title card */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded bg-[#2878A5] flex items-center justify-center text-white font-bold text-xl uppercase">
            {patient.lastName[0] || 'P'}
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-primaryNavy tracking-tight flex items-center gap-2.5">
              <span>{patient.firstName} {patient.lastName}</span>
              <span className="text-[10px] font-mono font-bold bg-[#EAF3F7] text-secondaryText border px-1.5 py-0.5 rounded">
                {patient.patientCode}
              </span>
            </h1>
            <p className="text-[12.5px] text-secondaryText mt-0.5">
              Profile registered on {new Date(patient.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            to={`/dashboard/new-screening?patientId=${patient.id}`}
            className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-[#163A5F] text-white font-bold px-4 py-2 rounded shadow-sm text-[12.5px] transition-all"
          >
            <FilePlus className="w-4.5 h-4.5" />
            <span>Start New Screening</span>
          </Link>
        </div>
      </div>

      {/* Profile Details split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Demographic Card Info */}
        <div className="lg:col-span-4 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-5 h-fit">
          <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
            Patient Demographics
          </h3>
          
          <div className="space-y-3.5 text-[13px] text-secondaryText">
            
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-secondaryText/60 shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Date of Birth (Age)</span>
                <strong className="text-primaryNavy font-semibold">{patient.dateOfBirth} ({age} years old)</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-secondaryText/60 shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Gender Classification</span>
                <strong className="text-primaryNavy font-semibold capitalize">{patient.gender.toLowerCase()}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-secondaryText/60 shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Phone Number</span>
                <strong className="text-primaryNavy font-semibold">{patient.phone || 'No phone recorded'}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-secondaryText/60 shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Email Address</span>
                <strong className="text-primaryNavy font-semibold truncate block max-w-[220px]">{patient.email || 'No email recorded'}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-secondaryText/60 shrink-0" />
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Home Address</span>
                <strong className="text-primaryNavy font-semibold">{patient.address || 'No address recorded'}</strong>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Overview Details & Case history timeline */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Latest AI Assessment view */}
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-3.5">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              Latest AI Assessment
            </h3>

            {latestScreening ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">DR Severity Level</span>
                  <SeverityBadge severity={latestScreening.predictedClass} />
                </div>
                
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Prediction Confidence</span>
                  <strong className="text-[14px] text-[#238B8E] font-bold font-mono">{(latestScreening.confidence * 100).toFixed(1)}%</strong>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Diagnostic Status</span>
                  <CaseStatusBadge status={latestScreening.status} />
                </div>
              </div>
            ) : (
              <div className="py-4 text-secondaryText text-[13px]">
                No assessments have been recorded for this patient. Click "Start New Screening" to initiate analysis.
              </div>
            )}
          </div>

          {/* Timeline Screening History */}
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              Screening Case History ({screenings.length})
            </h3>

            {screenings.length === 0 ? (
              <div className="py-6 text-center text-secondaryText text-[13px]">
                No screening timeline entries found.
              </div>
            ) : (
              <div className="relative border-l-2 border-clinicalBorder pl-6 space-y-6 ml-2 text-left">
                {screenings.map((scr) => (
                  <div key={scr.id} className="relative">
                    {/* Circle Node indicator */}
                    <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-medicalBlue bg-white flex items-center justify-center shrink-0" />
                    
                    <div className="bg-[#FAFBFA] border border-clinicalBorder rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white transition-all duration-150">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-[13.5px] text-primaryNavy font-mono uppercase">Case {scr.id.toUpperCase()}</strong>
                          <SeverityBadge severity={scr.predictedClass} />
                          <CaseStatusBadge status={scr.status} />
                        </div>
                        
                        <div className="flex items-center gap-3 text-[11px] text-secondaryText/70">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(scr.date).toLocaleDateString()} at {new Date(scr.date).toLocaleTimeString()}
                          </span>
                          {scr.reviewedBy && (
                            <span>Reviewed by {scr.reviewedBy}</span>
                          )}
                        </div>

                        {scr.clinicalNotes && (
                          <p className="text-[11.5px] text-secondaryText bg-white p-2.5 rounded border border-clinicalBorder/60 mt-2 italic">
                            "{scr.clinicalNotes}"
                          </p>
                        )}
                      </div>

                      <Link
                        to={`/dashboard/history/${scr.id}`}
                        className="inline-flex items-center gap-1 text-[12.5px] text-medicalBlue hover:text-primaryNavy font-bold transition-all shrink-0"
                      >
                        <span>Inspect Results</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  )
}
