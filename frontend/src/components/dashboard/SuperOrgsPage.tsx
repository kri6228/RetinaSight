import { useEffect, useState } from 'react'
import { Plus, Search, X, Check, Ban, Building2, AlertTriangle, ChevronRight, UserPlus, Users, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react'
import { api } from '../../lib/api'

interface Organization {
  id: string
  name: string
  type: 'HOSPITAL' | 'CLINIC'
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'REJECTED'
  city: string | null
  country: string | null
  phone: string | null
  email: string | null
  address: string | null
  state: string | null
  createdAt: string
}

interface Admin {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  status: string
  createdAt: string
}

const statusColor: Record<string, string> = {
  ACTIVE:    'bg-success/10 border-success/35 text-success',
  PENDING:   'bg-warning/10 border-warning/35 text-[#c28400]',
  SUSPENDED: 'bg-critical/10 border-critical/35 text-critical',
  REJECTED:  'bg-critical/10 border-critical/35 text-critical',
  INACTIVE:  'bg-clinicalBg border-clinicalBorder text-secondaryText',
}

export default function SuperOrgsPage() {
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [loading, setLoading] = useState(false)

  // Search & Filter
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Org Detail Panel
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null)
  const [admins, setAdmins] = useState<Admin[]>([])
  const [adminsLoading, setAdminsLoading] = useState(false)

  // Add Org Modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [newOrg, setNewOrg] = useState({ name: '', type: 'HOSPITAL' as 'HOSPITAL' | 'CLINIC', city: '', country: 'India' })
  const [orgErrors, setOrgErrors] = useState<Record<string, string>>({})
  const [orgSubmitError, setOrgSubmitError] = useState('')

  // Create Admin Modal
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [newAdmin, setNewAdmin] = useState({ firstName: '', lastName: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [adminErrors, setAdminErrors] = useState<Record<string, string>>({})
  const [adminSubmitError, setAdminSubmitError] = useState('')
  const [adminSubmitting, setAdminSubmitting] = useState(false)

  // ── Data Fetching ──────────────────────────────────────────────────────────

  const fetchOrgs = async () => {
    setLoading(true)
    try {
      const res = await api.getOrganizations({ search, type: typeFilter, status: statusFilter })
      if (res.success && res.data) setOrgs(res.data.organizations || [])
    } catch (err: any) {
      console.error('Error fetching organizations:', err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchAdmins = async (orgId: string) => {
    setAdminsLoading(true)
    setAdmins([])
    try {
      const res = await api.getOrgAdmins(orgId)
      if (res.success && res.data) setAdmins(res.data.admins || [])
    } catch (err: any) {
      console.warn('Failed to load admins:', err.message)
    } finally {
      setAdminsLoading(false)
    }
  }

  useEffect(() => { fetchOrgs() }, [search, typeFilter, statusFilter])

  // ── Actions ────────────────────────────────────────────────────────────────

  const handleOpenOrg = (org: Organization) => {
    setSelectedOrg(org)
    fetchAdmins(org.id)
  }

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.updateOrganizationStatus(id, newStatus)
      fetchOrgs()
      // Refresh selected org status in panel
      if (selectedOrg?.id === id) {
        setSelectedOrg(prev => prev ? { ...prev, status: newStatus as any } : prev)
      }
    } catch (err: any) {
      alert(`Error updating status: ${err.message}`)
    }
  }

  const handleAddOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setOrgSubmitError('')
    const errs: Record<string, string> = {}
    if (!newOrg.name.trim()) errs.name = 'Organization name is required.'
    if (!newOrg.city.trim()) errs.city = 'City is required.'
    setOrgErrors(errs)
    if (Object.keys(errs).length > 0) return
    try {
      const res = await api.createOrganization({ name: newOrg.name, type: newOrg.type, city: newOrg.city, country: newOrg.country })
      if (res.success) {
        fetchOrgs()
        setShowAddModal(false)
        setNewOrg({ name: '', type: 'HOSPITAL', city: '', country: 'India' })
        setOrgErrors({})
      }
    } catch (err: any) {
      setOrgSubmitError(err.message || 'Failed to register center')
    }
  }

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrg) return
    setAdminSubmitError('')
    const errs: Record<string, string> = {}
    if (!newAdmin.firstName.trim()) errs.firstName = 'First name is required.'
    if (!newAdmin.lastName.trim()) errs.lastName = 'Last name is required.'
    if (!newAdmin.email.trim()) errs.email = 'Email is required.'
    if (newAdmin.password.length < 8) errs.password = 'Password must be at least 8 characters.'
    setAdminErrors(errs)
    if (Object.keys(errs).length > 0) return
    setAdminSubmitting(true)
    try {
      const res = await api.createOrgAdmin(selectedOrg.id, newAdmin)
      if (res.success) {
        fetchAdmins(selectedOrg.id)
        setShowAdminModal(false)
        setNewAdmin({ firstName: '', lastName: '', email: '', password: '' })
        setAdminErrors({})
      }
    } catch (err: any) {
      setAdminSubmitError(err.message || 'Failed to create admin')
    } finally {
      setAdminSubmitting(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  // Org Detail Panel view
  if (selectedOrg) {
    return (
      <div className="space-y-6 text-left pb-10 select-none animate-in fade-in duration-200">

        {/* Panel Header */}
        <div className="flex items-center justify-between border-b border-clinicalBorder/50 pb-5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setSelectedOrg(null); setAdmins([]) }}
              className="inline-flex items-center gap-1.5 text-secondaryText hover:text-primaryNavy text-[12px] font-bold transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Organization Directory</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-secondaryText/40" />
            <span className="text-[12px] font-bold text-primaryNavy">{selectedOrg.name}</span>
          </div>

          {/* Status badge */}
          <span className={`inline-flex px-2.5 py-1 text-[10px] font-bold rounded border uppercase tracking-wider ${statusColor[selectedOrg.status] || statusColor.INACTIVE}`}>
            {selectedOrg.status.toLowerCase()}
          </span>
        </div>

        {/* Org Info Card */}
        <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#EAF3F7] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#2878A5]" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight">{selectedOrg.name}</h2>
                <span className="text-[11px] text-secondaryText font-semibold capitalize">{selectedOrg.type.toLowerCase()} · Registered {new Date(selectedOrg.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Status change actions */}
            <div className="flex gap-2 shrink-0">
              {selectedOrg.status === 'PENDING' ? (
                <>
                  <button onClick={() => handleUpdateStatus(selectedOrg.id, 'ACTIVE')}
                    className="inline-flex items-center gap-1 font-bold text-[12px] bg-success/10 border border-success/35 text-success px-3 py-1.5 rounded hover:bg-success/20 transition-all">
                    <Check className="w-3.5 h-3.5" /><span>Approve</span>
                  </button>
                  <button onClick={() => handleUpdateStatus(selectedOrg.id, 'REJECTED')}
                    className="inline-flex items-center gap-1 font-bold text-[12px] bg-critical/10 border border-critical/35 text-critical px-3 py-1.5 rounded hover:bg-critical/20 transition-all">
                    <Ban className="w-3.5 h-3.5" /><span>Reject</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleUpdateStatus(selectedOrg.id, selectedOrg.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}
                  className={`inline-flex items-center gap-1 font-bold text-[12px] px-3 py-1.5 rounded border transition-all ${selectedOrg.status === 'ACTIVE' ? 'bg-critical/10 border-critical/35 text-critical hover:bg-critical/20' : 'bg-success/10 border-success/35 text-success hover:bg-success/20'}`}>
                  {selectedOrg.status === 'ACTIVE' ? <><Ban className="w-3.5 h-3.5" /><span>Suspend</span></> : <><Check className="w-3.5 h-3.5" /><span>Reactivate</span></>}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left pt-3 border-t border-clinicalBg">
            {[
              { label: 'City', value: selectedOrg.city || 'N/A' },
              { label: 'State', value: selectedOrg.state || 'N/A' },
              { label: 'Country', value: selectedOrg.country || 'N/A' },
              { label: 'Phone', value: selectedOrg.phone || 'N/A' },
              { label: 'Email', value: selectedOrg.email || 'N/A' },
              { label: 'Address', value: selectedOrg.address || 'N/A' },
              { label: 'Org ID', value: selectedOrg.id.slice(0, 18) + '…' },
            ].map(({ label, value }) => (
              <div key={label}>
                <span className="text-[9px] font-bold text-secondaryText/50 uppercase tracking-wider block">{label}</span>
                <span className="text-[12.5px] font-semibold text-primaryNavy block truncate" title={value}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hospital Admin Management */}
        <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm">
          <div className="flex items-center justify-between p-4 border-b border-clinicalBg">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#2878A5]" />
              <h3 className="text-[13px] font-extrabold text-primaryNavy uppercase tracking-wide">Hospital Admin Accounts</h3>
              <span className="text-[10px] font-bold text-secondaryText/60 bg-clinicalBg px-1.5 py-0.5 rounded border">
                {admins.length}
              </span>
            </div>

            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-3.5 py-2 rounded shadow-sm text-[12px] transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Admin Account</span>
            </button>
          </div>

          {adminsLoading ? (
            <div className="py-10 flex flex-col items-center gap-2 text-secondaryText">
              <Loader2 className="w-5 h-5 animate-spin text-medicalBlue" />
              <span className="text-[12.5px]">Loading admin accounts...</span>
            </div>
          ) : admins.length === 0 ? (
            <div className="py-10 text-center">
              <UserPlus className="w-8 h-8 text-clinicalBorder mx-auto mb-2" />
              <p className="text-[13px] text-secondaryText font-semibold">No admin accounts yet</p>
              <p className="text-[11.5px] text-secondaryText/60 mt-1">Create the first Hospital Admin account to let this organization manage their staff and patients.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-clinicalBorder/60 bg-clinicalBg/30 text-secondaryText font-bold text-[11px]">
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-4">Email</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Created</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinicalBg">
                  {admins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-clinicalBg/30 transition-colors">
                      <td className="py-3 px-4 font-bold text-primaryNavy">
                        {admin.firstName} {admin.lastName}
                      </td>
                      <td className="py-3 px-4 text-secondaryText">{admin.email}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-0.5 text-[9.5px] font-bold rounded border uppercase tracking-wider ${statusColor[admin.status] || statusColor.INACTIVE}`}>
                          {admin.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-secondaryText">{new Date(admin.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={async () => {
                            const newStatus = admin.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
                            try {
                              await api.updateOrgAdminStatus(selectedOrg.id, admin.id, newStatus)
                              fetchAdmins(selectedOrg.id)
                            } catch (err: any) { alert(err.message) }
                          }}
                          className={`text-[11.5px] font-bold transition-all ${admin.status === 'ACTIVE' ? 'text-critical hover:text-red-800' : 'text-success hover:text-emerald-800'}`}
                        >
                          {admin.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create Admin Modal */}
        {showAdminModal && (
          <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-white border border-clinicalBorder rounded-lg w-full max-w-md p-6 shadow-xl relative animate-in zoom-in-95 duration-150">
              <button onClick={() => { setShowAdminModal(false); setAdminErrors({}); setAdminSubmitError('') }}
                className="absolute top-4 right-4 text-secondaryText/70 hover:text-primaryNavy p-1 rounded">
                <X className="w-5 h-5" />
              </button>

              <div className="mb-4 pb-3 border-b border-clinicalBg text-left">
                <h3 className="text-base font-extrabold text-primaryNavy tracking-tight">Create Hospital Admin</h3>
                <p className="text-[11.5px] text-secondaryText mt-0.5">
                  Creates a <strong>HOSPITAL_ADMIN</strong> account for <strong>{selectedOrg.name}</strong>. They can then create doctor/lab staff accounts.
                </p>
              </div>

              {adminSubmitError && (
                <div className="mb-4 bg-critical/10 border border-critical/35 text-critical p-2.5 rounded text-[12px] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{adminSubmitError}</span>
                </div>
              )}

              <form onSubmit={handleCreateAdmin} className="space-y-3.5 text-left">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10.5px] font-bold text-primaryNavy uppercase">First Name</label>
                    <input value={newAdmin.firstName} onChange={e => setNewAdmin({ ...newAdmin, firstName: e.target.value })}
                      className="h-9 px-3 border border-clinicalBorder rounded text-[12.5px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                    {adminErrors.firstName && <span className="text-[10px] text-critical font-bold">{adminErrors.firstName}</span>}
                  </div>
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10.5px] font-bold text-primaryNavy uppercase">Last Name</label>
                    <input value={newAdmin.lastName} onChange={e => setNewAdmin({ ...newAdmin, lastName: e.target.value })}
                      className="h-9 px-3 border border-clinicalBorder rounded text-[12.5px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                    {adminErrors.lastName && <span className="text-[10px] text-critical font-bold">{adminErrors.lastName}</span>}
                  </div>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10.5px] font-bold text-primaryNavy uppercase">Email Address</label>
                  <input type="email" value={newAdmin.email} onChange={e => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    placeholder="admin@hospital.com"
                    className="h-9 px-3 border border-clinicalBorder rounded text-[12.5px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                  {adminErrors.email && <span className="text-[10px] text-critical font-bold">{adminErrors.email}</span>}
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10.5px] font-bold text-primaryNavy uppercase">Temporary Password</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} value={newAdmin.password}
                      onChange={e => setNewAdmin({ ...newAdmin, password: e.target.value })}
                      placeholder="Min. 8 characters"
                      className="h-9 w-full px-3 pr-9 border border-clinicalBorder rounded text-[12.5px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                    <button type="button" onClick={() => setShowPw(p => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondaryText/60 hover:text-primaryNavy">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {adminErrors.password && <span className="text-[10px] text-critical font-bold">{adminErrors.password}</span>}
                </div>

                <div className="p-2.5 bg-[#EAF3F7] border border-clinicalBorder/60 rounded text-[11px] text-secondaryText/80 leading-relaxed italic">
                  Share these credentials with the hospital. The admin can update their password after first login.
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t border-clinicalBg">
                  <button type="button" onClick={() => { setShowAdminModal(false); setAdminErrors({}); setAdminSubmitError('') }}
                    className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg text-[12px] transition-all">
                    Cancel
                  </button>
                  <button type="submit" disabled={adminSubmitting}
                    className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm text-[12px] transition-all disabled:opacity-50 flex items-center gap-1.5">
                    {adminSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                    <span>Create Admin Account</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ── Organization Directory List View ───────────────────────────────────────
  return (
    <div className="space-y-6 text-left pb-10 select-none animate-in fade-in duration-200">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-clinicalBorder/50 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Organization Directory</h1>
          <p className="text-[13px] text-secondaryText mt-0.5">Manage clinics, hospitals, and access-control scopes across the platform.</p>
        </div>
        <button onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all">
          <Plus className="w-4 h-4" />
          <span>Register Organization</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50"><Search className="w-4 h-4" /></span>
          <input type="text" placeholder="Search by Center Name, City..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all" />
        </div>
        <div className="flex items-center gap-3">
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold focus:outline-none cursor-pointer">
            <option value="">All Types</option>
            <option value="HOSPITAL">Hospitals</option>
            <option value="CLINIC">Clinics</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold focus:outline-none cursor-pointer">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Org Table */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">Loading organizations...</div>
        ) : orgs.length === 0 ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">No organizations match the search criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-clinicalBorder/80 bg-clinicalBg/30 text-secondaryText font-bold">
                  <th className="py-3 px-4">Organization Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinicalBg">
                {orgs.map((org) => (
                  <tr key={org.id} className="hover:bg-clinicalBg/45 transition-colors cursor-pointer" onClick={() => handleOpenOrg(org)}>
                    <td className="py-3.5 px-4 font-bold text-primaryNavy">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#2878A5] shrink-0" />
                        <span>{org.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-secondaryText font-semibold capitalize text-[12px]">{org.type.toLowerCase()}</td>
                    <td className="py-3.5 px-4 text-secondaryText">{org.city || 'N/A'}</td>
                    <td className="py-3.5 px-4 text-secondaryText">{org.country || 'N/A'}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded border uppercase tracking-wider ${statusColor[org.status] || statusColor.INACTIVE}`}>
                        {org.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-secondaryText">{new Date(org.createdAt).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-3">
                        {org.status === 'PENDING' ? (
                          <>
                            <button onClick={() => handleUpdateStatus(org.id, 'ACTIVE')}
                              className="inline-flex items-center gap-1 font-bold text-[12px] text-[#4C8B72] hover:text-emerald-800 transition-all">
                              <Check className="w-3.5 h-3.5" /><span>Approve</span>
                            </button>
                            <button onClick={() => handleUpdateStatus(org.id, 'REJECTED')}
                              className="inline-flex items-center gap-1 font-bold text-[12px] text-[#B75454] hover:text-red-800 transition-all">
                              <Ban className="w-3.5 h-3.5" /><span>Reject</span>
                            </button>
                          </>
                        ) : (
                          <button onClick={() => handleUpdateStatus(org.id, org.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}
                            className={`inline-flex items-center gap-1 font-bold text-[12px] transition-all ${org.status === 'ACTIVE' ? 'text-[#B75454] hover:text-red-800' : 'text-[#4C8B72] hover:text-emerald-800'}`}>
                            {org.status === 'ACTIVE' ? <><Ban className="w-3.5 h-3.5" /><span>Suspend</span></> : <><Check className="w-3.5 h-3.5" /><span>Activate</span></>}
                          </button>
                        )}
                        <button onClick={() => handleOpenOrg(org)}
                          className="inline-flex items-center gap-1 font-bold text-[12px] text-medicalBlue hover:text-primaryNavy transition-all">
                          <ChevronRight className="w-3.5 h-3.5" /><span>Details</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Org Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-clinicalBorder rounded-lg w-full max-w-md p-6 shadow-xl relative animate-in zoom-in-95 duration-150">
            <button onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-secondaryText/70 hover:text-primaryNavy p-1 rounded">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-extrabold text-primaryNavy tracking-tight border-b border-clinicalBg pb-3 mb-4 text-left">
              Register New Organization
            </h3>
            {orgSubmitError && (
              <div className="mb-4 bg-critical/10 border border-critical/35 text-critical p-2.5 rounded text-[12px] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" /><span>{orgSubmitError}</span>
              </div>
            )}
            <form onSubmit={handleAddOrgSubmit} className="space-y-4 text-left">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Organization / Clinic Name</label>
                <input type="text" value={newOrg.name} onChange={e => setNewOrg({ ...newOrg, name: e.target.value })}
                  placeholder="e.g. St. Judes Eye Hospital"
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                {orgErrors.name && <span className="text-[10px] text-critical font-bold">{orgErrors.name}</span>}
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Facility Type</label>
                <select value={newOrg.type} onChange={e => setNewOrg({ ...newOrg, type: e.target.value as any })}
                  className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue cursor-pointer">
                  <option value="HOSPITAL">Hospital Facility</option>
                  <option value="CLINIC">Diagnostic Clinic</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">City</label>
                  <input type="text" value={newOrg.city} onChange={e => setNewOrg({ ...newOrg, city: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                  {orgErrors.city && <span className="text-[10px] text-critical font-bold">{orgErrors.city}</span>}
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Country</label>
                  <input type="text" value={newOrg.country} onChange={e => setNewOrg({ ...newOrg, country: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-clinicalBg">
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg text-[12.5px] transition-all">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm text-[12.5px] transition-all">
                  Register Center
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
