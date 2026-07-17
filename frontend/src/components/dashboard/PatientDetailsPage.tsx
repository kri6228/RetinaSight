import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, FilePlus, Calendar, Mail, Phone, MapPin, Clock, ArrowRight, User, Loader2 } from 'lucide-react'
import { api } from '../../lib/api'
import { SeverityBadge, CaseStatusBadge } from './shared/StatusBadges'

export default function PatientDetailsPage() {
  const role = localStorage.getItem('retinasight_role') || ''
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [patient, setPatient] = useState<any | null>(null)
  const [screenings, setScreenings] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Edit Patient Form states
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'MALE',
    phone: '',
    email: '',
    address: ''
  })
  const [saving, setSaving] = useState(false)
  const [editSuccess, setEditSuccess] = useState(false)
  const [editError, setEditError] = useState('')

  useEffect(() => {
    const fetchPatientDetails = async () => {
      if (!id) return
      setLoading(true)
      setErrorMessage('')
      try {
        const res = await api.getPatient(id)
        if (res.success && res.data) {
          const p = res.data.patient
          setPatient(p)
          setScreenings(p.cases || [])
          setEditForm({
            firstName: p.firstName || '',
            lastName: p.lastName || '',
            dateOfBirth: p.dateOfBirth ? p.dateOfBirth.substring(0, 10) : '',
            gender: p.gender || 'MALE',
            phone: p.phone || '',
            email: p.email || '',
            address: p.address || ''
          })
        } else {
          navigate('/dashboard/patients')
        }
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to fetch patient details.')
      } finally {
        setLoading(false)
      }
    }

    fetchPatientDetails()
  }, [id, navigate])

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setSaving(true)
    setEditError('')
    setEditSuccess(false)
    try {
      const res = await api.updatePatient(id, {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        dateOfBirth: editForm.dateOfBirth ? new Date(editForm.dateOfBirth).toISOString() : null,
        gender: editForm.gender,
        phone: editForm.phone || null,
        email: editForm.email || null,
        address: editForm.address || null
      })
      if (res.success) {
        setEditSuccess(true)
        // Refresh patient data
        const pRes = await api.getPatient(id)
        if (pRes.success && pRes.data?.patient) {
          setPatient(pRes.data.patient)
        }
      }
    } catch (err: any) {
      setEditError(err.message || 'Failed to update patient details.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="py-24 text-center text-secondaryText flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
        <span className="text-[13px] font-medium">Loading patient profile...</span>
      </div>
    )
  }

  if (errorMessage || !patient) {
    return (
      <div className="py-12 text-center max-w-md mx-auto space-y-4">
        <div className="bg-critical/10 border border-critical/20 text-critical text-[13px] p-3.5 rounded-lg font-medium">
          {errorMessage || 'Patient profile could not be found.'}
        </div>
        <Link to="/dashboard/patients" className="inline-flex items-center gap-1.5 text-medicalBlue hover:underline text-[13px] font-bold">
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Patients Directory</span>
        </Link>
      </div>
    )
  }

  // Calculate Age
  const birthYear = patient.dateOfBirth ? new Date(patient.dateOfBirth).getFullYear() : null
  const age = birthYear ? new Date().getFullYear() - birthYear : 'N/A'

  const latestScreening = screenings[0]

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

        {role !== 'HOSPITAL_ADMIN' && (
          <div className="flex gap-3">
            <Link
              to={`/dashboard/new-screening?patientId=${patient.id}`}
              className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-[#163A5F] text-white font-bold px-4 py-2 rounded shadow-sm text-[12.5px] transition-all"
            >
              <FilePlus className="w-4.5 h-4.5" />
              <span>Start New Screening</span>
            </Link>
          </div>
        )}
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

        {/* Right Side: Overview Details & Case history timeline OR Admin Demographic Editor */}
        {role === 'HOSPITAL_ADMIN' ? (
          <div className="lg:col-span-8 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-[12.5px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              Edit Patient Demographic Records
            </h3>

            {editSuccess && (
              <div className="bg-success/15 border border-success/35 text-success rounded p-3 text-[12px] font-bold">
                Patient demographics updated successfully!
              </div>
            )}
            {editError && (
              <div className="bg-critical/10 border border-critical/35 text-critical rounded p-3 text-[12px] font-bold">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">First Name</label>
                <input
                  type="text"
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue"
                  required
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Last Name</label>
                <input
                  type="text"
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue"
                  required
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Date of Birth</label>
                <input
                  type="date"
                  value={editForm.dateOfBirth}
                  onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue"
                  required
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Gender</label>
                <select
                  value={editForm.gender}
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                  className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue cursor-pointer"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Phone Number</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Email Address</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue"
                />
              </div>

              <div className="md:col-span-2 flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Home Address</label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-[#FAFBFA] focus:outline-none focus:border-medicalBlue"
                />
              </div>

              <div className="md:col-span-2 flex justify-end pt-3 border-t border-clinicalBg mt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm transition-all text-[12.5px] flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Demographic Changes</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="lg:col-span-8 space-y-6">
            
            {/* Latest Assessment / Case Status view */}
            <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-3.5">
              <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
                {role === 'LAB_ASSISTANT' ? 'Latest Case Status' : 'Latest AI Assessment'}
              </h3>

              {latestScreening ? (
                role === 'LAB_ASSISTANT' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Diagnostic Status</span>
                      <CaseStatusBadge status={latestScreening.status} />
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Assigned Doctor</span>
                      <strong className="text-[13.5px] text-primaryNavy font-semibold block mt-0.5">
                        {latestScreening.assignedDoctor 
                          ? `Dr. ${latestScreening.assignedDoctor.firstName} ${latestScreening.assignedDoctor.lastName}`
                          : latestScreening.doctorReview?.doctor
                          ? `Dr. ${latestScreening.doctorReview.doctor.firstName} ${latestScreening.doctorReview.doctor.lastName}`
                          : 'Unassigned'}
                      </strong>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Upload Date</span>
                      <strong className="text-[13.5px] text-secondaryText font-medium block mt-0.5">
                        {new Date(latestScreening.createdAt).toLocaleDateString()}
                      </strong>
                    </div>
                  </div>
                ) : latestScreening.prediction ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">DR Severity Level</span>
                      <SeverityBadge severity={latestScreening.prediction.predictedClass} />
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Prediction Confidence</span>
                      <strong className="text-[14px] text-[#238B8E] font-bold font-mono">{(latestScreening.prediction.confidence * 100).toFixed(1)}%</strong>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-secondaryText/50 block">Diagnostic Status</span>
                      <CaseStatusBadge status={latestScreening.status} />
                    </div>
                  </div>
                ) : (
                  <div className="py-4 text-secondaryText text-[13px] flex items-center justify-between">
                    <span>Retinal image uploaded. Inference is ready to be run.</span>
                    <Link to={`/dashboard/history/${latestScreening.id}`} className="px-3.5 py-1.5 bg-[#238B8E] text-white rounded text-[12px] font-bold">
                      View Case
                    </Link>
                  </div>
                )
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
                  {screenings.map((scr) => {
                    const hasPred = scr.prediction !== null && scr.prediction !== undefined
                    const review = scr.doctorReview
                    const doctorName = review && review.doctor ? `Dr. ${review.doctor.firstName} ${review.doctor.lastName}` : null
                    
                    return (
                      <div key={scr.id} className="relative">
                        {/* Circle Node indicator */}
                        <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-medicalBlue bg-white flex items-center justify-center shrink-0" />
                        
                        <div className="bg-[#FAFBFA] border border-clinicalBorder rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white transition-all duration-150">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <strong className="text-[12px] text-primaryNavy font-mono uppercase bg-clinicalBg px-1.5 py-0.5 rounded">
                                ID: {scr.id.substring(0, 8)}...
                              </strong>
                              {role !== 'LAB_ASSISTANT' && hasPred && (
                                <SeverityBadge severity={scr.prediction.predictedClass} />
                              )}
                              <CaseStatusBadge status={scr.status} />
                            </div>
                            
                            <div className="flex items-center gap-3 text-[11px] text-secondaryText/70 mt-1">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {new Date(scr.createdAt).toLocaleDateString()} at {new Date(scr.createdAt).toLocaleTimeString()}
                              </span>
                              {doctorName && (
                                <span>Reviewed by {doctorName}</span>
                              )}
                            </div>

                            {review?.notes && (
                              <p className="text-[11.5px] text-secondaryText bg-white p-2.5 rounded border border-clinicalBorder/60 mt-2 italic">
                                "{review.notes}"
                              </p>
                            )}
                          </div>

                          <Link
                            to={`/dashboard/history/${scr.id}`}
                            className="inline-flex items-center gap-1 text-[12.5px] text-medicalBlue hover:text-primaryNavy font-bold transition-all shrink-0 ml-auto sm:ml-0"
                          >
                            <span>Inspect Results</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

            </div>

          </div>
        )}

      </div>

    </div>
  )
}
