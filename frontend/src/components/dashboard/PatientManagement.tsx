import React, { useState } from 'react';
import { useDashboard, type Patient, type Screening } from './dashboardState';
import { 
  Search, 
  Filter, 
  UserPlus, 
  ChevronRight, 
  Printer, 
  Calendar, 
  ClipboardList, 
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const PatientManagement: React.FC = () => {
  const { patients, screenings, addPatient } = useDashboard();
  
  // States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Patient Creation Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPatName, setNewPatName] = useState('');
  const [newPatAge, setNewPatAge] = useState('');
  const [newPatGender, setNewPatGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [newPatId, setNewPatId] = useState(`RS-${Math.floor(1000 + Math.random() * 9000)}`);

  // Filtering patients
  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.doctor.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Get screenings related to selected patient
  const getPatientScreenings = (patientId: string): Screening[] => {
    return screenings.filter(s => s.patientId === patientId);
  };

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName || !newPatAge) return;

    addPatient({
      id: newPatId,
      name: newPatName,
      age: parseInt(newPatAge),
      gender: newPatGender,
      doctor: 'Dr. Evelyn Carter',
      lastScreeningDate: new Date().toISOString().slice(0, 10),
      status: 'Healthy'
    });

    // Reset Form
    setNewPatName('');
    setNewPatAge('');
    setNewPatId(`RS-${Math.floor(1000 + Math.random() * 9000)}`);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Patient Directory</h1>
          <p className="text-sm text-brand-textSecondary mt-1">Manage and access electronic clinical records (EMR) and scan history logs.</p>
        </div>
        <button 
          onClick={() => {
            setNewPatId(`RS-${Math.floor(1000 + Math.random() * 9000)}`);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-blue/90 hover:to-brand-cyan/90 text-white font-semibold text-xs rounded-full px-5 py-2.5 shadow-lg shadow-brand-blue/20 transition-all active:scale-[0.98]"
        >
          <UserPlus size={14} /> Add Patient File
        </button>
      </div>

      {/* Directory Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search Input */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-textSecondary" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patient registry by name, ID, clinician..."
            className="w-full h-10 rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all"
          />
        </div>

        {/* Filter dropdown */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-3 h-4 w-4 text-brand-textSecondary" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full h-10 rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 pl-10 pr-3 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50 transition-all cursor-pointer appearance-none"
          >
            <option value="All" className="bg-brand-secondaryBg text-brand-textPrimary">All Health Statuses</option>
            <option value="Healthy" className="bg-brand-secondaryBg text-brand-textPrimary">Healthy</option>
            <option value="Monitoring" className="bg-brand-secondaryBg text-brand-textPrimary">Monitoring</option>
            <option value="Requires Treatment" className="bg-brand-secondaryBg text-brand-textPrimary">Requires Treatment</option>
            <option value="Urgent Care" className="bg-brand-secondaryBg text-brand-textPrimary">Urgent Care</option>
          </select>
        </div>

        <div className="flex items-center justify-end text-xs text-brand-textSecondary font-mono pr-2">
          Total Records: {filteredPatients.length}
        </div>
      </div>

      {/* Patients Grid/Table */}
      <div className="glass rounded-2xl overflow-hidden shadow-lg border border-white/5">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/5 text-brand-textSecondary font-semibold bg-white/[0.005]">
                <th className="p-4 pl-6">Patient Registry Name</th>
                <th className="p-4">Patient ID</th>
                <th className="p-4">Demographics</th>
                <th className="p-4">Primary Physician</th>
                <th className="p-4">Last Screening</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredPatients.map((p) => {
                let statusColor = 'text-brand-success bg-brand-success/10 border-brand-success/20';
                if (p.status === 'Monitoring') statusColor = 'text-brand-warning bg-brand-warning/10 border-brand-warning/20';
                if (p.status === 'Requires Treatment') statusColor = 'text-brand-purple bg-brand-purple/10 border-brand-purple/20';
                if (p.status === 'Urgent Care') statusColor = 'text-brand-danger bg-brand-danger/10 border-brand-danger/20';

                return (
                  <tr key={p.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 pl-6 font-medium text-white group-hover:text-brand-cyan transition-colors flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-[10px] text-brand-cyan">
                        {p.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      {p.name}
                    </td>
                    <td className="p-4 font-mono text-brand-textSecondary">{p.id}</td>
                    <td className="p-4 text-brand-textSecondary">{p.age} y/o | {p.gender}</td>
                    <td className="p-4 text-brand-textSecondary">{p.doctor}</td>
                    <td className="p-4 text-brand-textSecondary">{p.lastScreeningDate}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[9px] font-semibold ${statusColor}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        onClick={() => setSelectedPatient(p)}
                        className="flex items-center gap-1 text-xs text-brand-cyan hover:text-brand-cyan/80 font-medium ml-auto"
                      >
                        Patient File <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Profile Drawer */}
      <AnimatePresence>
        {selectedPatient && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPatient(null)}
              className="fixed inset-0 bg-black z-50 backdrop-blur-sm"
            />
            {/* Drawer */}
             <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20 }}
              className="fixed top-0 bottom-0 right-0 w-full sm:w-[540px] bg-brand-navy border-l border-brand-textSecondary/15 z-50 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-brand-textSecondary/15 mb-6">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="text-brand-cyan" size={20} />
                    <div>
                      <h3 className="text-lg font-display font-semibold text-brand-textPrimary">Ocular Patient Registry</h3>
                      <p className="text-xs text-brand-textSecondary">ID Code: {selectedPatient.id}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedPatient(null)}
                    className="p-1 rounded-lg text-brand-textSecondary hover:bg-brand-secondaryBg/40 border border-brand-textSecondary/15"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Demographics Card */}
                  <div className="glass p-5 rounded-2xl space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-brand-blue font-bold text-sm">
                        {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">{selectedPatient.name}</h4>
                        <p className="text-xs text-brand-textSecondary">{selectedPatient.age} Years Old | {selectedPatient.gender}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/5 text-xs text-brand-textSecondary">
                      <div>
                        <span className="block text-brand-textSecondary/60">Primary Physician</span>
                        <span className="text-white mt-1 block font-medium">{selectedPatient.doctor}</span>
                      </div>
                      <div>
                        <span className="block text-brand-textSecondary/60">Last Screening Date</span>
                        <span className="text-white mt-1 block font-medium">{selectedPatient.lastScreeningDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Diagnostic Scan History */}
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-white block">Diagnostic Scan History</span>
                    <div className="space-y-3">
                      {getPatientScreenings(selectedPatient.id).length > 0 ? (
                        getPatientScreenings(selectedPatient.id).map(scr => (
                          <div key={scr.id} className="glass p-4 rounded-xl border border-white/5 flex justify-between items-start hover:border-white/10 transition-colors">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-white">{scr.prediction} DR Detected</span>
                                <span className="text-[10px] text-brand-cyan bg-brand-cyan/10 px-1.5 py-0.5 rounded font-mono">
                                  {scr.confidence}% Confidence
                                </span>
                              </div>
                              <p className="text-[10px] text-brand-textSecondary flex items-center gap-1">
                                <Calendar size={10} /> Date: {scr.date} | Ocular: {scr.eye} Eye
                              </p>
                              {scr.doctorNotes && (
                                <p className="text-[11px] text-brand-textSecondary italic mt-2">
                                  &ldquo;{scr.doctorNotes.slice(0, 100)}...&rdquo;
                                </p>
                              )}
                            </div>
                            <span className="text-[10px] font-mono text-brand-textSecondary bg-white/5 px-2 py-0.5 rounded border border-white/5">
                              {scr.id}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6 glass rounded-xl border border-dashed border-white/10">
                          <span className="text-xs text-brand-textSecondary italic">No historical diagnostic scans found.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="grid grid-cols-2 gap-4 mt-8 pt-4 border-t border-white/5">
                <button 
                  onClick={() => setSelectedPatient(null)}
                  className="flex items-center justify-center h-10 text-xs font-medium border border-white/10 rounded-xl text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all"
                >
                  Close File
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex items-center justify-center gap-1.5 h-10 text-xs font-medium rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white shadow shadow-brand-blue/20 hover:from-brand-blue/90 hover:to-brand-cyan/90 transition-all active:scale-95"
                >
                  <Printer size={13} /> Print Medical Dossier
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Patient Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-md relative z-10 border border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <h3 className="text-sm font-semibold text-white">Create New Patient Record</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-brand-textSecondary hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleAddPatient} className="space-y-4">
                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Patient ID</label>
                  <input
                    type="text"
                    required
                    value={newPatId}
                    onChange={(e) => setNewPatId(e.target.value)}
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white font-mono focus:outline-none focus:border-brand-blue/50"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newPatName}
                    onChange={(e) => setNewPatName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Age</label>
                    <input
                      type="number"
                      required
                      value={newPatAge}
                      onChange={(e) => setNewPatAge(e.target.value)}
                      placeholder="e.g. 52"
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-4 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1 font-medium">Gender</label>
                    <select
                      value={newPatGender}
                      onChange={(e: any) => setNewPatGender(e.target.value)}
                      className="w-full h-10 rounded-xl bg-white/5 border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-brand-blue/50"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 h-10 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold"
                  >
                    Save File
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
