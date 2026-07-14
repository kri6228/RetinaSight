import React, { useState } from 'react';
import { 
  Bell, 
  ShieldCheck, 
  Eye, 
  Globe, 
  CheckCircle, 
  ToggleLeft, 
  ToggleRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const SettingsPage: React.FC = () => {
  // General Toggles
  const [emailReports, setEmailReports] = useState(true);
  const [anomalyAlerts, setAnomalyAlerts] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('30m');
  const [language, setLanguage] = useState('English');
  const [density, setDensity] = useState<'Compact' | 'Comfortable'>('Comfortable');

  // Accents Toggles
  const [animationsActive, setAnimationsActive] = useState(true);
  const [toastText, setToastText] = useState<string | null>(null);

  const handleSave = () => {
    setToastText('Application configuration saved successfully');
    setTimeout(() => setToastText(null), 2500);
  };

  const ToggleRow = ({ label, desc, active, onToggle }: any) => (
    <div className="flex items-center justify-between py-4 border-b border-brand-textSecondary/10 last:border-b-0">
      <div className="space-y-0.5 max-w-[80%]">
        <span className="text-xs font-semibold text-brand-textPrimary block">{label}</span>
        <span className="text-[10px] text-brand-textSecondary leading-normal block">{desc}</span>
      </div>
      <button
        onClick={onToggle}
        className={`flex items-center text-xs font-semibold select-none transition-colors duration-200 ${
          active ? 'text-brand-blue' : 'text-brand-textSecondary'
        }`}
      >
        {active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
      </button>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-brand-textPrimary tracking-tight">Application Settings</h1>
          <p className="text-sm text-brand-textSecondary mt-1">Configure diagnostic thresholds, clinical notifications, and session encryption keys.</p>
        </div>
        <button
          onClick={handleSave}
          className="bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold text-xs rounded-full px-6 py-2.5 shadow shadow-brand-blue/20 transition-all"
        >
          Save Configuration
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Notifications & Security */}
        <div className="space-y-6">
          
          {/* Notifications Card */}
          <div className="glass p-5 rounded-2xl shadow-sm border border-brand-textSecondary/10">
            <h4 className="text-xs font-semibold text-brand-textPrimary uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-brand-textSecondary/10 mb-2">
              <Bell size={14} className="text-brand-blue" /> Clinical Alerts & Notifications
            </h4>
            <div className="divide-y divide-brand-textSecondary/10">
              <ToggleRow
                label="Email Diagnostic Briefs"
                desc="Automatically dispatch daily screening metrics summaries to the clinician inbox."
                active={emailReports}
                onToggle={() => setEmailReports(!emailReports)}
              />
              <ToggleRow
                label="Severe DR Anomaly Warnings"
                desc="Trigger immediate high-priority warning emails when Proliferative / Severe DR is classified."
                active={anomalyAlerts}
                onToggle={() => setAnomalyAlerts(!anomalyAlerts)}
              />
            </div>
          </div>

          {/* Security Config */}
          <div className="glass p-5 rounded-2xl shadow-sm border border-brand-textSecondary/10">
            <h4 className="text-xs font-semibold text-brand-textPrimary uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-brand-textSecondary/10 mb-4">
              <ShieldCheck size={14} className="text-brand-blue" /> Data Security & MFA
            </h4>
            
            <div className="space-y-4">
              <ToggleRow
                label="Multi-Factor Authentication (MFA)"
                desc="Require mobile authenticator tokens during account log in checks."
                active={mfaEnabled}
                onToggle={() => setMfaEnabled(!mfaEnabled)}
              />

              <div className="flex items-center justify-between py-2 text-xs">
                <div className="space-y-0.5">
                  <span className="font-semibold text-brand-textPrimary block">Automatic Session Timeout</span>
                  <span className="text-[10px] text-brand-textSecondary block">Terminate idle sessions to secure patient records.</span>
                </div>
                <select
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                  className="h-8 rounded-lg bg-brand-secondaryBg border border-brand-textSecondary/15 px-2.5 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50 cursor-pointer"
                >
                  <option value="15m" className="bg-brand-secondaryBg text-brand-textPrimary">15 Minutes</option>
                  <option value="30m" className="bg-brand-secondaryBg text-brand-textPrimary">30 Minutes</option>
                  <option value="1h" className="bg-brand-secondaryBg text-brand-textPrimary">1 Hour</option>
                  <option value="4h" className="bg-brand-secondaryBg text-brand-textPrimary">4 Hours</option>
                </select>
              </div>
            </div>
          </div>

        </div>

        {/* Appearance & Workspace Preferences */}
        <div className="space-y-6">
          
          {/* Visual settings */}
          <div className="glass p-5 rounded-2xl shadow-sm border border-brand-textSecondary/10">
            <h4 className="text-xs font-semibold text-brand-textPrimary uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-brand-textSecondary/10 mb-4">
              <Eye size={14} className="text-brand-blue" /> Workspace Appearance
            </h4>
            
            <div className="space-y-4">
              <ToggleRow
                label="Smooth Page Transitions & Micro-Animations"
                desc="Enable subtle UI slides, hover scale indicators, and scanning particles."
                active={animationsActive}
                onToggle={() => setAnimationsActive(!animationsActive)}
              />

              <div className="flex items-center justify-between py-2 text-xs">
                <div className="space-y-0.5">
                  <span className="font-semibold text-brand-textPrimary block">Grid Density Layout</span>
                  <span className="text-[10px] text-brand-textSecondary block">Toggle spacing density in data tables and analytics dashboards.</span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setDensity('Compact')}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all ${
                      density === 'Compact' 
                        ? 'bg-brand-blue/10 border-brand-blue text-brand-textPrimary' 
                        : 'bg-brand-secondaryBg border-brand-textSecondary/15 text-brand-textSecondary hover:text-brand-textPrimary'
                    }`}
                  >
                    Compact
                  </button>
                  <button
                    onClick={() => setDensity('Comfortable')}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all ${
                      density === 'Comfortable' 
                        ? 'bg-brand-blue/10 border-brand-blue text-brand-textPrimary' 
                        : 'bg-brand-secondaryBg border-brand-textSecondary/15 text-brand-textSecondary hover:text-brand-textPrimary'
                    }`}
                  >
                    Comfortable
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Localization Settings */}
          <div className="glass p-5 rounded-2xl shadow-sm border border-brand-textSecondary/10">
            <h4 className="text-xs font-semibold text-brand-textPrimary uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-brand-textSecondary/10 mb-4">
              <Globe size={14} className="text-brand-blue" /> Regional & Language Settings
            </h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="font-semibold text-brand-textPrimary block">Clinical Lexicon Language</span>
                  <span className="text-[10px] text-brand-textSecondary block">Accompany reports and diagnostic terms.</span>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="h-8 rounded-lg bg-brand-secondaryBg border border-brand-textSecondary/15 px-2.5 text-xs text-brand-textPrimary focus:outline-none focus:border-brand-blue/50 cursor-pointer"
                >
                  <option value="English" className="bg-brand-secondaryBg text-brand-textPrimary">English (US)</option>
                  <option value="Spanish" className="bg-brand-secondaryBg text-brand-textPrimary">Español (ES)</option>
                  <option value="French" className="bg-brand-secondaryBg text-brand-textPrimary">Français (FR)</option>
                  <option value="German" className="bg-brand-secondaryBg text-brand-textPrimary">Deutsch (DE)</option>
                </select>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Settings Action Feedback Toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 rounded-full glass border border-brand-blue/20 bg-brand-blue/10 px-6 py-2.5 text-xs text-brand-blue font-semibold flex items-center gap-2 shadow-2xl z-55"
          >
            <CheckCircle size={14} /> {toastText}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
