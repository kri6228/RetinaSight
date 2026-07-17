import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import RouteGuard from '../components/dashboard/shared/RouteGuard'

// Import Dashboard sub-components
import DashboardHome from '../components/dashboard/DashboardHome'
import PatientsPage from '../components/dashboard/PatientsPage'
import PatientDetailsPage from '../components/dashboard/PatientDetailsPage'
import NewScreeningPage from '../components/dashboard/NewScreeningPage'
import ScreeningHistoryPage from '../components/dashboard/ScreeningHistoryPage'
import ScreeningResultPage from '../components/dashboard/ScreeningResultPage'
import ReportsPage from '../components/dashboard/ReportsPage'
import StaffManagementPage from '../components/dashboard/StaffManagementPage'
import OrganizationSettingsPage from '../components/dashboard/OrganizationSettingsPage'
import ProfileSettingsPage from '../components/dashboard/ProfileSettingsPage'
import SuperOrgsPage from '../components/dashboard/SuperOrgsPage'
import SuperAuditPage from '../components/dashboard/SuperAuditPage'

/**
 * Smart index redirect:
 * SUPER_ADMIN lands on /dashboard/super-orgs (their home).
 * All clinical roles get the DashboardHome as before.
 */
function DashboardIndex() {
  const role = localStorage.getItem('retinasight_role')
  if (role === 'SUPER_ADMIN') {
    return <Navigate to="/dashboard/super-orgs" replace />
  }
  return <DashboardHome />
}

export default function DashboardPage() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        {/* Smart index — no RouteGuard needed here, DashboardIndex handles the split */}
        <Route index element={<DashboardIndex />} />

        {/* Clinical User & Hospital Admin Allowed Pages */}
        <Route element={<RouteGuard allowedRoles={['DOCTOR', 'LAB_ASSISTANT', 'HOSPITAL_ADMIN']} />}>
          <Route path="patients" element={<PatientsPage />} />
          <Route path="patients/:id" element={<PatientDetailsPage />} />
          <Route path="history" element={<ScreeningHistoryPage />} />
          <Route path="history/:id" element={<ScreeningResultPage />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>

        {/* Clinical User ONLY Pages */}
        <Route element={<RouteGuard allowedRoles={['DOCTOR', 'LAB_ASSISTANT']} />}>
          <Route path="new-screening" element={<NewScreeningPage />} />
        </Route>

        {/* Hospital Admin ONLY Pages */}
        <Route element={<RouteGuard allowedRoles={['HOSPITAL_ADMIN']} />}>
          <Route path="staff" element={<StaffManagementPage />} />
          <Route path="settings" element={<OrganizationSettingsPage />} />
        </Route>

        {/* Super Admin ONLY Pages */}
        <Route element={<RouteGuard allowedRoles={['SUPER_ADMIN']} />}>
          <Route path="super-orgs" element={<SuperOrgsPage />} />
          <Route path="super-audit" element={<SuperAuditPage />} />
        </Route>

        {/* Shared Profile Page */}
        <Route element={<RouteGuard allowedRoles={['DOCTOR', 'LAB_ASSISTANT', 'HOSPITAL_ADMIN', 'SUPER_ADMIN']} />}>
          <Route path="profile" element={<ProfileSettingsPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
