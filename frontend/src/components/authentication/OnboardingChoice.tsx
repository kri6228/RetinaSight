import { Building2, Mail, ArrowRight } from 'lucide-react'

interface OnboardingChoiceProps {
  onSelect: (choice: 'org' | 'invite') => void
}

export default function OnboardingChoice({ onSelect }: OnboardingChoiceProps) {
  return (
    <div className="w-full space-y-4 text-left animate-in fade-in slide-in-from-bottom-2 duration-200">
      <p className="text-[13px] text-secondaryText text-center mb-6">
        Select how you would like to proceed with setting up your RetinaSight access:
      </p>

      {/* Choice Card: Register Organization */}
      <button
        onClick={() => onSelect('org')}
        className="w-full p-4 border border-clinicalBorder hover:border-mutedTeal bg-white hover:bg-lightClinicalBlue/30 rounded-lg text-left flex items-start gap-4 transition-all duration-150 group"
      >
        <div className="w-10 h-10 rounded-lg bg-lightClinicalBlue flex items-center justify-center shrink-0 border border-clinicalBorder group-hover:bg-paleBlue transition-colors">
          <Building2 className="w-5 h-5 text-primaryNavy" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-primaryNavy">
              Register a Hospital or Clinic
            </h3>
            <ArrowRight className="w-4 h-4 text-secondaryText/40 group-hover:text-mutedTeal group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="text-[12px] text-secondaryText leading-relaxed">
            Create a new workspace for your organization. This option is for hospital directors or administrators.
          </p>
        </div>
      </button>

      {/* Choice Card: Accept Invitation */}
      <button
        onClick={() => onSelect('invite')}
        className="w-full p-4 border border-clinicalBorder hover:border-mutedTeal bg-white hover:bg-lightClinicalBlue/30 rounded-lg text-left flex items-start gap-4 transition-all duration-150 group"
      >
        <div className="w-10 h-10 rounded-lg bg-lightClinicalBlue flex items-center justify-center shrink-0 border border-clinicalBorder group-hover:bg-paleBlue transition-colors">
          <Mail className="w-5 h-5 text-primaryNavy" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-primaryNavy">
              I Have an Invitation
            </h3>
            <ArrowRight className="w-4 h-4 text-secondaryText/40 group-hover:text-mutedTeal group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="text-[12px] text-secondaryText leading-relaxed">
            Join an existing hospital or clinic workspace. Enter the invitation token provided by your administrator.
          </p>
        </div>
      </button>
    </div>
  )
}
