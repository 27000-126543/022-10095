import { motion } from 'framer-motion'
import { Clock, AlertTriangle, ChevronRight } from 'lucide-react'
import type { Customer } from '@/types'
import { useStore } from '@/store/useStore'
import StatusBadge from './StatusBadge'

interface Props {
  customer: Customer
}

export default function CustomerCard({ customer }: Props) {
  const { selectCustomer, setActiveTab, checklistItems } = useStore()
  const items = checklistItems.filter((i) => i.id.startsWith(customer.id))
  const checkedCount = items.filter((i) => i.status === '已核对').length
  const anomalyCount = items.filter((i) => i.status === '异常').length

  const handleClick = () => {
    selectCustomer(customer.id)
    setActiveTab('checklist')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      onClick={handleClick}
      className="bg-white rounded-xl border border-slate-200 p-4 cursor-pointer hover:border-sky-300 hover:shadow-md hover:shadow-sky-50 transition-all duration-200 group"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-100 to-sky-200 flex items-center justify-center text-sky-600 text-sm font-semibold shrink-0">
          {customer.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-800">{customer.name}</span>
              <span className="text-[11px] text-slate-400">{customer.gender} · {customer.age}岁</span>
            </div>
            <StatusBadge status={customer.status} size="sm" />
          </div>
          <p className="text-xs text-slate-500 mt-1 truncate">{customer.projectName}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="flex items-center gap-1 text-[11px] text-slate-400">
              <Clock size={12} />
              {customer.appointmentTime}
            </span>
            <span className="text-[11px] text-slate-400">
              核对 {checkedCount}/{items.length}
            </span>
            {anomalyCount > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-red-500">
                <AlertTriangle size={11} />
                异常 {anomalyCount}
              </span>
            )}
            {customer.isSensitive && (
              <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-medium">
                敏感项目
              </span>
            )}
          </div>
        </div>
        <ChevronRight size={16} className="text-slate-300 group-hover:text-sky-400 transition-colors mt-2 shrink-0" />
      </div>
    </motion.div>
  )
}
