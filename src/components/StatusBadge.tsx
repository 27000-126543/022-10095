import type { CustomerStatus } from '@/types'

const statusConfig: Record<CustomerStatus, { bg: string; text: string; dot: string }> = {
  '已签': { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  '待签': { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  '需补充': { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  '暂缓': { bg: 'bg-slate-100', text: 'text-slate-500', dot: 'bg-slate-400' },
}

interface Props {
  status: CustomerStatus
  size?: 'sm' | 'md'
}

export default function StatusBadge({ status, size = 'md' }: Props) {
  const config = statusConfig[status]
  const sizeClasses = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${config.bg} ${config.text} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  )
}
