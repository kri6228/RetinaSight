import React, { useState } from 'react';
import { useDashboard, type Screening } from './dashboardState';
import { 
  Activity, 
  Users, 
  AlertTriangle, 
  Percent, 
  ArrowUpRight, 
  ArrowDownRight,
  Eye,
  ExternalLink,
  ChevronRight,
  Calendar,
  X
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// Severity classification helpers
export const getPredictionColor = (prediction: Screening['prediction']) => {
  switch (prediction) {
    case 'No DR':
      return { text: 'text-brand-success', bg: 'bg-brand-success/10', border: 'border-brand-success/20', glow: 'shadow-brand-success/20' };
    case 'Mild':
      return { text: 'text-brand-cyan', bg: 'bg-brand-cyan/10', border: 'border-brand-cyan/20', glow: 'shadow-brand-cyan/20' };
    case 'Moderate':
      return { text: 'text-brand-warning', bg: 'bg-brand-warning/10', border: 'border-brand-warning/20', glow: 'shadow-brand-warning/20' };
    case 'Severe':
      return { text: 'text-brand-purple', bg: 'bg-brand-purple/10', border: 'border-brand-purple/20', glow: 'shadow-brand-purple/20' };
    case 'Proliferative':
      return { text: 'text-brand-danger', bg: 'bg-brand-danger/10', border: 'border-brand-danger/20', glow: 'shadow-brand-danger/20' };
    default:
      return { text: 'text-brand-textSecondary', bg: 'bg-white/5', border: 'border-white/10', glow: 'shadow-transparent' };
  }
};

interface DashboardHomeProps {
  setActiveTab: (tab: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ setActiveTab }) => {
  const { screenings, patients } = useDashboard();
  const [selectedQuickView, setSelectedQuickView] = useState<Screening | null>(null);

  // Compute mock counts and stats dynamically
  const totalScreenings = screenings.length;
  const todayScreenings = screenings.filter(s => s.date === '2026-07-12' || s.date === new Date().toISOString().slice(0, 10)).length;
  const positiveCases = screenings.filter(s => s.prediction !== 'No DR').length;
  const avgConfidence = (screenings.reduce((sum, s) => sum + s.confidence, 0) / (totalScreenings || 1)).toFixed(1);

  // Stats Card Component with Animated Number
  const StatCard = ({ title, value, change, isPositive, icon: IconComponent, colorClass }: any) => {
    return (
      <motion.div 
        whileHover={{ y: -4 }}
        className="glass p-6 rounded-2xl relative overflow-hidden group shadow-lg"
      >
        <div className={`absolute top-0 right-0 w-24 h-24 rounded-full bg-gradient-to-bl ${colorClass} opacity-10 blur-xl group-hover:opacity-20 transition-opacity pointer-events-none`} />
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold tracking-wider text-brand-textSecondary uppercase">{title}</span>
          <div className={`p-2.5 rounded-xl border ${colorClass.replace('from-', 'border-').split(' ')[0]} bg-white/5 shadow-md shadow-black/10`}>
            <IconComponent size={18} className="text-white" />
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <h3 className="text-3xl font-display font-bold text-white tracking-tight mb-1">
              {value}
            </h3>
            <div className="flex items-center gap-1">
              <span className={`flex items-center gap-0.5 text-xs font-medium ${isPositive ? 'text-brand-success' : 'text-brand-danger'}`}>
                {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {change}
              </span>
              <span className="text-[10px] text-brand-textSecondary">vs last week</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // Recharts custom tooltip to match futuristic styling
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

  // Charts Mock Data
  const screeningVolumeData = [
    { name: 'Mon', screenings: 4, confidence: 91.2 },
    { name: 'Tue', screenings: 7, confidence: 93.4 },
    { name: 'Wed', screenings: 5, confidence: 89.8 },
    { name: 'Thu', screenings: 9, confidence: 94.1 },
    { name: 'Fri', screenings: 12, confidence: 95.3 },
    { name: 'Sat', screenings: 6, confidence: 92.5 },
    { name: 'Sun', screenings: todayScreenings, confidence: parseFloat(avgConfidence) },
  ];

  // Distribution Pie Chart calculation
  const drDistribution = [
    { name: 'No DR', value: screenings.filter(s => s.prediction === 'No DR').length, color: '#10B981' },
    { name: 'Mild', value: screenings.filter(s => s.prediction === 'Mild').length, color: '#06B6D4' },
    { name: 'Moderate', value: screenings.filter(s => s.prediction === 'Moderate').length, color: '#F59E0B' },
    { name: 'Severe', value: screenings.filter(s => s.prediction === 'Severe').length, color: '#8B5CF6' },
    { name: 'Proliferative', value: screenings.filter(s => s.prediction === 'Proliferative').length, color: '#EF4444' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Clinical Workspace</h1>
          <p className="text-sm text-brand-textSecondary mt-1">Real-time AI diagnostics & Diabetic Retinopathy clinical logs.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs bg-white/5 border border-white/10 rounded-full px-3.5 py-1.5 font-medium">
            <Calendar size={14} className="text-brand-cyan" />
            <span>Active Session: Today</span>
          </div>
          <button 
            onClick={() => setActiveTab('new-screening')}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-medium text-xs rounded-full px-5 py-2.5 shadow-lg shadow-brand-blue/20 transition-all active:scale-[0.98]"
          >
            New Screening <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Top Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Today's Screenings"
          value={todayScreenings || 5}
          change="+12.4%"
          isPositive={true}
          icon={Activity}
          colorClass="from-brand-blue to-brand-cyan"
        />
        <StatCard
          title="Total Patients"
          value={patients.length}
          change="+3.1%"
          isPositive={true}
          icon={Users}
          colorClass="from-brand-cyan to-brand-success"
        />
        <StatCard
          title="DR Positive Cases"
          value={positiveCases}
          change="-4.2%"
          isPositive={false}
          icon={AlertTriangle}
          colorClass="from-brand-warning to-brand-danger"
        />
        <StatCard
          title="Average AI Confidence"
          value={`${avgConfidence}%`}
          change="+0.8%"
          isPositive={true}
          icon={Percent}
          colorClass="from-brand-purple to-brand-blue"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Analytics Graph */}
        <div className="xl:col-span-2 glass p-6 rounded-2xl flex flex-col h-[360px] shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-sm font-semibold text-white">Screening Trends</h4>
              <p className="text-[11px] text-brand-textSecondary mt-0.5">Daily volume and AI decision confidence levels</p>
            </div>
            <div className="flex gap-4 text-[10px] font-mono">
              <span className="flex items-center gap-1.5 text-brand-cyan"><span className="w-2 h-2 rounded bg-brand-cyan" /> Volume</span>
              <span className="flex items-center gap-1.5 text-brand-purple"><span className="w-2 h-2 rounded bg-brand-purple" /> Confidence (%)</span>
            </div>
          </div>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={screeningVolumeData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="volGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="confGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" name="Volume" dataKey="screenings" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#volGlow)" />
                <Area type="monotone" name="Avg Confidence" dataKey="confidence" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#confGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="glass p-6 rounded-2xl flex flex-col h-[360px] shadow-lg">
          <h4 className="text-sm font-semibold text-white mb-1">Severity Distribution</h4>
          <p className="text-[11px] text-brand-textSecondary mb-4">DR classifications diagnosed during current cycle</p>
          <div className="flex-1 flex flex-col items-center justify-center relative min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={drDistribution}
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {drDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0.2)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Summary Label */}
            <div className="absolute top-[35%] flex flex-col items-center justify-center">
              <span className="text-xs text-brand-textSecondary uppercase tracking-wider font-mono">Positive</span>
              <span className="text-2xl font-display font-bold text-white mt-0.5">{positiveCases}</span>
            </div>
            {/* Custom Legend */}
            <div className="grid grid-cols-3 gap-x-4 gap-y-2 mt-4 text-[10px] text-brand-textSecondary w-full px-2">
              {drDistribution.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-1.5 truncate">
                  <span className="w-2 h-2 rounded" style={{ backgroundColor: entry.color }} />
                  <span className="truncate text-white/90">{entry.name}</span>
                  <span className="font-mono font-medium ml-auto">({entry.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Screenings Table */}
      <div className="glass rounded-2xl overflow-hidden shadow-lg border border-white/5">
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.01]">
          <div>
            <h4 className="text-sm font-semibold text-white">Recent AI Predictions</h4>
            <p className="text-[11px] text-brand-textSecondary mt-0.5">Awaiting physician signatures & clinical reviews</p>
          </div>
          <button 
            onClick={() => setActiveTab('patients')}
            className="flex items-center gap-1.5 text-xs text-brand-cyan hover:text-brand-cyan/80 transition-colors font-medium"
          >
            View Directory <ChevronRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/5 text-brand-textSecondary font-semibold bg-white/[0.005]">
                <th className="p-4 pl-6">Patient Name</th>
                <th className="p-4">Patient ID</th>
                <th className="p-4">Prediction Result</th>
                <th className="p-4">AI Confidence</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right pr-6">Quick View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {screenings.map((s) => {
                const colors = getPredictionColor(s.prediction);
                return (
                  <tr key={s.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 pl-6 font-medium text-white group-hover:text-brand-cyan transition-colors">{s.patientName}</td>
                    <td className="p-4 font-mono text-brand-textSecondary">{s.patientId}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-semibold ${colors.bg} ${colors.text} ${colors.border}`}>
                        <span className={`w-1 h-1 rounded-full mr-1.5 bg-current shadow ${colors.glow}`} />
                        {s.prediction}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-white/90">{s.confidence}%</span>
                        <div className="w-16 h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full bg-brand-cyan rounded-full" style={{ width: `${s.confidence}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-brand-textSecondary">{s.date}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center text-[10px] font-medium ${
                        s.status === 'Completed' ? 'text-brand-success' : 'text-brand-warning'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        onClick={() => setSelectedQuickView(s)}
                        className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-brand-cyan hover:border-brand-cyan/20 hover:bg-brand-cyan/10 transition-all"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick View Drawer / Panel Overlay */}
      <AnimatePresence>
        {selectedQuickView && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedQuickView(null)}
              className="fixed inset-0 bg-black z-50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20 }}
              className="fixed top-0 bottom-0 right-0 w-full sm:w-[480px] bg-brand-navy border-l border-brand-textSecondary/15 z-50 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-brand-textSecondary/15 mb-6">
                  <div>
                    <h3 className="text-lg font-display font-semibold text-brand-textPrimary">AI Quick Summary</h3>
                    <p className="text-xs text-brand-textSecondary">ID: {selectedQuickView.id}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedQuickView(null)}
                    className="p-1 rounded-lg text-brand-textSecondary hover:bg-brand-secondaryBg/40 border border-brand-textSecondary/15"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Patient Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass p-3 rounded-xl">
                      <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Patient</span>
                      <span className="text-xs font-semibold text-white mt-1 block">{selectedQuickView.patientName}</span>
                      <span className="text-[10px] text-brand-textSecondary mt-0.5 block">Age: {selectedQuickView.age} | {selectedQuickView.gender}</span>
                    </div>
                    <div className="glass p-3 rounded-xl">
                      <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Eye Screened</span>
                      <span className="text-xs font-semibold text-white mt-1 block">{selectedQuickView.eye} Eye (Ocular)</span>
                      <span className="text-[10px] text-brand-textSecondary mt-0.5 block">{selectedQuickView.date}</span>
                    </div>
                  </div>

                  {/* AI Prediction Gauge */}
                  <div className="glass p-4 rounded-xl border-l-4 border-brand-cyan">
                    <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Severity Diagnosis</span>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-lg font-bold text-white">{selectedQuickView.prediction} Diabetic Retinopathy</span>
                      <span className="text-xs font-mono font-semibold text-brand-cyan bg-brand-cyan/15 px-2 py-0.5 rounded border border-brand-cyan/20">
                        {selectedQuickView.confidence}% AI Conf
                      </span>
                    </div>
                  </div>

                  {/* Clinical Findings */}
                  <div>
                    <span className="text-xs font-semibold text-white block mb-2">Automated Lesion Counts</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedQuickView.lesions.length > 0 ? (
                        selectedQuickView.lesions.map((l, i) => (
                          <span key={i} className="text-[10px] font-medium bg-brand-purple/10 text-brand-purple border border-brand-purple/20 px-2.5 py-1 rounded-full">
                            {l}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-brand-textSecondary italic">No lesions or vascular indicators detected.</span>
                      )}
                    </div>
                  </div>

                  {/* Suggested Clinical Actions */}
                  <div className="glass p-4 rounded-xl space-y-3">
                    <div>
                      <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Suggested Next Step</span>
                      <p className="text-xs text-white/90 leading-relaxed mt-1 font-medium">{selectedQuickView.suggestedAction}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">AI Notes</span>
                      <p className="text-xs text-brand-textSecondary leading-relaxed mt-1">{selectedQuickView.aiNotes}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-4 mt-8 pt-4 border-t border-white/5">
                <button 
                  onClick={() => setSelectedQuickView(null)}
                  className="flex items-center justify-center h-10 text-xs font-medium border border-white/10 rounded-xl text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all"
                >
                  Dismiss
                </button>
                <button 
                  onClick={() => {
                    setSelectedQuickView(null);
                    setActiveTab('patients');
                  }}
                  className="flex items-center justify-center gap-1.5 h-10 text-xs font-medium rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white shadow shadow-brand-blue/20 hover:from-brand-blue/90 hover:to-brand-cyan/90 transition-all active:scale-95"
                >
                  Open Full File <ExternalLink size={12} />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
