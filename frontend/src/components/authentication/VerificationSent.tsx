import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowLeft } from 'lucide-react';

interface VerificationSentProps {
  onBackToSignIn: () => void;
}

export const VerificationSent: React.FC<VerificationSentProps> = ({ onBackToSignIn }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col items-center text-center py-4"
    >
      <div className="relative w-20 h-20 mb-4 flex items-center justify-center">
        <motion.div 
          className="absolute inset-0 rounded-full border border-brand-cyan/20 border-t-brand-cyan"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
        />
        <div className="w-14 h-14 rounded-full bg-brand-cyan/10 flex items-center justify-center text-brand-cyan border border-brand-cyan/25">
          <CheckCircle2 className="w-6 h-6" />
        </div>
      </div>

      <h2 className="font-display text-xl font-bold text-brand-textPrimary mb-2">Verification Sent</h2>
      <p className="text-brand-textSecondary text-xs max-w-sm mb-6 leading-relaxed">
        We have dispatched a validation link to your clinical email address. Confirm it to unlock system analysis access.
      </p>

      <button
        onClick={onBackToSignIn}
        className="w-full py-3 px-6 rounded-xl font-medium bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-cyan hover:to-brand-blue text-white shadow-md hover:shadow-cyan-500/20 transition-all duration-300 flex items-center justify-center gap-2 text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Sign In</span>
      </button>
    </motion.div>
  );
};
