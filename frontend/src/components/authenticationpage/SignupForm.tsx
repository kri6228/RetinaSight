import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  LockKeyhole, 
  Stethoscope, 
  Search as SearchIcon, 
  Activity, 
  GraduationCap, 
  AlertCircle,
  ShieldAlert
} from 'lucide-react';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  role: z.enum(['student', 'doctor', 'researcher', 'healthcare'], {
    message: 'Please select a role',
  }),
  acceptTerms: z.boolean().refine((val) => val === true, 'You must accept the terms'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type SignupFormValues = z.infer<typeof signupSchema>;

interface SignupFormProps {
  onSubmit: (data: SignupFormValues) => Promise<void>;
  isSubmitting: boolean;
}

export const SignupForm: React.FC<SignupFormProps> = ({
  onSubmit,
  isSubmitting,
}) => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      acceptTerms: false,
    },
  });

  const selectedRole = watch('role');

  return (
    <motion.div
      key="signup-form-wrapper"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mb-3">
        <h2 className="font-display text-xl font-bold text-brand-textPrimary">Create Clinical Account</h2>
        <p className="text-brand-textSecondary text-xs mt-0.5">Start detecting retinal diseases with CDSS AI.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        {/* Full Name */}
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Full Name</label>
          <div className="relative group">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary group-focus-within:text-brand-cyan transition-colors" />
            <input 
              type="text"
              disabled={isSubmitting}
              {...register('name')}
              placeholder="Dr. Evelyn Harris"
              className="w-full pl-10 pr-4 py-2.5 bg-white/[0.02] border border-white/8 rounded-xl text-brand-textPrimary placeholder:text-white/30 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/20 transition-all font-sans text-sm"
            />
          </div>
          {errors.name && (
            <motion.p initial={{ opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-brand-danger flex items-center gap-1.5 mt-0.5 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.name.message}</span>
            </motion.p>
          )}
        </div>

        {/* Email Address */}
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Email Address</label>
          <div className="relative group">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary group-focus-within:text-brand-cyan transition-colors" />
            <input 
              type="email"
              disabled={isSubmitting}
              {...register('email')}
              placeholder="evelyn@hospital.org"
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

        {/* Passwords Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Password */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Password</label>
            <div className="relative group">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary group-focus-within:text-brand-cyan transition-colors" />
              <input 
                type={showPassword ? 'text' : 'password'}
                disabled={isSubmitting}
                {...register('password')}
                placeholder="••••••••"
                className="w-full pl-10 pr-9 py-2.5 bg-white/[0.02] border border-white/8 rounded-xl text-brand-textPrimary placeholder:text-white/30 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/20 transition-all font-sans text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-textSecondary hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Confirm</label>
            <div className="relative group">
              <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textSecondary group-focus-within:text-brand-cyan transition-colors" />
              <input 
                type={showConfirmPassword ? 'text' : 'password'}
                disabled={isSubmitting}
                {...register('confirmPassword')}
                placeholder="••••••••"
                className="w-full pl-10 pr-9 py-2.5 bg-white/[0.02] border border-white/8 rounded-xl text-brand-textPrimary placeholder:text-white/30 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/20 transition-all font-sans text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-textSecondary hover:text-white transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
        {(errors.password || errors.confirmPassword) && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-brand-danger flex items-center gap-1.5 font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.password?.message || errors.confirmPassword?.message}</span>
          </motion.p>
        )}

        {/* Clinical Role Selector Grid */}
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Clinical Role</label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setValue('role', 'doctor', { shouldValidate: true })}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all duration-300 ${
                selectedRole === 'doctor' 
                  ? 'bg-brand-blue/10 border-brand-blue text-white shadow-sm' 
                  : 'border-white/5 text-brand-textSecondary bg-transparent'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5 text-brand-cyan" />
              <span className="text-xs font-medium">Doctor</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setValue('role', 'researcher', { shouldValidate: true })}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all duration-300 ${
                selectedRole === 'researcher' 
                  ? 'bg-brand-purple/10 border-brand-purple text-white shadow-sm' 
                  : 'border-white/5 text-brand-textSecondary bg-transparent'
              }`}
            >
              <SearchIcon className="w-3.5 h-3.5 text-brand-purple" />
              <span className="text-xs font-medium">Researcher</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setValue('role', 'healthcare', { shouldValidate: true })}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all duration-300 ${
                selectedRole === 'healthcare' 
                  ? 'bg-brand-cyan/10 border-brand-cyan text-white shadow-sm' 
                  : 'border-white/5 text-brand-textSecondary bg-transparent'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-brand-cyan" />
              <span className="text-xs font-medium">Professional</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setValue('role', 'student', { shouldValidate: true })}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all duration-300 ${
                selectedRole === 'student' 
                  ? 'bg-white/10 border-white/20 text-white shadow-sm' 
                  : 'border-white/5 text-brand-textSecondary bg-transparent'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-brand-textSecondary" />
              <span className="text-xs font-medium">Student</span>
            </button>
          </div>
          {errors.role && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-brand-danger flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.role.message}</span>
            </motion.p>
          )}
        </div>

        {/* Terms and conditions */}
        <div className="flex items-start">
          <input 
            id="acceptTerms"
            type="checkbox"
            disabled={isSubmitting}
            {...register('acceptTerms')}
            className="w-3.5 h-3.5 mt-0.5 rounded border-white/10 bg-white/5 text-brand-blue focus:ring-brand-blue/40 focus:ring-offset-0 focus:ring-2 accent-brand-blue"
          />
          <label htmlFor="acceptTerms" className="ml-2 text-xs text-brand-textSecondary leading-snug cursor-pointer select-none">
            I agree to clinical terms and privacy guidelines.
          </label>
        </div>
        {errors.acceptTerms && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-brand-danger flex items-center gap-1.5 font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.acceptTerms.message}</span>
          </motion.p>
        )}

        {/* Notice: Register as User Only */}
        <div className="flex items-center gap-1.5 py-1 px-2.5 rounded bg-brand-purple/5 border border-brand-purple/10 text-[10.5px] text-brand-textSecondary/80">
          <ShieldAlert className="w-3.5 h-3.5 text-brand-purple flex-shrink-0" />
          <span>Clinical profiles only. Admins must be provisioned.</span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full relative py-2.5 px-6 rounded-xl font-semibold bg-gradient-to-r from-brand-blue to-brand-cyan hover:from-brand-cyan hover:to-brand-blue text-white shadow-md transition-all duration-300 overflow-hidden text-sm shadow-blue-500/10"
        >
          <span className="flex items-center justify-center gap-2 transition-all duration-300">
            <span>Create User Account</span>
          </span>
        </button>
      </form>
    </motion.div>
  );
};
