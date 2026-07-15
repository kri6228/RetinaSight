import { Outlet, Link } from 'react-router-dom'
import { ShieldAlert, ArrowRight } from 'lucide-react'

interface RouteGuardProps {
  allowedRoles: ('DOCTOR' | 'LAB_ASSISTANT' | 'HOSPITAL_ADMIN' | 'SUPER_ADMIN')[]
}

export default function RouteGuard({ allowedRoles }: RouteGuardProps) {
  const currentRole = (localStorage.getItem('retinasight_role') || 'DOCTOR') as any
  const isAuthorized = allowedRoles.includes(currentRole)

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 text-center select-none animate-in fade-in duration-200">
        <div className="bg-white border border-clinicalBorder rounded-lg p-8 shadow-sm max-w-md w-full space-y-5">
          <ShieldAlert className="w-12 h-12 text-[#B75454] mx-auto" />
          
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight">
              Access Restricted
            </h2>
            <p className="text-[13px] text-secondaryText leading-relaxed">
              Your active user role (<strong className="text-primaryNavy">{currentRole}</strong>) does not have authorization to view this workspace directory.
            </p>
          </div>

          <div className="p-3 bg-[#EAF3F7] rounded border text-[11.5px] text-secondaryText/80 leading-relaxed italic">
            Tip: You can switch credentials under the "Profile & Settings" menu to inspect different dashboard views.
          </div>

          <div className="flex gap-3 justify-center">
            <Link
              to="/dashboard/profile"
              className="inline-flex items-center gap-1.5 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded text-[12px] shadow-sm transition-all"
            >
              <span>Manage Roles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <Outlet />
}
