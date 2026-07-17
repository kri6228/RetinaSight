import { useEffect, useState } from 'react'
import { Plus, Search, X, Check, Ban, Building2, AlertTriangle } from 'lucide-react'
import { api } from '../../lib/api'

interface Organization {
  id: string
  name: string
  type: 'HOSPITAL' | 'CLINIC'
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'REJECTED'
  city: string | null
  country: string | null
  createdAt: string
}

export default function SuperOrgsPage() {
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [loading, setLoading] = useState(false)
  
  // Search & Filter
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Add Org Modal State
  const [showAddModal, setShowAddModal] = useState(false)
  const [newOrg, setNewOrg] = useState({
    name: '',
    type: 'HOSPITAL' as 'HOSPITAL' | 'CLINIC',
    city: '',
    country: 'United States'
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [errorMessage, setErrorMessage] = useState('')

  const fetchOrgs = async () => {
    setLoading(true)
    try {
      const response = await api.getOrganizations({
        search,
        type: typeFilter,
        status: statusFilter
      })
      if (response.success && response.data) {
        setOrgs(response.data.organizations || [])
      }
    } catch (err: any) {
      console.error('Error fetching organizations:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrgs()
  }, [search, typeFilter, statusFilter])

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await api.updateOrganizationStatus(id, newStatus)
      if (res.success) {
        fetchOrgs()
      }
    } catch (err: any) {
      alert(`Error updating status: ${err.message}`)
    }
  }

  const handleAddOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    const errs: Record<string, string> = {}
    
    if (!newOrg.name.trim()) errs.name = 'Organization name is required.'
    if (!newOrg.city.trim()) errs.city = 'City is required.'

    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    try {
      const res = await api.createOrganization({
        name: newOrg.name,
        type: newOrg.type,
        city: newOrg.city,
        country: newOrg.country
      })
      if (res.success) {
        fetchOrgs()
        setShowAddModal(false)
        // Reset Form
        setNewOrg({
          name: '',
          type: 'HOSPITAL',
          city: '',
          country: 'United States'
        })
        setErrors({})
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to register center')
    }
  }

  return (
    <div className="space-y-6 text-left pb-10 select-none animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-clinicalBorder/50 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Organization Directory</h1>
          <p className="text-[13px] text-secondaryText mt-0.5">Manage clinics, hospitals, and access-control scopes across the platform.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Register Organization</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Center Name, City..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
          />
        </div>

        {/* Drop select filters */}
        <div className="flex items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="HOSPITAL">Hospitals</option>
            <option value="CLINIC">Clinics</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

      </div>

      {/* Organizations Grid Table */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden">
        
        {loading ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">
            Loading organizations...
          </div>
        ) : orgs.length === 0 ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">
            No organizations match the search criteria.
          </div>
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
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinicalBg">
                {orgs.map((org) => (
                  <tr key={org.id} className="hover:bg-clinicalBg/45 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-primaryNavy flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#2878A5] shrink-0" />
                      <span>{org.name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-secondaryText font-semibold capitalize text-[12px]">{org.type.toLowerCase()}</td>
                    <td className="py-3.5 px-4 text-secondaryText">{org.city || 'N/A'}</td>
                    <td className="py-3.5 px-4 text-secondaryText">{org.country || 'N/A'}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded border uppercase tracking-wider ${
                          org.status === 'ACTIVE'
                            ? 'bg-success/10 border-success/35 text-success'
                            : org.status === 'PENDING'
                            ? 'bg-warning/10 border-warning/35 text-[#c28400]'
                            : 'bg-critical/10 border-critical/35 text-critical'
                        }`}
                      >
                        {org.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-secondaryText">
                      {new Date(org.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {org.status === 'PENDING' ? (
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleUpdateStatus(org.id, 'ACTIVE')}
                            className="inline-flex items-center gap-1 font-bold text-[12px] text-[#4C8B72] hover:text-emerald-800 transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(org.id, 'REJECTED')}
                            className="inline-flex items-center gap-1 font-bold text-[12px] text-[#B75454] hover:text-red-800 transition-all"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleUpdateStatus(org.id, org.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}
                          className={`inline-flex items-center gap-1 font-bold text-[12px] transition-all ${
                            org.status === 'ACTIVE'
                              ? 'text-[#B75454] hover:text-red-800'
                              : 'text-[#4C8B72] hover:text-emerald-800'
                          }`}
                        >
                          {org.status === 'ACTIVE' ? (
                            <>
                              <Ban className="w-3.5 h-3.5" />
                              <span>Suspend</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                      )}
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
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-clinicalBorder rounded-lg w-full max-w-md p-6 shadow-xl relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-secondaryText/70 hover:text-primaryNavy p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-primaryNavy tracking-tight border-b border-clinicalBg pb-3 mb-4 text-left">
              Register New Organization
            </h3>

            {errorMessage && (
              <div className="mb-4 bg-critical/10 border border-critical/35 text-critical p-2.5 rounded text-[12px] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleAddOrgSubmit} className="space-y-4 text-left">
              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Organization / Clinic Name</label>
                <input
                  type="text"
                  value={newOrg.name}
                  onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
                  placeholder="e.g. St. Judes Eye Hospital"
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
                {errors.name && <span className="text-[10px] text-critical font-bold">{errors.name}</span>}
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Facility Type</label>
                <select
                  value={newOrg.type}
                  onChange={(e) => setNewOrg({ ...newOrg, type: e.target.value as any })}
                  className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue cursor-pointer"
                >
                  <option value="HOSPITAL">Hospital Facility</option>
                  <option value="CLINIC">Diagnostic Clinic</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">City</label>
                  <input
                    type="text"
                    value={newOrg.city}
                    onChange={(e) => setNewOrg({ ...newOrg, city: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {errors.city && <span className="text-[10px] text-critical font-bold">{errors.city}</span>}
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Country</label>
                  <input
                    type="text"
                    value={newOrg.country}
                    onChange={(e) => setNewOrg({ ...newOrg, country: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-clinicalBg">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy transition-all text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm transition-all text-[12.5px]"
                >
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
