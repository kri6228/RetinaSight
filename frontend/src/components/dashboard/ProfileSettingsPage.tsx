import { useEffect, useState } from 'react'
import { Save, Check, RefreshCw } from 'lucide-react'

export default function ProfileSettingsPage() {
  const [successMsg, setSuccessMsg] = useState('')

  // Form states
  const [firstName, setFirstName] = useState('Sarah')
  const [lastName, setLastName] = useState('Jenkins')
  const [email, setEmail] = useState('sarah.jenkins@metroeye.org')
  const [license, setLicense] = useState('LIC-98240-NY')
  const [specialty, setSpecialty] = useState('Retinal Specialist / Ophthalmologist')

  // Simulation role toggle
  const [role, setRole] = useState<'DOCTOR' | 'HOSPITAL_ADMIN' | 'SUPER_ADMIN'>('HOSPITAL_ADMIN')

  useEffect(() => {
    const storedRole = localStorage.getItem('retinasight_role') as any
    const storedName = localStorage.getItem('retinasight_name')
    if (storedRole) setRole(storedRole)
    if (storedName) {
      const cleanName = storedName.replace('Dr. ', '').replace('Admin ', '').replace('Super ', '')
      const parts = cleanName.split(' ')
      setFirstName(parts[0] || '')
      setLastName(parts[1] || '')
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Save state simulating updates
    let docName = `Dr. ${firstName} ${lastName}`
    if (role === 'HOSPITAL_ADMIN') {
      docName = `Admin ${firstName} ${lastName}`
    } else if (role === 'SUPER_ADMIN') {
      docName = `Super ${firstName} ${lastName}`
    }

    localStorage.setItem('retinasight_name', docName)
    localStorage.setItem('retinasight_role', role)

    setSuccessMsg('Personal profile credentials and simulator role updated.')
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const handleRoleToggle = (newRole: 'DOCTOR' | 'HOSPITAL_ADMIN' | 'SUPER_ADMIN') => {
    setRole(newRole)
    localStorage.setItem('retinasight_role', newRole)
    
    let defaultName = 'Dr. Sarah Jenkins'
    if (newRole === 'HOSPITAL_ADMIN') {
      defaultName = 'Admin Thomas Alvarez'
      setFirstName('Thomas')
      setLastName('Alvarez')
      setEmail('thomas.alvarez@metroeye.org')
      setLicense('LIC-98240-NY')
      setSpecialty('Chief Administrator')
    } else if (newRole === 'SUPER_ADMIN') {
      defaultName = 'Super Admin Sterling'
      setFirstName('Admin')
      setLastName('Sterling')
      setEmail('sterling@retinasight.com')
      setLicense('PLAT-0001-HQ')
      setSpecialty('Platform Principal Operator')
    } else {
      setFirstName('Sarah')
      setLastName('Jenkins')
      setEmail('sarah.jenkins@metroeye.org')
      setLicense('LIC-98240-NY')
      setSpecialty('Retinal Specialist / Ophthalmologist')
    }
    localStorage.setItem('retinasight_name', defaultName)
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

        {/* Right Side: Role selector demo HUD */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Simulation Role Switcher details */}
          <div className="bg-[#EAF3F7] border border-[#CEDDE3] rounded-lg p-5 shadow-sm space-y-3.5">
            <div className="flex items-center gap-2 text-primaryNavy">
              <RefreshCw className="w-4.5 h-4.5 animate-spin-slow text-medicalBlue" />
              <h3 className="text-[12px] font-bold uppercase tracking-wider">
                Demo Role Switcher
              </h3>
            </div>
            
            <p className="text-[12px] text-secondaryText leading-relaxed">
              RetinaSight restricts or exposes menus (like Staff lists, Organization configs, or System Audit Logs) depending on user roles. Toggle roles below to inspect all three workflows:
            </p>

            <div className="flex flex-col gap-2 pt-1.5">
              <button
                onClick={() => handleRoleToggle('HOSPITAL_ADMIN')}
                className={`w-full py-2.5 rounded border text-[12.5px] font-bold transition-all text-center ${
                  role === 'HOSPITAL_ADMIN'
                    ? 'bg-[#163A5F] border-[#163A5F] text-white'
                    : 'bg-white border-clinicalBorder text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy'
                }`}
              >
                Hospital Admin Role
              </button>
              <button
                onClick={() => handleRoleToggle('DOCTOR')}
                className={`w-full py-2.5 rounded border text-[12.5px] font-bold transition-all text-center ${
                  role === 'DOCTOR'
                    ? 'bg-[#163A5F] border-[#163A5F] text-white'
                    : 'bg-white border-clinicalBorder text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy'
                }`}
              >
                Clinical Doctor Role
              </button>
              <button
                onClick={() => handleRoleToggle('SUPER_ADMIN')}
                className={`w-full py-2.5 rounded border text-[12.5px] font-bold transition-all text-center ${
                  role === 'SUPER_ADMIN'
                    ? 'bg-[#163A5F] border-[#163A5F] text-white'
                    : 'bg-white border-clinicalBorder text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy'
                }`}
              >
                Platform Super Admin Role
              </button>
            </div>

            <span className="text-[10px] text-secondaryText/60 text-center block pt-1.5 border-t border-clinicalBorder/60">
              Active role is stored in localStorage.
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
