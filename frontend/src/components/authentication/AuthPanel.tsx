import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Key, ArrowRight, ArrowLeft } from 'lucide-react'
import LoginForm from './LoginForm'
import OnboardingChoice from './OnboardingChoice'
import OrgSignupForm from './OrgSignupForm'

interface AuthPanelProps {
  mode: 'login' | 'signup'
  onModeChange: (newMode: 'login' | 'signup') => void
}

export default function AuthPanel({ mode, onModeChange }: AuthPanelProps) {
  const navigate = useNavigate()
  const [choice, setChoice] = useState<'org' | 'invite' | undefined>(undefined)
  const [inviteToken, setInviteToken] = useState('')
  const [inviteError, setInviteError] = useState('')

  // Reset selection when switching tabs
  useEffect(() => {
    setChoice(undefined)
    setInviteToken('')
    setInviteError('')
  }, [mode])

  const handleVerifyInvite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteToken.trim()) {
      setInviteError('Please enter a valid invitation code.')
      return
    }
    navigate(`/accept-invite/${encodeURIComponent(inviteToken.trim())}`)
  }

  // Helper title strings
  let title = 'Welcome back'
  let subtitle = 'Sign in to access your RetinaSight workspace.'

  if (mode === 'signup') {
    if (choice === 'org') {
      title = 'Register Organization'
      subtitle = 'Set up your hospital or clinic workspace.'
    } else if (choice === 'invite') {
      title = 'I Have an Invitation'
      subtitle = 'Verify your invitation to join an existing team.'
    } else {
      title = 'Get Started'
      subtitle = 'Set up your RetinaSight account to get started.'
    }
  }

  return (
    <div className="w-full max-w-[420px] flex flex-col items-center justify-center text-center">
      {/* Access label */}
      <span className="text-[10px] font-bold text-mutedTeal tracking-widest uppercase block mb-1">
        Retinasight Access
      </span>
      
      {/* Dynamic title headings */}
      <h2 className="text-2xl font-extrabold text-deepNavy tracking-tight transition-all">
        {title}
      </h2>
      <p className="text-[12.5px] text-secondaryText mb-5 mt-1 leading-normal transition-all">
        {subtitle}
      </p>

      {/* Segmented Switcher Tab Controller (Hidden during active multi-step flows to avoid accidental exit) */}
      {!choice && (
        <div className="w-full bg-[#f1f5f9] p-1 rounded border border-clinicalBorder flex mb-5 select-none">
          <button
            onClick={() => onModeChange('login')}
            className={`flex-1 py-1.5 rounded text-[13px] font-bold transition-all focus-visible:outline-none ${
              mode === 'login'
                ? 'bg-primaryNavy text-white shadow-sm'
                : 'text-secondaryText hover:text-primaryNavy'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => onModeChange('signup')}
            className={`flex-1 py-1.5 rounded text-[13px] font-bold transition-all focus-visible:outline-none ${
              mode === 'signup'
                ? 'bg-primaryNavy text-white shadow-sm'
                : 'text-secondaryText hover:text-primaryNavy'
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      {/* Dynamic forms area */}
      <div className="w-full relative overflow-hidden transition-all duration-150">
        <div key={`${mode}-${choice}`} className="animate-in fade-in duration-150 w-full">
          {mode === 'login' ? (
            <LoginForm />
          ) : !choice ? (
            <OnboardingChoice onSelect={setChoice} />
          ) : choice === 'org' ? (
            <OrgSignupForm onBack={() => setChoice(undefined)} />
          ) : (
            /* Invite Code Entry Form */
            <form onSubmit={handleVerifyInvite} className="space-y-4 text-left w-full">
              <div className="flex flex-col space-y-1.5 w-full">
                <label htmlFor="invite-code" className="text-[11px] font-bold text-primaryNavy uppercase tracking-wide">
                  Invitation Code / Token
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="invite-code"
                    value={inviteToken}
                    onChange={(e) => {
                      setInviteToken(e.target.value)
                      setInviteError('')
                    }}
                    placeholder="Enter your invitation token"
                    className={`w-full h-11 pl-9 pr-4 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                      inviteError ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                    }`}
                  />
                </div>
                {inviteError && (
                  <span className="text-[10px] text-critical font-semibold pl-0.5">
                    {inviteError}
                  </span>
                )}
                <span className="text-[10.5px] text-secondaryText/70 pl-0.5 block leading-normal italic">
                  Tip: Copy and paste the long code from the invitation link sent to you by your administrator.
                </span>
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-mutedTeal hover:bg-primaryNavy text-white font-bold rounded shadow-sm flex items-center justify-center gap-2 transition-all text-[13px]"
              >
                <span>Verify Invitation</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setChoice(undefined)}
                className="w-full h-10 border border-clinicalBorder hover:bg-lightClinicalBlue text-secondaryText hover:text-primaryNavy rounded text-[13px] font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Choices
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
