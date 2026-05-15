type StatusBadgeProps = {
  label: string
  tone: 'host' | 'standalone'
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span
      className={`status-badge ${tone === 'host' ? 'status-badge--host' : 'status-badge--standalone'}`}
    >
      {label}
    </span>
  )
}
