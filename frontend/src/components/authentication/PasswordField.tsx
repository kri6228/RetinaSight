import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onFocus?: () => void
  onBlur?: () => void
  error?: string
  placeholder?: string
  autocomplete?: string
  name?: string
}

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  onFocus,
  onBlur,
  error,
  placeholder = 'Create a secure password',
  autocomplete = 'new-password',
  name = 'password'
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="flex flex-col text-left space-y-1.5 w-full">
      <label htmlFor={id} className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
        {label}
      </label>
      
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
          <Lock className="w-4 h-4" />
        </span>
        
        <input
          type={showPassword ? 'text' : 'password'}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autocomplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full h-11 pl-9 pr-10 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all ${
            error
              ? 'border-critical focus:border-critical focus:ring-critical bg-critical/5'
              : 'border-clinicalBorder'
          }`}
        />
        
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-secondaryText/50 hover:text-primaryNavy p-1.5 rounded transition-colors"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      </div>

      {error && (
        <span id={`${id}-error`} className="text-[10px] text-critical font-semibold pl-0.5 animate-in fade-in duration-150">
          {error}
        </span>
      )}
    </div>
  )
}
