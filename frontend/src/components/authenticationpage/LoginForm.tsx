import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSubmit: (data: LoginFormValues, role: 'user' | 'admin') => Promise<void>;
  onForgotPasswordClick: () => void;
  isSubmitting: boolean;
  submitPhase: 'idle' | 'scanning' | 'success';
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  onForgotPasswordClick,
  isSubmitting,
  submitPhase,
}) => {
  const [loginRole, setLoginRole] = useState<'user' | 'admin'>('user');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const handleFormSubmit = (data: LoginFormValues) => {
    onSubmit(data, loginRole);
  };

  return (
    <motion.div
      key="login-form-wrapper"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-brand-textPrimary">
            {loginRole === 'admin' ? 'System Administrator' : 'Welcome Back'}
          </h2>
          <p className="text-brand-textSecondary text-xs mt-0.5">
            {loginRole === 'admin' 
              ? 'Access network node and security protocols.' 
              : 'Continue your AI-powered clinical workflow.'}
          </p>
        </div>
      </div>

      {/* Login Role Toggle: Clinical User vs System Admin */}
      <div className="flex p-0.5 bg-white/[0.01] border border-white/5 rounded-lg mb-3 text-xs">
        <button
          type="button"
          onClick={() => setLoginRole('user')}
          className={`flex-1 py-1.5 font-semibold rounded-md transition-all ${
            loginRole === 'user' 
              ? 'bg-brand-blue/20 border border-brand-blue/30 text-white shadow-sm' 
              : 'text-brand-textSecondary hover:text-white bg-transparent border border-transparent'
          }`}
        >
          Clinical User
        </button>
        <button
          type="button"
          onClick={() => setLoginRole('admin')}
          className={`flex-1 py-1.5 font-semibold rounded-md transition-all ${
            loginRole === 'admin' 
              ? 'bg-brand-purple/20 border border-brand-purple/30 text-white shadow-sm' 
              : 'text-brand-textSecondary hover:text-white bg-transparent border border-transparent'
          }`}
        >
          System Admin
        </button>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Email Address */}
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Email Address</label>
          <div className="relative group">
            <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary transition-colors ${loginRole === 'admin' ? 'group-focus-within:text-brand-purple' : 'group-focus-within:text-brand-cyan'}`} />
            <input 
              type="email"
              disabled={isSubmitting}
              {...register('email')}
              placeholder={loginRole === 'admin' ? 'admin@retinasight.org' : 'dr.harris@retinasight.org'}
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

        {/* Password */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Password</label>
            <button 
              type="button"
              onClick={onForgotPasswordClick}
              className="text-xs text-brand-cyan hover:text-brand-blue font-semibold transition-colors"
            >
              Forgot?
            </button>
          </div>
          <div className="relative group">
            <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary transition-colors ${loginRole === 'admin' ? 'group-focus-within:text-brand-purple' : 'group-focus-within:text-brand-cyan'}`} />
            <input 
              type={showPassword ? 'text' : 'password'}
              disabled={isSubmitting}
              {...register('password')}
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2.5 bg-white/[0.02] border border-white/8 rounded-xl text-brand-textPrimary placeholder:text-white/30 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/20 transition-all font-sans text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-textSecondary hover:text-brand-textPrimary transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <motion.p initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-brand-danger flex items-center gap-1.5 mt-0.5 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.password.message}</span>
            </motion.p>
          )}
        </div>

        {/* Remember Device */}
        <div className="flex items-center">
          <input 
            id="rememberMe"
            type="checkbox"
            disabled={isSubmitting}
            {...register('rememberMe')}
            className="w-3.5 h-3.5 rounded border-white/10 bg-white/5 text-brand-blue focus:ring-brand-blue/40 focus:ring-offset-0 focus:ring-2 accent-brand-blue"
          />
          <label htmlFor="rememberMe" className="ml-2 text-xs text-brand-textSecondary cursor-pointer select-none">
            Remember this device
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full relative py-3 px-6 rounded-xl font-semibold text-white shadow-md transition-all duration-300 overflow-hidden text-sm ${
            loginRole === 'admin' 
              ? 'bg-gradient-to-r from-[#1e40af] to-brand-blue hover:from-brand-blue hover:to-[#1e40af] shadow-blue-950/20' 
              : 'bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-cyan hover:to-brand-blue shadow-blue-500/10'
          }`}
        >
          <span className={`flex items-center justify-center gap-2 transition-all duration-300 ${submitPhase !== 'idle' ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}>
            <span>Sign In as {loginRole === 'admin' ? 'Admin' : 'Clinician'}</span>
          </span>

          {isSubmitting && (
            <div className="absolute inset-0 bg-brand-navy flex items-center justify-center">
              {submitPhase === 'scanning' ? (
                <div className="flex items-center gap-2">
                  <motion.div 
                    className="w-3.5 h-3.5 rounded-full border border-brand-cyan/35 border-t-brand-cyan"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  />
                  <span className="text-[9px] font-mono font-bold text-brand-cyan tracking-widest">
                    {loginRole === 'admin' ? 'ADMIN_ROOT_VERIFY...' : 'USER_SECURE_VERIFY...'}
                  </span>
                </div>
              ) : (
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-1.5 text-brand-success">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                  <span className="text-[9px] font-semibold tracking-wider">SUCCESS_REDIRECTING...</span>
                </motion.div>
              )}
            </div>
          )}
        </button>
      </form>
    </motion.div>
  );
};
