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



    </form>
  )
}
