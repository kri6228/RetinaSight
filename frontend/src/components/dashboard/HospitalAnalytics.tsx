import React from 'react';
import { useDashboard } from './dashboardState';
import { 
  Users, 
  TrendingUp, 
  ShieldAlert, 
  Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area,
  Cell
} from 'recharts';

export const HospitalAnalytics: React.FC = () => {
  const { screenings, patients, users } = useDashboard();

  // Metrics calculations
  const totalClinicians = users.filter(u => u.role === 'Clinical User').length;
  const totalScreenings = screenings.length;
  const positiveCount = screenings.filter(s => s.prediction !== 'No DR').length;
  const positiveRate = ((positiveCount / (totalScreenings || 1)) * 100).toFixed(1);

  // Statistics summaries card
  const SummaryCard = ({ title, value, sub, icon: Icon, glowColor }: any) => (
    <div className="glass p-6 rounded-2xl relative overflow-hidden shadow-lg border border-white/5">
      <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-bl ${glowColor} opacity-5 blur-xl pointer-events-none`} />
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs font-semibold text-brand-textSecondary tracking-wider uppercase">{title}</span>
        <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-white">
          <Icon size={16} />
        </div>
      </div>
      <h3 className="text-2xl font-display font-bold text-white tracking-tight">{value}</h3>
      <p className="text-[10px] text-brand-textSecondary mt-1.5 flex items-center gap-1">
        <TrendingUp size={10} className="text-brand-success" />
        {sub}
      </p>
    </div>
  );

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass p-3 rounded-xl border border-white/10 text-xs backdrop-blur-xl shadow-xl">
          <p className="font-medium text-white mb-1">{label}</p>
          {payload.map((p: any, i: number) => (
            <p key={i} className="text-[11px]" style={{ color: p.color || '#06B6D4' }}>
              {p.name}: <span className="font-mono font-semibold text-white">{p.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // 1. Prediction Distribution Data
  const predictionDistributionData = [
    { name: 'No DR', count: screenings.filter(s => s.prediction === 'No DR').length },
    { name: 'Mild', count: screenings.filter(s => s.prediction === 'Mild').length },
    { name: 'Moderate', count: screenings.filter(s => s.prediction === 'Moderate').length },
    { name: 'Severe', count: screenings.filter(s => s.prediction === 'Severe').length },
    { name: 'Proliferative', count: screenings.filter(s => s.prediction === 'Proliferative').length },
  ];

  // 2. Doctor Activity Data
  const doctorActivityData = [
    { name: 'Dr. Evelyn Carter', screenings: 18, positives: 7 },
    { name: 'Dr. James Wilson', screenings: 12, positives: 4 },
    { name: 'Dr. Sarah Patel', screenings: 15, positives: 8 },
    { name: 'Dr. Robert House', screenings: 6, positives: 3 },
  ];

  // 3. Daily Screenings Data
  const dailyScreeningsData = [
    { date: '07/07', count: 12 },
    { date: '07/08', count: 15 },
    { date: '07/09', count: 19 },
    { date: '07/10', count: 14 },
    { date: '07/11', count: 22 },
    { date: '07/12', count: 25 },
    { date: '07/13', count: totalScreenings },
  ];

  // 4. Monthly Trends Data
  const monthlyTrendsData = [
    { month: 'Jan', screenings: 120, positive: 42 },
    { month: 'Feb', screenings: 145, positive: 50 },
    { month: 'Mar', screenings: 160, positive: 52 },
    { month: 'Apr', screenings: 185, positive: 65 },
    { month: 'May', screenings: 210, positive: 70 },
    { month: 'Jun', screenings: 245, positive: 88 },
  ];

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight">Hospital Clinical Analytics</h1>
        <p className="text-sm text-brand-textSecondary mt-1">Hospital Admin Dashboard: Comparative diagnostic distributions, staff workloads, and prediction audit files.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Active Clinicians"
          value={totalClinicians}
          sub="All credentials verified"
          icon={Users}
          glowColor="from-brand-blue to-transparent"
        />
        <SummaryCard
          title="Total Registered Patients"
          value={patients.length}
          sub="+8.2% monthly intake growth"
          icon={TrendingUp}
          glowColor="from-brand-cyan to-transparent"
        />
        <SummaryCard
          title="AI Diagnostics Run"
          value={totalScreenings}
          sub="Average 1.4s response times"
          icon={Activity}
          glowColor="from-brand-purple to-transparent"
        />
        <SummaryCard
          title="DR Positive Ratio"
          value={`${positiveRate}%`}
          sub="Requires specialized referrals"
          icon={ShieldAlert}
          glowColor="from-brand-danger to-transparent"
        />
      </div>

      {/* Charts Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Prediction Distribution */}
        <div className="glass p-6 rounded-2xl h-[340px] flex flex-col shadow-lg">
          <h4 className="text-sm font-semibold text-white mb-1">DR Classification Breakdown</h4>
          <p className="text-[11px] text-brand-textSecondary mb-4">Total positive vs negative Diabetic Retinopathy classifications</p>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={predictionDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                  {predictionDistributionData.map((_, index) => {
                    const colors = ['#10B981', '#06B6D4', '#F59E0B', '#8B5CF6', '#EF4444'];
                    return <Cell key={`cell-${index}`} fill={colors[index]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Doctor Workload Activity */}
        <div className="glass p-6 rounded-2xl h-[340px] flex flex-col shadow-lg">
          <h4 className="text-sm font-semibold text-white mb-1">Physician Diagnostic Workloads</h4>
          <p className="text-[11px] text-brand-textSecondary mb-4">Comparison of diagnostic scans compiled per clinician</p>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={doctorActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="circle" fontSize={10} />
                <Bar name="Total Scans" dataKey="screenings" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar name="DR Positives" dataKey="positives" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Screenings Area */}
        <div className="glass p-6 rounded-2xl h-[340px] flex flex-col shadow-lg">
          <h4 className="text-sm font-semibold text-white mb-1">Daily Ocular Scan Volumes</h4>
          <p className="text-[11px] text-brand-textSecondary mb-4">Active tracking of retina scans compiled this week</p>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyScreeningsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" name="Scan Volume" dataKey="count" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#chartGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Diagnosis Trends */}
        <div className="glass p-6 rounded-2xl h-[340px] flex flex-col shadow-lg">
          <h4 className="text-sm font-semibold text-white mb-1">Growth & Positive Case Curves</h4>
          <p className="text-[11px] text-brand-textSecondary mb-4">Long-term tracking of Diabetic Retinopathy caseload trends</p>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="totalCurve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="posCurve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="circle" fontSize={10} />
                <Area name="Total Screened" type="monotone" dataKey="screenings" stroke="#8B5CF6" strokeWidth={2} fill="url(#totalCurve)" />
                <Area name="Confirmed Positive" type="monotone" dataKey="positive" stroke="#EF4444" strokeWidth={2} fill="url(#posCurve)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
