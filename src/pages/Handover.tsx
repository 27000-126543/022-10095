import { useState, useEffect, useRef } from 'react'
import { ArrowRightLeft, Search, Printer, UserCheck } from 'lucide-react'
import { useStore } from '@/store/useStore'
import Timeline from '@/components/Timeline'
import StatusBadge from '@/components/StatusBadge'
import type { Customer, HandoverEvent } from '@/types'

export default function Handover() {
  const { selectedCustomerId, customers, handoverEvents, oralNotes, setActiveTab, selectCustomer, doctorConfirmations } = useStore()
  const [searchTerm, setSearchTerm] = useState('')

  // 进入页面时若无选中，自动选最后放行或最近有事件的顾客
  const pickedRef = useRef(false)
  useEffect(() => {
    if (pickedRef.current) return
    if (selectedCustomerId) {
      pickedRef.current = true
      return
    }
    const getEventsOf = (id: string) => handoverEvents.filter((e) => e.customerId === id)
    const hasReleased = (id: string) =>
      doctorConfirmations.some((d) => d.customerId === id && d.released)
    // 排序：已放行/有事件优先
    const sorted = [...customers].sort((a, b) => {
      const aScore = (hasReleased(a.id) ? 2 : 0) + (getEventsOf(a.id).length > 0 ? 1 : 0)
      const bScore = (hasReleased(b.id) ? 2 : 0) + (getEventsOf(b.id).length > 0 ? 1 : 0)
      if (bScore !== aScore) return bScore - aScore
      return a.appointmentTime.localeCompare(b.appointmentTime)
    })
    const pick = sorted.find((c) => hasReleased(c.id) || getEventsOf(c.id).length > 0) || sorted[0]
    if (pick) {
      selectCustomer(pick.id)
      pickedRef.current = true
    }
  }, [selectedCustomerId, customers, handoverEvents, doctorConfirmations, selectCustomer])

  const customer = customers.find((c) => c.id === selectedCustomerId)
  const events = handoverEvents
    .filter((e) => e.customerId === selectedCustomerId)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
  const notes = oralNotes.filter((n) => n.customerId === selectedCustomerId)
  const hasReleased = doctorConfirmations.some((d) => d.customerId === selectedCustomerId && d.released)

  const hasAnyTrack = (c: Customer) => {
    const evs: HandoverEvent[] = handoverEvents.filter((e) => e.customerId === c.id)
    const released = doctorConfirmations.some((d) => d.customerId === c.id && d.released)
    return evs.length > 0 || released
  }

  const allCustomers = customers
    .filter((c) => hasAnyTrack(c))
    .filter((c) => !searchTerm || c.name.includes(searchTerm) || c.projectName.includes(searchTerm))
    .sort((a, b) => {
      const aR = doctorConfirmations.some((d) => d.customerId === a.id && d.released) ? 1 : 0
      const bR = doctorConfirmations.some((d) => d.customerId === b.id && d.released) ? 1 : 0
      if (aR !== bR) return bR - aR
      return a.appointmentTime.localeCompare(b.appointmentTime)
    })

  const isReleased = hasReleased || events.some((e) => e.type === '放行')

  return (
    <div className="h-full flex">
      <div className="w-[260px] border-r border-slate-100 bg-white flex flex-col shrink-0">
        <div className="px-4 py-4 border-b border-slate-100">
          <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">交接记录</h3>
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索顾客"
              className="w-full pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {allCustomers.length === 0 ? (
            <div className="text-center py-8 px-4">
              <UserCheck size={28} className="text-slate-200 mx-auto mb-2" />
              <p className="text-xs text-slate-400">暂无交接记录</p>
              <p className="text-[10px] text-slate-300 mt-1">完成核对并放行后将自动生成</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {allCustomers.map((c) => {
                const cReleased = doctorConfirmations.some((d) => d.customerId === c.id && d.released)
                const isSelected = c.id === selectedCustomerId
                return (
                  <button
                    key={c.id}
                    onClick={() => selectCustomer(c.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all ${
                      isSelected ? 'bg-sky-50 border border-sky-200' : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-100 to-sky-200 flex items-center justify-center text-sky-600 text-xs font-semibold shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-slate-700 truncate">{c.name}</span>
                        {cReleased && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">{c.projectName}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="px-6 py-5 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">交接记录</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {customer ? `${customer.name} 的交接时间线` : '查看完整交接流程'}
              </p>
            </div>
            {customer && isReleased && (
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                <Printer size={14} />
                打印交接单
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!customer ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <ArrowRightLeft size={48} className="text-slate-200 mx-auto mb-4" />
                <p className="text-sm text-slate-400">请从左侧列表选择一位顾客</p>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              <div className="mb-6">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-100 to-sky-200 flex items-center justify-center text-sky-600 text-lg font-semibold">
                      {customer.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-semibold text-slate-800">{customer.name}</span>
                        <StatusBadge status={isReleased ? '已签' : customer.status} size="sm" />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{customer.projectName}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Timeline events={events} />

              {notes.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">口头补充说明</h3>
                  <div className="space-y-2">
                    {notes.map((n) => (
                      <div key={n.id} className="bg-sky-50 rounded-lg p-3 border border-sky-100">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-medium text-sky-700">{n.recordedBy}</span>
                          <span className="text-[10px] text-sky-400">{n.recordedAt}</span>
                        </div>
                        <p className="text-xs text-sky-800 leading-relaxed">{n.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isReleased && (
                <div className="mt-8 bg-emerald-50 rounded-xl border border-emerald-200 p-5 text-center">
                  <h3 className="text-sm font-semibold text-emerald-800 mb-1">交接已完成</h3>
                  <p className="text-xs text-emerald-600">
                    顾客 {customer.name} 已完成全部术前核对和医生确认流程
                  </p>
                </div>
              )}

              {!isReleased && events.length === 0 && (
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setActiveTab('checklist')}
                    className="text-xs text-sky-500 font-medium hover:text-sky-600"
                  >
                    前往签署核对开始流程 →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
