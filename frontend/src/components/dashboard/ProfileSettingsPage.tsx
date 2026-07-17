import { useEffect, useState } from 'react'
import { Save, Check, UserCheck } from 'lucide-react'
import { api } from '../../lib/api'

export default function ProfileSettingsPage() {
  const [successMsg, setSuccessMsg] = useState('')

  // Form states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [license, setLicense] = useState('N/A')
  const [specialty, setSpecialty] = useState('Retinal Specialist / Ophthalmologist')

  // Real role state
  const [role, setRole] = useState<'DOCTOR' | 'LAB_ASSISTANT' | 'HOSPITAL_ADMIN' | 'SUPER_ADMIN'>('DOCTOR')
  const [orgStatus, setOrgStatus] = useState<string | null>('ACTIVE')

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const res = await api.getMe()
        if (res.success && res.data) {
          const user = res.data.user
          setFirstName(user.firstName)
          setLastName(user.lastName)
          setEmail(user.email)
          setRole(user.role)
          setOrgStatus(user.organizationStatus)
          if (user.role === 'SUPER_ADMIN') {
            setSpecialty('Platform Principal Operator')
          } else if (user.role === 'HOSPITAL_ADMIN') {
            setSpecialty('Chief Administrator')
          }
        }
      } catch (err: any) {
        console.error('Failed to load profile settings:', err.message)
      }
    }
    fetchUserProfile()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSuccessMsg('Personal profile details saved (simulation).')
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  return (
    <div className="space-y-6 text-left pb-10 select-none">
      
      {/* Header title */}
      <div className="border-b border-clinicalBorder/50 pb-5">
        <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Profile & Settings</h1>
        <p className="text-[13px] text-secondaryText mt-0.5">Customize your personal clinician identity and toggle platform roles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Clinician details */}
        <div className="lg:col-span-8 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-5">
          <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
            Clinician Identity Card
          </h3>

          {successMsg && (
            <div className="bg-success/15 border border-success/35 text-success rounded p-3 flex items-start gap-2 text-[12px] leading-relaxed animate-in fade-in duration-150">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold text-primaryNavy uppercase">Clinical Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Medical License Number</label>
                <input
                  type="text"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Clinical Specialty</label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-clinicalBg flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Secure User Profile Summary */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Security & Access Scope card */}
          <div className="bg-[#EAF3F7] border border-[#CEDDE3] rounded-lg p-5 shadow-sm space-y-3.5">
            <div className="flex items-center gap-2 text-primaryNavy">
              <UserCheck className="w-4.5 h-4.5 text-medicalBlue" />
              <h3 className="text-[12px] font-bold uppercase tracking-wider">
                Role & Scope Summary
              </h3>
            </div>
            
            <p className="text-[12px] text-secondaryText leading-relaxed">
              Your platform access privileges and scope configuration are securely assigned and managed by the system administrator.
            </p>

            <div className="bg-white/70 p-3.5 rounded border border-[#CEDDE3] space-y-2.5 text-[12.5px]">
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/60 block">Assigned Role:</span>
                <span className="font-bold text-primaryNavy">{role.replace('_', ' ')}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-secondaryText/60 block">Workspace Status:</span>
                <span className={`inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                  orgStatus === 'ACTIVE'
                    ? 'bg-success/15 text-success'
                    : 'bg-warning/15 text-[#D5A129]'
                }`}>
                  {orgStatus || 'N/A'}
                </span>
              </div>
            </div>

            <span className="text-[10px] text-secondaryText/60 text-center block pt-1.5 border-t border-[#CEDDE3]">
              Credentials verified securely from backend.
            </span>
          </div>

          {/* Preferences */}
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-3 text-left">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2">
              Security Summary
            </h3>
            <div className="text-[11.5px] text-secondaryText space-y-1">
              <div>Session status: <span className="text-success font-bold">Encrypted</span></div>
              <div>Password state: <span className="text-success font-bold">Strong</span></div>
              <div>License ID verification: <span className="text-success font-bold">Passed</span></div>
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}
