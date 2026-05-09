import type { ReactNode } from 'react'

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
}) {
  return (
    <div className="bg-white border border-brand-peach rounded-lg p-5">
      <div className="flex items-center justify-between mb-2 text-sm text-brand-dark/70">
        <span>{label}</span>
        {icon}
      </div>
      <p className="text-2xl font-semibold text-brand-dark">{value}</p>
      {hint && <p className="text-xs text-brand-dark/60 mt-1">{hint}</p>}
    </div>
  )
}
