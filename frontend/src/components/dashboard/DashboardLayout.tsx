import React, { useState } from 'react';
import { useDashboard, type UserRole } from './dashboardState';
import { 
  Activity, 
  Users, 
  BarChart3, 
  Settings, 
  FileText, 
  PlusCircle, 
  Database, 
  History, 
  Menu, 
  Bell, 
  Search, 
  LayoutDashboard, 
  Building2, 
  Sliders, 
  ChevronRight, 
  ChevronLeft, 
  Power,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import logoImg from '../../assets/logo.png';

// Import all sub-components 
import { DashboardHome } from './DashboardHome';
import { NewScreening } from './NewScreening';
import { PatientManagement } from './PatientManagement';
import { Reports } from './Reports';
import { UserManagement } from './UserManagement';
import { HospitalAnalytics } from './HospitalAnalytics';
import { Profile } from './Profile';
import { SettingsPage } from './Settings';
import { SuperAdminDashboard } from './SuperAdmin';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

export const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const { role, setRole, currentUser, systemLogs } = useDashboard();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Dynamic Sidebar Navigation items based on role
  const getSidebarItems = (): SidebarItem[] => {
    if (role === 'Super Admin') {
      return [
        { id: 'dashboard', label: 'Super Admin Home', icon: LayoutDashboard },
        { id: 'hospitals', label: 'Hospitals', icon: Building2 },
        { id: 'hospital-admins', label: 'Hospital Admins', icon: Users },
        { id: 'global-analytics', label: 'Global Analytics', icon: BarChart3 },
        { id: 'ai-models', label: 'AI Model Management', icon: Database },
        { id: 'system-logs', label: 'System Logs', icon: History },
        { id: 'system-settings', label: 'System Settings', icon: Settings },
      ];
    }

    const baseItems: SidebarItem[] = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'new-screening', label: 'New Screening', icon: PlusCircle },
      { id: 'patients', label: 'Patients', icon: Users },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'profile', label: 'Profile', icon: UserIcon },
      { id: 'settings', label: 'Settings', icon: Settings },
    ];

    if (role === 'Hospital Admin') {
      // Insert items for hospital admin
      const adminItems = [
        { id: 'user-management', label: 'User Management', icon: Users },
        { id: 'hospital-analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'clinic-settings', label: 'Clinic Settings', icon: Sliders },
      ];
      // Insert before profile/settings or append. We will append them nicely before Profile and Settings.
      const updated = [...baseItems];
      updated.splice(4, 0, ...adminItems);
      return updated;
    }

    return baseItems;
  };

  const menuItems = getSidebarItems();

  const handleLogout = () => {
    navigate('/authentication');
  };

  const renderActivePage = () => {
    if (activeTab === 'profile') {
      return <Profile />;
    }
    if (activeTab === 'settings') {
      return <SettingsPage />;
    }

    if (role === 'Super Admin') {
      return <SuperAdminDashboard activeSection={activeTab} />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome setActiveTab={setActiveTab} />;
      case 'new-screening':
        return <NewScreening />;
      case 'patients':
        return <PatientManagement />;
      case 'reports':
        return <Reports />;
      case 'user-management':
        return <UserManagement />;
      case 'hospital-analytics':
        return <HospitalAnalytics />;
      case 'clinic-settings':
        return <SettingsPage />;
      default:
        return <DashboardHome setActiveTab={setActiveTab} />;
    }
  };

  // Recent 3 notification messages from system logs
  const notifications = systemLogs
    .filter(log => log.category === 'Prediction' || log.category === 'Error' || log.category === 'Audit')
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-brand-navy text-brand-textPrimary font-sans selection:bg-brand-blue/30 selection:text-white relative overflow-hidden">
      
      {/* Background Lighting Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-br from-[#3B82F6]/10 to-transparent blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tl from-[#06B6D4]/10 to-transparent blur-[120px] pointer-events-none z-0" />

      {/* Top Header */}
      <header className="sticky top-0 z-50 w-full glass border-b border-white/5 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-6">
          {/* Logo & Sidebar toggle */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-brand-textSecondary hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="relative flex items-center justify-center w-10 h-10 overflow-hidden">
                <img src={logoImg} className="w-full h-full object-contain drop-shadow-[0_0_4px_rgba(6,182,212,0.3)]" alt="RetinaSight Logo" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-white via-[#E2E8F0] to-brand-cyan bg-clip-text text-transparent">
                RetinaSight<span className="text-brand-cyan text-xs font-mono ml-1 font-normal bg-brand-cyan/10 px-1.5 py-0.5 rounded border border-brand-cyan/20">CDSS</span>
              </span>
            </div>
            {/* Display active hospital under standard roles */}
            {role !== 'Super Admin' && (
              <div className="hidden md:flex items-center gap-2 ml-6 pl-6 border-l border-white/10">
                <Building2 size={14} className="text-brand-cyan" />
                <span className="text-xs text-brand-textSecondary font-medium">{currentUser.hospital}</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-success"></span>
                </span>
              </div>
            )}
          </div>

          {/* Search and Navigation Tools */}
          <div className="flex items-center gap-4">
            {/* Simulated Search bar */}
            <div className="relative hidden sm:block w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-brand-textSecondary" />
              <input
                type="text"
                placeholder="Search patient, ID, logs..."
                className="w-full h-9 rounded-full bg-white/5 border border-white/10 pl-9 pr-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all"
              />
            </div>

            {/* Role Demo Selector (Sticky for ease of testing) */}
            <div className="flex items-center bg-white/5 border border-white/10 rounded-full px-2 py-1 gap-1">
              <span className="text-[10px] font-mono text-brand-cyan uppercase tracking-wider px-2">Role:</span>
              <select
                value={role}
                onChange={(e) => {
                  const newRole = e.target.value as UserRole;
                  setRole(newRole);
                  setActiveTab('dashboard');
                }}
                className="bg-transparent text-xs text-white focus:outline-none font-medium pr-2 cursor-pointer"
              >
                <option value="Clinical User" className="bg-[#070B14]">Clinical User</option>
                <option value="Hospital Admin" className="bg-[#070B14]">Hospital Admin</option>
                <option value="Super Admin" className="bg-[#070B14]">Super Admin</option>
              </select>
            </div>

            {/* Notifications Popover Toggle */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className="relative p-2 rounded-full text-brand-textSecondary hover:text-white hover:bg-white/5 transition-colors border border-white/5"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-cyan shadow-sm shadow-brand-cyan/50" />
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl glass p-4 shadow-2xl border border-white/10 z-50 backdrop-blur-xl"
                  >
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                      <h4 className="text-xs font-semibold text-white">Clinical Notifications</h4>
                      <span className="text-[10px] text-brand-cyan cursor-pointer hover:underline">Mark all read</span>
                    </div>
                    <div className="space-y-3">
                      {notifications.map(n => (
                        <div key={n.id} className="text-xs leading-relaxed text-brand-textSecondary hover:bg-white/5 p-2 rounded-lg transition-colors">
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              n.category === 'Prediction' ? 'bg-brand-blue/15 text-brand-blue' :
                              n.category === 'Error' ? 'bg-brand-danger/15 text-brand-danger' : 'bg-brand-success/15 text-brand-success'
                            }`}>{n.category}</span>
                            <span className="text-[9px] font-mono text-brand-textSecondary/70">{n.timestamp.split(' ')[1]}</span>
                          </div>
                          <p className="text-white/80">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 p-1 pr-3 rounded-full hover:bg-white/5 border border-white/5 transition-all"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-brand-cyan/20"
                />
                <span className="hidden sm:inline text-xs font-medium text-brand-textPrimary">{currentUser.name}</span>
              </button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl glass p-2 shadow-2xl border border-white/10 z-50 backdrop-blur-xl"
                  >
                    <div className="px-3 py-2 border-b border-white/5 mb-1">
                      <p className="text-xs font-semibold text-white">{currentUser.name}</p>
                      <p className="text-[10px] text-brand-textSecondary truncate">{currentUser.email}</p>
                    </div>
                    <button 
                      onClick={() => { setActiveTab('profile'); setShowProfileMenu(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-brand-textSecondary hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left"
                    >
                      <UserIcon size={14} /> My Profile
                    </button>
                    <button 
                      onClick={() => { setActiveTab('settings'); setShowProfileMenu(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-brand-textSecondary hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left"
                    >
                      <Settings size={14} /> Account Settings
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-colors text-left border-t border-white/5 mt-1"
                    >
                      <Power size={14} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex z-10 relative">
        {/* Left Sidebar (Large Screen) */}
        <aside 
          className={`hidden lg:block shrink-0 h-[calc(100vh-64px)] sticky top-16 border-r border-white/5 bg-gradient-to-b from-white/[0.01] to-transparent z-40 transition-all duration-300 ${
            collapsed ? 'w-20' : 'w-64'
          }`}
        >
          <div className="flex flex-col h-full justify-between p-4">
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all relative group ${
                      isActive 
                        ? 'text-white bg-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-white/10' 
                        : 'text-brand-textSecondary hover:text-white hover:bg-white/[0.02] border border-transparent'
                    }`}
                  >
                    <IconComponent 
                      size={18} 
                      className={`transition-colors ${isActive ? 'text-brand-cyan' : 'group-hover:text-brand-cyan'}`} 
                    />
                    {!collapsed && (
                      <span className="text-xs font-medium tracking-wide">{item.label}</span>
                    )}
                    {isActive && !collapsed && (
                      <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-brand-cyan" />
                    )}
                    {collapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 rounded bg-[#070B14] border border-white/10 text-white text-[10px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                        {item.label}
                      </div>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Collapse Trigger Button */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="w-full flex items-center justify-center p-2 rounded-xl text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all border border-white/5"
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              />
              {/* Drawer */}
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 20 }}
                className="fixed top-0 bottom-0 left-0 w-72 bg-[#070B14] border-r border-white/10 z-50 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-blue to-brand-cyan flex items-center justify-center">
                        <Activity size={18} className="text-white animate-pulse" />
                      </div>
                      <span className="font-display font-bold text-lg bg-gradient-to-r from-white to-brand-cyan bg-clip-text text-transparent">RetinaSight</span>
                    </div>
                    <button 
                      onClick={() => setMobileOpen(false)}
                      className="p-1 rounded-lg text-brand-textSecondary hover:bg-white/5"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {menuItems.map((item) => {
                      const IconComponent = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all relative ${
                            isActive 
                              ? 'text-white bg-white/5 border border-white/10' 
                              : 'text-brand-textSecondary hover:text-white hover:bg-white/[0.02]'
                          }`}
                        >
                          <IconComponent size={18} className={isActive ? 'text-brand-cyan' : ''} />
                          <span className="text-xs font-medium">{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-3 text-xs text-brand-danger hover:bg-brand-danger/10 rounded-xl transition-colors text-left border border-white/5"
                >
                  <Power size={14} /> Sign Out
                </button>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Pane */}
        <main className="flex-1 w-full min-w-0 min-h-[calc(100vh-64px)] p-6 lg:p-8 overflow-x-hidden relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${role}-${activeTab}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="h-full"
            >
              {renderActivePage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
