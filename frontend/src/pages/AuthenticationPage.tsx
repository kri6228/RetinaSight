import { useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import AuthVisual from '../components/authentication/AuthVisual'
import AuthPanel from '../components/authentication/AuthPanel'
import AuthFooter from '../components/authentication/AuthFooter'
import logo from '../assets/logo.png'

export default function AuthenticationPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Default to 'login' if mode is not specified or invalid
  const mode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'

  const handleModeChange = (newMode: 'login' | 'signup') => {
    setSearchParams({ mode: newMode })
  }

  return (
    <div className="w-screen h-screen min-h-screen lg:h-screen lg:max-h-screen bg-clinicalBg flex flex-col lg:flex-row overflow-x-hidden lg:overflow-hidden">
      
      {/* Left Panel: Clinical Visual Presentation Column (Locked 50% width on desktop) */}
      <div className="w-full lg:w-1/2 h-auto lg:h-full shrink-0">
        <AuthVisual />
      </div>

      {/* Right Panel: Clean off-white forms and footer workspace (Locked 50% width on desktop) */}
      <div className="w-full lg:w-1/2 h-auto lg:h-full bg-[#FAFBFB] p-6 md:p-8 flex flex-col justify-between overflow-y-auto lg:overflow-hidden shrink-0">
        
        {/* Centered content block */}
        <div className="flex-1 flex flex-col justify-center items-center w-full py-4 lg:py-2">
          
          {/* Mobile-only branding header (visible when left visual panel stack is hidden) */}
          <div className="flex lg:hidden w-full max-w-[420px] items-center justify-between mb-5 pb-3 border-b border-clinicalBorder">
            <Link to="/" className="flex items-center gap-2 text-primaryNavy">
              <img
                src={logo}
                alt="RetinaSight Logo"
                className="w-7 h-7 object-contain shrink-0"
              />
              <span className="font-heading font-extrabold text-[14px] tracking-tight">
                Retina<span className="text-medicalBlue">Sight</span>
              </span>
            </Link>
            
            <Link
              to="/"
              className="text-[11px] font-semibold text-secondaryText hover:text-primaryNavy inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              Back
            </Link>
          </div>

          <AuthPanel mode={mode} onModeChange={handleModeChange} />
        </div>

        {/* Embedded Footer */}
        <AuthFooter />
      </div>

    </div>
  )
}
