import React, { useState } from 'react';
import { useDashboard } from './dashboardState';
import { 
  Building2, 
  PlusCircle, 
  Key, 
  Trash2, 
  X,
  Upload,
  RefreshCw,
  Search,
  CheckCircle,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

interface SuperAdminDashboardProps {
  activeSection: string;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ activeSection }) => {
  const { 
    hospitals, addHospital, toggleHospitalStatus, deleteHospital,
    models, uploadModel, rollbackModel,
    systemLogs
  } = useDashboard();

  // Dialog modals states
  const [isAddHospitalOpen, setIsAddHospitalOpen] = useState(false);
  const [hospName, setHospName] = useState('');
  const [hospAdmin, setHospAdmin] = useState('');
  const [hospEmail, setHospEmail] = useState('');
  const [hospLoc, setHospLoc] = useState('');

  // AI model upload state
  const [isUploadModelOpen, setIsUploadModelOpen] = useState(false);
  const [modelVer, setModelVer] = useState('');
  const [modelName, setModelName] = useState('');
  const [modelAcc, setModelAcc] = useState('');
  const [modelAuc, setModelAuc] = useState('');
  const [modelParams, setModelParams] = useState('');

  // Search logs states
  const [logSearch, setLogSearch] = useState('');
  const [logFilter, setLogFilter] = useState<string>('All');

  // Accents feedback toast
  const [adminToast, setAdminToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(null), 2500);
  };

  // Recharts Custom Tooltip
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

  // MOCK TELEMETRY CURVES DATA
  const dailyGlobalUsage = [
    { name: 'Jul 07', StJude: 200, Mayo: 340, JohnsHopkins: 450 },
    { name: 'Jul 08', StJude: 220, Mayo: 380, JohnsHopkins: 470 },
    { name: 'Jul 09', StJude: 280, Mayo: 410, JohnsHopkins: 520 },
    { name: 'Jul 10', StJude: 240, Mayo: 390, JohnsHopkins: 490 },
    { name: 'Jul 11', StJude: 310, Mayo: 450, JohnsHopkins: 580 },
    { name: 'Jul 12', StJude: 340, Mayo: 480, JohnsHopkins: 610 },
    { name: 'Jul 13', StJude: 380, Mayo: 520, JohnsHopkins: 640 },
  ];

  const accuracyComparison = [
    { model: 'v2.2.0', Accuracy: 95.2, AUC: 97.0 },
    { model: 'v2.3.0', Accuracy: 96.8, AUC: 98.1 },
    { model: 'v2.4.1', Accuracy: 98.4, AUC: 99.2 },
  ];

  // Action handlers
  const handleCreateHospital = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospName || !hospAdmin || !hospEmail) return;

    addHospital({
      name: hospName,
      adminName: hospAdmin,
      adminEmail: hospEmail,
      location: hospLoc || 'Memphis, TN',
      status: 'Active',
      licenseExpiry: '2027-12-31'
    });

    setIsAddHospitalOpen(false);
    setHospName('');
    setHospAdmin('');
    setHospEmail('');
    setHospLoc('');
    triggerToast('Hospital center registered with active license');
  };

  const handleUploadModelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelVer || !modelName || !modelAcc) return;

    uploadModel({
      version: modelVer,
      name: modelName,
      accuracy: parseFloat(modelAcc) || 98.0,
      auc: parseFloat(modelAuc) || 0.990,
      parameters: modelParams || '100M Params'
    });

    setIsUploadModelOpen(false);
    setModelVer('');
    setModelName('');
    setModelAcc('');
    setModelAuc('');
    setModelParams('');
    triggerToast(`AI Model weights version ${modelVer} compiled and set active`);
  };

  const handleRollback = (id: string) => {
    rollbackModel(id);
    triggerToast('System rolled back to selected deep model weights');
  };

  const handleToggleLicensing = (id: string) => {
    toggleHospitalStatus(id);
    triggerToast('Licensing agreement updated');
  };

  const handleDeleteHospital = (id: string) => {
    if (confirm('Are you sure you want to deactivate and remove this medical center licensing access?')) {
      deleteHospital(id);
      triggerToast('Hospital profile removed from system registries');
    }
  };

  const filteredLogs = systemLogs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(logSearch.toLowerCase()) ||
                          log.user.toLowerCase().includes(logSearch.toLowerCase());
    const matchesCategory = logFilter === 'All' || log.category === logFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      
      {/* 1. SUPER ADMIN HOME */}
      {activeSection === 'dashboard' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Super Admin Hub</h1>
            <p className="text-sm text-brand-textSecondary mt-1">Global System Console: Oversee license bindings, network requests, and active Deep Learning neural weights.</p>
          </div>

          {/* Core Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass p-5 rounded-2xl relative overflow-hidden shadow border border-white/5">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-gradient-to-bl from-brand-blue to-transparent opacity-5 blur-xl" />
              <span className="text-[10px] font-semibold text-brand-textSecondary uppercase tracking-wider block">Licensed Hospitals</span>
              <h3 className="text-2xl font-display font-bold text-white tracking-tight mt-2">{hospitals.length} Centers</h3>
              <p className="text-[10px] text-brand-textSecondary mt-1.5 flex items-center gap-1">
                <TrendingUp size={10} className="text-brand-success" />
                Active license configurations
              </p>
            </div>
            <div className="glass p-5 rounded-2xl relative overflow-hidden shadow border border-white/5">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-gradient-to-bl from-brand-cyan to-transparent opacity-5 blur-xl" />
              <span className="text-[10px] font-semibold text-brand-textSecondary uppercase tracking-wider block">Active Clinical Staff</span>
              <h3 className="text-2xl font-display font-bold text-white tracking-tight mt-2">128 Clinicians</h3>
              <p className="text-[10px] text-brand-textSecondary mt-1.5 flex items-center gap-1">
                <TrendingUp size={10} className="text-brand-success" />
                Across all clinic memberships
              </p>
            </div>
            <div className="glass p-5 rounded-2xl relative overflow-hidden shadow border border-white/5">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-gradient-to-bl from-brand-purple to-transparent opacity-5 blur-xl" />
              <span className="text-[10px] font-semibold text-brand-textSecondary uppercase tracking-wider block">Average AI Accuracy</span>
              <h3 className="text-2xl font-display font-bold text-white tracking-tight mt-2">98.4% Accuracy</h3>
              <p className="text-[10px] text-brand-textSecondary mt-1.5 flex items-center gap-1">
                <TrendingUp size={10} className="text-brand-success" />
                0.992 Area Under Curve (AUC)
              </p>
            </div>
            <div className="glass p-5 rounded-2xl relative overflow-hidden shadow border border-white/5">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-gradient-to-bl from-brand-success to-transparent opacity-5 blur-xl" />
              <span className="text-[10px] font-semibold text-brand-textSecondary uppercase tracking-wider block">Total Network Audits</span>
              <h3 className="text-2xl font-display font-bold text-white tracking-tight mt-2">8,320 Scans</h3>
              <p className="text-[10px] text-brand-textSecondary mt-1.5 flex items-center gap-1">
                <TrendingUp size={10} className="text-brand-success" />
                Cumulative predictions run
              </p>
            </div>
          </div>

          {/* Analytics Chart layout */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Usage Curve */}
            <div className="xl:col-span-2 glass p-6 rounded-2xl h-[350px] flex flex-col shadow-lg border border-white/5">
              <h4 className="text-sm font-semibold text-white mb-1">Global AI Request Volumes</h4>
              <p className="text-[11px] text-brand-textSecondary mb-4">Tracking daily network request rates per hospital client</p>
              <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyGlobalUsage} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="glowStJude" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="glowMayo" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="top" height={36} iconType="circle" fontSize={10} />
                    <Area name="St. Jude Hospital" type="monotone" dataKey="StJude" stroke="#3B82F6" strokeWidth={2} fill="url(#glowStJude)" />
                    <Area name="Mayo Clinic" type="monotone" dataKey="Mayo" stroke="#06B6D4" strokeWidth={2} fill="url(#glowMayo)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Model Comparison */}
            <div className="glass p-6 rounded-2xl h-[350px] flex flex-col shadow-lg border border-white/5">
              <h4 className="text-sm font-semibold text-white mb-1">Model Accuracy Comparison</h4>
              <p className="text-[11px] text-brand-textSecondary mb-4">ROC accuracy curves tracking neural progress</p>
              <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={accuracyComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="model" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="top" height={36} iconType="circle" fontSize={10} />
                    <Bar name="Accuracy %" dataKey="Accuracy" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    <Bar name="AUC ROC Score" dataKey="AUC" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. HOSPITALS LICENSING DIRECTORY */}
      {activeSection === 'hospitals' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-white tracking-tight">Hospital Centers</h1>
              <p className="text-sm text-brand-textSecondary mt-1">Super Admin Dashboard: Monitor active hospital client software licenses.</p>
            </div>
            <button 
              onClick={() => setIsAddHospitalOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs rounded-full px-5 py-2.5 shadow-lg shadow-brand-blue/20 transition-all active:scale-[0.98]"
            >
              <PlusCircle size={14} /> License New Center
            </button>
          </div>

          {/* Hospitals Table */}
          <div className="glass rounded-2xl overflow-hidden shadow-lg border border-white/5">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-brand-textSecondary font-semibold bg-white/[0.005]">
                    <th className="p-4 pl-6">Medical Institution</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Registered Admin</th>
                    <th className="p-4">Diagnostics Runs</th>
                    <th className="p-4">License Expiration</th>
                    <th className="p-4">Licensing Status</th>
                    <th className="p-4 text-right pr-6">Manage License</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {hospitals.map((h) => (
                    <tr key={h.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="p-4 pl-6 font-medium text-white group-hover:text-brand-cyan transition-colors flex items-center gap-2">
                        <Building2 size={16} className="text-brand-cyan" />
                        {h.name}
                      </td>
                      <td className="p-4 text-brand-textSecondary">{h.location}</td>
                      <td className="p-4 text-brand-textSecondary">
                        <div>
                          <p className="text-white/90">{h.adminName}</p>
                          <p className="text-[10px] text-brand-textSecondary font-mono mt-0.5">{h.adminEmail}</p>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-brand-textSecondary">{h.screeningsCount} runs</td>
                      <td className="p-4 text-brand-textSecondary font-mono">{h.licenseExpiry}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[9px] font-semibold ${
                          h.status === 'Active' 
                            ? 'text-brand-success bg-brand-success/10 border-brand-success/20' 
                            : 'text-brand-textSecondary bg-white/5 border-white/10'
                        }`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6">
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            onClick={() => handleToggleLicensing(h.id)}
                            className="text-[10px] font-semibold border border-white/10 hover:border-white/20 hover:text-white px-2 py-1 rounded bg-white/5 transition-all"
                          >
                            Toggle Status
                          </button>
                          <button
                            onClick={() => handleDeleteHospital(h.id)}
                            className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-brand-danger hover:bg-brand-danger/10 transition-all"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. HOSPITAL ADMINS MANAGEMENT */}
      {activeSection === 'hospital-admins' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Clinic Administrators</h1>
            <p className="text-sm text-brand-textSecondary mt-1">Super Admin Dashboard: Oversee and bind administrator profiles responsible for clinic locations.</p>
          </div>

          {/* Admin user grid */}
          <div className="glass rounded-2xl overflow-hidden shadow-lg border border-white/5">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-brand-textSecondary font-semibold bg-white/[0.005]">
                    <th className="p-4 pl-6">Administrator Name</th>
                    <th className="p-4">Admin Email</th>
                    <th className="p-4">Associated Medical Location</th>
                    <th className="p-4">Credentials Check</th>
                    <th className="p-4 text-right pr-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {hospitals.map((h) => (
                    <tr key={h.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4 pl-6 font-medium text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#1e293b] border border-white/10 flex items-center justify-center font-bold text-[10px] text-brand-purple">
                          {h.adminName.split(' ').map(n => n[0]).join('')}
                        </div>
                        {h.adminName}
                      </td>
                      <td className="p-4 font-mono text-brand-textSecondary">{h.adminEmail}</td>
                      <td className="p-4 text-brand-cyan font-medium">{h.name}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center text-[10px] font-semibold text-brand-success">
                          ✓ Verified
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6">
                        <button
                          onClick={() => triggerToast(`Password reset key sent to ${h.adminName}`)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-brand-cyan hover:underline ml-auto"
                        >
                          <Key size={12} /> Reset Password
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. GLOBAL ANALYTICS PANEL */}
      {activeSection === 'global-analytics' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">System Performance Charts</h1>
            <p className="text-sm text-brand-textSecondary mt-1">Super Admin Dashboard: Monitor predictive accuracies, daily scan volume spikes, and network response trends.</p>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Global curves charts */}
            <div className="glass p-6 rounded-2xl h-[380px] flex flex-col shadow-lg border border-white/5">
              <h4 className="text-sm font-semibold text-white mb-1">Global AI Request Volumes</h4>
              <p className="text-[11px] text-brand-textSecondary mb-4">Total requests served across Mayo Clinic, St. Jude, and Johns Hopkins clinics</p>
              <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyGlobalUsage} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="glowStJude" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="glowMayo" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="glowHopkins" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="top" height={36} iconType="circle" fontSize={10} />
                    <Area name="St. Jude Hospital" type="monotone" dataKey="StJude" stroke="#3B82F6" strokeWidth={2} fill="url(#glowStJude)" />
                    <Area name="Mayo Clinic" type="monotone" dataKey="Mayo" stroke="#06B6D4" strokeWidth={2} fill="url(#glowMayo)" />
                    <Area name="Johns Hopkins" type="monotone" dataKey="JohnsHopkins" stroke="#8B5CF6" strokeWidth={2} fill="url(#glowHopkins)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. AI MODEL WEIGHTS MANAGEMENT */}
      {activeSection === 'ai-models' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-white tracking-tight">AI Diagnostic weights</h1>
              <p className="text-sm text-brand-textSecondary mt-1">Super Admin Dashboard: Monitor parameters size, roll back to previous models, and upload custom model weights.</p>
            </div>
            <button 
              onClick={() => setIsUploadModelOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs rounded-full px-5 py-2.5 shadow-lg shadow-brand-blue/20 transition-all active:scale-[0.98]"
            >
              <Upload size={14} /> Upload Neural weights
            </button>
          </div>

          {/* Models Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {models.map((m) => {
              const isActive = m.status === 'Active';
              return (
                <div key={m.id} className={`glass p-5 rounded-2xl border transition-all flex flex-col justify-between h-56 ${
                  isActive ? 'border-brand-cyan/30 shadow-lg shadow-brand-cyan/5 bg-gradient-to-tr from-brand-cyan/[0.01] to-transparent' : 'border-white/5'
                }`}>
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="p-2 rounded-xl bg-white/5 border border-white/5 text-brand-cyan">
                        <Cpu size={16} />
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-semibold ${
                        m.status === 'Active' 
                          ? 'text-brand-success bg-brand-success/10 border-brand-success/20' 
                          : m.status === 'Backup' ? 'text-brand-cyan bg-brand-cyan/10 border-brand-cyan/20' : 'text-brand-textSecondary bg-white/5 border-white/10'
                      }`}>
                        {m.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{m.name}</h4>
                    <p className="text-xs text-brand-textSecondary mt-1">Version: {m.version} | Released: {m.releaseDate}</p>
                    <p className="text-[10px] text-brand-textSecondary mt-2 font-mono">{m.parameters}</p>
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5 text-xs">
                    <div>
                      <span className="text-[10px] text-brand-textSecondary block">Acc / AUC</span>
                      <span className="font-mono text-white font-semibold">{m.accuracy}% / {m.auc}</span>
                    </div>
                    
                    {!isActive && (
                      <button
                        onClick={() => handleRollback(m.id)}
                        className="text-xs font-semibold text-brand-cyan hover:underline flex items-center gap-1"
                      >
                        <RefreshCw size={12} /> Activate Model
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. SYSTEM AUDITING LOGS */}
      {activeSection === 'system-logs' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">System Audit Registry</h1>
            <p className="text-sm text-brand-textSecondary mt-1">Super Admin Dashboard: Monitor live security audit trails, diagnostic executions, and API transaction codes.</p>
          </div>

          {/* Search bar & Filter */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-textSecondary" />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search audit trail logs by description, clinician, diagnostic code..."
                className="w-full h-10 rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 pl-10 pr-4 text-xs text-brand-textPrimary placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50"
              />
            </div>
            
            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              className="w-full h-10 rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 px-3 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50 cursor-pointer"
            >
              <option value="All" className="bg-brand-secondaryBg text-brand-textPrimary">All Classifications</option>
              <option value="Auth" className="bg-brand-secondaryBg text-brand-textPrimary">Auth events</option>
              <option value="Prediction" className="bg-brand-secondaryBg text-brand-textPrimary">AI Predictions</option>
              <option value="Audit" className="bg-brand-secondaryBg text-brand-textPrimary">Administrative Audit</option>
              <option value="Error" className="bg-brand-secondaryBg text-brand-textPrimary">System Error Warnings</option>
            </select>
          </div>

          {/* Logs Audit trail display */}
          <div className="glass bg-brand-secondaryBg/20 border border-brand-textSecondary/15 rounded-2xl p-5 shadow-inner">
            <div className="space-y-3 max-h-[440px] overflow-y-auto font-mono text-[11px] leading-relaxed text-brand-textSecondary pr-2">
              {filteredLogs.map((log) => {
                let catColor = 'text-brand-cyan bg-brand-cyan/15 border-brand-cyan/20';
                if (log.category === 'Auth') catColor = 'text-brand-blue bg-brand-blue/15 border-brand-blue/20';
                if (log.category === 'Error') catColor = 'text-brand-danger bg-brand-danger/15 border-brand-danger/20';
                if (log.category === 'Audit') catColor = 'text-brand-purple bg-brand-purple/15 border-brand-purple/20';
                
                return (
                  <div key={log.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg bg-white/[0.005] hover:bg-white/[0.015] border border-white/5 transition-colors">
                    <span className="text-[10px] text-brand-textSecondary/50 font-normal shrink-0">{log.timestamp}</span>
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[9px] font-semibold tracking-wide shrink-0 ${catColor}`}>
                      {log.category}
                    </span>
                    <span className="text-white/95 flex-1">{log.message}</span>
                    <span className="text-[10px] text-brand-textSecondary/70 font-semibold">{log.user}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 7. SYSTEM SETTINGS PANEL */}
      {activeSection === 'system-settings' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Global Configurations</h1>
            <p className="text-sm text-brand-textSecondary mt-1">Super Admin Dashboard: Manage master endpoints, secure storage keys, and diagnostics classifications thresholds.</p>
          </div>

          <div className="glass p-6 rounded-2xl max-w-2xl shadow-lg border border-white/5 space-y-6">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider pb-3 border-b border-white/5 mb-4">Master Gateway Settings</h4>
            
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-brand-textSecondary block mb-1.5">Primary REST API Endpoint</label>
                <input
                  type="url"
                  defaultValue="https://api.retinasight-cdss.org/v2/analyze"
                  className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Model Trigger Threshold</label>
                  <input
                    type="number"
                    defaultValue="0.75"
                    step="0.05"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Cache Session Retention Duration</label>
                  <select className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-3 text-xs text-white focus:outline-none">
                    <option>7 Days</option>
                    <option>30 Days</option>
                    <option>90 Days</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => triggerToast('Global master configurations applied')}
                className="bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs rounded-full px-6 py-2.5 shadow"
              >
                Apply configurations
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Licensing Add Hospital Modal */}
      <AnimatePresence>
        {isAddHospitalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddHospitalOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-md relative z-10 border border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <h3 className="text-sm font-semibold text-white">License New Medical Center</h3>
                <button onClick={() => setIsAddHospitalOpen(false)} className="text-brand-textSecondary hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateHospital} className="space-y-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Hospital Name</label>
                  <input
                    type="text"
                    required
                    value={hospName}
                    onChange={(e) => setHospName(e.target.value)}
                    placeholder="Vanderbilt Eye Clinic"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Location</label>
                    <input
                      type="text"
                      required
                      value={hospLoc}
                      onChange={(e) => setHospLoc(e.target.value)}
                      placeholder="Nashville, TN"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">License Term</label>
                    <select className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-3 text-xs text-white focus:outline-none">
                      <option>12 Months</option>
                      <option>24 Months</option>
                      <option>Unlimited</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Hospital Admin Account Name</label>
                  <input
                    type="text"
                    required
                    value={hospAdmin}
                    onChange={(e) => setHospAdmin(e.target.value)}
                    placeholder="Stephen Strange"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Admin Email Address</label>
                  <input
                    type="email"
                    required
                    value={hospEmail}
                    onChange={(e) => setHospEmail(e.target.value)}
                    placeholder="s.strange@vanderbilt.edu"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddHospitalOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold"
                  >
                    Confirm License
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Neural Weights Upload Modal */}
      <AnimatePresence>
        {isUploadModelOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUploadModelOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-sm relative z-10 border border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <h3 className="text-sm font-semibold text-white">Upload Neural weights (.onnx)</h3>
                <button onClick={() => setIsUploadModelOpen(false)} className="text-brand-textSecondary hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleUploadModelSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Model Weight Name</label>
                  <input
                    type="text"
                    required
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="RetinaVision GammaDR"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Version</label>
                    <input
                      type="text"
                      required
                      value={modelVer}
                      onChange={(e) => setModelVer(e.target.value)}
                      placeholder="e.g. v2.5.0"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Params Count</label>
                    <input
                      type="text"
                      required
                      value={modelParams}
                      onChange={(e) => setModelParams(e.target.value)}
                      placeholder="e.g. 150M Params"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Accuracy (%)</label>
                    <input
                      type="number"
                      required
                      step="0.1"
                      value={modelAcc}
                      onChange={(e) => setModelAcc(e.target.value)}
                      placeholder="e.g. 98.9"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">AUC ROC</label>
                    <input
                      type="number"
                      required
                      step="0.001"
                      value={modelAuc}
                      onChange={(e) => setModelAuc(e.target.value)}
                      placeholder="e.g. 0.995"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsUploadModelOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold"
                  >
                    Set Active
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Alert */}
      <AnimatePresence>
        {adminToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 rounded-full glass border border-brand-cyan/20 bg-brand-cyan/10 px-6 py-2.5 text-xs text-brand-cyan font-semibold flex items-center gap-2 shadow-2xl z-55"
          >
            <CheckCircle size={14} /> {adminToast}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
