import { useState, useEffect, useMemo } from 'react'
import { Search, Clock, Users, Bell, AlertTriangle } from 'lucide-react'
import { useStore } from '@/store/useStore'
import CustomerCard from '@/components/CustomerCard'
import type { CustomerStatus } from '@/types'

const filterOptions: (CustomerStatus | '全部')[] = ['全部', '待签', '已签', '需补充', '暂缓']

// 把 "HH:MM" 转为分钟数
const parseHM = (s: string): number => {
  const [h, m] = s.split(':').map((v) => parseInt(v, 10))
  return h * 60 + m
}

export default function TodayQueue() {
  const { customers, statusFilter, setStatusFilter, setTimeoutAlert, dismissTimeoutAlert, selectCustomer } = useStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [tick, setTick] = useState(0)
  const [notifiedIds, setNotifiedIds] = useState<Set<string>>(new Set())
  const [useDemoNow, setUseDemoNow] = useState<number | null>(null)

  // 每秒触发一次检测；也可以手动设置模拟时间
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  // 实际"当前分钟数"：useDemoNow 用于演示 8:45 等时间
  const nowMinutes = useMemo(() => {
    if (useDemoNow != null) return useDemoNow
    const d = new Date()
    return d.getHours() * 60 + d.getMinutes()
    // 依赖 tick 来每秒刷新显示
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, useDemoNow])

  // 临近开台 = 距离预约 <= 30 分钟 且 未签署/需补充/暂缓但需提醒 的顾客
  const approaching = useMemo(() => {
    const WINDOW = 30
    return customers.filter((c) => {
      if (c.status === '已签') return false
      const delta = parseHM(c.appointmentTime) - nowMinutes
      return delta <= WINDOW && delta >= -120 // 已到时间但还未签（最多超2小时）
    })
  }, [customers, nowMinutes])

  // 只弹一次；当有新临近顾客加入时才继续弹
  useEffect(() => {
    if (approaching.length === 0) return
    const newIds = approaching.filter((c) => !notifiedIds.has(c.id)).map((c) => c.id)
    if (newIds.length === 0) return
    setNotifiedIds((prev) => {
      const next = new Set(prev)
      newIds.forEach((id) => next.add(id))
      return next
    })
    setTimeoutAlert(newIds)
  }, [approaching, notifiedIds, setTimeoutAlert])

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

  const fmtNow = `${String(Math.floor(nowMinutes / 60)).padStart(2, '0')}:${String(nowMinutes % 60).padStart(2, '0')}`

  const demoTimes: { label: string; mins: number }[] = [
    { label: '8:45', mins: 8 * 60 + 45 },
    { label: '9:00', mins: 9 * 60 },
    { label: '9:15', mins: 9 * 60 + 15 },
    { label: '9:45', mins: 9 * 60 + 45 },
    { label: '10:30', mins: 10 * 60 + 30 },
  ]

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
              <span className="text-slate-300">|</span>
              <span className="font-semibold text-slate-700">{fmtNow}</span>
            </div>
            {approaching.length > 0 && (
              <button
                onClick={() => setTimeoutAlert(approaching.map((c) => c.id))}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors text-[11px] font-medium border border-amber-200"
                title="显示临近开台提醒"
              >
                <Bell size={12} />
                临近 {approaching.length}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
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

          <div className="ml-auto flex items-center gap-2">
            <span className="text-[11px] text-slate-400">模拟时间（演示临近提醒）：</span>
            <div className="flex items-center gap-1">
              {demoTimes.map((d) => (
                <button
                  key={d.label}
                  onClick={() => {
                    setUseDemoNow(d.mins)
                    setNotifiedIds(new Set())
                    dismissTimeoutAlert()
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-all ${
                    useDemoNow === d.mins
                      ? 'bg-sky-500 text-white'
                      : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {d.label}
                </button>
              ))}
              {useDemoNow != null && (
                <button
                  onClick={() => {
                    setUseDemoNow(null)
                    dismissTimeoutAlert()
                  }}
                  className="px-2 py-1 rounded text-[11px] font-medium bg-slate-50 border border-slate-200 text-slate-400 hover:bg-slate-100"
                >
                  实时
                </button>
              )}
            </div>
          </div>
        </div>

        {approaching.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 flex items-start gap-2">
            <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
            <div className="text-[11px] text-amber-700 leading-relaxed">
              <span className="font-medium">临近开台顾客：</span>
              {approaching.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => selectCustomer(c.id)}
                  className="ml-1 text-amber-800 underline underline-offset-2 hover:text-amber-900"
                >
                  {c.name}({c.appointmentTime})
                </button>
              ))}
              ，即将临近或已超过预约时间，请优先处理
            </div>
          </div>
        )}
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
