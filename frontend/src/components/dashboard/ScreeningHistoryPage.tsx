import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, ChevronLeft, ChevronRight, ArrowRight, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { api } from '../../lib/api'
import { SeverityBadge, CaseStatusBadge } from './shared/StatusBadges'

export default function ScreeningHistoryPage() {
  // Simulator State
  const [screenings, setScreenings] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [expandedPatients, setExpandedPatients] = useState<Record<string, boolean>>({})

  const toggleExpand = (patientId: string) => {
    setExpandedPatients((prev) => ({
      ...prev,
      [patientId]: !prev[patientId]
    }))
  }

  // Filters state
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 5

  const fetchScreenings = async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await api.getCases({
        search: search || undefined,
        status: statusFilter || undefined,
        page: currentPage,
        limit: itemsPerPage
      })
      if (res.success && res.data) {
        setScreenings(res.data.cases || [])
        setTotalPages(res.data.pagination?.totalPages || 1)
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to fetch screenings history.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchScreenings()
  }, [currentPage, search, statusFilter])

  useEffect(() => {
    if (screenings.length > 0) {
      const firstPatientId = screenings[0].patient?.id
      if (firstPatientId) {
        setExpandedPatients((prev) => ({ ...prev, [firstPatientId]: true }))
      }
    }
  }, [screenings])

  // Client-side severity filtering if selected
  const displayScreenings = screenings.filter((s) => {
    if (!severityFilter) return true
    return s.prediction?.predictedClass === Number(severityFilter)
  })

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const severityLabels = ['No DR', 'Mild Non-Prolif.', 'Moderate Non-Prolif.', 'Severe Non-Prolif.', 'Proliferative DR']

  return (
    <div className="space-y-6 text-left pb-10">
      
      {/* Header title */}
      <div className="border-b border-clinicalBorder/50 pb-5">
        <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">Screening Case History</h1>
        <p className="text-[13px] text-secondaryText mt-0.5">Audit, filter, and inspect historical retinal screening results.</p>
      </div>

      {/* Filter panel */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Patient Name, ID, or Case ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full h-10 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
          />
        </div>

        {/* Drop select filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex items-center gap-1.5 border border-clinicalBorder bg-white rounded px-2.5 py-1.5 text-secondaryText text-[12.5px] font-semibold">
            <Filter className="w-3.5 h-3.5 text-secondaryText/60" />
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">All Severities</option>
              {severityLabels.map((lbl, idx) => (
                <option key={idx} value={idx}>
                  {lbl}
                </option>
              ))}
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
              <option value="">All Review Statuses</option>
              <option value="PENDING">Awaiting Review</option>
              <option value="REVIEWED">Reviewed</option>
            </select>
          </div>

        </div>

      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="bg-critical/10 border border-critical/20 text-critical text-[13px] p-3.5 rounded-lg font-medium">
          {errorMessage}
        </div>
      )}

      {/* Screenings Data Table Grid grouped by patient */}
      <div className="space-y-4 min-h-[250px] relative">
        
        {loading ? (
          <div className="bg-white border border-clinicalBorder rounded-lg flex flex-col items-center justify-center py-20 gap-2 text-secondaryText shadow-sm">
            <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
            <span className="text-[13px] font-medium">Loading cases directory...</span>
          </div>
        ) : displayScreenings.length === 0 ? (
          <div className="bg-white border border-clinicalBorder rounded-lg py-20 text-center text-secondaryText text-[13.5px] shadow-sm">
            No screenings match the search parameters.
          </div>
        ) : (
          (() => {
            // Group cases by patient
            const patientGroups: Record<string, { patient: any; cases: any[] }> = {}
            displayScreenings.forEach((c) => {
              const pId = c.patient?.id || 'unknown'
              if (!patientGroups[pId]) {
                patientGroups[pId] = {
                  patient: c.patient || { firstName: 'Unknown', lastName: 'Patient', patientCode: 'N/A', id: 'unknown' },
                  cases: []
                }
              }
              patientGroups[pId].cases.push(c)
            })
            const groupedPatients = Object.values(patientGroups)

            return (
              <>
                <div className="space-y-4">
                  {groupedPatients.map((group) => {
                    const p = group.patient
                    const isExpanded = !!expandedPatients[p.id]

                    return (
                      <div key={p.id} className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden text-left transition-all duration-200">
                        {/* Patient Accordion Header Row */}
                        <button
                          onClick={() => toggleExpand(p.id)}
                          className="w-full bg-clinicalBg/20 hover:bg-clinicalBg/35 border-b border-clinicalBorder/80 px-4 py-3.5 flex items-center justify-between transition-colors focus:outline-none"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#2878A5] text-white flex items-center justify-center font-bold text-[13.5px] uppercase">
                              {p.lastName?.[0] || 'P'}
                            </div>
                            <div className="text-left">
                              <h3 className="font-extrabold text-primaryNavy text-[14px] leading-snug">
                                {p.firstName} {p.lastName}
                              </h3>
                              <span className="text-[10.5px] font-mono font-bold text-secondaryText/75">
                                Patient ID: {p.patientCode}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <span className="text-[11px] bg-[#EAF3F7] text-[#2878A5] font-extrabold px-2.5 py-0.5 rounded border border-[#2878A5]/10">
                              {group.cases.length} {group.cases.length === 1 ? 'Case' : 'Cases'}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-secondaryText/70" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-secondaryText/70" />
                            )}
                          </div>
                        </button>

                        {/* Expandable Case list inside this patient */}
                        {isExpanded && (
                          <div className="overflow-x-auto animate-in fade-in slide-in-from-top-1 duration-150">
                            <table className="w-full text-left text-[13px]">
                              <thead>
                                <tr className="border-b border-clinicalBorder bg-[#FAFBFA] text-secondaryText text-[11px] font-bold tracking-wide uppercase">
                                  <th className="py-2.5 px-4">Case ID</th>
                                  <th className="py-2.5 px-4">Upload Date</th>
                                  <th className="py-2.5 px-4">AI Diagnosis</th>
                                  <th className="py-2.5 px-4">Confidence</th>
                                  <th className="py-2.5 px-4">Status</th>
                                  <th className="py-2.5 px-4">Reviewed By</th>
                                  <th className="py-2.5 px-4 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-clinicalBg">
                                {group.cases.map((s) => {
                                  const predClass = s.prediction?.predictedClass
                                  const confidence = s.prediction?.confidence
                                  const review = s.doctorReview
                                  const doctorName = review && review.doctor ? `Dr. ${review.doctor.firstName} ${review.doctor.lastName}` : null
                                  
                                  return (
                                    <tr key={s.id} className="hover:bg-clinicalBg/25 transition-colors">
                                      <td className="py-3 px-4 font-mono font-bold text-secondaryText">
                                        #{s.id.substring(0, 8).toUpperCase()}...
                                      </td>
                                      <td className="py-3 px-4 text-secondaryText">
                                        {new Date(s.createdAt).toLocaleDateString()}
                                      </td>
                                      <td className="py-3 px-4">
                                        {predClass !== undefined ? (
                                          <SeverityBadge severity={predClass} />
                                        ) : (
                                          <span className="text-[11px] text-secondaryText/50 italic">No prediction</span>
                                        )}
                                      </td>
                                      <td className="py-3 px-4 font-mono">
                                        {confidence !== undefined ? `${(confidence * 100).toFixed(1)}%` : '—'}
                                      </td>
                                      <td className="py-3 px-4">
                                        <CaseStatusBadge status={s.status} />
                                      </td>
                                      <td className="py-3 px-4 text-secondaryText font-medium">
                                        {doctorName || <span className="text-secondaryText/45 italic">Unassigned</span>}
                                      </td>
                                      <td className="py-3 px-4 text-right">
                                        <Link
                                          to={`/dashboard/history/${s.id}`}
                                          className="inline-flex items-center gap-1 text-medicalBlue hover:text-primaryNavy font-bold transition-all text-[12px]"
                                        >
                                          <span>Inspect</span>
                                          <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                      </td>
                                    </tr>
                                  )
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between border border-clinicalBorder rounded-lg bg-[#FAFBFA] px-4 py-3 shrink-0 mt-4 shadow-sm">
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
            )
          })()
        )}  </div>

    </div>
  )
}
