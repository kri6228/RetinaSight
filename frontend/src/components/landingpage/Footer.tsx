import React from 'react';
import logoImg from '../../assets/logo.png';

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-white/5 bg-brand-navy/60 backdrop-blur-md z-10 px-6 py-12">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 pb-8">
        
        {/* Logo and Brand description */}
        <div className="md:col-span-4 flex flex-col items-start text-left">
          <a href="#" className="flex items-center gap-3 mb-4 group">
            <div className="relative flex items-center h-12 transition-transform duration-300 group-hover:scale-105">
              <img src={logoImg} className="h-full w-auto object-contain drop-shadow-[0_0_10px_rgba(6,182,212,0.4)]" alt="RetinaSight logo" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-brand-textPrimary">
              Retina<span className="text-brand-cyan">Sight</span>
            </span>
          </a>
          <p className="text-xs text-brand-textSecondary leading-relaxed max-w-xs mb-6">
            Clinical Decision Support System (CDSS) for the early detection and localization of Diabetic Retinopathy.
          </p>
          <div className="flex items-center gap-3">
            {[
              { icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/></svg>, href: '#' },
              { icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>, href: '#' },
              { icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>, href: '#' },
              { icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>, href: '#' },
            ].map((soc, idx) => (
              <a
                key={idx}
                href={soc.href}
                className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-brand-textSecondary hover:text-brand-textPrimary hover:border-brand-cyan/40 bg-white/5 hover:bg-white/10 transition-all hover:scale-105"
              >
                {soc.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Links Column 1: Product */}
        <div className="md:col-span-2 flex flex-col items-start text-left">
          <h4 className="font-display text-xs font-bold text-brand-textPrimary uppercase tracking-wider mb-4">
            Product
          </h4>
          <div className="flex flex-col gap-2.5 text-xs text-brand-textSecondary font-medium">
            <a href="#features" className="hover:text-brand-textPrimary transition-colors">AI Diagnostics</a>
            <a href="#features" className="hover:text-brand-textPrimary transition-colors">Grad-CAM Heatmaps</a>
            <a href="#features" className="hover:text-brand-textPrimary transition-colors">CLAHE Image Enhancer</a>
            <a href="#demo" className="hover:text-brand-textPrimary transition-colors">Live Web Demo</a>
          </div>
        </div>

        {/* Links Column 2: Technology */}
        <div className="md:col-span-2 flex flex-col items-start text-left">
          <h4 className="font-display text-xs font-bold text-brand-textPrimary uppercase tracking-wider mb-4">
            Technology
          </h4>
          <div className="flex flex-col gap-2.5 text-xs text-brand-textSecondary font-medium">
            <a href="#tech" className="hover:text-brand-textPrimary transition-colors">Neural Architectures</a>
            <a href="#tech" className="hover:text-brand-textPrimary transition-colors">FastAPI Backend</a>
            <a href="#tech" className="hover:text-brand-textPrimary transition-colors">Pre-Processing Engine</a>
            <a href="#tech" className="hover:text-brand-textPrimary transition-colors">CUDA Latencies</a>
          </div>
        </div>

        {/* Links Column 3: Resources */}
        <div className="md:col-span-2 flex flex-col items-start text-left">
          <h4 className="font-display text-xs font-bold text-brand-textPrimary uppercase tracking-wider mb-4">
            Resources
          </h4>
          <div className="flex flex-col gap-2.5 text-xs text-brand-textSecondary font-medium">
            <a href="#" className="hover:text-brand-textPrimary transition-colors">Clinical Datasets</a>
            <a href="#" className="hover:text-brand-textPrimary transition-colors">Developer SDK Docs</a>
            <a href="#" className="hover:text-brand-textPrimary transition-colors">FDA Guidelines</a>
            <a href="#" className="hover:text-brand-textPrimary transition-colors">Research Paper</a>
          </div>
        </div>

        {/* Links Column 4: Compliance */}
        <div className="md:col-span-2 flex flex-col items-start text-left">
          <h4 className="font-display text-xs font-bold text-brand-textPrimary uppercase tracking-wider mb-4">
            Compliance
          </h4>
          <div className="flex flex-col gap-2.5 text-xs text-brand-textSecondary font-medium">
            <a href="#" className="hover:text-brand-textPrimary transition-colors">HIPAA Standards</a>
            <a href="#" className="hover:text-brand-textPrimary transition-colors">GDPR Privacy</a>
            <a href="#" className="hover:text-brand-textPrimary transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-brand-textPrimary transition-colors">Contact Support</a>
          </div>
        </div>

      </div>

      {/* Bottom disclaimer */}
      <div className="w-full max-w-6xl mx-auto border-t border-white/5 pt-6 flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-brand-textSecondary gap-4 text-center sm:text-left">
        <span>&copy; {new Date().getFullYear()} RetinaSight. All rights reserved.</span>
        <span className="max-w-md">
          DISCLAIMER: RetinaSight is an AI software platform designed for clinical decision validation. It does not replace independent professional medical diagnosis or grading.
        </span>
      </div>
    </footer>
  );
};
