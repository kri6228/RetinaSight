import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Filter, ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react'
import { api } from '../../lib/api'
import { CaseStatusBadge } from './shared/StatusBadges'

export default function PatientsPage() {
  const role = localStorage.getItem('retinasight_role') || ''
  
  // Database State
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  // Search & Filter state
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 5

  // Add Patient Modal State
  const [showAddModal, setShowAddModal] = useState(false)
  const [newPatient, setNewPatient] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'MALE' as any,
    phone: '',
    email: '',
    address: ''
  })
  const [modalErrors, setModalErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  const fetchPatients = async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await api.getPatients({
        search,
        page: currentPage,
        limit: itemsPerPage
      })
      if (res.success && res.data) {
        setPatients(res.data.patients || [])
        setTotalPages(res.data.pagination?.totalPages || 1)
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to fetch patients.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [currentPage, search])

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // Add Patient Submit Validation & Submission
  const validateAddForm = () => {
    const errs: Record<string, string> = {}
    if (!newPatient.firstName.trim()) errs.firstName = 'First name is required.'
    if (!newPatient.lastName.trim()) errs.lastName = 'Last name is required.'
    if (!newPatient.dateOfBirth) errs.dateOfBirth = 'Date of birth is required.'
    
    if (newPatient.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(newPatient.email)) {
        errs.email = 'Please specify a valid email address.'
      }
    }

    setModalErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault()
    const isValid = validateAddForm()
    if (!isValid) return

    setSubmitting(true)
    try {
      const payload = {
        ...newPatient,
        gender: newPatient.gender || null,
        phone: newPatient.phone || null,
        email: newPatient.email || null,
        address: newPatient.address || null
      }
      await api.createPatient(payload)
      setShowAddModal(false)
      
      // Reset Form
      setNewPatient({
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'MALE',
        phone: '',
        email: '',
        address: ''
      })
      setModalErrors({})
      setCurrentPage(1)
      fetchPatients()
    } catch (err: any) {
      setModalErrors({ general: err.message || 'Failed to create patient record.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 text-left pb-10">
      
      {/* Header title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-clinicalBorder/50 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Patient Directory</h1>
          <p className="text-[13px] text-secondaryText mt-0.5">Manage patients records and start diagnostic workflows.</p>
        </div>
        
        {role !== 'HOSPITAL_ADMIN' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-[#163A5F] text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Add Patient</span>
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        
        {/* Search bar */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Patient Name, ID, or Phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full h-10 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
          />
        </div>

        {/* Dynamic drop select lists */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex items-center gap-1.5 border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold">
            <Filter className="w-3.5 h-3.5 text-secondaryText/60" />
            <select
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">All Genders</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold">
            <Filter className="w-3.5 h-3.5 text-secondaryText/60" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">All Severity DR</option>
              <option value="no dr">No DR</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
              <option value="proliferative">Proliferative</option>
            </select>
          </div>

        </div>

      </div>

      {/* Error Message Alert */}
      {errorMessage && (
        <div className="bg-critical/10 border border-critical/20 text-critical text-[13px] p-3.5 rounded-lg font-medium">
          {errorMessage}
        </div>
      )}

      {/* Patients Data Table Grid */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden min-h-[250px] flex flex-col justify-between relative">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-secondaryText">
            <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
            <span className="text-[13px] font-medium">Loading patients directory...</span>
          </div>
        ) : patients.length === 0 ? (
          <div className="py-20 text-center text-secondaryText text-[13.5px]">
            No patients match the search or filter parameters.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-clinicalBorder/80 bg-clinicalBg/30 text-secondaryText font-bold">
                    <th className="py-3 px-4">Patient ID</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">DOB (Age)</th>
                    <th className="py-3 px-4">Gender</th>
                    <th className="py-3 px-4">Phone Number</th>
                    {role !== 'HOSPITAL_ADMIN' && (
                      <>
                        <th className="py-3 px-4">Last Screening</th>
                        <th className="py-3 px-4">{role === 'LAB_ASSISTANT' ? 'Review Status' : 'Latest DR Severity'}</th>
                      </>
                    )}
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinicalBg">
                  {patients.map((p) => {
                    const latestCase = p.cases?.[0]
                    const lastScreeningDate = latestCase?.createdAt
                    const latestDRStatus = latestCase?.prediction?.prediction
                    const birthYear = p.dateOfBirth ? new Date(p.dateOfBirth).getFullYear() : null
                    const age = birthYear ? new Date().getFullYear() - birthYear : 'N/A'
                    
                    return (
                      <tr key={p.id} className="hover:bg-clinicalBg/45 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-secondaryText">{p.patientCode}</td>
                        <td className="py-3.5 px-4 font-bold text-primaryNavy">
                          {p.firstName} {p.lastName}
                        </td>
                        <td className="py-3.5 px-4 text-secondaryText">
                          {p.dateOfBirth ? `${new Date(p.dateOfBirth).toLocaleDateString()} (${age} yrs)` : 'N/A'}
                        </td>
                        <td className="py-3.5 px-4 text-secondaryText capitalize">{p.gender ? p.gender.toLowerCase() : 'N/A'}</td>
                        <td className="py-3.5 px-4 text-secondaryText">{p.phone || 'N/A'}</td>
                        {role !== 'HOSPITAL_ADMIN' && (
                          <>
                            <td className="py-3.5 px-4 text-secondaryText">
                              {lastScreeningDate ? new Date(lastScreeningDate).toLocaleDateString() : 'Never'}
                            </td>
                            <td className="py-3.5 px-4">
                              {role === 'LAB_ASSISTANT' ? (
                                latestCase ? (
                                  <CaseStatusBadge status={latestCase.status} />
                                ) : (
                                  <span className="text-secondaryText/45 text-[11px]">—</span>
                                )
                              ) : latestDRStatus ? (
                                <span className="inline-flex px-2 py-0.5 text-[10.5px] font-bold rounded border bg-warning/5 border-warning/20 text-[#C58A3B]">
                                  {latestDRStatus.replace('_', ' ')}
                                </span>
                              ) : (
                                <span className="text-secondaryText/45 text-[11px]">—</span>
                              )}
                            </td>
                          </>
                        )}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex justify-end gap-3 text-[12.5px] font-bold">
                            <Link
                              to={`/dashboard/patients/${p.id}`}
                              className="text-medicalBlue hover:text-primaryNavy transition-all"
                            >
                              View
                            </Link>
                            {role !== 'HOSPITAL_ADMIN' && (
                              <Link
                                  to={`/dashboard/new-screening?patientId=${p.id}`}
                                  className="text-[#238B8E] hover:text-primaryNavy transition-all"
                              >
                                Screen
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-clinicalBorder bg-[#FAFBFA] px-4 py-3 shrink-0">
                <span className="text-[12px] text-secondaryText font-medium">
                  Showing Page <strong className="text-primaryNavy">{currentPage}</strong> of{' '}
                  <strong className="text-primaryNavy">{totalPages}</strong>
                </span>
                
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1 border rounded bg-white hover:bg-clinicalBg hover:text-primaryNavy text-secondaryText disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i + 1)}
                      className={`w-7 h-7 rounded text-[12px] font-bold transition-all border ${
                        currentPage === i + 1
                          ? 'bg-[#2878A5] text-white border-[#2878A5]'
                          : 'bg-white text-secondaryText border-clinicalBorder hover:bg-clinicalBg hover:text-primaryNavy'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1 border rounded bg-white hover:bg-clinicalBg hover:text-primaryNavy text-secondaryText disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      </div>

      {/* Add Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-clinicalBorder rounded-lg w-full max-w-lg p-6 shadow-xl relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-secondaryText/70 hover:text-primaryNavy p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-primaryNavy tracking-tight border-b border-clinicalBg pb-3 mb-4 text-left">
              Register New Patient
            </h3>

            {modalErrors.general && (
              <div className="bg-critical/10 border border-critical/20 text-critical text-[12px] p-2.5 rounded mb-3 font-semibold text-left">
                {modalErrors.general}
              </div>
            )}

            <form onSubmit={handleAddPatient} className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">First Name</label>
                  <input
                    type="text"
                    value={newPatient.firstName}
                    onChange={(e) => setNewPatient({ ...newPatient, firstName: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {modalErrors.firstName && <span className="text-[10px] text-critical font-bold">{modalErrors.firstName}</span>}
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Last Name</label>
                  <input
                    type="text"
                    value={newPatient.lastName}
                    onChange={(e) => setNewPatient({ ...newPatient, lastName: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {modalErrors.lastName && <span className="text-[10px] text-critical font-bold">{modalErrors.lastName}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Date of Birth</label>
                  <input
                    type="date"
                    value={newPatient.dateOfBirth}
                    onChange={(e) => setNewPatient({ ...newPatient, dateOfBirth: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {modalErrors.dateOfBirth && <span className="text-[10px] text-critical font-bold">{modalErrors.dateOfBirth}</span>}
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Gender</label>
                  <select
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value as any })}
                    className="h-10 px-2.5 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                    <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="555-XXX-XXXX"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-[11px] font-bold text-primaryNavy uppercase">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@domain.com"
                    value={newPatient.email}
                    onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                    className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                  />
                  {modalErrors.email && <span className="text-[10px] text-critical font-bold">{modalErrors.email}</span>}
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-primaryNavy uppercase">Home Address</label>
                <input
                  type="text"
                  placeholder="Street details..."
                  value={newPatient.address}
                  onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  className="h-10 px-3 border border-clinicalBorder rounded text-[13px] bg-warmWhite focus:outline-none focus:border-medicalBlue"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-clinicalBg">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={submitting}
                  className="px-4 py-2 border rounded font-semibold text-secondaryText hover:bg-clinicalBg hover:text-primaryNavy disabled:opacity-50 transition-all text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-[#238B8E] hover:bg-primaryNavy disabled:bg-secondaryText/40 text-white font-bold rounded shadow-sm transition-all text-[12.5px] inline-flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Registering...' : 'Register Patient'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
