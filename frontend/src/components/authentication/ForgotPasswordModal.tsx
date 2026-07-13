import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, X, CheckCircle2, LockKeyhole, AlertCircle } from 'lucide-react';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (email: string) => Promise<void>;
  isSubmitting: boolean;
  resetSent: boolean;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  resetSent,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const handleFormSubmit = (data: ForgotPasswordFormValues) => {
    onSubmit(data.email);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-brand-navy/85 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="glass max-w-sm w-full rounded-2xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-white/10 relative overflow-hidden backdrop-blur-2xl bg-brand-secondaryBg/80 z-10"
          >
            <button
              onClick={handleClose}
              className="absolute top-4.5 right-4.5 text-brand-textSecondary hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <AnimatePresence mode="wait">
              {resetSent ? (
                <motion.div
                  key="forgot-success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center py-2 flex flex-col items-center"
                >
                  <div className="w-12 h-12 rounded-full bg-brand-success/15 border border-brand-success/30 flex items-center justify-center text-brand-success mb-4 animate-bounce">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-brand-textPrimary mb-2">Link Dispatched</h3>
                  <p className="text-brand-textSecondary text-[11px] leading-relaxed max-w-xs mb-5">
                    An encrypted recovery link reset sequence has been dispatched to your email inbox.
                  </p>
                  <button
                    onClick={handleClose}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-cyan hover:to-brand-blue text-white text-sm font-semibold transition-all duration-300"
                  >
                    Done
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="forgot-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="mb-5 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-brand-cyan/15 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan">
                      <LockKeyhole className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-brand-textPrimary">Recover Passcode</h3>
                      <p className="text-brand-textSecondary text-[11px] mt-0.5">Recover your access credentials.</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Registered Email</label>
                      <div className="relative group">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary group-focus-within:text-brand-cyan transition-colors" />
                        <input 
                          type="email"
                          disabled={isSubmitting}
                          {...register('email')}
                          placeholder="dr.harris@retinasight.org"
                          className="w-full pl-10 pr-4 py-2.5 bg-white/[0.02] border border-white/8 rounded-xl text-brand-textPrimary placeholder:text-white/30 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/20 transition-all font-sans text-sm"
                        />
                      </div>
                      {errors.email && (
                        <motion.p initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-brand-danger flex items-center gap-1.5 mt-0.5 font-medium">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{errors.email.message}</span>
                        </motion.p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-cyan hover:to-brand-blue text-white font-semibold transition-all duration-300 text-sm flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <motion.div 
                            className="w-3.5 h-3.5 rounded-full border border-white/30 border-t-white"
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <span>Send Reset Link</span>
                      )}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
