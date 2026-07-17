import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Mail, User, ShieldAlert, ArrowLeft, Loader2, CheckCircle2, ArrowRight } from 'lucide-react'
import AuthVisual from '../components/authentication/AuthVisual'
import AuthFooter from '../components/authentication/AuthFooter'
import PasswordField from '../components/authentication/PasswordField'
import { api, InvitationData } from '../lib/api'
import logo from '../assets/logo.png'

export default function AcceptInvitePage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()

  // Onboarding invite state
  const [loadingInvite, setLoadingInvite] = useState(true)
  const [inviteData, setInviteData] = useState<InvitationData | null>(null)
  const [validationError, setValidationError] = useState('')

  // Form states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)

  // Focus and status states
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [submitError, setSubmitError] = useState('')
  
  // Validation / status states
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  // Password rules checks
  const ruleLength = password.length >= 8
  const ruleUpper = /[A-Z]/.test(password)
  const ruleLower = /[a-z]/.test(password)
  const ruleNumber = /[0-9]/.test(password)

  // Fetch invitation data on mount
  useEffect(() => {
    if (!token) {
      setValidationError('No invitation token was provided.')
      setLoadingInvite(false)
      return
    }

    setLoadingInvite(true)
    api.validateInvitation(token)
      .then((res) => {
        if (res.success && res.data) {
          setInviteData(res.data)
        } else {
          setValidationError('This invitation code is invalid or has expired.')
        }
      })
      .catch((err) => {
        setValidationError(err.message || 'Unable to validate invitation code.')
      })
      .finally(() => {
        setLoadingInvite(false)
      })
  }, [token])

  const validateField = (name: string, value: any) => {
    let err = ''
    if (name === 'firstName' && !value) err = 'First name is required.'
    if (name === 'lastName' && !value) err = 'Last name is required.'
    if (name === 'password') {
      if (!value) {
        err = 'Password is required.'
      } else if (!ruleLength || !ruleUpper || !ruleLower || !ruleNumber) {
        err = 'Password does not meet all safety strength criteria.'
      }
    }
    if (name === 'confirmPassword') {
      if (!value) {
        err = 'Please confirm your password.'
      } else if (value !== password) {
        err = 'Passwords do not match.'
      }
    }
    if (name === 'agreeTerms' && !value) {
      err = 'You must accept the Terms of Service to proceed.'
    }

    setErrors((prev) => ({ ...prev, [name]: err }))
    return !err
  }

  const handleBlur = (field: string, value: any) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    validateField(field, value)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Mark all as touched to trigger validation display
    const newTouched = {
      firstName: true,
      lastName: true,
      password: true,
      confirmPassword: true,
      agreeTerms: true
    }
    setTouched(newTouched)

    const f1 = validateField('firstName', firstName)
    const f2 = validateField('lastName', lastName)
    const f3 = validateField('password', password)
    const f4 = validateField('confirmPassword', confirmPassword)
    const f5 = validateField('agreeTerms', agreeTerms)

    if (!f1 || !f2 || !f3 || !f4 || !f5) return

    setLoadingSubmit(true)
    setSubmitError('')
    setSuccessMessage('')

    try {
      const result = await api.acceptInvitation(token!, {
        firstName,
        lastName,
        passwordHash: password,
      })

      if (result.success) {
        setSuccessMessage('Invitation accepted successfully! Entering workspace...')
        setTimeout(() => {
          navigate('/dashboard')
        }, 1200)
      } else {
        setSubmitError(result.message || 'Failed to accept invitation.')
      }
    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoadingSubmit(false)
    }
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
        <div className="flex-1 flex flex-col justify-center items-center w-full py-4 lg:py-2">
          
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
            
            <Link
              to="/"
              className="text-[11px] font-semibold text-secondaryText hover:text-primaryNavy inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              Back
            </Link>
          </div>

          <div className="w-full max-w-[420px] flex flex-col items-center justify-center text-center">
            {/* Access label */}
            <span className="text-[10px] font-bold text-mutedTeal tracking-widest uppercase block mb-1">
              Retinasight Access
            </span>

            {loadingInvite ? (
              <div className="py-12 flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-mutedTeal" />
                <span className="text-[13px] text-secondaryText font-medium">Validating invitation details...</span>
              </div>
            ) : validationError ? (
              /* Invalid Token State */
              <div className="w-full p-6 bg-white border border-clinicalBorder rounded-lg shadow-sm space-y-5 text-center animate-in fade-in duration-200">
                <ShieldAlert className="w-12 h-12 text-[#B75454] mx-auto" />
                
                <div className="space-y-1.5">
                  <h2 className="text-lg font-extrabold text-primaryNavy tracking-tight">
                    Invalid Invitation
                  </h2>
                  <p className="text-[13px] text-secondaryText leading-relaxed">
                    {validationError}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    to="/login"
                    className="w-full h-11 bg-primaryNavy hover:bg-deepNavy text-white font-bold rounded shadow-sm flex items-center justify-center gap-2 transition-all text-[13px]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Login</span>
                  </Link>
                </div>
              </div>
            ) : (
              /* Valid Token Form State */
              <div className="w-full text-left">
                <h2 className="text-2xl font-extrabold text-deepNavy tracking-tight text-center">
                  Accept Invitation
                </h2>
                <p className="text-[12.5px] text-secondaryText mb-5 mt-1 leading-normal text-center">
                  You have been invited to join <strong className="text-primaryNavy">{inviteData?.organizationName}</strong> as a <strong className="text-primaryNavy uppercase">{inviteData?.role}</strong>.
                </p>

                <form onSubmit={handleSubmit} className="space-y-3.5 w-full" noValidate>
                  {successMessage && (
                    <div className="bg-success/15 border border-success/35 text-success rounded p-3 flex items-start gap-2 text-[12px] leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{successMessage}</span>
                    </div>
                  )}

                  {submitError && (
                    <div className="bg-critical/10 border border-critical/30 text-critical text-[12px] p-3 rounded">
                      {submitError}
                    </div>
                  )}

                  {/* Pre-filled Email field (Disabled / Read-only) */}
                  <div className="flex flex-col space-y-1.5 w-full">
                    <label htmlFor="invite-email" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
                      Email Address
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        id="invite-email"
                        value={inviteData?.email || ''}
                        disabled
                        className="w-full h-11 pl-9 pr-4 border border-clinicalBorder rounded bg-[#f1f5f9] text-[13px] text-secondaryText font-medium select-none cursor-not-allowed"
                      />
                    </div>
                    <span className="text-[9.5px] text-secondaryText/60 pl-0.5 block">
                      This email address was pre-defined by your clinic administrator.
                    </span>
                  </div>

                  {/* Name Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* First Name */}
                    <div className="flex flex-col space-y-1.5 w-full">
                      <label htmlFor="invite-first-name" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
                        First Name
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                          <User className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          id="invite-first-name"
                          value={firstName}
                          onChange={(e) => {
                            setFirstName(e.target.value)
                            if (touched.firstName) validateField('firstName', e.target.value)
                          }}
                          onBlur={() => handleBlur('firstName', firstName)}
                          placeholder="Sarah"
                          className={`w-full h-11 pl-9 pr-4 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all ${
                            touched.firstName && errors.firstName ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                          }`}
                        />
                      </div>
                      {touched.firstName && errors.firstName && (
                        <span className="text-[10px] text-critical font-semibold pl-0.5">{errors.firstName}</span>
                      )}
                    </div>

                    {/* Last Name */}
                    <div className="flex flex-col space-y-1.5 w-full">
                      <label htmlFor="invite-last-name" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
                        Last Name
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                          <User className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          id="invite-last-name"
                          value={lastName}
                          onChange={(e) => {
                            setLastName(e.target.value)
                            if (touched.lastName) validateField('lastName', e.target.value)
                          }}
                          onBlur={() => handleBlur('lastName', lastName)}
                          placeholder="Jenkins"
                          className={`w-full h-11 pl-9 pr-4 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all ${
                            touched.lastName && errors.lastName ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                          }`}
                        />
                      </div>
                      {touched.lastName && errors.lastName && (
                        <span className="text-[10px] text-critical font-semibold pl-0.5">{errors.lastName}</span>
                      )}
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <PasswordField
                      id="invite-password"
                      label="Password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (touched.password) validateField('password', e.target.value)
                      }}
                      onFocus={() => setPasswordFocused(true)}
                      onBlur={() => {
                        setPasswordFocused(false)
                        handleBlur('password', password)
                      }}
                      error={touched.password ? errors.password : undefined}
                      placeholder="Create your secure password"
                    />

                    {/* Strength checklist */}
                    {(passwordFocused || password.length > 0) && (
                      <div className="mt-2.5 p-2.5 bg-lightClinicalBlue/45 border border-clinicalBorder rounded space-y-1 text-[10.5px] animate-in slide-in-from-top-1 duration-150">
                        <span className="font-bold text-primaryNavy uppercase tracking-wide block mb-1 text-[9px]">Password Strength</span>
                        
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${ruleLength ? 'bg-success' : 'bg-secondaryText/40'}`} />
                          <span className={ruleLength ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>
                            At least 8 characters
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${ruleUpper ? 'bg-success' : 'bg-secondaryText/40'}`} />
                          <span className={ruleUpper ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>
                            At least one uppercase letter
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${ruleLower ? 'bg-success' : 'bg-secondaryText/40'}`} />
                          <span className={ruleLower ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>
                            At least one lowercase letter
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${ruleNumber ? 'bg-success' : 'bg-secondaryText/40'}`} />
                          <span className={ruleNumber ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>
                            At least one number
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <PasswordField
                    id="invite-confirm-password"
                    label="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      if (touched.confirmPassword) validateField('confirmPassword', e.target.value)
                    }}
                    onBlur={() => handleBlur('confirmPassword', confirmPassword)}
                    error={touched.confirmPassword ? errors.confirmPassword : undefined}
                    placeholder="Confirm your password"
                  />

                  {/* Terms checkbox */}
                  <div className="flex flex-col space-y-1">
                    <label className="flex items-start gap-2 text-[12px] text-secondaryText font-semibold select-none cursor-pointer leading-normal">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => {
                          setAgreeTerms(e.target.checked)
                          if (touched.agreeTerms) validateField('agreeTerms', e.target.checked)
                        }}
                        onBlur={() => handleBlur('agreeTerms', agreeTerms)}
                        className="w-4 h-4 border border-clinicalBorder rounded text-mutedTeal focus:ring-mutedTeal accent-mutedTeal shrink-0 mt-0.5"
                      />
                      <span>
                        I agree to the <a href="#" className="text-medicalBlue hover:underline font-bold">Terms of Service</a> and <a href="#" className="text-medicalBlue hover:underline font-bold">Privacy Policy</a>.
                      </span>
                    </label>
                    {touched.agreeTerms && errors.agreeTerms && (
                      <span className="text-[10px] text-critical font-semibold pl-0.5">
                        {errors.agreeTerms}
                      </span>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loadingSubmit}
                    className="w-full h-11 bg-mutedTeal hover:bg-primaryNavy text-white font-bold rounded shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-[13px]"
                  >
                    {loadingSubmit ? (
                      <>
                        <Loader2 className="w-4.5 h-4.5 animate-spin" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Join Workspace</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Embedded Footer */}
        <AuthFooter />
      </div>

    </div>
  )
}
