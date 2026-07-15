import LoginForm from './LoginForm'
import SignupForm from './SignupForm'

interface AuthPanelProps {
  mode: 'login' | 'signup'
  onModeChange: (newMode: 'login' | 'signup') => void
}

export default function AuthPanel({ mode, onModeChange }: AuthPanelProps) {
  return (
    <div className="w-full max-w-[420px] flex flex-col items-center justify-center text-center">
      {/* Access label */}
      <span className="text-[10px] font-bold text-[#238B8E] tracking-widest uppercase block mb-1">
        Retinasight Access
      </span>
      
      {/* Dynamic title headings */}
      <h2 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
        {mode === 'login' ? 'Welcome back' : 'Create your account'}
      </h2>
      <p className="text-[12.5px] text-secondaryText mb-5 mt-1 leading-normal">
        {mode === 'login'
          ? 'Sign in to access your RetinaSight workspace.'
          : 'Set up your RetinaSight account to get started.'}
      </p>

      {/* Segmented Switcher Tab Controller */}
      <div className="w-full bg-[#f1f5f9] p-1 rounded border border-clinicalBorder flex mb-5">
        <button
          onClick={() => onModeChange('login')}
          className={`flex-1 py-1.5 rounded text-[13px] font-bold transition-all focus-visible:outline-none ${
            mode === 'login'
              ? 'bg-[#163A5F] text-white shadow-sm'
              : 'text-secondaryText hover:text-primaryNavy'
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => onModeChange('signup')}
          className={`flex-1 py-1.5 rounded text-[13px] font-bold transition-all focus-visible:outline-none ${
            mode === 'signup'
              ? 'bg-[#163A5F] text-white shadow-sm'
              : 'text-secondaryText hover:text-primaryNavy'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Dynamic forms area */}
      <div className="w-full relative overflow-hidden transition-all duration-150">
        <div key={mode} className="animate-in fade-in duration-150">
          {mode === 'login' ? <LoginForm /> : <SignupForm />}
        </div>
      </div>
    </div>
  )
}
