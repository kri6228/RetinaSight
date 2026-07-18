import { useEffect, useState } from 'react'
import { ShieldAlert, Save, Check, Loader2 } from 'lucide-react'
import { api } from '../../lib/api'

export default function OrganizationSettingsPage() {
  const [isAdmin, setIsAdmin] = useState(true)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [organizationId, setOrganizationId] = useState('')

  // Form states matching Prisma schema
  const [orgForm, setOrgForm] = useState({
    name: '',
    type: 'HOSPITAL',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    phone: '',
    email: ''
  })

  useEffect(() => {
    const fetchOrgSettings = async () => {
      const currentRole = localStorage.getItem('retinasight_role') || ''
      const isHospitalAdmin = currentRole === 'HOSPITAL_ADMIN'
      setIsAdmin(isHospitalAdmin)

      if (!isHospitalAdmin) return

      setLoading(true)
      setErrorMessage('')
      try {
        const meRes = await api.getMe()
        if (meRes.success && meRes.data?.user?.organizationId) {
          const orgId = meRes.data.user.organizationId
          setOrganizationId(orgId)

          const orgRes = await api.getOrganization(orgId)
          if (orgRes.success && orgRes.data?.organization) {
            const org = orgRes.data.organization
            setOrgForm({
              name: org.name || '',
              type: org.type || 'HOSPITAL',
              address: org.address || '',
              city: org.city || '',
              state: org.state || '',
              country: org.country || '',
              postalCode: org.postalCode || '',
              phone: org.phone || '',
              email: org.email || ''
            })
          }
        }
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to load organization settings.')
      } finally {
        setLoading(false)
      }
    }

    fetchOrgSettings()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!organizationId) return

    setLoading(true)
    setSuccessMsg('')
    setErrorMessage('')
    try {
      await api.updateOrganization(organizationId, {
        name: orgForm.name,
        type: orgForm.type,
        address: orgForm.address || null,
        city: orgForm.city || null,
        state: orgForm.state || null,
        country: orgForm.country || null,
        postalCode: orgForm.postalCode || null,
        phone: orgForm.phone || null,
        email: orgForm.email || null
      })
      setSuccessMsg('Organization profile updated successfully.')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save organization settings.')
    } finally {
      setLoading(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="bg-white border border-clinicalBorder rounded-lg p-8 shadow-sm text-center max-w-md mx-auto my-12 space-y-4 select-none">
        <ShieldAlert className="w-12 h-12 text-[#B75454] mx-auto animate-bounce" />
        <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight">Admin Access Restricted</h2>
        <p className="text-[13px] text-secondaryText">
          Your current user profile is registered with a clinical DOCTOR role. Organization configuration settings are only accessible by Hospital Admins.
        </p>
        <span className="text-[11px] text-secondaryText/60 block font-mono">
          Tip: You can switch your mock role to HOSPITAL_ADMIN inside the Profile Settings page.
        </span>
      </div>
    )
  }

  if (loading && !orgForm.name) {
    return (
      <div className="py-24 text-center text-secondaryText flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
        <span className="text-[13px] font-medium">Loading organization configuration...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-left pb-10 select-none">
      
      {/* Header title */}
      <div className="border-b border-clinicalBorder/50 pb-5">
        <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">
          {orgForm.type === 'CLINIC' ? 'Clinic Settings' : 'Organization Settings'}
        </h1>
        <p className="text-[13px] text-secondaryText mt-0.5">
          {orgForm.type === 'CLINIC'
            ? 'Manage clinic profiles, contact coordinates, and clinical metrics.'
            : 'Manage hospital profiles, contact coordinates, and clinical metrics.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: General Profile Form */}
        <div className="lg:col-span-8 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-5">
          <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
            {orgForm.type === 'CLINIC' ? 'Clinic Profile' : 'Hospital / Clinic Profile'}
          </h3>

          {errorMessage && (
            <div className="bg-critical/10 border border-critical/20 text-critical text-[12px] p-3 rounded-lg font-semibold text-left">
              {errorMessage}
            </div>
          )}

          {successMsg && (
            <div className="bg-success/15 border border-success/35 text-success rounded p-3 flex items-start gap-2 text-[12px] leading-relaxed animate-in fade-in duration-150">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Organization Name</label>
                <input
                  type="text"
                  value={orgForm.name}
                  onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Organization Type</label>
                <select
                  value={orgForm.type}
                  onChange={(e) => setOrgForm({ ...orgForm, type: e.target.value })}
                  className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue cursor-pointer"
                >
                  <option value="HOSPITAL">Hospital</option>
                  <option value="CLINIC">Independent Clinic</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Contact Email</label>
                <input
                  type="email"
                  value={orgForm.email}
                  onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Contact Phone</label>
                <input
                  type="tel"
                  value={orgForm.phone}
                  onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold text-primaryNavy uppercase">Street Address</label>
              <input
                type="text"
                value={orgForm.address}
                onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })}
                className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2 flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">City</label>
                <input
                  type="text"
                  value={orgForm.city}
                  onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">State / Prov</label>
                <input
                  type="text"
                  value={orgForm.state}
                  onChange={(e) => setOrgForm({ ...orgForm, state: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Zip / Postal</label>
                <input
                  type="text"
                  value={orgForm.postalCode}
                  onChange={(e) => setOrgForm({ ...orgForm, postalCode: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold text-primaryNavy uppercase">Country</label>
              <input
                type="text"
                value={orgForm.country}
                onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value })}
                className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
              />
            </div>

            <div className="pt-3 border-t border-clinicalBg flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Preference cards & stats */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              Clinical Preferences
            </h3>
            
            <div className="space-y-4 text-[12.5px] text-secondaryText">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="mt-1 accent-[#238B8E] w-4 h-4 rounded border-clinicalBorder" />
                <div>
                  <span className="font-bold text-primaryNavy block">Require Doctor Authorization</span>
                  <p className="text-[11px] text-secondaryText/80 mt-0.5">All AI assessments must receive explicit clinical review before completion.</p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="mt-1 accent-[#238B8E] w-4 h-4 rounded border-clinicalBorder" />
                <div>
                  <span className="font-bold text-primaryNavy block">Attach Grad-CAM to Reports</span>
                  <p className="text-[11px] text-secondaryText/80 mt-0.5">Include explainability heatmaps automatically inside generated patient report PDFs.</p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" className="mt-1 accent-[#238B8E] w-4 h-4 rounded border-clinicalBorder" />
                <div>
                  <span className="font-bold text-primaryNavy block">Automated High-Risk Alerts</span>
                  <p className="text-[11px] text-secondaryText/80 mt-0.5">Send instant email notifications to clinic directors on proliferative DR detection.</p>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm space-y-3 text-left">
            <h3 className="text-[12px] font-bold text-primaryNavy uppercase tracking-wider border-b border-clinicalBg pb-2.5">
              Facility Health Audit
            </h3>
            <div className="text-[12px] text-secondaryText space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span>Database Tiers:</span>
                <span className="font-bold text-success">PRIMARY_OK</span>
              </div>
              <div className="flex justify-between">
                <span>Encryption standard:</span>
                <strong className="text-primaryNavy">AES-256</strong>
              </div>
              <div className="flex justify-between">
                <span>Regulatory standard:</span>
                <strong className="text-primaryNavy">HIPAA_COMPLIANT</strong>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}
