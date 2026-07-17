import { useEffect, useState } from 'react'
import { Search, UserPlus, X, ShieldAlert, Check, Ban, AlertTriangle, Link as LinkIcon, Copy, Loader2, KeyRound } from 'lucide-react'
import { api } from '../../lib/api'

interface Staff {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'DOCTOR' | 'LAB_ASSISTANT' | 'HOSPITAL_ADMIN'
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  createdAt: string
}

export default function StaffManagementPage() {
  const [isAdmin, setIsAdmin] = useState(true)
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(false)
  
  // Filters
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  // Invite Modal States
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'DOCTOR' as 'DOCTOR' | 'LAB_ASSISTANT'
  })
  const [inviteErrors, setInviteErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState('')

  // Reset Password Modal States
  const [showResetModal, setShowResetModal] = useState(false)
  const [resettingUser, setResettingUser] = useState<Staff | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetSuccess, setResetSuccess] = useState('')
  const [resetLoading, setResetLoading] = useState(false)

  const verifyAdminRole = () => {
    const currentRole = localStorage.getItem('retinasight_role') || 'HOSPITAL_ADMIN'
    setIsAdmin(currentRole === 'HOSPITAL_ADMIN')
  }

  const fetchStaff = async () => {
    setLoading(true)
    try {
      const res = await api.getStaff({ search, role: roleFilter })
      if (res.success && res.data) {
        setStaff(res.data.staff || [])
      }
    } catch (err: any) {
      console.error('Error fetching staff list:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    verifyAdminRole()
    fetchStaff()
    
    // Listen to role changes
    const interval = setInterval(verifyAdminRole, 2000)
    return () => clearInterval(interval)
  }, [search, roleFilter])

  // Deactivate/Activate staff
  const toggleStaffStatus = async (id: string, currentStatus: Staff['status']) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      await api.updateStaffStatus(id, newStatus)
      fetchStaff()
    } catch (err: any) {
      alert(`Error updating staff status: ${err.message}`)
    }
  }

  // Form submit handler
  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setGeneratedInviteUrl('')
    const errs: Record<string, string> = {}
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!inviteForm.email.trim()) {
      errs.email = 'Email address is required.'
    } else if (!emailRegex.test(inviteForm.email)) {
      errs.email = 'Please specify a valid email address.'
    }

    setInviteErrors(errs)
    if (Object.keys(errs).length > 0) return

    try {
      const res = await api.inviteStaff(inviteForm.email, inviteForm.role)
      if (res.success && res.data) {
        const token = res.data.invitation.token
        const acceptUrl = `${window.location.origin}/accept-invite/${token}`
        setGeneratedInviteUrl(acceptUrl)
        setSuccessMessage('Staff invitation generated successfully!')
        
        fetchStaff()
        
        // Reset email
        setInviteForm({
          email: '',
          role: 'DOCTOR'
        })
        setInviteErrors({})
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to send invitation')
    }
  }

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resettingUser) return
    setResetError('')
    setResetSuccess('')
    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters long.')
      return
    }

    setResetLoading(true)
    try {
      await api.resetStaffPassword(resettingUser.id, newPassword)
      setResetSuccess(`Password has been reset successfully!`)
      setNewPassword('')
      setTimeout(() => {
        setShowResetModal(false)
        setResettingUser(null)
        setResetSuccess('')
      }, 2000)
    } catch (err: any) {
      setResetError(err.message || 'Failed to reset password.')
    } finally {
      setResetLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedInviteUrl)
    alert('Invitation link copied to clipboard!')
  }

  if (!isAdmin) {
    return (
      <div className="bg-white border border-clinicalBorder rounded-lg p-8 shadow-sm text-center max-w-md mx-auto my-12 space-y-4 select-none">
        <ShieldAlert className="w-12 h-12 text-[#B75454] mx-auto animate-bounce" />
        <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight">Admin Access Restricted</h2>
        <p className="text-[13px] text-secondaryText">
          Your current user profile is registered with a clinical DOCTOR role. Staff administration settings are only accessible by Organization Admins.
        </p>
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
          onClick={() => {
            setErrorMessage('')
            setSuccessMessage('')
            setGeneratedInviteUrl('')
            setShowInviteModal(true)
          }}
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
        
        {loading ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">
            Loading staff list...
          </div>
        ) : staff.length === 0 ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">
            No staff members found.
          </div>
        ) : (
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
                {staff.map((member) => (
                  <tr key={member.id} className="hover:bg-clinicalBg/45 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-primaryNavy">
                      {member.firstName} {member.lastName}
                    </td>
                    <td className="py-3.5 px-4 text-secondaryText font-mono text-[12px]">{member.email}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-secondaryText capitalize text-[12px]">
                        {member.role.toLowerCase().replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded border uppercase tracking-wider ${
                          member.status === 'ACTIVE'
                            ? 'bg-success/10 border-success/35 text-success'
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
                      {member.role !== 'HOSPITAL_ADMIN' && (
                        <div className="flex justify-end gap-3.5 items-center">
                          <button
                            onClick={() => {
                              setResettingUser(member)
                              setNewPassword('')
                              setResetError('')
                              setResetSuccess('')
                              setShowResetModal(true)
                            }}
                            className="inline-flex items-center gap-1 font-bold text-[12px] text-[#2878A5] hover:text-[#238B8E] transition-all"
                            title="Reset Staff Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Reset Password</span>
                          </button>

                          <button
                            onClick={() => toggleStaffStatus(member.id, member.status)}
                            className={`inline-flex items-center gap-1 font-bold text-[12px] transition-all ${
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
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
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

            {errorMessage && (
              <div className="mb-4 bg-critical/10 border border-critical/35 text-critical p-2.5 rounded text-[12px] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 bg-success/10 border border-success/35 text-success p-3 rounded text-[12.5px] space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <Check className="w-4 h-4" />
                  <span>{successMessage}</span>
                </div>
                {generatedInviteUrl && (
                  <div className="flex flex-col gap-1 bg-white/70 p-2 rounded border border-success/20">
                    <span className="text-[10px] uppercase font-bold text-primaryNavy select-none">Invitation Link (Copy this to register the user):</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={generatedInviteUrl}
                        className="bg-clinicalBg/50 border border-clinicalBorder p-1 text-[11px] font-mono flex-1 rounded focus:outline-none"
                      />
                      <button
                        onClick={copyToClipboard}
                        type="button"
                        className="p-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white rounded transition-colors"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleInviteSubmit} className="space-y-4 text-left">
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
                  className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue cursor-pointer"
                >
                  <option value="DOCTOR">Doctor / Ophthalmologist</option>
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
      {/* Reset Password Modal */}
      {showResetModal && resettingUser && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-clinicalBorder rounded-lg w-full max-w-md p-6 shadow-xl relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setShowResetModal(false)
                setResettingUser(null)
              }}
              className="absolute top-4 right-4 text-secondaryText/70 hover:text-primaryNavy p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-primaryNavy tracking-tight border-b border-clinicalBg pb-3 mb-4 text-left flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#2878A5]" />
              <span>Reset Credentials</span>
            </h3>

            <p className="text-[12.5px] text-secondaryText mb-4 text-left">
              Type a new secure password for <strong>{resettingUser.firstName} {resettingUser.lastName}</strong> ({resettingUser.email}).
            </p>

            {resetError && (
              <div className="mb-4 bg-critical/10 border border-critical/35 text-critical p-2.5 rounded text-[12px] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="mb-4 bg-success/10 border border-success/35 text-success p-3 rounded text-[12.5px] flex items-center gap-2 font-bold">
                <Check className="w-4 h-4" />
                <span>{resetSuccess}</span>
              </div>
            )}

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-left">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">New Secure Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={resetLoading}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-clinicalBg">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetModal(false)
                    setResettingUser(null)
                  }}
                  disabled={resetLoading}
                  className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy transition-all text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm transition-all text-[12.5px] flex items-center gap-1.5"
                >
                  {resetLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
