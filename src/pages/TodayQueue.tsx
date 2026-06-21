import { useState, useEffect } from 'react'
import { Search, Clock, Users } from 'lucide-react'
import { useStore } from '@/store/useStore'
import CustomerCard from '@/components/CustomerCard'
import type { CustomerStatus } from '@/types'

const filterOptions: (CustomerStatus | '全部')[] = ['全部', '待签', '已签', '需补充', '暂缓']

export default function TodayQueue() {
  const { customers, statusFilter, setStatusFilter, setTimeoutAlert } = useStore()
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      const pendingCustomers = customers.filter((c) => c.status === '待签')
      if (pendingCustomers.length > 0) {
        setTimeoutAlert(pendingCustomers.slice(0, 2).map((c) => c.id))
      }
    }, 5000)
    return () => clearTimeout(timer)
  }, [customers, setTimeoutAlert])

  const filtered = customers
    .filter((c) => (statusFilter === '全部' ? true : c.status === statusFilter))
    .filter((c) => !searchTerm || c.name.includes(searchTerm) || c.projectName.includes(searchTerm))
    .sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime))

  const statusCounts = {
    '全部': customers.length,
    '待签': customers.filter((c) => c.status === '待签').length,
    '已签': customers.filter((c) => c.status === '已签').length,
    '需补充': customers.filter((c) => c.status === '需补充').length,
    '暂缓': customers.filter((c) => c.status === '暂缓').length,
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-5 border-b border-slate-100 bg-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">今日手术队列</h2>
            <p className="text-xs text-slate-400 mt-0.5">共 {customers.length} 位顾客预约今日操作</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock size={14} className="text-slate-400" />
              <span>{new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索顾客姓名或项目"
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 transition-all"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-50 rounded-lg p-1">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setStatusFilter(opt)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  statusFilter === opt
                    ? 'bg-white text-sky-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {opt}
                <span className="ml-1 text-[10px] opacity-60">{statusCounts[opt]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">没有匹配的顾客</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filtered.map((customer) => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
