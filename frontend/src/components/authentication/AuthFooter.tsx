export default function AuthFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full py-3 mt-auto border-t border-clinicalBorder/60 bg-transparent text-[10.5px] text-secondaryText/80 leading-relaxed shrink-0 select-none">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div>
          <span>&copy; {currentYear} RetinaSight Platform. All rights reserved.</span>
        </div>
        
        <div className="flex items-center gap-3">
          <a href="#" className="hover:text-primaryNavy hover:underline transition-all">Privacy Policy</a>
          <span className="text-clinicalBorder/60 select-none">|</span>
          <a href="#" className="hover:text-primaryNavy hover:underline transition-all">Terms of Service</a>
          <span className="text-clinicalBorder/60 select-none">|</span>
          <span className="text-[10px] text-secondaryText/65 font-medium uppercase tracking-wide">HIPAA Protected</span>
        </div>
      </div>
    </footer>
  )
}
