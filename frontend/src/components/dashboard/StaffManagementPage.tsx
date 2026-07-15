import { useEffect, useState } from 'react'
import { Search, UserPlus, X, ShieldAlert, Check, Ban } from 'lucide-react'
import { dbSim, Staff } from './mockData'

export default function StaffManagementPage() {
  const [isAdmin, setIsAdmin] = useState(true)
  const [staff, setStaff] = useState<Staff[]>([])
  
  // Filters
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  // Invite Modal States
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteForm, setInviteForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'DOCTOR' as Staff['role']
  })
  const [inviteErrors, setInviteErrors] = useState<Record<string, string>>({})

  const verifyAdminRole = () => {
    const currentRole = localStorage.getItem('retinasight_role') || 'HOSPITAL_ADMIN'
    setIsAdmin(currentRole === 'HOSPITAL_ADMIN')
  }

  const fetchStaff = () => {
    setStaff(dbSim.getStaffList())
  }

  useEffect(() => {
    verifyAdminRole()
    fetchStaff()
    
    // Listen to role changes
    const interval = setInterval(verifyAdminRole, 1000)
    return () => clearInterval(interval)
  }, [])

  // Filter staff list
  const filteredStaff = staff.filter((s) => {
    const nameMatch = `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
                      s.email.toLowerCase().includes(search.toLowerCase())
    const roleMatch = roleFilter ? s.role === roleFilter : true
    return nameMatch && roleMatch
  })

  // Form submit handler
  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    
    if (!inviteForm.firstName.trim()) errs.firstName = 'First name is required.'
    if (!inviteForm.lastName.trim()) errs.lastName = 'Last name is required.'
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!inviteForm.email.trim()) {
      errs.email = 'Email address is required.'
    } else if (!emailRegex.test(inviteForm.email)) {
      errs.email = 'Please specify a valid email address.'
    }

    setInviteErrors(errs)
    if (Object.keys(errs).length > 0) return

    dbSim.inviteStaff(inviteForm.firstName, inviteForm.lastName, inviteForm.email, inviteForm.role)
    fetchStaff()
    setShowInviteModal(false)
    
    // Reset Form
    setInviteForm({
      firstName: '',
      lastName: '',
      email: '',
      role: 'DOCTOR'
    })
    setInviteErrors({})
  }

  // Deactivate/Activate staff
  const toggleStaffStatus = (id: string, currentStatus: Staff['status']) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    dbSim.updateStaffStatus(id, newStatus)
    fetchStaff()
  }

  // Edit role in-line
  const handleRoleChange = (id: string, newRole: Staff['role']) => {
    dbSim.updateStaffRole(id, newRole)
    fetchStaff()
  }

  if (!isAdmin) {
    return (
      <div className="bg-white border border-clinicalBorder rounded-lg p-8 shadow-sm text-center max-w-md mx-auto my-12 space-y-4 select-none">
        <ShieldAlert className="w-12 h-12 text-[#B75454] mx-auto animate-bounce" />
        <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight">Admin Access Restricted</h2>
        <p className="text-[13px] text-secondaryText">
          Your current user profile is registered with a clinical DOCTOR role. Staff administration settings are only accessible by Organization Admins.
        </p>
        <span className="text-[11px] text-secondaryText/60 block font-mono">
          Tip: You can switch your mock role to HOSPITAL_ADMIN inside the Profile Settings page.
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-left pb-10 select-none">
      
      {/* Header title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-clinicalBorder/50 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Staff Management</h1>
          <p className="text-[13px] text-secondaryText mt-0.5">Manage credentials, invite clinical specialists, and configure roles.</p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all"
        >
          <UserPlus className="w-4.5 h-4.5" />
          <span>Invite Staff</span>
        </button>
      </div>

      {/* Filter panel */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search staff by Name or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
          />
        </div>

        {/* Drop filters */}
        <div className="flex items-center gap-3">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="HOSPITAL_ADMIN">Hospital Admin</option>
            <option value="DOCTOR">Doctor</option>
            <option value="LAB_ASSISTANT">Lab Assistant</option>
          </select>
        </div>

      </div>

      {/* Staff lists Grid */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-clinicalBorder/80 bg-clinicalBg/30 text-secondaryText font-bold">
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Role Classification</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Registration Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-clinicalBg">
              {filteredStaff.map((member) => (
                <tr key={member.id} className="hover:bg-clinicalBg/45 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-primaryNavy">
                    {member.firstName} {member.lastName}
                  </td>
                  <td className="py-3.5 px-4 text-secondaryText font-mono text-[12.5px]">{member.email}</td>
                  <td className="py-3.5 px-4 text-secondaryText">
                    <select
                      value={member.role}
                      onChange={(e) => handleRoleChange(member.id, e.target.value as any)}
                      className="bg-transparent border border-clinicalBorder/40 rounded px-1.5 py-0.5 text-[12px] font-bold text-primaryNavy focus:outline-none focus:border-medicalBlue cursor-pointer"
                    >
                      <option value="HOSPITAL_ADMIN">Hospital Admin</option>
                      <option value="DOCTOR">Doctor</option>
                      <option value="LAB_ASSISTANT">Lab Assistant</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded border uppercase tracking-wider ${
                        member.status === 'ACTIVE'
                          ? 'bg-success/10 border-success/35 text-success'
                          : member.status === 'INVITED'
                          ? 'bg-[#EAF3F7] border-[#CEDDE3] text-[#2878A5]'
                          : 'bg-critical/10 border-critical/35 text-critical'
                      }`}
                    >
                      {member.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-secondaryText">
                    {new Date(member.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => toggleStaffStatus(member.id, member.status)}
                      disabled={member.status === 'INVITED'}
                      className={`inline-flex items-center gap-1 font-bold text-[12.5px] transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        member.status === 'ACTIVE'
                          ? 'text-[#B75454] hover:text-red-800'
                          : 'text-[#4C8B72] hover:text-emerald-800'
                      }`}
                    >
                      {member.status === 'ACTIVE' ? (
                        <>
                          <Ban className="w-3.5 h-3.5" />
                          <span>Deactivate</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Activate</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Invite Modal Form */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-clinicalBorder rounded-lg w-full max-w-md p-6 shadow-xl relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowInviteModal(false)}
              className="absolute top-4 right-4 text-secondaryText/70 hover:text-primaryNavy p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-primaryNavy tracking-tight border-b border-clinicalBg pb-3 mb-4 text-left">
              Invite Clinical Staff
            </h3>

            <form onSubmit={handleInviteSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">First Name</label>
                  <input
                    type="text"
                    value={inviteForm.firstName}
                    onChange={(e) => setInviteForm({ ...inviteForm, firstName: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {inviteErrors.firstName && <span className="text-[10px] text-critical font-bold">{inviteErrors.firstName}</span>}
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Last Name</label>
                  <input
                    type="text"
                    value={inviteForm.lastName}
                    onChange={(e) => setInviteForm({ ...inviteForm, lastName: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {inviteErrors.lastName && <span className="text-[10px] text-critical font-bold">{inviteErrors.lastName}</span>}
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Email Address</label>
                <input
                  type="email"
                  placeholder="doctor@hospital.com"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
                {inviteErrors.email && <span className="text-[10px] text-critical font-bold">{inviteErrors.email}</span>}
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Workspace Role</label>
                <select
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as any })}
                  className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                >
                  <option value="DOCTOR">Doctor / Ophthalmologist</option>
                  <option value="HOSPITAL_ADMIN">Hospital Administrator</option>
                  <option value="LAB_ASSISTANT">Lab Assistant / Technician</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-clinicalBg">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy transition-all text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm transition-all text-[12.5px]"
                >
                  Send Invitation Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
