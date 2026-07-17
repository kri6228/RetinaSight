import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Search,
  Upload,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Loader2,
  ArrowRight,
  UserPlus
} from 'lucide-react'
import { api } from '../../lib/api'

export default function NewScreeningPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialPatientId = searchParams.get('patientId')

  // Steps state: 1 = Select Patient, 2 = Upload Image, 3 = Review Image, 4 = AI Analysis
  const [step, setStep] = useState(1)
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null)
  
  // Step 1 states
  const [searchQuery, setSearchQuery] = useState('')
  const [patientMatches, setPatientMatches] = useState<any[]>([])
  
  // Step 2 states
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageSrc, setImageSrc] = useState<string>('')
  const [uploadError, setUploadError] = useState('')

  // Step 3 states: dark viewer zoom
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)

  // Doctor Assignment states for LAB_ASSISTANT role
  const role = localStorage.getItem('retinasight_role') || 'DOCTOR'
  const [doctors, setDoctors] = useState<any[]>([])
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('')
  const [loadingDoctors, setLoadingDoctors] = useState(false)

  // Step 4 states: simulated processing logs
  const [logs, setLogs] = useState<string[]>([])
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')

  // Load active doctors if user is LAB_ASSISTANT
  useEffect(() => {
    if (role === 'LAB_ASSISTANT') {
      const loadDoctors = async () => {
        setLoadingDoctors(true)
        try {
          const res = await api.getStaff({ role: 'DOCTOR' })
          if (res.success && res.data?.staff) {
            const activeDocs = (res.data.staff || []).filter((d: any) => d.status === 'ACTIVE')
            setDoctors(activeDocs)
            if (activeDocs.length > 0) {
              setSelectedDoctorId(activeDocs[0].id)
            }
          }
        } catch (err) {
          console.error('Failed to load doctors list', err)
        } finally {
          setLoadingDoctors(false)
        }
      }
      loadDoctors()
    }
  }, [role])

  // Autoload patient if provided in URL queries
  useEffect(() => {
    const loadInitialPatient = async () => {
      if (initialPatientId) {
        try {
          const res = await api.getPatient(initialPatientId)
          if (res.success && res.data?.patient) {
            setSelectedPatient(res.data.patient)
            setStep(2)
          }
        } catch (err) {
          console.error('Failed to load initial patient', err)
        }
      }
    }
    loadInitialPatient()
  }, [initialPatientId])

  // Search filter
  useEffect(() => {
    const searchPatients = async () => {
      try {
        const res = await api.getPatients({ search: searchQuery, page: 1, limit: 10 })
        if (res.success && res.data) {
          setPatientMatches(res.data.patients || [])
        }
      } catch (err) {
        console.error('Failed to load search patients', err)
      }
    }
    searchPatients()
  }, [searchQuery])

  // Step 2: Handle File Drop
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Invalid format. Please upload a clinical JPEG/PNG image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File too large. Maximum supported fundus scan size is 10MB.')
      return
    }
    setUploadError('')
    setImageFile(file)
    setImageSrc(URL.createObjectURL(file))
    setStep(3)
  }

  // Step 4: Run AI analysis workflow
  const runAnalysis = async (patientObj: any) => {
    if (!imageFile) return
    setStep(4)
    setLogs(['[' + new Date().toLocaleTimeString() + '] Initializing secure pipeline connection...'])
    setAnalysisProgress(15)
    setErrorMessage('')

    try {
      // 1. Create PatientCase
      setLogs((prev) => [...prev, '[' + new Date().toLocaleTimeString() + '] Registering clinical case record...'])
      const caseRes = await api.createCase({
        patientId: patientObj.id,
        notes: 'Retinal DR Screening requested',
        assignedDoctorId: role === 'LAB_ASSISTANT' ? selectedDoctorId : undefined
      })
      const caseId = caseRes.data.case.id
      setAnalysisProgress(40)

      // 2. Upload Case Image
      setLogs((prev) => [...prev, '[' + new Date().toLocaleTimeString() + '] Uploading raw retinal scan...'])
      try {
        await api.uploadCaseImage(caseId, imageFile)
      } catch (uploadErr: any) {
        setLogs((prev) => [...prev, '[' + new Date().toLocaleTimeString() + '] ❌ Image upload failed. Rolling back case registration...'])
        try {
          await api.deleteCase(caseId)
        } catch (delErr) {
          console.error('Failed to rollback orphaned case', delErr)
        }
        throw uploadErr
      }
      
      if (role === 'LAB_ASSISTANT') {
        setAnalysisProgress(100)
        const docName = doctors.find(d => d.id === selectedDoctorId)
          ? `Dr. ${doctors.find(d => d.id === selectedDoctorId).firstName} ${doctors.find(d => d.id === selectedDoctorId).lastName}`
          : 'assigned Ophthalmologist'
        setLogs((prev) => [
          ...prev, 
          '[' + new Date().toLocaleTimeString() + '] Scan uploaded successfully.',
          '[' + new Date().toLocaleTimeString() + '] Case assigned to ' + docName + '.',
          '[' + new Date().toLocaleTimeString() + '] Awaiting Doctor verification. Routing to patient file...'
        ])
        setTimeout(() => {
          navigate(`/dashboard/patients/${patientObj.id}`)
        }, 2000)
      } else {
        setAnalysisProgress(70)
        // 3. Trigger Prediction (DOCTOR only)
        setLogs((prev) => [...prev, '[' + new Date().toLocaleTimeString() + '] Executing neural network inference & Grad-CAM...'])
        await api.triggerPrediction(caseId)
        setAnalysisProgress(100)
        setLogs((prev) => [...prev, '[' + new Date().toLocaleTimeString() + '] Case saved. Directing to diagnostics board...'])

        setTimeout(() => {
          navigate(`/dashboard/history/${caseId}`)
        }, 1000)
      }
    } catch (err: any) {
      console.error(err)
      setErrorMessage(err.message || 'AI diagnostic pipeline execution failed.')
      setLogs((prev) => [...prev, '[' + new Date().toLocaleTimeString() + '] ❌ Execution Error: ' + (err.message || 'Prediction failed')])
    }
  }

  return (
    <div className="space-y-6 text-left pb-10">
      
      {/* Header title */}
      <div className="border-b border-clinicalBorder/50 pb-5">
        <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">New Retinal Screening</h1>
        <p className="text-[13px] text-secondaryText mt-0.5">Start diagnostic pipeline workflows for registered patients.</p>
      </div>

      {/* 5-Step Stepper Progress indicators bar */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex items-center justify-between text-[11.5px] font-bold text-secondaryText select-none overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${step >= 1 ? 'bg-primaryNavy text-white border-primaryNavy' : 'border-clinicalBorder text-secondaryText'}`}>1</span>
          <span className={step === 1 ? 'text-primaryNavy font-extrabold' : ''}>Select Patient</span>
        </div>
        <ArrowRight className="w-4 h-4 text-clinicalBorder shrink-0" />
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${step >= 2 ? 'bg-primaryNavy text-white border-primaryNavy' : 'border-clinicalBorder text-secondaryText'}`}>2</span>
          <span className={step === 2 ? 'text-primaryNavy font-extrabold' : ''}>Upload Scan</span>
        </div>
        <ArrowRight className="w-4 h-4 text-clinicalBorder shrink-0" />
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${step >= 3 ? 'bg-primaryNavy text-white border-primaryNavy' : 'border-clinicalBorder text-secondaryText'}`}>3</span>
          <span className={step === 3 ? 'text-primaryNavy font-extrabold' : ''}>Quality Review</span>
        </div>
        <ArrowRight className="w-4 h-4 text-clinicalBorder shrink-0" />
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${step >= 4 ? 'bg-primaryNavy text-white border-primaryNavy' : 'border-clinicalBorder text-secondaryText'}`}>4</span>
          <span className={step === 4 ? 'text-primaryNavy font-extrabold' : ''}>AI Classification</span>
        </div>
      </div>

      {/* Dynamic step workspaces */}
      <div className="min-h-[360px] bg-white border border-clinicalBorder rounded-lg p-6 shadow-sm flex flex-col justify-center items-center">
        
        {/* Step 1: Select Patient */}
        {step === 1 && (
          <div className="w-full max-w-md space-y-5 text-center">
            <div>
              <h3 className="text-[14px] font-bold text-primaryNavy uppercase tracking-wide">Select Patient Record</h3>
              <p className="text-[12.5px] text-secondaryText mt-1">Search for an existing patient to initiate retinal screening.</p>
            </div>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search patient by Name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
              />
            </div>

            {/* List patient matches */}
            <div className="border border-clinicalBorder/80 rounded divide-y divide-clinicalBg text-left max-h-56 overflow-y-auto">
              {patientMatches.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPatient(p)
                    setStep(2)
                  }}
                  className="w-full px-4 py-3 hover:bg-[#EAF3F7] transition-all flex items-center justify-between"
                >
                  <div>
                    <strong className="text-[13px] text-primaryNavy">{p.firstName} {p.lastName}</strong>
                    <span className="text-[10.5px] text-secondaryText block mt-0.5">DOB: {p.dateOfBirth} | {p.phone}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-[#EAF3F7] text-secondaryText border px-1.5 py-0.5 rounded">
                    {p.patientCode}
                  </span>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-clinicalBg text-center">
              <Link
                to="/dashboard/patients"
                className="inline-flex items-center gap-1.5 text-medicalBlue hover:text-primaryNavy text-[12.5px] font-bold"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register a new patient first</span>
              </Link>
            </div>
          </div>
        )}

        {/* Step 2: Upload Retinal Image */}
        {step === 2 && selectedPatient && (
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="text-left bg-lightClinicalBlue/45 border border-clinicalBorder/60 rounded-lg p-3">
              <span className="text-[9px] font-bold text-secondaryText/60 tracking-wider uppercase block">Active Patient</span>
              <strong className="text-[13px] text-primaryNavy block">{selectedPatient.firstName} {selectedPatient.lastName} ({selectedPatient.patientCode})</strong>
            </div>

            <div>
              <h3 className="text-[14px] font-bold text-primaryNavy uppercase tracking-wide">Upload Fundus Scan</h3>
              <p className="text-[12.5px] text-secondaryText mt-1">Select or drag in a high-resolution fundus retinal image.</p>
            </div>

            {/* Drag and Drop Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                if (e.dataTransfer.files[0]) handleFileChange(e.dataTransfer.files[0])
              }}
              className="border-2 border-dashed border-clinicalBorder hover:border-[#238B8E] rounded-lg p-8 bg-clinicalBg/20 cursor-pointer flex flex-col items-center justify-center space-y-3 transition-colors"
            >
              <Upload className="w-8 h-8 text-secondaryText/50" />
              <div className="text-[12.5px] text-secondaryText">
                <span className="font-bold text-medicalBlue">Click to browse</span> or drag & drop image file
              </div>
              <span className="text-[10px] text-secondaryText/50 block">Supported formats: JPG, PNG (Max 10MB)</span>
              
              <input
                type="file"
                id="fundus-file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileChange(e.target.files[0])
                }}
              />
              <label htmlFor="fundus-file" className="absolute inset-0 cursor-pointer w-full h-full opacity-0" />
            </div>

            {uploadError && (
              <span className="text-[11px] text-critical font-bold">{uploadError}</span>
            )}
            
            <button
              onClick={() => setStep(1)}
              className="text-[12.5px] text-secondaryText hover:text-primaryNavy hover:underline font-bold transition-all"
            >
              Change Patient selection
            </button>
          </div>
        )}

        {/* Step 3: Review Image (Diagnostic dark container) */}
        {step === 3 && imageSrc && selectedPatient && (
          <div className="w-full space-y-5 text-center flex flex-col justify-center items-center">
            
            <div className="w-full flex items-center justify-between border-b border-clinicalBg pb-3 max-w-2xl">
              <div className="text-left">
                <span className="text-[9px] font-bold text-secondaryText/60 tracking-wider uppercase">Active Patient</span>
                <strong className="text-[13px] text-primaryNavy block">{selectedPatient.firstName} {selectedPatient.lastName}</strong>
              </div>
              <span className="text-[12px] font-bold text-[#238B8E]">Quality Verification View</span>
            </div>

            {/* Dark medical image box */}
            <div className="relative w-full max-w-lg h-80 rounded-lg bg-[#0e0705] border border-clinicalBorder flex items-center justify-center overflow-hidden">
              <img
                src={imageSrc}
                alt="Retinal Preview"
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  transition: 'transform 0.1s ease-out'
                }}
                className="max-w-[90%] max-h-[90%] object-contain shadow-md rounded"
              />

              {/* Ticks/Crosshair overlay */}
              <div className="absolute inset-0 border border-white/5 pointer-events-none flex items-center justify-center">
                <div className="w-48 h-48 border border-white/10 rounded-full" />
                <div className="absolute h-full w-[0.5px] bg-white/5" />
                <div className="absolute w-full h-[0.5px] bg-white/5" />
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
                  onClick={() => {
                    setZoom(1)
                    setRotation(0)
                  }}
                  className="p-1 hover:bg-white/10 rounded"
                  title="Reset view"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {role === 'LAB_ASSISTANT' && (
              <div className="w-full max-w-lg text-left space-y-1.5 border border-clinicalBorder rounded-lg p-4 bg-clinicalBg/20">
                <label className="text-[11.5px] font-bold text-primaryNavy uppercase tracking-wide">Assign Doctor for Clinical Review</label>
                {loadingDoctors ? (
                  <div className="flex items-center gap-2 text-[12px] text-secondaryText">
                    <Loader2 className="w-4 h-4 animate-spin text-[#238B8E]" />
                    <span>Retrieving active Doctors...</span>
                  </div>
                ) : doctors.length === 0 ? (
                  <div className="text-[12px] text-critical font-bold">
                    No active Doctors found. Ask your Administrator to activate a Doctor account.
                  </div>
                ) : (
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="w-full h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-white text-mainText focus:outline-none focus:border-[#238B8E] cursor-pointer font-medium"
                  >
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        Dr. {doc.firstName} {doc.lastName} ({doc.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => {
                  setImageSrc('')
                  setStep(2)
                }}
                className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy transition-all text-[12.5px]"
              >
                Re-upload Image
              </button>
              
              <button
                onClick={() => runAnalysis(selectedPatient)}
                disabled={role === 'LAB_ASSISTANT' && !selectedDoctorId}
                className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm transition-all text-[12.5px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {role === 'LAB_ASSISTANT' ? 'Confirm Image & Assign Doctor' : 'Confirm Image & Analyze'}
              </button>
            </div>

          </div>
        )}

        {/* Step 4: AI Analysis Pipeline log terminal */}
        {step === 4 && selectedPatient && (
          <div className="w-full max-w-lg space-y-6 text-left">
            <div className="text-center">
              <h3 className="text-[14px] font-bold text-primaryNavy uppercase tracking-wide">AI Analysis Pipeline</h3>
              <p className="text-[12.5px] text-secondaryText mt-1">Simulating preprocessing and inference execution metrics...</p>
            </div>

            {/* Simulated progress tracker */}
            <div className="w-full bg-[#EAF3F7] rounded-full h-2 overflow-hidden border">
              <div
                className="bg-[#238B8E] h-2 transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              />
            </div>

            {/* Scroll terminal console box */}
            <div className="bg-deepNavy text-warmWhite p-4 rounded-lg font-mono text-[11px] h-44 overflow-y-auto space-y-1.5 border border-white/10 shadow-inner">
              {logs.map((log, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="text-softCyan shrink-0">&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
              {!errorMessage && analysisProgress < 100 && (
                <div className="flex items-center gap-1.5 text-softCyan pt-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Running diagnostic inference...</span>
                </div>
              )}
            </div>

            {errorMessage && (
              <div className="bg-critical/10 border border-critical/20 text-critical text-[12.5px] p-3.5 rounded-lg font-medium flex flex-col gap-2">
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="self-end px-3 py-1 bg-critical text-white rounded text-[11.5px] font-bold hover:bg-critical/95"
                >
                  Retry Analysis
                </button>
              </div>
            )}

            <div className="text-[10px] text-secondaryText/60 text-center font-mono uppercase tracking-wide">
              PIPELINE PORT: 5000_inference // MODEL_V: 1.0.4_RESNET
            </div>
          </div>
        )}

      </div>

    </div>
  )
}
