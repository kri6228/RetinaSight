import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="w-screen h-screen flex bg-clinicalBg text-mainText overflow-hidden">
      
      {/* Expandable/Collapsible Sidebar (Collapses on desktop, drawer on mobile) */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main content grid view */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Top Header navbar with search */}
        <Topbar setMobileOpen={setMobileOpen} />

        {/* Dynamic Viewports workspace scroll section */}
        <main className="flex-1 overflow-y-auto bg-[#F4F7F8] p-4 md:p-6 relative">
          <Outlet />
        </main>
      </div>

    </div>
  )
}
