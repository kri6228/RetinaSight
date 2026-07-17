import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, CheckCircle2, ArrowLeft, ArrowRight, ShieldCheck, MailOpen, AlertTriangle, LogOut } from 'lucide-react'
import AuthVisual from '../components/authentication/AuthVisual'
import AuthFooter from '../components/authentication/AuthFooter'
import logo from '../assets/logo.png'
import { api } from '../lib/api'

export default function RegistrationPendingPage() {
  const navigate = useNavigate()
  const [orgName, setOrgName] = useState('')
  const [status, setStatus] = useState<'PENDING' | 'REJECTED' | 'ACTIVE'>('PENDING')
  const [loading, setLoading] = useState(false)

  const checkStatus = async () => {
    const token = localStorage.getItem('retinasight_token')
    if (!token) return

    setLoading(true)
    try {
      const res = await api.getMe()
      if (res.success && res.data) {
        const user = res.data.user
        // If super admin, they shouldn't be here
        if (user.role === 'SUPER_ADMIN') {
          navigate('/dashboard')
          return
        }

        const orgStatus = user.organizationStatus as any
        if (orgStatus === 'ACTIVE') {
          navigate('/dashboard')
        } else if (orgStatus === 'REJECTED') {
          setStatus('REJECTED')
        } else {
          setStatus('PENDING')
        }
      }
    } catch (err: any) {
      console.warn('Could not verify status:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const pendingOrg = localStorage.getItem('retinasight_pending_org')
    if (pendingOrg) {
      setOrgName(pendingOrg)
    }
    checkStatus()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('retinasight_token')
    localStorage.removeItem('retinasight_role')
    localStorage.removeItem('retinasight_name')
    localStorage.removeItem('retinasight_pending_org')
    navigate('/authentication?mode=login')
  }

  return (
    <div className="w-screen h-screen min-h-screen lg:h-screen lg:max-h-screen bg-clinicalBg flex flex-col lg:flex-row overflow-x-hidden lg:overflow-hidden">
      
      {/* Left Panel: Clinical Visual Presentation Column */}
      <div className="w-full lg:w-1/2 h-auto lg:h-full shrink-0">
        <AuthVisual />
      </div>

      {/* Right Panel: Form workspace */}
      <div className="w-full lg:w-1/2 h-auto lg:h-full bg-[#FAFBFB] p-6 md:p-8 flex flex-col justify-between overflow-y-auto lg:overflow-hidden shrink-0">
        
        {/* Centered content block */}
        <div className="flex-1 flex flex-col justify-center items-center w-full py-4 lg:py-2 animate-in fade-in duration-200">
          
          {/* Mobile-only branding header */}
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
            
            <button
              onClick={handleLogout}
              className="text-[11px] font-semibold text-secondaryText hover:text-primaryNavy inline-flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" />
              Sign Out
            </button>
          </div>

          <div className="w-full max-w-[420px] text-center space-y-6">
            
            {status === 'REJECTED' ? (
              <>
                {/* Rejected Status Icon */}
                <div className="w-16 h-16 rounded-full bg-critical/10 border border-critical/40 flex items-center justify-center mx-auto text-critical relative">
                  <AlertTriangle className="w-8 h-8 animate-bounce" />
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center border border-clinicalBorder">
                    <span className="w-2 h-2 rounded-full bg-critical" />
                  </span>
                </div>

                {/* Headers */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-critical tracking-widest uppercase block">
                    Registration Rejected
                  </span>
                  <h2 className="text-2xl font-extrabold text-deepNavy tracking-tight">
                    Onboarding Declined
                  </h2>
                  <p className="text-[13px] text-secondaryText leading-relaxed">
                    We regret to inform you that the registration for {orgName ? <strong className="text-primaryNavy">{orgName}</strong> : 'your organization'} has been declined after review. Please verify your clinical license details or contact system support.
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* Clock Status Icon */}
                <div className="w-16 h-16 rounded-full bg-[#FAF3E7] border border-[#F2C94C]/40 flex items-center justify-center mx-auto text-[#D5A129] relative">
                  <Clock className="w-8 h-8 animate-pulse" />
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center border border-clinicalBorder">
                    <span className="w-2 h-2 rounded-full bg-[#D5A129]" />
                  </span>
                </div>

                {/* Headers */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-mutedTeal tracking-widest uppercase block">
                    Registration Received
                  </span>
                  <h2 className="text-2xl font-extrabold text-deepNavy tracking-tight">
                    Pending Approval
                  </h2>
                  <p className="text-[13px] text-secondaryText leading-relaxed">
                    Thank you for registering {orgName ? <strong className="text-primaryNavy">{orgName}</strong> : 'your organization'} with RetinaSight. Our team is currently reviewing your registration.
                  </p>
                </div>

                {/* What's Next Progress Checklist */}
                <div className="bg-white border border-clinicalBorder rounded-lg p-4 text-left space-y-3.5 shadow-sm">
                  <h4 className="text-[11.5px] font-bold text-primaryNavy uppercase tracking-wide border-b border-clinicalBorder/40 pb-1.5">
                    Onboarding Steps & Status
                  </h4>

                  {/* Step 1 */}
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-success/15 flex items-center justify-center shrink-0 border border-success/30 text-success">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[12.5px] font-bold text-primaryNavy">1. Request Received</p>
                      <p className="text-[11.5px] text-secondaryText leading-normal">Your clinical administrator credentials and organization details have been saved.</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#FAF3E7] flex items-center justify-center shrink-0 border border-[#F2C94C]/40 text-[#D5A129]">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[12.5px] font-bold text-primaryNavy">2. Document Validation</p>
                      <p className="text-[11.5px] text-secondaryText leading-normal">We verify the clinic licensing credentials. This process typically takes less than 24 hours.</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#f1f5f9] flex items-center justify-center shrink-0 border border-clinicalBorder text-secondaryText/45">
                      <MailOpen className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[12.5px] font-bold text-secondaryText">3. Account Activated</p>
                      <p className="text-[11.5px] text-secondaryText/60 leading-normal">An email notification will be sent once your clinical diagnostic workspace is ready for setup.</p>
                    </div>
                  </div>
                </div>

                {/* Info Callout */}
                <div className="p-3.5 bg-lightClinicalBlue/45 rounded-lg border border-clinicalBorder text-[11.5px] text-secondaryText/90 leading-relaxed text-left flex gap-2.5 items-start">
                  <ShieldCheck className="w-4 h-4 text-mutedTeal shrink-0 mt-0.5" />
                  <span>
                    During the evaluation review, clinical scanning and report generation are disabled to maintain HIPAA compliance.
                  </span>
                </div>
              </>
            )}

            {/* Navigation buttons */}
            <div className="space-y-2.5 pt-2">
              {status !== 'REJECTED' && (
                <button
                  onClick={checkStatus}
                  disabled={loading}
                  className="w-full h-11 bg-mutedTeal hover:bg-primaryNavy disabled:bg-mutedTeal/60 text-white font-bold rounded shadow-sm flex items-center justify-center gap-2 transition-all text-[13px]"
                >
                  <span>{loading ? 'Verifying status...' : 'Refresh Status'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              
              <button
                onClick={handleLogout}
                className="w-full h-10 border border-clinicalBorder hover:bg-lightClinicalBlue text-secondaryText hover:text-primaryNavy rounded text-[13px] font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out / Return to Login</span>
              </button>
            </div>
          </div>
        </div>

        {/* Embedded Footer */}
        <AuthFooter />
      </div>

    </div>
  )
}
