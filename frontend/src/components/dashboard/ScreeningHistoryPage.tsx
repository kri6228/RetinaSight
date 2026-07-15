import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import { dbSim, Screening } from './mockData'
import { SeverityBadge, CaseStatusBadge } from './shared/StatusBadges'

export default function ScreeningHistoryPage() {
  // Simulator State
  const [screenings, setScreenings] = useState<Screening[]>([])

  // Filters state
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const fetchScreenings = () => {
    setScreenings(dbSim.getScreenings())
  }

  useEffect(() => {
    fetchScreenings()
  }, [])

  // Filtering Logic
  const filteredScreenings = screenings.filter((s) => {
    const nameMatch = s.patientName.toLowerCase().includes(search.toLowerCase()) ||
                      s.patientCode.toLowerCase().includes(search.toLowerCase()) ||
                      s.id.toLowerCase().includes(search.toLowerCase())
    
    const severityMatch = severityFilter ? s.predictedClass === Number(severityFilter) : true
    const statusMatch = statusFilter ? s.status === statusFilter : true

    return nameMatch && severityMatch && statusMatch
  })

  // Pagination Logic
  const totalPages = Math.ceil(filteredScreenings.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedScreenings = filteredScreenings.slice(startIndex, startIndex + itemsPerPage)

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

      {/* Screenings Data Table Grid */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden">
        
        {paginatedScreenings.length === 0 ? (
          <div className="py-12 text-center text-secondaryText text-[13.5px]">
            No screenings match the search parameters.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-clinicalBorder/80 bg-clinicalBg/30 text-secondaryText font-bold">
                    <th className="py-3 px-4">Case ID</th>
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Patient ID</th>
                    <th className="py-3 px-4">Upload Date</th>
                    <th className="py-3 px-4">AI Diagnosis</th>
                    <th className="py-3 px-4">Confidence</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Reviewed By</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinicalBg">
                  {paginatedScreenings.map((s) => (
                    <tr key={s.id} className="hover:bg-clinicalBg/45 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-secondaryText">#{s.id.toUpperCase()}</td>
                      <td className="py-3.5 px-4 font-bold text-primaryNavy">{s.patientName}</td>
                      <td className="py-3.5 px-4 font-mono text-secondaryText">{s.patientCode}</td>
                      <td className="py-3.5 px-4 text-secondaryText">
                        {new Date(s.date).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <SeverityBadge severity={s.predictedClass} />
                      </td>
                      <td className="py-3.5 px-4 font-mono">{(s.confidence * 100).toFixed(1)}%</td>
                      <td className="py-3.5 px-4">
                        <CaseStatusBadge status={s.status} />
                      </td>
                      <td className="py-3.5 px-4 text-secondaryText">
                        {s.reviewedBy || <span className="text-secondaryText/45 italic">Unassigned</span>}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/dashboard/history/${s.id}`}
                          className="inline-flex items-center gap-1 text-medicalBlue hover:text-primaryNavy font-bold transition-all text-[12.5px]"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-clinicalBorder bg-[#FAFBFA] px-4 py-3 shrink-0">
                <span className="text-[12px] text-secondaryText font-medium">
                  Showing <strong className="text-primaryNavy">{startIndex + 1}</strong> to{' '}
                  <strong className="text-primaryNavy">{Math.min(startIndex + itemsPerPage, filteredScreenings.length)}</strong> of{' '}
                  <strong className="text-primaryNavy">{filteredScreenings.length}</strong> screenings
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

    </div>
  )
}
