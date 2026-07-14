import React, { useState } from 'react';
import { useDashboard, type Screening } from './dashboardState';
import { 
  Search, 
  Filter, 
  FileText, 
  Printer, 
  Share2, 
  ChevronRight, 
  Calendar,
  X,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Reports: React.FC = () => {
  const { screenings } = useDashboard();
  
  // States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPrediction, setSelectedPrediction] = useState<string>('All');
  const [selectedReport, setSelectedReport] = useState<Screening | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [hasShared, setHasShared] = useState(false);

  // Filtering reports
  const filteredReports = screenings.filter(s => {
    const matchesSearch = s.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPrediction = selectedPrediction === 'All' || s.prediction === selectedPrediction;
    
    return matchesSearch && matchesPrediction;
  });

  const handleShareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareEmail) return;
    setHasShared(true);
    setTimeout(() => {
      setIsShareModalOpen(false);
      setHasShared(false);
      setShareEmail('');
    }, 1800);
  };

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Report Archive</h1>
          <p className="text-sm text-brand-textSecondary mt-1">Access signed clinical analysis documents and export PDF diagnostics files.</p>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-textSecondary" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search report archive by patient name, patient ID, report ID..."
            className="w-full h-10 rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 text-xs text-white placeholder-brand-textSecondary focus:outline-none focus:border-brand-blue/50 focus:bg-white/[0.08] transition-all"
          />
        </div>

        {/* Prediction severity filter */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-3 h-4 w-4 text-brand-textSecondary" />
          <select
            value={selectedPrediction}
            onChange={(e) => setSelectedPrediction(e.target.value)}
            className="w-full h-10 rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 pl-10 pr-3 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50 transition-all cursor-pointer appearance-none"
          >
            <option value="All" className="bg-brand-secondaryBg text-brand-textPrimary">All Classifications</option>
            <option value="No DR" className="bg-brand-secondaryBg text-brand-textPrimary">No DR</option>
            <option value="Mild" className="bg-brand-secondaryBg text-brand-textPrimary">Mild DR</option>
            <option value="Moderate" className="bg-brand-secondaryBg text-brand-textPrimary">Moderate DR</option>
            <option value="Severe" className="bg-brand-secondaryBg text-brand-textPrimary">Severe DR</option>
            <option value="Proliferative" className="bg-brand-secondaryBg text-brand-textPrimary">Proliferative DR</option>
          </select>
        </div>

        <div className="flex items-center justify-end text-xs text-brand-textSecondary font-mono pr-2">
          Total Reports: {filteredReports.length}
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report) => {
          return (
            <motion.div
              key={report.id}
              whileHover={{ y: -4 }}
              className="glass p-5 rounded-2xl border border-white/5 shadow-md flex flex-col justify-between h-56"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 rounded-xl bg-brand-blue/10 border border-brand-blue/20 text-brand-cyan">
                    <FileText size={18} />
                  </div>
                  <span className="text-[10px] font-mono text-brand-textSecondary">{report.id}</span>
                </div>
                <h4 className="text-sm font-semibold text-white truncate">{report.patientName}</h4>
                <p className="text-[11px] text-brand-textSecondary mt-1">ID: {report.patientId} | Age: {report.age} | Eye: {report.eye}</p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-[10px] font-semibold text-brand-cyan bg-brand-cyan/15 px-2 py-0.5 rounded border border-brand-cyan/20">
                    {report.prediction} DR
                  </span>
                  <span className="text-[10px] font-mono text-brand-textSecondary">
                    AI Conf: {report.confidence}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4">
                <span className="text-[10px] text-brand-textSecondary flex items-center gap-1">
                  <Calendar size={10} /> {report.date}
                </span>
                <button
                  onClick={() => setSelectedReport(report)}
                  className="text-xs font-semibold text-brand-cyan hover:text-brand-cyan/80 flex items-center gap-1"
                >
                  Open Report <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Report Details Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-2xl relative z-10 border border-white/10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-6">
                <div className="flex items-center gap-2">
                  <FileText className="text-brand-cyan" size={18} />
                  <span className="text-xs font-mono text-brand-textSecondary">Report Archive File: {selectedReport.id}</span>
                </div>
                <button onClick={() => setSelectedReport(null)} className="text-brand-textSecondary hover:text-white">
                  <X size={18} />
                </button>
              </div>

              {/* Styled Printable Diagnostic Report */}
              <div className="space-y-6 bg-white/[0.01] border border-white/5 p-6 rounded-xl text-left">
                {/* Report Header */}
                <div className="flex justify-between items-start pb-4 border-b border-white/10">
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">RetinaSight CDSS Diagnostic Report</h3>
                    <p className="text-[10px] text-brand-textSecondary mt-0.5">Clinical Decision Support System - Diabetic Retinopathy</p>
                  </div>
                  <div className="text-right text-[10px] font-mono text-brand-textSecondary">
                    <p>Date: {selectedReport.date}</p>
                    <p>Session ID: RS-CDSS-{selectedReport.id}</p>
                  </div>
                </div>

                {/* Patient Information */}
                <div>
                  <h5 className="text-[11px] font-semibold text-brand-cyan uppercase tracking-wider mb-2">1. Patient Information</h5>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-brand-textSecondary/70 block">Name</span>
                      <span className="text-white font-medium block mt-0.5">{selectedReport.patientName}</span>
                    </div>
                    <div>
                      <span className="text-brand-textSecondary/70 block">ID</span>
                      <span className="text-white font-mono font-medium block mt-0.5">{selectedReport.patientId}</span>
                    </div>
                    <div>
                      <span className="text-brand-textSecondary/70 block">Age / Gender</span>
                      <span className="text-white font-medium block mt-0.5">{selectedReport.age} y/o | {selectedReport.gender}</span>
                    </div>
                    <div>
                      <span className="text-brand-textSecondary/70 block">Ocular Site</span>
                      <span className="text-white font-medium block mt-0.5">{selectedReport.eye} Eye</span>
                    </div>
                  </div>
                </div>

                {/* Diagnostics Summary */}
                <div className="pt-4 border-t border-white/10">
                  <h5 className="text-[11px] font-semibold text-brand-cyan uppercase tracking-wider mb-2">2. Automated Image Analysis</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="glass p-3 rounded-xl border border-white/5">
                      <span className="text-brand-textSecondary/70 block text-[10px]">Classification Result</span>
                      <span className="text-sm font-bold text-white block mt-1">{selectedReport.prediction} Diabetic Retinopathy</span>
                    </div>
                    <div className="glass p-3 rounded-xl border border-white/5">
                      <span className="text-brand-textSecondary/70 block text-[10px]">Model Confidence</span>
                      <span className="text-sm font-bold text-brand-cyan block mt-1">{selectedReport.confidence}% Probability</span>
                    </div>
                  </div>
                </div>

                {/* Clinical Findings & Actions */}
                <div className="pt-4 border-t border-white/10 text-xs space-y-4">
                  <div>
                    <h5 className="text-[11px] font-semibold text-brand-cyan uppercase tracking-wider mb-2">3. Automated Findings & Lesions</h5>
                    <ul className="space-y-1.5 list-disc pl-4 text-brand-textSecondary leading-relaxed">
                      {selectedReport.findings.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="text-[11px] font-semibold text-brand-cyan uppercase tracking-wider mb-2">4. Suggested Follow-Up</h5>
                    <p className="text-white font-medium bg-white/5 p-3 rounded-xl border border-white/5 leading-relaxed">
                      {selectedReport.suggestedAction}
                    </p>
                  </div>

                  {selectedReport.doctorNotes && (
                    <div>
                      <h5 className="text-[11px] font-semibold text-brand-cyan uppercase tracking-wider mb-2">5. Physician Clinical Notes</h5>
                      <p className="text-brand-textSecondary italic bg-white/5 p-3 rounded-xl border border-white/5 leading-relaxed">
                        &ldquo;{selectedReport.doctorNotes}&rdquo;
                      </p>
                    </div>
                  )}
                </div>

                {/* Diagnostic Disclaimer footer */}
                <div className="pt-4 border-t border-white/10 text-[8px] text-brand-textSecondary/60 leading-normal">
                  Disclaimer: RetinaSight is an artificial intelligence Clinical Decision Support System. This output report does not constitute medical advice and is intended only to support qualified clinical professionals. Final patient diagnostics and care planning remain the sole responsibility of the certified doctor.
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
                <button
                  onClick={() => setIsShareModalOpen(true)}
                  className="flex items-center gap-1.5 h-10 px-4 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white hover:bg-white/5 transition-all"
                >
                  <Share2 size={14} /> Share Report
                </button>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedReport(null)}
                    className="h-10 px-4 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 h-10 px-4 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold shadow-lg"
                  >
                    <Printer size={14} /> Print / Export PDF
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Share Report Modal */}
      <AnimatePresence>
        {isShareModalOpen && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShareModalOpen(false)}
              className="absolute inset-0 bg-black backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass p-6 rounded-2xl w-full max-w-sm relative z-50 border border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <h3 className="text-sm font-semibold text-white">Share Diagnostic File</h3>
                <button onClick={() => setIsShareModalOpen(false)} className="text-brand-textSecondary hover:text-white">
                  <X size={16} />
                </button>
              </div>

              {hasShared ? (
                <div className="bg-brand-success/15 border border-brand-success/20 rounded-xl p-4 text-center text-xs text-brand-success font-semibold flex flex-col items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-brand-success/10 flex items-center justify-center text-brand-success">✓</span>
                  <span>Report Shared Successfully!</span>
                </div>
              ) : (
                <form onSubmit={handleShareSubmit} className="space-y-4">
                  <div>
                    <label className="text-[11px] text-brand-textSecondary block mb-1.5">Recipient Clinician Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-3.5 w-3.5 text-brand-textSecondary" />
                      <input
                        type="email"
                        required
                        value={shareEmail}
                        onChange={(e) => setShareEmail(e.target.value)}
                        placeholder="doctor@hospital.org"
                        className="w-full h-10 rounded-xl bg-brand-secondaryBg border border-brand-textSecondary/15 pl-9 pr-4 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-1.5 h-10 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan text-white text-xs font-semibold"
                    >
                      Send Shared Access Link
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsShareModalOpen(false)}
                      className="w-full h-10 rounded-xl border border-white/10 text-xs font-semibold text-brand-textSecondary hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
