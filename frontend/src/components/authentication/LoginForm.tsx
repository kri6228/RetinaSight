import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import PasswordField from './PasswordField'

export default function LoginForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  // Error states
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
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

    // Simulate API network latency
    setTimeout(() => {
      setLoading(false)
      setSuccessMessage('Login verified. Accessing diagnostic portal...')
      
      // Save credentials for the dashboard session simulator
      localStorage.setItem('retinasight_role', 'HOSPITAL_ADMIN')
      localStorage.setItem('retinasight_name', 'Dr. Sarah Jenkins')
      
      setTimeout(() => {
        navigate('/dashboard')
      }, 800)
    }, 1200)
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
