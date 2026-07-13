import React, { useState } from 'react';
import { useDashboard } from './dashboardState';
import { 
  Building2, 
  History, 
  Camera,
  CheckCircle,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Profile: React.FC = () => {
  const { currentUser, systemLogs } = useDashboard();
  
  // Form fields
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [hospital, setHospital] = useState(currentUser.hospital);
  const [title, setTitle] = useState('Senior Ophthalmologist & AI Lead');
  
  // Security Password change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI states
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Professional profile updated successfully');
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      showToast('Error: New passwords do not match');
      return;
    }
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('Security password changed successfully');
  };

  // Filter logs for this user
  const userLogs = systemLogs.filter(l => l.user === currentUser.name || l.user === 'Dr. Evelyn Carter');

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight">Clinician Profile</h1>
        <p className="text-sm text-brand-textSecondary mt-1">Manage professional credentials, medical center configurations, and security passwords.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Avatar Bio Card & Professional Info */}
        <div className="lg:col-span-4 space-y-6">
          {/* Avatar card */}
          <div className="glass p-6 rounded-2xl text-center relative overflow-hidden shadow-lg border border-white/5">
            <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-r from-brand-blue/20 to-brand-cyan/20 blur-md pointer-events-none" />
            <div className="relative w-24 h-24 mx-auto mt-4 rounded-full overflow-hidden border-2 border-brand-cyan/30 group">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
                <Camera size={18} className="text-white" />
              </div>
            </div>

            <h3 className="text-base font-bold text-white mt-4">{name}</h3>
            <p className="text-xs text-brand-cyan font-semibold font-mono mt-0.5">{title}</p>
            <p className="text-xs text-brand-textSecondary mt-2 flex items-center justify-center gap-1">
              <Building2 size={13} /> {hospital}
            </p>

            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/5 text-xs">
              <div className="text-center">
                <span className="text-brand-textSecondary/70 block">Ocular Diagnostics</span>
                <span className="text-base font-display font-bold text-white mt-1 block">42 Runs</span>
              </div>
              <div className="text-center pl-4 border-l border-white/10">
                <span className="text-brand-textSecondary/70 block">Status</span>
                <span className="text-xs font-semibold text-brand-success mt-1 block flex items-center justify-center gap-1">
                  Verified
                </span>
              </div>
            </div>
          </div>

          {/* Activity Audit Trail */}
          <div className="glass p-5 rounded-2xl space-y-4 shadow-lg border border-white/5">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <History size={14} className="text-brand-cyan" /> Workspace Session Audit
            </h4>
            
            <div className="space-y-4 h-[240px] overflow-y-auto pr-1">
              {userLogs.map(log => (
                <div key={log.id} className="relative pl-5 pb-1 text-xs">
                  <div className="absolute left-1.5 top-1.5 w-1.5 h-1.5 rounded-full bg-brand-cyan" />
                  <div className="absolute left-[9px] top-3 bottom-0 w-px bg-white/10" />
                  <p className="text-white/90 leading-relaxed font-medium">{log.message}</p>
                  <p className="text-[9px] text-brand-textSecondary flex items-center gap-1 mt-1 font-mono">
                    <Clock size={10} /> {log.timestamp}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Edit Profile details & Security passwords */}
        <div className="lg:col-span-8 space-y-6">
          {/* Professional Credentials forms */}
          <div className="glass p-6 rounded-2xl shadow-lg border border-white/5">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider pb-3 border-b border-white/5 mb-6">Professional Demographics</h4>
            
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Clinician Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Medical Specialty Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Affiliated Hospital Center</label>
                  <input
                    type="text"
                    required
                    disabled
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-brand-textSecondary focus:outline-none cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs rounded-full px-6 py-2.5 shadow shadow-brand-blue/20"
                >
                  Save Demographics
                </button>
              </div>
            </form>
          </div>

          {/* Security Credentials Password Form */}
          <div className="glass p-6 rounded-2xl shadow-lg border border-white/5">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider pb-3 border-b border-white/5 mb-6">Security Credentials</h4>
            
            <form onSubmit={handlePasswordSave} className="space-y-4">
              <div>
                <label className="text-[11px] text-brand-textSecondary block mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">New Security Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="bg-white/5 border border-white/10 text-white hover:bg-white/10 font-semibold text-xs rounded-full px-6 py-2.5 transition-all"
                >
                  Change Password
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>

      {/* Profile Toast notification alerts */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className={`fixed bottom-6 left-1/2 rounded-full glass border px-6 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-2xl z-55 ${
              toast.startsWith('Error') 
                ? 'border-brand-danger/20 bg-brand-danger/10 text-brand-danger' 
                : 'border-brand-cyan/20 bg-brand-cyan/10 text-brand-cyan'
            }`}
          >
            <CheckCircle size={14} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
