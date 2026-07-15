import {
  Brain,
  ListFilter,
  Eye,
  History,
  FileSpreadsheet,
  UserCheck
} from 'lucide-react'

export default function TrustStrip() {
  const capabilities = [
    {
      icon: <Brain className="w-4.5 h-4.5 text-softCyan shrink-0" />,
      label: 'AI-Assisted Screening'
    },
    {
      icon: <ListFilter className="w-4.5 h-4.5 text-softCyan shrink-0" />,
      label: '5-Level DR Classification'
    },
    {
      icon: <Eye className="w-4.5 h-4.5 text-softCyan shrink-0" />,
      label: 'Grad-CAM Explainability'
    },
    {
      icon: <History className="w-4.5 h-4.5 text-softCyan shrink-0" />,
      label: 'Patient Screening History'
    },
    {
      icon: <FileSpreadsheet className="w-4.5 h-4.5 text-softCyan shrink-0" />,
      label: 'Clinical PDF Reports'
    },
    {
      icon: <UserCheck className="w-4.5 h-4.5 text-softCyan shrink-0" />,
      label: 'Role-Based Access Control'
    }
  ]

  return (
    <section className="bg-deepNavy border-y border-clinicalBorder/20 py-5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between gap-6 overflow-x-auto scrollbar-none md:justify-center md:flex-wrap">
          {capabilities.map((cap, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 shrink-0 py-1"
            >
              {cap.icon}
              <span className="text-[13px] font-medium tracking-wide text-warmWhite">
                {cap.label}
              </span>
              {idx < capabilities.length - 1 && (
                <div className="hidden lg:block w-px h-4 bg-warmWhite/20 ml-8" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
