import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import PasswordField from './PasswordField'
import { api } from '../../lib/api'

export default function LoginForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  // Error states
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({})
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({})

  // Form submission / UI statuses
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [recoveryMessage, setRecoveryMessage] = useState('')

  // Client-side validations
  const validate = (field?: 'email' | 'password') => {
    const newErrors: { email?: string; password?: string } = {}
    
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
    }

    if (field) {
      setErrors((prev) => ({ ...prev, [field]: newErrors[field] }))
    } else {
      setErrors(newErrors)
    }

    return Object.keys(newErrors).length === 0
  }

  const handleBlur = (field: 'email' | 'password') => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    validate(field)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Touch all fields to trigger validation display
    setTouched({ email: true, password: true })
    const isValid = validate()
    
    if (!isValid) return

    setLoading(true)
    setSuccessMessage('')
    setRecoveryMessage('')
    setErrors((prev) => ({ ...prev, general: '' }))

    try {
      const result = await api.login(email, password)
      if (result.success) {
        setSuccessMessage(result.message || 'Login verified. Accessing diagnostic portal...')
        setTimeout(() => {
          navigate('/dashboard')
        }, 800)
      } else {
        setErrors((prev) => ({ ...prev, general: result.message || 'Authentication failed.' }))
      }
    } catch (err: any) {
      setErrors((prev) => ({ ...prev, general: err.message || 'Authentication failed. Please verify your credentials.' }))
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPasswordClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setSuccessMessage('')
    setRecoveryMessage('Password recovery will be available when authentication services are connected.')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left w-full" noValidate>
      
      {/* Alert states */}
      {successMessage && (
        <div className="bg-success/15 border border-success/35 text-success rounded p-3 flex items-start gap-2 text-[12px] leading-relaxed">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {recoveryMessage && (
        <div className="bg-[#EAF3F7] border border-clinicalBorder text-primaryNavy rounded p-3 flex items-start gap-2 text-[12px] leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-medicalBlue" />
          <span>{recoveryMessage}</span>
        </div>
      )}

      {errors.general && (
        <div className="bg-critical/10 border border-critical/30 text-critical rounded p-3 text-[12px] leading-relaxed">
          <span>{errors.general}</span>
        </div>
      )}

      {/* Email input field */}
      <div className="flex flex-col space-y-1.5 w-full">
        <label htmlFor="login-email" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
          Email Address
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
            <Mail className="w-4 h-4" />
          </span>
          <input
            type="email"
            id="login-email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (touched.email) validate('email')
            }}
            onBlur={() => handleBlur('email')}
            placeholder="doctor@hospital.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            className={`w-full h-11 pl-9 pr-4 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all ${
              touched.email && errors.email
                ? 'border-critical focus:border-critical focus:ring-critical bg-critical/5'
                : 'border-clinicalBorder'
            }`}
          />
        </div>
        {touched.email && errors.email && (
          <span id="login-email-error" className="text-[10px] text-critical font-semibold pl-0.5 animate-in fade-in duration-150">
            {errors.email}
          </span>
        )}
      </div>

      {/* Password input field */}
      <PasswordField
        id="login-password"
        label="Password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value)
          if (touched.password) validate('password')
        }}
        onBlur={() => handleBlur('password')}
        error={touched.password ? errors.password : undefined}
        placeholder="Enter your password"
        autocomplete="current-password"
        name="password"
      />

      {/* Bottom Checkbox / Forgot row */}
      <div className="flex items-center justify-between text-[12.5px]">
        <label className="flex items-center gap-2 text-secondaryText font-semibold select-none cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 border border-clinicalBorder rounded text-[#238B8E] focus:ring-[#238B8E] accent-[#238B8E]"
          />
          <span>Remember me</span>
        </label>
        
        <button
          type="button"
          onClick={handleForgotPasswordClick}
          className="text-medicalBlue hover:text-primaryNavy hover:underline font-bold transition-all"
        >
          Forgot password?
        </button>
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
            <span>Verifying...</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>



    </form>
  )
}
