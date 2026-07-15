import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Loader2, CheckCircle2 } from 'lucide-react'
import PasswordField from './PasswordField'

export default function SignupForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)

  // Focus tracking for password strength checklist
  const [passwordFocused, setPasswordFocused] = useState(false)

  // Validation / status states
  const [errors, setErrors] = useState<{
    name?: string
    email?: string
    password?: string
    confirmPassword?: string
    agreeTerms?: string
  }>({})
  const [touched, setTouched] = useState<{
    name?: boolean
    email?: boolean
    password?: boolean
    confirmPassword?: boolean
    agreeTerms?: boolean
  }>({})

  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Password rules checks
  const ruleLength = password.length >= 8
  const ruleUpper = /[A-Z]/.test(password)
  const ruleLower = /[a-z]/.test(password)
  const ruleNumber = /[0-9]/.test(password)

  // Unified validation
  const validate = (field?: 'name' | 'email' | 'password' | 'confirmPassword' | 'agreeTerms') => {
    const newErrors: typeof errors = {}

    // Name Check
    if (!name) {
      newErrors.name = 'Full name is required.'
    } else if (name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters.'
    }

    // Email Check
    if (!email) {
      newErrors.email = 'Email address is required.'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        newErrors.email = 'Please specify a valid clinical email address.'
      }
    }

    // Password Check
    if (!password) {
      newErrors.password = 'Password is required.'
    } else if (!ruleLength || !ruleUpper || !ruleLower || !ruleNumber) {
      newErrors.password = 'Password does not meet all safety strength criteria.'
    }

    // Confirm Password Check
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.'
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match.'
    }

    // Terms agreement Check
    if (!agreeTerms) {
      newErrors.agreeTerms = 'You must accept the Terms of Service to proceed.'
    }

    if (field) {
      setErrors((prev) => ({ ...prev, [field]: newErrors[field] }))
    } else {
      setErrors(newErrors)
    }

    return Object.keys(newErrors).length === 0
  }

  const handleBlur = (field: 'name' | 'email' | 'password' | 'confirmPassword' | 'agreeTerms') => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    if (field === 'password') setPasswordFocused(false)
    validate(field)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Mark all as touched to trigger validation display
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
      agreeTerms: true
    })

    const isValid = validate()
    if (!isValid) return

    setLoading(true)
    setSuccessMessage('')

    // Simulate API network latency
    setTimeout(() => {
      setLoading(false)
      setSuccessMessage('Account registered successfully! Accessing portal workspace...')
      
      // Save credentials for the dashboard session simulator
      localStorage.setItem('retinasight_role', 'HOSPITAL_ADMIN')
      localStorage.setItem('retinasight_name', name.trim() || 'Dr. Alex Morgan')
      
      setTimeout(() => {
        navigate('/dashboard')
      }, 800)
    }, 1500)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-left w-full" noValidate>
      
      {/* Alert states */}
      {successMessage && (
        <div className="bg-success/15 border border-success/35 text-success rounded p-3 flex items-start gap-2 text-[12px] leading-relaxed">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Full Name field */}
      <div className="flex flex-col space-y-1.5 w-full">
        <label htmlFor="signup-name" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
          Full Name
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
            <User className="w-4 h-4" />
          </span>
          <input
            type="text"
            id="signup-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (touched.name) validate('name')
            }}
            onBlur={() => handleBlur('name')}
            placeholder="Dr. Alex Morgan"
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'signup-name-error' : undefined}
            className={`w-full h-11 pl-9 pr-4 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all ${
              touched.name && errors.name
                ? 'border-critical focus:border-critical focus:ring-critical bg-critical/5'
                : 'border-clinicalBorder'
            }`}
          />
        </div>
        {touched.name && errors.name && (
          <span id="signup-name-error" className="text-[10px] text-critical font-semibold pl-0.5 animate-in fade-in duration-150">
            {errors.name}
          </span>
        )}
      </div>

      {/* Email field */}
      <div className="flex flex-col space-y-1.5 w-full">
        <label htmlFor="signup-email" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
          Email Address
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
            <Mail className="w-4 h-4" />
          </span>
          <input
            type="email"
            id="signup-email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (touched.email) validate('email')
            }}
            onBlur={() => handleBlur('email')}
            placeholder="doctor@hospital.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            className={`w-full h-11 pl-9 pr-4 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all ${
              touched.email && errors.email
                ? 'border-critical focus:border-critical focus:ring-critical bg-critical/5'
                : 'border-clinicalBorder'
            }`}
          />
        </div>
        <span className="text-[9.5px] text-secondaryText/70 pl-0.5 block leading-normal">
          Use the email address you want associated with your RetinaSight account.
        </span>
        {touched.email && errors.email && (
          <span id="signup-email-error" className="text-[10px] text-critical font-semibold pl-0.5 animate-in fade-in duration-150">
            {errors.email}
          </span>
        )}
      </div>

      {/* Password field */}
      <div>
        <PasswordField
          id="signup-password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (touched.password) validate('password')
          }}
          onFocus={() => setPasswordFocused(true)}
          onBlur={() => handleBlur('password')}
          error={touched.password ? errors.password : undefined}
          placeholder="Create a secure password"
          autocomplete="new-password"
          name="password"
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

      {/* Confirm Password field */}
      <PasswordField
        id="signup-confirm-password"
        label="Confirm Password"
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value)
          if (touched.confirmPassword) validate('confirmPassword')
        }}
        onBlur={() => handleBlur('confirmPassword')}
        error={touched.confirmPassword ? errors.confirmPassword : undefined}
        placeholder="Confirm your password"
        autocomplete="new-password"
        name="confirmPassword"
      />

      {/* Terms checkbox */}
      <div className="flex flex-col space-y-1">
        <label className="flex items-start gap-2 text-[12px] text-secondaryText font-semibold select-none cursor-pointer leading-normal">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => {
              setAgreeTerms(e.target.checked)
              if (touched.agreeTerms) validate('agreeTerms')
            }}
            onBlur={() => handleBlur('agreeTerms')}
            className="w-4 h-4 border border-clinicalBorder rounded text-[#238B8E] focus:ring-[#238B8E] accent-[#238B8E] shrink-0 mt-0.5"
          />
          <span>
            I agree to the <a href="#" className="text-medicalBlue hover:underline font-bold">Terms of Service</a> and <a href="#" className="text-medicalBlue hover:underline font-bold">Privacy Policy</a>.
          </span>
        </label>
        {touched.agreeTerms && errors.agreeTerms && (
          <span className="text-[10px] text-critical font-semibold pl-0.5 animate-in fade-in duration-150">
            {errors.agreeTerms}
          </span>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 bg-[#238B8E] hover:bg-primaryNavy text-white font-bold rounded shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-[13px]"
      >
        {loading ? (
          <>
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
            <span>Registering...</span>
          </>
        ) : (
          <span>Create Account</span>
        )}
      </button>

      {/* or continue with divider */}
      <div className="relative flex py-2 items-center">
        <div className="flex-grow border-t border-clinicalBorder/60"></div>
        <span className="flex-shrink mx-4 text-secondaryText/60 text-[10px] font-medium font-mono uppercase">or continue with</span>
        <div className="flex-grow border-t border-clinicalBorder/60"></div>
      </div>

      {/* Social login grid */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          className="flex items-center justify-center h-11 border border-clinicalBorder hover:bg-[#EAF3F7] bg-white text-secondaryText hover:text-primaryNavy rounded text-[13px] font-semibold transition-all"
        >
          <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </svg>
          Google
        </button>
        <button
          type="button"
          className="flex items-center justify-center h-11 border border-clinicalBorder hover:bg-[#EAF3F7] bg-white text-secondaryText hover:text-primaryNavy rounded text-[13px] font-semibold transition-all"
        >
          <svg className="w-3.5 h-3.5 mr-2" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg">
            <path fill="#f35325" d="M0 0h11v11H0z" />
            <path fill="#81bc06" d="M12 0h11v11H12z" />
            <path fill="#05a6f0" d="M0 12h11v11H0z" />
            <path fill="#ffba08" d="M12 12h11v11H12z" />
          </svg>
          Microsoft
        </button>
      </div>

    </form>
  )
}
