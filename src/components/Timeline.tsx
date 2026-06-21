import { motion } from 'framer-motion'
import { Check, User, Shield, ArrowRight } from 'lucide-react'
import type { HandoverEvent } from '@/types'

const typeConfig: Record<HandoverEvent['type'], { color: string; bg: string; icon: React.ReactNode }> = {
  '核对': { color: 'text-sky-600', bg: 'bg-sky-100', icon: <Check size={12} /> },
  '解释': { color: 'text-amber-600', bg: 'bg-amber-100', icon: <User size={12} /> },
  '确认': { color: 'text-purple-600', bg: 'bg-purple-100', icon: <Shield size={12} /> },
  '放行': { color: 'text-emerald-600', bg: 'bg-emerald-100', icon: <ArrowRight size={12} /> },
}

const roleColors: Record<string, string> = {
  '护士': 'bg-sky-500',
  '医生': 'bg-purple-500',
  '咨询师': 'bg-amber-500',
}

interface Props {
  events: HandoverEvent[]
}

export default function Timeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <ArrowRight size={20} className="text-slate-300" />
        </div>
        <p className="text-sm text-slate-400">暂无交接记录</p>
        <p className="text-xs text-slate-300 mt-1">完成签署核对后将自动生成时间线</p>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="absolute left-[19px] top-4 bottom-4 w-px bg-slate-200" />
      <div className="space-y-0">
        {events.map((event, index) => {
          const config = typeConfig[event.type]
          const isLast = index === events.length - 1
          return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-start gap-4 pb-6 relative"
            >
              <div className="relative z-10">
                <div className={`w-[38px] h-[38px] rounded-full ${config.bg} flex items-center justify-center ${config.color}`}>
                  {config.icon}
                </div>
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold ${config.color}`}>{event.type}</span>
                  <span className="text-[11px] text-slate-400">{event.timestamp}</span>
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`w-5 h-5 rounded-full ${roleColors[event.operatorRole] || 'bg-slate-400'} flex items-center justify-center text-white text-[9px] font-semibold`}>
                    {event.operatorName.charAt(event.operatorName.length - 1)}
                  </span>
                  <span className="text-xs font-medium text-slate-700">{event.operatorName}</span>
                  <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{event.operatorRole}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{event.detail}</p>
              </div>
            </motion.div>
          )
        })}
        {events.some((e) => e.type === '放行') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 pl-[2px]"
          >
            <div className="w-[34px] h-[34px] rounded-full bg-emerald-500 flex items-center justify-center">
              <Check size={16} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-emerald-600">交接完成</span>
          </motion.div>
        )}
      </div>
    </div>
  )
}
