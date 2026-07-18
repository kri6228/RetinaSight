import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  FilePlus,
  History,
  FileText,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Building2
} from 'lucide-react'
import logo from '../../../assets/logo.png'

interface SidebarProps {
  collapsed: boolean
  setCollapsed: (c: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (o: boolean) => void
}

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen
}: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [role, setRole] = useState<'DOCTOR' | 'LAB_ASSISTANT' | 'HOSPITAL_ADMIN' | 'SUPER_ADMIN'>('HOSPITAL_ADMIN')
  const [name, setName] = useState('Dr. Sarah Jenkins')
  const [orgType, setOrgType] = useState<string | null>(null)

  const handleLogout = () => {
    localStorage.removeItem('retinasight_token')
    localStorage.removeItem('retinasight_role')
    localStorage.removeItem('retinasight_name')
    localStorage.removeItem('retinasight_org_status')
    localStorage.removeItem('retinasight_org_type')
    localStorage.removeItem('retinasight_pending_org')
    navigate('/authentication?mode=login')
  }

  // Check role continuously to hot-reload if changed in ProfileSettings
  useEffect(() => {
    const storedRole = localStorage.getItem('retinasight_role') as any
    const storedName = localStorage.getItem('retinasight_name')
    const storedOrgType = localStorage.getItem('retinasight_org_type')
    if (storedRole) setRole(storedRole)
    if (storedName) setName(storedName)
    if (storedOrgType) setOrgType(storedOrgType)

    const interval = setInterval(() => {
      const liveRole = localStorage.getItem('retinasight_role') as any
      const liveName = localStorage.getItem('retinasight_name')
      const liveOrgType = localStorage.getItem('retinasight_org_type')
      if (liveRole && liveRole !== role) setRole(liveRole)
      if (liveName && liveName !== name) setName(liveName)
      if (liveOrgType && liveOrgType !== orgType) setOrgType(liveOrgType)
    }, 1000)

    return () => clearInterval(interval)
  }, [role, name, orgType])

  const mainLinks: { name: string; path: string; icon: React.ReactNode }[] = [
    { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Patients', path: '/dashboard/patients', icon: <Users className="w-5 h-5" /> }
  ]

  const isClinicReceptionist = role === 'LAB_ASSISTANT' && orgType === 'CLINIC';
  if (role !== 'HOSPITAL_ADMIN' && !isClinicReceptionist) {
    mainLinks.push(
      { name: 'New Screening', path: '/dashboard/new-screening', icon: <FilePlus className="w-5 h-5" /> },
      { name: 'Screening History', path: '/dashboard/history', icon: <History className="w-5 h-5" /> },
      { name: 'Reports', path: '/dashboard/reports', icon: <FileText className="w-5 h-5" /> }
    )
  }

  const adminLinks = [
    { name: 'Staff Management', path: '/dashboard/staff', icon: <Users className="w-5 h-5" /> },
    {
      name: orgType === 'CLINIC' ? 'Clinic Settings' : 'Organization Settings',
      path: '/dashboard/settings',
      icon: <Settings className="w-5 h-5" />
    }
  ]

  const superLinks = [
    { name: 'Organization Directory', path: '/dashboard/super-orgs', icon: <Building2 className="w-5 h-5" /> },
    { name: 'System Audit Logs', path: '/dashboard/super-audit', icon: <History className="w-5 h-5" /> }
  ]

  const secondaryLinks = [
    { name: 'Profile & Settings', path: '/dashboard/profile', icon: <User className="w-5 h-5" /> }
  ]

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard'
    }
    return location.pathname.startsWith(path)
  }

  const renderNavLinks = (links: { name: string; path: string; icon: React.ReactNode }[]) => {
    return (
      <ul className="space-y-1.5 px-3">
        {links.map((link) => {
          const active = isActive(link.path)
          return (
            <li key={link.name}>
              <Link
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 h-10 px-3 rounded-md transition-all text-[13.5px] font-semibold ${
                  active
                    ? 'bg-[#238B8E] text-white shadow-sm'
                    : 'text-paleBlue/65 hover:text-white hover:bg-white/5'
                }`}
                title={collapsed ? link.name : undefined}
              >
                <span className="shrink-0">{link.icon}</span>
                {!collapsed && <span className="truncate">{link.name}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    )
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F2942] text-warmWhite">
      {/* Sidebar Header Brand Logo */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 text-white">
          <img
            src={logo}
            alt="RetinaSight Logo"
            className="w-8 h-8 object-contain shrink-0"
          />
          {!collapsed && (
            <span className="font-heading font-extrabold text-[15px] tracking-tight">
              Retina<span className="text-softCyan">Sight</span>
            </span>
          )}
        </Link>
        
        {/* Toggle mobile exit */}
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-white/70 hover:text-white p-1 rounded-md"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sidebar Body scrolling list */}
      <div className="flex-1 overflow-y-auto py-6 space-y-7">
        {role === 'SUPER_ADMIN' ? (
          <div>
            {!collapsed && (
              <span className="text-[10px] font-bold text-paleBlue/30 uppercase tracking-widest px-6 block mb-2">
                Platform Workspace
              </span>
            )}
            {renderNavLinks(superLinks)}
          </div>
        ) : (
          <>
            <div>
              {!collapsed && (
                <span className="text-[10px] font-bold text-paleBlue/30 uppercase tracking-widest px-6 block mb-2">
                  {orgType === 'CLINIC' ? 'Clinic Workspace' : 'Clinical Workspace'}
                </span>
              )}
              {renderNavLinks(mainLinks)}
            </div>

            {role === 'HOSPITAL_ADMIN' && (
              <div>
                {!collapsed && (
                  <span className="text-[10px] font-bold text-paleBlue/30 uppercase tracking-widest px-6 block mb-2">
                    {orgType === 'CLINIC' ? 'Clinic Administration' : 'Administration'}
                  </span>
                )}
                {renderNavLinks(adminLinks)}
              </div>
            )}
          </>
        )}

        <div>
          {!collapsed && (
            <span className="text-[10px] font-bold text-paleBlue/30 uppercase tracking-widest px-6 block mb-2">
              Account
            </span>
          )}
          {renderNavLinks(secondaryLinks)}
        </div>
      </div>

      {/* Sidebar Footer User Area */}
      <div className="p-3 border-t border-white/5 shrink-0 bg-[#0b1f32]/50">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 overflow-hidden">
            {/* Avatar Circle */}
            <div className="w-8 h-8 rounded bg-[#2878A5] flex items-center justify-center font-bold text-white shrink-0">
              {name.split(' ').pop()?.[0] || 'D'}
            </div>
            
            {!collapsed && (
              <div className="text-left overflow-hidden">
                <h5 className="text-[12px] font-bold text-white truncate leading-tight">{name}</h5>
                <span className="text-[9.5px] text-paleBlue/40 block mt-0.5 truncate uppercase tracking-wider font-semibold font-mono">
                  {role === 'SUPER_ADMIN'
                    ? 'Super Admin'
                    : role === 'HOSPITAL_ADMIN'
                    ? (orgType === 'CLINIC' ? 'Clinic Admin' : 'Hospital Admin')
                    : role === 'LAB_ASSISTANT'
                    ? 'Lab Assistant'
                    : 'Doctor'}
                </span>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              onClick={handleLogout}
              className="text-paleBlue/40 hover:text-critical p-1.5 rounded hover:bg-white/5 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block h-full transition-all duration-300 relative shrink-0 z-20 shadow-md ${
          collapsed ? 'w-16' : 'w-56'
        }`}
      >
        {sidebarContent}
        
        {/* Collapse hover control button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-1/2 -translate-y-1/2 -right-3 w-6 h-6 rounded-full bg-[#238B8E] border border-[#CEDDE3] flex items-center justify-center text-white shadow-sm hover:scale-105 transition-all z-30"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* Mobile Drawer Backing Panel */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile side drawer navigation */}
      <aside
        className={`lg:hidden fixed top-0 bottom-0 left-0 w-64 z-50 transition-transform duration-300 transform ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
