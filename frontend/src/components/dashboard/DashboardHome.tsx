import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FilePlus, Users, AlertTriangle, FileText, ArrowRight } from 'lucide-react'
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
import { dbSim, Screening } from './mockData'
import { SeverityBadge } from './shared/StatusBadges'

export default function DashboardHome() {
  const [userName, setUserName] = useState('Dr. Sarah Jenkins')
  const [awaitingList, setAwaitingList] = useState<Screening[]>([])
  const [stats, setStats] = useState({
    totalPatients: 0,
    monthlyScreenings: 0,
    awaitingReview: 0,
    highRisk: 0
  })

  // Synchronize dynamic updates and role triggers
  useEffect(() => {
    const storedName = localStorage.getItem('retinasight_name')
    if (storedName) setUserName(storedName)

    const fetchDashboardState = () => {
      const patients = dbSim.getPatients()
      const screenings = dbSim.getScreenings()
      const awaiting = screenings.filter((s) => s.status === 'PENDING')
      const highRisk = screenings.filter((s) => s.predictedClass >= 3).length
      
      setAwaitingList(awaiting.slice(0, 4))
      setStats({
        totalPatients: patients.length,
        monthlyScreenings: screenings.length,
        awaitingReview: awaiting.length,
        highRisk
      })
    }

    fetchDashboardState()
    const interval = setInterval(fetchDashboardState, 2000)
    return () => clearInterval(interval)
  }, [])

  // Chart Data
  const screeningActivityData = [
    { name: '07/08', screenings: 2 },
    { name: '07/09', screenings: 4 },
    { name: '07/10', screenings: 3 },
    { name: '07/11', screenings: 6 },
    { name: '07/12', screenings: 5 },
    { name: '07/13', screenings: 8 },
    { name: '07/14', screenings: 10 }
  ]

  const severityData = [
    { name: 'No DR', count: dbSim.getScreenings().filter((s) => s.predictedClass === 0).length, color: '#4C8B72' },
    { name: 'Mild', count: dbSim.getScreenings().filter((s) => s.predictedClass === 1).length, color: '#2878A5' },
    { name: 'Moderate', count: dbSim.getScreenings().filter((s) => s.predictedClass === 2).length, color: '#C58A3B' },
    { name: 'Severe', count: dbSim.getScreenings().filter((s) => s.predictedClass === 3).length, color: '#B75454' },
    { name: 'Prolif. DR', count: dbSim.getScreenings().filter((s) => s.predictedClass === 4).length, color: '#882a17' }
  ]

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
              <BarChart data={severityData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {severityData.map((entry, index) => (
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
                {awaitingList.map((scr) => (
                  <tr key={scr.id} className="hover:bg-clinicalBg/50 transition-colors">
                    <td className="py-3.5 font-bold text-primaryNavy">{scr.patientName}</td>
                    <td className="py-3.5 font-mono text-secondaryText">{scr.patientCode}</td>
                    <td className="py-3.5 text-secondaryText">{new Date(scr.date).toLocaleDateString()}</td>
                    <td className="py-3.5">
                      <SeverityBadge severity={scr.predictedClass} />
                    </td>
                    <td className="py-3.5 font-mono">{(scr.confidence * 100).toFixed(1)}%</td>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}
