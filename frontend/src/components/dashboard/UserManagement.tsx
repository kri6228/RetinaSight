import React, { useState } from 'react';
import { useDashboard, type DashboardUser } from './dashboardState';
import { 
  UserPlus, 
  Search, 
  Trash2, 
  Edit3, 
  Key, 
  X, 
  UserCheck, 
  ToggleLeft, 
  ToggleRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const UserManagement: React.FC = () => {
  const { users, addUser, editUser, removeUser } = useDashboard();
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add User Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addName, setAddName] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addRole, setAddRole] = useState<'Clinical User' | 'Hospital Admin'>('Clinical User');
  
  // Edit User Modal State
  const [editingUser, setEditingUser] = useState<DashboardUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<'Clinical User' | 'Hospital Admin'>('Clinical User');

  // Action states
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName || !addEmail) return;

    addUser({
      name: addName,
      email: addEmail,
      role: addRole
    });

    setIsAddOpen(false);
    setAddName('');
    setAddEmail('');
    setAddRole('Clinical User');
    triggerToast('New staff member added successfully');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    editUser(editingUser.id, {
      name: editName,
      role: editRole
    });

    setEditingUser(null);
    triggerToast('Staff credentials updated');
  };

  const handleToggleStatus = (id: string, currentStatus: DashboardUser['status']) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    editUser(id, { status: nextStatus });
    triggerToast(`Account status updated to ${nextStatus}`);
  };

  const handleResetPassword = (name: string) => {
    triggerToast(`Password reset instructions emailed to ${name}`);
  };

  const handleRemove = (id: string) => {
    if (confirm('Are you sure you want to remove this user from the clinic workspace?')) {
      removeUser(id);
      triggerToast('User removed from directory');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Staff Management</h1>
          <p className="text-sm text-brand-textSecondary mt-1">Hospital Admin Dashboard: Create clinic access accounts, audit user authorization states, and manage passwords.</p>
        </div>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs rounded-full px-5 py-2.5 shadow-lg shadow-brand-blue/20 transition-all active:scale-[0.98]"
        >
          <UserPlus size={14} /> Add Staff Account
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-textSecondary" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search clinic directory by name, email..."
          className="w-full h-10 rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all"
        />
      </div>

      {/* Users Table */}
      <div className="glass rounded-2xl overflow-hidden shadow-lg border border-white/5">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/5 text-brand-textSecondary font-semibold bg-white/[0.005]">
                <th className="p-4 pl-6">Clinical Staff</th>
                <th className="p-4">Email Address</th>
                <th className="p-4">System Role</th>
                <th className="p-4">Authorization</th>
                <th className="p-4">Last Activity</th>
                <th className="p-4 text-right pr-6">Manage Accounts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((u) => {
                return (
                  <tr key={u.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 pl-6 font-medium text-white group-hover:text-brand-cyan transition-colors flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#1e293b] border border-white/10 flex items-center justify-center font-bold text-[10px] text-brand-cyan">
                        {u.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      {u.name}
                    </td>
                    <td className="p-4 font-mono text-brand-textSecondary">{u.email}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[9px] font-semibold ${
                        u.role === 'Hospital Admin' 
                          ? 'text-brand-purple bg-brand-purple/10 border-brand-purple/20' 
                          : 'text-brand-cyan bg-brand-cyan/10 border-brand-cyan/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleStatus(u.id, u.status)}
                        className={`flex items-center gap-1.5 text-xs font-semibold select-none ${
                          u.status === 'Active' ? 'text-brand-success' : 'text-brand-textSecondary'
                        }`}
                      >
                        {u.status === 'Active' ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                        {u.status}
                      </button>
                    </td>
                    <td className="p-4 text-brand-textSecondary">{u.lastActive}</td>
                    <td className="p-4 text-right pr-6">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => handleResetPassword(u.name)}
                          title="Reset Password"
                          className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-brand-cyan hover:bg-brand-cyan/10 hover:border-brand-cyan/20 transition-all"
                        >
                          <Key size={12} />
                        </button>
                        <button
                          onClick={() => {
                            setEditingUser(u);
                            setEditName(u.name);
                            setEditRole(u.role);
                          }}
                          title="Edit User"
                          className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-brand-cyan hover:bg-brand-cyan/10 hover:border-brand-cyan/20 transition-all"
                        >
                          <Edit3 size={12} />
                        </button>
                        {u.id !== 'U-001' && (
                          <button
                            onClick={() => handleRemove(u.id)}
                            title="Remove User"
                            className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-brand-textSecondary hover:text-brand-danger hover:bg-brand-danger/10 hover:border-brand-danger/20 transition-all"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-sm relative z-10 border border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <h3 className="text-sm font-semibold text-white">Register Clinical Account</h3>
                <button onClick={() => setIsAddOpen(false)} className="text-brand-textSecondary hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Full Name</label>
                  <input
                    type="text"
                    required
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder="Dr. Gregory House"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Email Address</label>
                  <input
                    type="email"
                    required
                    value={addEmail}
                    onChange={(e) => setAddEmail(e.target.value)}
                    placeholder="doctor@stjudes.org"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Workspace Role</label>
                  <select
                    value={addRole}
                    onChange={(e: any) => setAddRole(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  >
                    <option value="Clinical User">Clinical User</option>
                    <option value="Hospital Admin">Hospital Admin</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold"
                  >
                    Create Account
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit User Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingUser(null)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-sm relative z-10 border border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <h3 className="text-sm font-semibold text-white">Modify User Profile</h3>
                <button onClick={() => setEditingUser(null)} className="text-brand-textSecondary hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Workspace Role</label>
                  <select
                    value={editRole}
                    onChange={(e: any) => setEditRole(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Clinical User">Clinical User</option>
                    <option value="Hospital Admin">Hospital Admin</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="flex-1 h-10 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Feedback Toasts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 rounded-full glass border border-brand-cyan/20 bg-brand-cyan/10 px-6 py-2.5 text-xs text-brand-cyan font-semibold flex items-center gap-2 shadow-2xl z-55"
          >
            <UserCheck size={14} /> {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
