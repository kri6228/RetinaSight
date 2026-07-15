import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, Bell, HelpCircle, Menu, ChevronRight } from 'lucide-react'
import { dbSim, Patient } from '../mockData'

interface TopbarProps {
  setMobileOpen: (o: boolean) => void
}

export default function Topbar({ setMobileOpen }: TopbarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Path mapping for breadcrumbs
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean)
    return paths.map((path, idx) => {
      const routeTo = `/${paths.slice(0, idx + 1).join('/')}`
      const isLast = idx === paths.length - 1
      
      let label = path.charAt(0).toUpperCase() + path.slice(1)
      if (path === 'dashboard') label = 'Portal Overview'
      if (path === 'new-screening') label = 'New Screening'
      if (path === 'history') label = 'Screening History'
      if (path === 'staff') label = 'Staff Management'
      if (path === 'settings') label = 'Organization Settings'
      if (path === 'profile') label = 'Profile Settings'
      if (path === 'patients' && paths[idx + 1]) label = 'Patients'

      // If it's a patient UUID or screening code, simplify
      if (path.startsWith('p') && path.length > 2 && idx === 2) {
        const p = dbSim.getPatientById(path)
        label = p ? `${p.firstName} ${p.lastName}` : 'Patient File'
      }
      if (path.startsWith('scr') && idx === 2) {
        label = `Result #${path.toUpperCase()}`
      }

      return (
        <span key={routeTo} className="flex items-center text-[12.5px] font-semibold text-secondaryText">
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 mx-1.5 text-secondaryText/40" />}
          {isLast ? (
            <span className="text-primaryNavy">{label}</span>
          ) : (
            <Link to={routeTo} className="hover:text-primaryNavy transition-colors">
              {label}
            </Link>
          )}
        </span>
      )
    })
  }

  // Handle Search Queries
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }
    
    const query = searchQuery.toLowerCase()
    const matches = dbSim.getPatients().filter(
      (p) =>
        p.firstName.toLowerCase().includes(query) ||
        p.lastName.toLowerCase().includes(query) ||
        p.patientCode.toLowerCase().includes(query) ||
        (p.phone && p.phone.includes(query))
    )
    setSearchResults(matches)
  }, [searchQuery])

  // Handle outside clicks to close results
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleResultSelect = (patientId: string) => {
    setSearchQuery('')
    setShowResults(false)
    navigate(`/dashboard/patients/${patientId}`)
  }

  return (
    <header className="h-14 border-b border-clinicalBorder bg-white flex items-center justify-between px-6 shrink-0 relative z-10 shadow-sm">
      
      {/* Left side: Hamburger Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden text-[#0F2942] hover:bg-lightClinicalBlue p-1.5 rounded-lg transition-colors"
          aria-label="Open sidebar menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center select-none font-medium">
          {getBreadcrumbs()}
        </div>
      </div>

      {/* Right side: Autocomplete patient search & Controls */}
      <div className="flex items-center gap-4">
        
        {/* Patient Search Input */}
        <div ref={searchRef} className="relative w-48 sm:w-64">
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondaryText/50">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by Patient Name, ID..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowResults(true)
              }}
              onFocus={() => setShowResults(true)}
              className="w-full h-9 pl-8 pr-3 border border-clinicalBorder rounded bg-[#FAFBFA] text-[12px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
            />
          </div>

          {/* Autocomplete Dropdown list */}
          {showResults && searchResults.length > 0 && (
            <div className="absolute top-10 right-0 w-72 bg-white border border-clinicalBorder rounded shadow-lg py-1.5 z-50 text-left max-h-60 overflow-y-auto">
              <span className="text-[9px] font-bold text-secondaryText/60 tracking-wider uppercase px-3 block mb-1">
                Patients Found ({searchResults.length})
              </span>
              <ul>
                {searchResults.map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => handleResultSelect(p.id)}
                      className="w-full px-3 py-2 text-left hover:bg-[#EAF3F7] transition-all flex flex-col"
                    >
                      <div className="flex justify-between items-center">
                        <strong className="text-[12.5px] text-primaryNavy">
                          {p.firstName} {p.lastName}
                        </strong>
                        <span className="text-[10px] font-mono text-secondaryText/70 bg-clinicalBg border px-1 rounded">
                          {p.patientCode}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10.5px] text-secondaryText/80 mt-0.5">
                        <span>DOB: {p.dateOfBirth}</span>
                        <span>{p.phone}</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 text-secondaryText/70">
          <button className="p-1.5 hover:bg-[#EAF3F7] hover:text-primaryNavy rounded transition-colors relative" title="Notifications">
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#B75454] rounded-full" />
          </button>
          <button className="p-1.5 hover:bg-[#EAF3F7] hover:text-primaryNavy rounded transition-colors" title="Help Documentation">
            <HelpCircle className="w-4.5 h-4.5" />
          </button>
        </div>

      </div>

    </header>
  )
}
