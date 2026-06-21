import { motion } from 'framer-motion'
import {
  ListOrdered,
  ClipboardCheck,
  FileText,
  Stethoscope,
  ArrowRightLeft,
  Activity,
} from 'lucide-react'
import type { NavTab } from '@/types'
import { useStore } from '@/store/useStore'

const navItems: { tab: NavTab; label: string; icon: React.ReactNode }[] = [
  { tab: 'queue', label: '今日手术队列', icon: <ListOrdered size={20} /> },
  { tab: 'checklist', label: '签署核对', icon: <ClipboardCheck size={20} /> },
  { tab: 'documents', label: '术前资料', icon: <FileText size={20} /> },
  { tab: 'doctor-confirm', label: '医生确认', icon: <Stethoscope size={20} /> },
  { tab: 'handover', label: '交接记录', icon: <ArrowRightLeft size={20} /> },
]

export default function Sidebar() {
  const { activeTab, setActiveTab, selectCustomer, customers } = useStore()

  const pendingCount = customers.filter((c) => c.status === '待签').length
  const supplementCount = customers.filter((c) => c.status === '需补充').length

  const handleClick = (tab: NavTab) => {
    setActiveTab(tab)
    if (tab === 'queue') {
      selectCustomer(null)
    }
  }

  return (
    <aside className="w-[220px] min-h-screen bg-white border-r border-slate-200 flex flex-col shrink-0">
      <div className="px-5 py-6 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center">
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-800 leading-tight">护士站工作台</h1>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5">术前签署核对系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-3 px-3">
        {navItems.map((item) => {
          const isActive = activeTab === item.tab
          return (
            <button
              key={item.tab}
              onClick={() => handleClick(item.tab)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 relative mb-0.5 ${
                isActive
                  ? 'bg-sky-50 text-sky-600'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-sky-500 rounded-r-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <span className={isActive ? 'text-sky-500' : 'text-slate-400'}>{item.icon}</span>
              <span>{item.label}</span>
              {item.tab === 'queue' && pendingCount > 0 && (
                <span className="ml-auto bg-amber-100 text-amber-700 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                  {pendingCount}
                </span>
              )}
              {item.tab === 'checklist' && supplementCount > 0 && (
                <span className="ml-auto bg-red-100 text-red-600 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                  {supplementCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 text-xs font-semibold">
            护士
          </div>
          <div>
            <p className="text-xs font-medium text-slate-700">护士小刘</p>
            <p className="text-[10px] text-slate-400">当班护士</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
