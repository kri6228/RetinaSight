interface SeverityBadgeProps {
  severity: 0 | 1 | 2 | 3 | 4
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const configs = [
    { text: 'No DR', className: 'bg-success/10 border-success/35 text-success' },
    { text: 'Mild DR', className: 'bg-[#EAF3F7] border-[#CEDDE3] text-[#2878A5]' },
    { text: 'Moderate DR', className: 'bg-warning/10 border-warning/30 text-[#C58A3B]' },
    { text: 'Severe DR', className: 'bg-critical/10 border-critical/30 text-[#B75454]' },
    { text: 'Proliferative DR', className: 'bg-[#B75454]/20 border-[#B75454]/40 text-[#B75454] font-bold' }
  ]

  const config = configs[severity] || configs[0]

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded border text-[11px] font-semibold leading-none ${config.className}`}>
      {config.text}
    </span>
  )
}

interface CaseStatusBadgeProps {
  status: 'PENDING' | 'REVIEWED' | 'COMPLETED'
}

export function CaseStatusBadge({ status }: CaseStatusBadgeProps) {
  const isReviewed = status === 'REVIEWED' || status === 'COMPLETED'

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded border text-[11px] font-semibold leading-none ${
        isReviewed
          ? 'bg-success/10 border-success/30 text-success'
          : 'bg-[#EAF3F7] border-clinicalBorder text-secondaryText'
      }`}
    >
      {isReviewed ? 'Reviewed' : 'Awaiting Review'}
    </span>
  )
}
