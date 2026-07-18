import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FilePlus, Users, AlertTriangle, FileText, ArrowRight, UserPlus, Settings, Building2 } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts'
import { api } from '../../lib/api'
import { SeverityBadge } from './shared/StatusBadges'

export default function DashboardHome() {
  const [userName, setUserName] = useState('Dr. Sarah Jenkins')
  const [awaitingList, setAwaitingList] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalPatients: 0,
    monthlyScreenings: 0,
    awaitingReview: 0,
    highRisk: 0
  })
  
  const [role, setRole] = useState<string>('DOCTOR')
  const [orgType, setOrgType] = useState<string | null>(null)
  const [auditLogs, setAuditLogs] = useState<any[]>([])
  const [staffList, setStaffList] = useState<any[]>([])
  const [adminStats, setAdminStats] = useState({
    totalDoctors: 0,
    totalLabAssistants: 0,
    totalStaff: 0
  })

  const [severityDistribution, setSeverityDistribution] = useState<any[]>([
    { name: 'No DR', count: 0, color: '#4C8B72' },
    { name: 'Mild', count: 0, color: '#2878A5' },
    { name: 'Moderate', count: 0, color: '#C58A3B' },
    { name: 'Severe', count: 0, color: '#B75454' },
    { name: 'Prolif. DR', count: 0, color: '#882a17' }
  ])
  const [screeningActivityData, setScreeningActivityData] = useState<any[]>([])

  // Synchronize dynamic updates and role triggers
  useEffect(() => {
    const storedName = localStorage.getItem('retinasight_name')
    if (storedName) setUserName(storedName)

    const liveRole = localStorage.getItem('retinasight_role') || 'DOCTOR'
    setRole(liveRole)
    const liveOrgType = localStorage.getItem('retinasight_org_type')
    setOrgType(liveOrgType)

    const fetchDashboardState = async () => {
      const currentRole = localStorage.getItem('retinasight_role') || 'DOCTOR'
      const currentOrgType = localStorage.getItem('retinasight_org_type')
      setRole(currentRole)
      setOrgType(currentOrgType)
      try {
        const patientsRes = await api.getPatients({ page: 1, limit: 1 })

        const allCases: any[] = []
        let page = 1
        let totalPages = 1

        do {
          const casesRes = await api.getCases({ page, limit: 100 })
          if (!casesRes.success || !casesRes.data) {
            break
          }

          const pageCases = casesRes.data.cases || []
          allCases.push(...pageCases)
          totalPages = casesRes.data.pagination?.totalPages || 1
          page += 1
        } while (page <= totalPages)

        const awaiting = allCases.filter((c: any) => c.status === 'PREDICTED')
        const highRisk = allCases.filter((c: any) => c.prediction && c.prediction.predictedClass >= 3).length

        setAwaitingList(awaiting.slice(0, 4))
        
        const now = new Date()
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        const monthlyScreenings = allCases.filter((c: any) => new Date(c.createdAt) >= monthStart).length

        setStats({
          totalPatients: patientsRes.data?.pagination?.totalItems || 0,
          monthlyScreenings,
          awaitingReview: awaiting.length,
          highRisk
        })

        // Compute distribution counts from actual predictions.
        const dist = [
          { name: 'No DR', count: allCases.filter((c: any) => c.prediction?.predictedClass === 0).length, color: '#4C8B72' },
          { name: 'Mild', count: allCases.filter((c: any) => c.prediction?.predictedClass === 1).length, color: '#2878A5' },
          { name: 'Moderate', count: allCases.filter((c: any) => c.prediction?.predictedClass === 2).length, color: '#C58A3B' },
          { name: 'Severe', count: allCases.filter((c: any) => c.prediction?.predictedClass === 3).length, color: '#B75454' },
          { name: 'Prolif. DR', count: allCases.filter((c: any) => c.prediction?.predictedClass === 4).length, color: '#882a17' }
        ]
        setSeverityDistribution(dist)

        const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
          const day = new Date(now)
          day.setDate(now.getDate() - (6 - index))
          day.setHours(0, 0, 0, 0)
          return day
        })

        const activitySeries = lastSevenDays.map((day) => {
          const dayEnd = new Date(day)
          dayEnd.setDate(day.getDate() + 1)

          const screenings = allCases.filter((c: any) => {
            const createdAt = new Date(c.createdAt)
            return createdAt >= day && createdAt < dayEnd
          }).length

          return {
            name: day.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }),
            screenings,
          }
        })

        setScreeningActivityData(activitySeries)

        // Fetch staff details if role is HOSPITAL_ADMIN
        if (currentRole === 'HOSPITAL_ADMIN') {
          const staffRes = await api.getStaff()
          if (staffRes.success && staffRes.data) {
            const list = staffRes.data.staff || []
            setStaffList(list.slice(0, 5))
            const docs = list.filter((u: any) => u.role === 'DOCTOR').length
            const labs = list.filter((u: any) => u.role === 'LAB_ASSISTANT').length
            setAdminStats({
              totalDoctors: docs,
              totalLabAssistants: labs,
              totalStaff: list.length
            })
          }
        }

        // Fetch audit logs if orgType is CLINIC
        if (currentOrgType === 'CLINIC') {
          try {
            const auditRes = await api.getAuditLogs({ page: 1, limit: 10 })
            if (auditRes.success && auditRes.data?.logs) {
              setAuditLogs(auditRes.data.logs)
            }
          } catch (err) {
            console.error('Failed to load clinic audit logs', err)
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard statistics', err)
      }
    }

    fetchDashboardState()
    const interval = setInterval(fetchDashboardState, 5000)
    return () => clearInterval(interval)
  }, [])

  // ── HOSPITAL_ADMIN Dashboard Render ──
  if (role === 'HOSPITAL_ADMIN') {
    return (
      <div className="space-y-6 text-left pb-10">
        
        {/* Page Header Welcome */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-clinicalBorder/50 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">
              Welcome, {userName}
            </h1>
            <p className="text-[13px] text-secondaryText mt-0.5">
              Here is an overview of your active hospital administration workspace.
            </p>
          </div>

          <Link
            to="/dashboard/staff"
            className="inline-flex items-center gap-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite New Staff</span>
          </Link>
        </div>

        {/* Metrics Counter Modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-[#EAF3F7] border border-[#CEDDE3] rounded-lg p-4 flex items-center justify-between shadow-sm">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Total Patients</span>
              <strong className="text-2xl font-extrabold text-primaryNavy">{stats.totalPatients}</strong>
            </div>
            <div className="p-2 bg-white/60 border border-clinicalBorder rounded-md text-[#2878A5]">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-clinicalBorder rounded-lg p-4 flex items-center justify-between shadow-sm">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Registered Doctors</span>
              <strong className="text-2xl font-extrabold text-[#238B8E]">{adminStats.totalDoctors}</strong>
            </div>
            <div className="p-2 bg-clinicalBg border border-clinicalBorder rounded-md text-[#238B8E]">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-clinicalBorder rounded-lg p-4 flex items-center justify-between shadow-sm">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Lab Assistants</span>
              <strong className="text-2xl font-extrabold text-[#C58A3B]">{adminStats.totalLabAssistants}</strong>
            </div>
            <div className="p-2 bg-warning/5 border border-warning/20 rounded-md text-[#C58A3B]">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-[#1E293B]/5 border border-clinicalBorder rounded-lg p-4 flex items-center justify-between shadow-sm">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Total Staff Members</span>
              <strong className="text-2xl font-extrabold text-primaryNavy">{adminStats.totalStaff}</strong>
            </div>
            <div className="p-2 bg-white border border-clinicalBorder rounded-md text-primaryNavy">
              <Building2 className="w-5 h-5" />
            </div>
          </div>

        </div>

        {/* Visual Charts & Admin Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Chart: Activity Area */}
          <div className="lg:col-span-8 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider">Screening Activity Volume</h3>
              <span className="text-[11px] text-secondaryText">Last 7 Days</span>
            </div>
            <div className="h-[220px] w-full font-mono text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={screeningActivityData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2878A5" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#2878A5" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                  <Area type="monotone" dataKey="screenings" stroke="#2878A5" strokeWidth={2} fillOpacity={1} fill="url(#colorScr)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Section: Admin Quick Actions */}
          <div className="lg:col-span-4 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm flex flex-col justify-between">
            <div className="space-y-4 w-full">
              <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider pb-2 border-b border-clinicalBg">
                Administrative Controls
              </h3>
              
              <div className="space-y-3">
                <Link
                  to="/dashboard/staff"
                  className="flex items-center justify-between p-3 rounded-lg border border-clinicalBorder hover:bg-clinicalBg/30 transition-all"
                >
                  <div className="flex items-center gap-2 text-primaryNavy">
                    <UserPlus className="w-4.5 h-4.5 text-[#238B8E]" />
                    <span className="text-[12.5px] font-bold">Invite Clinical Staff</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-secondaryText" />
                </Link>

                <Link
                  to="/dashboard/settings"
                  className="flex items-center justify-between p-3 rounded-lg border border-clinicalBorder hover:bg-clinicalBg/30 transition-all"
                >
                  <div className="flex items-center gap-2 text-primaryNavy">
                    <Settings className="w-4.5 h-4.5 text-[#2878A5]" />
                    <span className="text-[12.5px] font-bold">Facility Config & Details</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-secondaryText" />
                </Link>
              </div>
            </div>

            <div className="p-3 bg-[#EAF3F7]/50 rounded-lg border border-clinicalBorder/40 text-left text-[11px] leading-relaxed text-[#2878A5] mt-4 font-semibold">
              ℹ️ As a Hospital Administrator, you can manage user accounts, update hospital information, and monitor patient throughput analytics. Clinical data charts and review options are restricted to registered Doctors.
            </div>
          </div>

        </div>

        {orgType === 'CLINIC' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Recent Clinic Activity (Audit Logs) */}
            <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4 border-b border-clinicalBg pb-3">
                <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider">Recent Clinic Activity Log</h3>
                <span className="text-[11px] font-mono text-secondaryText">Audit Trail</span>
              </div>

              {auditLogs.length === 0 ? (
                <div className="py-8 text-center text-secondaryText text-[13px]">
                  No recent activity logged in this clinic.
                </div>
              ) : (
                <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
                  {auditLogs.map((log) => {
                    const actorName = log.actor 
                      ? `${log.actor.firstName} ${log.actor.lastName}` 
                      : 'System/Unknown'
                    const actionTime = new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    const actionDate = new Date(log.createdAt).toLocaleDateString()
                    
                    // Format action description nicely
                    let actionDesc = `${log.action.replace(/_/g, ' ')}`
                    if (log.action === 'USER_LOGIN') actionDesc = 'Logged into the portal'
                    else if (log.action === 'USER_LOGOUT') actionDesc = 'Logged out from portal'
                    else if (log.action === 'PATIENT_CREATED') actionDesc = 'Registered a new patient profile'
                    else if (log.action === 'PATIENT_UPDATED') actionDesc = 'Updated patient profile metadata'
                    else if (log.action === 'CASE_CREATED') actionDesc = 'Initiated diagnostic screening case'
                    else if (log.action === 'IMAGE_UPLOADED') actionDesc = 'Uploaded raw retinal fundus image'
                    else if (log.action === 'PREDICTION_GENERATED') actionDesc = 'AI Prediction computed successfully'
                    else if (log.action === 'REVIEW_SUBMITTED') actionDesc = 'Submitted final clinical evaluation'
                    else if (log.action === 'CASE_COMPLETED') actionDesc = 'Completed diagnostic screening workflow'

                    return (
                      <div key={log.id} className="text-[12.5px] border-l-2 border-[#238B8E] pl-3 py-1 bg-clinicalBg/10 rounded-r">
                        <div className="flex items-center justify-between font-bold text-primaryNavy">
                          <span>{actorName}</span>
                          <span className="text-[10px] font-mono text-secondaryText">{actionDate} {actionTime}</span>
                        </div>
                        <p className="text-secondaryText mt-0.5 text-[11.5px]">{actionDesc}</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Active Clinic Staff directory list */}
            <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4 border-b border-clinicalBg pb-3">
                <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider">Clinic Staff Members</h3>
                <Link to="/dashboard/staff" className="text-medicalBlue hover:underline text-[12px] font-bold">
                  Manage Staff Directory
                </Link>
              </div>

              {staffList.length === 0 ? (
                <div className="py-8 text-center text-secondaryText text-[13px]">
                  No staff members registered in this facility.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-clinicalBorder/80 text-secondaryText font-bold">
                        <th className="py-2.5">Staff Name</th>
                        <th className="py-2.5">Email</th>
                        <th className="py-2.5">System Role</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-clinicalBg">
                      {staffList.map((member) => (
                        <tr key={member.id} className="hover:bg-clinicalBg/50 transition-colors">
                          <td className="py-3 font-bold text-primaryNavy">
                            {member.firstName} {member.lastName}
                          </td>
                          <td className="py-3 font-mono text-secondaryText text-[12px]">{member.email}</td>
                          <td className="py-3 text-secondaryText font-bold">
                            <span className="bg-[#EAF3F7] text-primaryNavy font-mono px-2 py-0.5 rounded text-[10px]">
                              {member.role === 'HOSPITAL_ADMIN' ? 'ADMIN' : member.role}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <span className={`font-bold text-[10.5px] uppercase ${member.status === 'ACTIVE' ? 'text-success' : 'text-warning'}`}>
                              {member.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        ) : (
          /* Active Hospital Staff directory list */
          <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4 border-b border-clinicalBg pb-3">
              <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider">Hospital Staff Members</h3>
              <Link to="/dashboard/staff" className="text-medicalBlue hover:underline text-[12px] font-bold">
                Manage Staff Directory
              </Link>
            </div>

            {staffList.length === 0 ? (
              <div className="py-8 text-center text-secondaryText text-[13px]">
                No staff members registered in this facility.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-clinicalBorder/80 text-secondaryText font-bold">
                      <th className="py-2.5">Staff Name</th>
                      <th className="py-2.5">Email Address</th>
                      <th className="py-2.5">System Role</th>
                      <th className="py-2.5 text-right">Account Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-clinicalBg">
                    {staffList.map((member) => (
                      <tr key={member.id} className="hover:bg-clinicalBg/50 transition-colors">
                        <td className="py-3.5 font-bold text-primaryNavy">
                          {member.firstName} {member.lastName}
                        </td>
                        <td className="py-3.5 font-mono text-secondaryText">{member.email}</td>
                        <td className="py-3.5 text-secondaryText font-bold">
                          <span className="bg-[#EAF3F7] text-primaryNavy font-mono px-2 py-0.5 rounded text-[11px]">
                            {member.role}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <span className={`font-bold text-[11.5px] uppercase ${member.status === 'ACTIVE' ? 'text-success' : 'text-warning'}`}>
                            {member.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    )
  }

  // ── DOCTOR & LAB_ASSISTANT Dashboard Render ──
  return (
    <div className="space-y-6 text-left pb-10">
      
      {/* Page Header Welcome */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-clinicalBorder/50 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">
            Good morning, {userName}
          </h1>
          <p className="text-[13px] text-secondaryText mt-0.5">
            Here is an overview of your active retinal screening workspace.
          </p>
        </div>

        <Link
          to="/dashboard/new-screening"
          className="inline-flex items-center gap-2 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold px-4 py-2.5 rounded shadow-sm text-[13px] transition-all"
        >
          <FilePlus className="w-4 h-4" />
          <span>New Screening</span>
        </Link>
      </div>

      {/* Metrics Counter Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#EAF3F7] border border-[#CEDDE3] rounded-lg p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Total Patients</span>
            <strong className="text-2xl font-extrabold text-primaryNavy">{stats.totalPatients}</strong>
          </div>
          <div className="p-2 bg-white/60 border border-clinicalBorder rounded-md text-[#2878A5]">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-clinicalBorder rounded-lg p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Screenings This Month</span>
            <strong className="text-2xl font-extrabold text-[#238B8E]">{stats.monthlyScreenings}</strong>
          </div>
          <div className="p-2 bg-clinicalBg border border-clinicalBorder rounded-md text-[#238B8E]">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-clinicalBorder rounded-lg p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-secondaryText uppercase tracking-wider block">Awaiting Review</span>
            <strong className="text-2xl font-extrabold text-[#C58A3B]">{stats.awaitingReview}</strong>
          </div>
          <div className="p-2 bg-warning/5 border border-warning/20 rounded-md text-[#C58A3B] animate-pulse">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#B75454]/10 border border-[#B75454]/25 rounded-lg p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-[#B75454] uppercase tracking-wider block">High-Risk Findings</span>
            <strong className="text-2xl font-extrabold text-[#B75454]">{stats.highRisk}</strong>
          </div>
          <div className="p-2 bg-white border border-[#B75454]/20 rounded-md text-[#B75454]">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Visual Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Chart: Activity Area */}
        <div className="lg:col-span-8 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider">Screening Activity Volume</h3>
            <span className="text-[11px] text-secondaryText">Last 7 Days</span>
          </div>
          <div className="h-[220px] w-full font-mono text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={screeningActivityData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2878A5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2878A5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Area type="monotone" dataKey="screenings" stroke="#2878A5" strokeWidth={2} fillOpacity={1} fill="url(#colorScr)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart: Severity Distribution */}
        <div className="lg:col-span-4 bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
          <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider mb-4">DR Severity Distribution</h3>
          <div className="h-[220px] w-full font-mono text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityDistribution} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Workflow Step visualizer banner */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
        <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider mb-4">Clinical Workflow Status</h3>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2 text-[12px] font-semibold text-secondaryText">
          
          <div className="flex items-center gap-2 text-primaryNavy">
            <div className="w-7 h-7 rounded-full bg-[#EAF3F7] border border-medicalBlue flex items-center justify-center font-bold text-[#2878A5]">1</div>
            <span>Upload Scan</span>
          </div>

          <ArrowRight className="hidden md:block w-4 h-4 text-clinicalBorder" />

          <div className="flex items-center gap-2 text-primaryNavy">
            <div className="w-7 h-7 rounded-full bg-[#EAF3F7] border border-medicalBlue flex items-center justify-center font-bold text-[#2878A5]">2</div>
            <span>Image Preprocessing</span>
          </div>

          <ArrowRight className="hidden md:block w-4 h-4 text-clinicalBorder" />

          <div className="flex items-center gap-2 text-primaryNavy">
            <div className="w-7 h-7 rounded-full bg-[#EAF3F7] border border-medicalBlue flex items-center justify-center font-bold text-[#2878A5]">3</div>
            <span>Model Inference</span>
          </div>

          <ArrowRight className="hidden md:block w-4 h-4 text-clinicalBorder" />

          <div className="flex items-center gap-2 text-primaryNavy">
            <div className="w-7 h-7 rounded-full bg-warning/10 border border-warning flex items-center justify-center font-bold text-[#C58A3B] animate-pulse">4</div>
            <span>Awaiting Doctor Review</span>
          </div>

          <ArrowRight className="hidden md:block w-4 h-4 text-clinicalBorder" />

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-clinicalBg border border-clinicalBorder flex items-center justify-center font-bold text-secondaryText/60">5</div>
            <span>Case Completed</span>
          </div>

        </div>
      </div>

      {/* Review Queue List */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-5 shadow-sm">
        <div className="flex justify-between items-center mb-4 border-b border-clinicalBg pb-3">
          <h3 className="text-[13px] font-bold text-primaryNavy uppercase tracking-wider">Awaiting Clinical Review Queue</h3>
          <Link to="/dashboard/history" className="text-medicalBlue hover:underline text-[12px] font-bold">
            View full queue
          </Link>
        </div>

        {awaitingList.length === 0 ? (
          <div className="py-8 text-center text-secondaryText text-[13px]">
            No cases currently awaiting clinical review.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-clinicalBorder/80 text-secondaryText font-bold">
                  <th className="py-2.5">Patient</th>
                  <th className="py-2.5">Patient ID</th>
                  <th className="py-2.5">Scan Date</th>
                  <th className="py-2.5">AI Classification</th>
                  <th className="py-2.5">Confidence</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinicalBg">
                {awaitingList.map((scr) => {
                  const patientName = scr.patient ? `${scr.patient.firstName} ${scr.patient.lastName}` : 'N/A'
                  const patientCode = scr.patient?.patientCode || 'N/A'
                  const predClass = scr.prediction?.predictedClass || 0
                  const confidence = scr.prediction?.confidence || 0
                  
                  return (
                    <tr key={scr.id} className="hover:bg-clinicalBg/50 transition-colors">
                      <td className="py-3.5 font-bold text-primaryNavy">{patientName}</td>
                      <td className="py-3.5 font-mono text-secondaryText">{patientCode}</td>
                      <td className="py-3.5 text-secondaryText">{new Date(scr.createdAt).toLocaleDateString()}</td>
                      <td className="py-3.5">
                        <SeverityBadge severity={predClass} />
                      </td>
                      <td className="py-3.5 font-mono">{(confidence * 100).toFixed(1)}%</td>
                      <td className="py-3.5 text-right">
                        <Link
                          to={`/dashboard/history/${scr.id}`}
                          className="inline-flex items-center gap-1.5 text-medicalBlue hover:text-primaryNavy font-bold transition-all"
                        >
                          <span>View Result</span>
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

    </div>
  )
}
