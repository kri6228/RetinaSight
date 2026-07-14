import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import { ShieldCheck, Cpu } from 'lucide-react';

import { RetinaScanHUD } from '../components/authentication/RetinaScanHUD';
import { VerificationSent } from '../components/authentication/VerificationSent';
import { LoginForm } from '../components/authentication/LoginForm';
import { SignupForm } from '../components/authentication/SignupForm';
import { ForgotPasswordModal } from '../components/authentication/ForgotPasswordModal';

export const Authentication: React.FC = () => {
  const navigate = useNavigate();

  // --- STATE MANAGEMENT ---
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [showForgotModal, setShowForgotModal] = useState<boolean>(false);
  
  // Custom Flow States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitPhase, setSubmitPhase] = useState<'idle' | 'scanning' | 'success'>('idle');
  const [isSignedUp, setIsSignedUp] = useState<boolean>(false);
  const [resetSent, setResetSent] = useState<boolean>(false);

  // --- HANDLERS ---
  const onLoginSubmit = async (data: any, role: 'user' | 'admin') => {
    console.log('Login Submit:', { ...data, role });
    setIsSubmitting(true);
    setSubmitPhase('scanning');

    // Simulate credentials validation
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setSubmitPhase('success');
    
    await new Promise((resolve) => setTimeout(resolve, 800)); // Delay for smooth feedback
    setIsSubmitting(false);
    setSubmitPhase('idle');
    navigate('/dashboard'); // Redirect to dashboard
  };

  const onSignupSubmit = async (data: any) => {
    console.log('Signup Submit (User Only):', data);
    setIsSubmitting(true);

    // Simulate secure user profile creation
    await new Promise((resolve) => setTimeout(resolve, 2200));
    setIsSubmitting(false);
    setIsSignedUp(true); // Switch to Verification Screen
  };

  const onForgotSubmit = async (email: string) => {
    console.log('Forgot Password Submit:', email);
    setIsSubmitting(true);
    
    // Simulate reset link dispatch
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setResetSent(true);
  };

  const handleCloseForgotModal = () => {
    setShowForgotModal(false);
    setResetSent(false);
  };

  return (
    <div className="relative h-screen w-screen flex items-center justify-center overflow-hidden selection:bg-brand-blue/30 selection:text-white font-sans text-brand-textPrimary bg-brand-navy">
      {/* Static Mesh Grid overlay */}
      <div 
        className="absolute inset-0 bg-grid-pattern bg-[size:60px_60px] opacity-[0.05] pointer-events-none" 
        style={{ maskImage: 'radial-gradient(ellipse at center, black, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black, transparent 80%)' }}
      />

      {/* Floating Ambient Glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] rounded-full bg-brand-purple/5 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[350px] h-[350px] rounded-full bg-brand-cyan/5 blur-[100px] pointer-events-none" />

      {/* Main Grid: Split Screen on Desktop */}
      <div className="relative z-10 w-full h-full max-h-screen max-w-7xl mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center overflow-hidden">
        {/* Left HUD Panel */}
        <RetinaScanHUD />

        {/* Right Auth Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          className="col-span-12 lg:col-span-7 flex justify-center items-center w-full relative max-h-full overflow-hidden py-2"
        >
          <Tilt
            tiltMaxAngleX={3}
            tiltMaxAngleY={3}
            perspective={1000}
            glareEnable={true}
            glareMaxOpacity={0.04}
            glareColor="#ffffff"
            glareBorderRadius="1rem"
            scale={1.01}
            className="w-full max-w-[440px] z-10"
          >
            {/* Outer Card */}
            <div className="rounded-2xl p-4 sm:p-6 shadow-xl border border-brand-textSecondary/15 relative overflow-hidden bg-brand-secondaryBg max-h-[95vh] flex flex-col justify-between">
              
              {/* Corner glows inside card */}
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-brand-cyan/5 blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-brand-blue/5 blur-2xl pointer-events-none" />

              <AnimatePresence mode="wait">
                {isSignedUp ? (
                  <VerificationSent 
                    onBackToSignIn={() => {
                      setIsSignedUp(false);
                      setIsLogin(true);
                    }}
                  />
                ) : (
                  <motion.div
                    key="auth-forms"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Sliding Mode Toggle */}
                    <div className="relative flex p-1 bg-brand-secondaryBg/40 rounded-full border border-brand-textSecondary/10 mb-4 shadow-inner">
                      <button 
                        onClick={() => { if (!isSubmitting) setIsLogin(true); }}
                        disabled={isSubmitting}
                        className={`flex-1 py-1.5 text-sm font-semibold relative z-10 rounded-full transition-colors duration-250 ${isLogin ? 'text-brand-textPrimary font-bold' : 'text-brand-textSecondary hover:text-brand-textPrimary'}`}
                      >
                        Login
                        {isLogin && (
                          <motion.div 
                            layoutId="activeTab" 
                            className="absolute inset-0 bg-brand-blue/10 border border-brand-blue/20 rounded-full -z-10 shadow-sm" 
                            transition={{ type: 'spring', stiffness: 350, damping: 28 }} 
                          />
                        )}
                      </button>
                      <button 
                        onClick={() => { if (!isSubmitting) setIsLogin(false); }}
                        disabled={isSubmitting}
                        className={`flex-1 py-1.5 text-sm font-semibold relative z-10 rounded-full transition-colors duration-250 ${!isLogin ? 'text-brand-textPrimary font-bold' : 'text-brand-textSecondary hover:text-brand-textPrimary'}`}
                      >
                        Sign Up
                        {!isLogin && (
                          <motion.div 
                            layoutId="activeTab" 
                            className="absolute inset-0 bg-brand-blue/10 border border-brand-blue/20 rounded-full -z-10 shadow-sm" 
                            transition={{ type: 'spring', stiffness: 350, damping: 28 }} 
                          />
                        )}
                      </button>
                    </div>

                    <AnimatePresence mode="wait">
                      {isLogin ? (
                        <LoginForm
                          onSubmit={onLoginSubmit}
                          onForgotPasswordClick={() => setShowForgotModal(true)}
                          isSubmitting={isSubmitting}
                          submitPhase={submitPhase}
                        />
                      ) : (
                        <SignupForm
                          onSubmit={onSignupSubmit}
                          isSubmitting={isSubmitting}
                        />
                      )}
                    </AnimatePresence>

                    {/* Divider OR */}
                    <div className="relative my-4 flex items-center justify-center">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-brand-textSecondary/10"></div>
                      </div>
                      <span className="relative bg-brand-secondaryBg px-2 font-mono text-xs font-bold text-brand-textSecondary tracking-wider">OR CONTINUE WITH</span>
                    </div>

                    {/* Social Logins */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        className="py-2 px-4 rounded-xl border border-brand-textSecondary/15 bg-brand-secondaryBg/20 hover:bg-brand-secondaryBg/80 text-xs font-semibold text-brand-textPrimary transition-all flex items-center justify-center gap-1.5 hover:border-brand-blue/30"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                          <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.5 14.98 0 12 0 7.35 0 3.36 2.67 1.39 6.56l3.82 2.96c.92-2.77 3.51-4.48 6.79-4.48z" />
                          <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58v2.96h3.87c2.26-2.09 3.56-5.17 3.56-8.69z" />
                          <path fill="#FBBC05" d="M5.21 14.81c-.24-.72-.38-1.49-.38-2.31s.14-1.59.38-2.31L1.39 7.23C.5 9.01 0 10.99 0 13s.5 3.99 1.39 5.77l3.82-2.96z" />
                          <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.87-2.96c-1.08.72-2.46 1.16-4.09 1.16-3.28 0-5.87-2.21-6.79-4.98L1.39 17.2C3.36 21.33 7.35 24 12 24z" />
                        </svg>
                        <span>Google</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        className="py-2 px-4 rounded-xl border border-brand-textSecondary/15 bg-brand-secondaryBg/20 hover:bg-brand-secondaryBg/80 text-[11px] font-medium text-brand-textPrimary transition-all flex items-center justify-center gap-1.5 hover:border-brand-textSecondary/25"
                      >
                        <svg className="w-3.5 h-3.5 fill-current text-brand-textPrimary" viewBox="0 0 24 24">
                          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.11.82-.26.82-.577v-2.234c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22v3.293c0 .319.22.694.825.576C20.565 21.795 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
                        </svg>
                        <span>GitHub</span>
                      </button>
                    </div>

                    {/* Security badges */}
                    <div className="mt-5 pt-4 border-t border-brand-textSecondary/15 flex items-center justify-between text-[10.5px] font-bold text-brand-textSecondary/70 uppercase tracking-widest">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-brand-blue" />
                        <span>Secure Auth</span>
                      </span>
                      <span className="w-1 h-1 rounded-full bg-brand-textSecondary/20" />
                      <span>Encrypted</span>
                      <span className="w-1 h-1 rounded-full bg-brand-textSecondary/20" />
                      <span className="flex items-center gap-1">
                        <Cpu className="w-3.5 h-3.5 text-brand-cyan" />
                        <span>AI Protected</span>
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Tilt>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={handleCloseForgotModal}
        onSubmit={onForgotSubmit}
        isSubmitting={isSubmitting}
        resetSent={resetSent}
      />
    </div>
  );
};
