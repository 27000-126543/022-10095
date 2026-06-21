import { motion } from 'framer-motion'
import {
  ClipboardCheck,
  Check,
  AlertTriangle,
  ShieldAlert,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  User,
  Clock,
} from 'lucide-react'
import { useState } from 'react'
import { useStore } from '@/store/useStore'
import StatusBadge from '@/components/StatusBadge'

const typeIcons: Record<string, React.ReactNode> = {
  '同意书签名': <ClipboardCheck size={16} />,
  '术前照': <User size={16} />,
  '病史问卷': <ClipboardCheck size={16} />,
  '收费项目': <AlertTriangle size={16} />,
  '操作部位': <Check size={16} />,
}

export default function Checklist() {
  const {
    selectedCustomerId,
    customers,
    checklistItems,
    checkChecklistItem,
    openAnomalyModal,
    openSensitiveModal,
    openOralNotePanel,
    oralNotes,
    addHandoverEvent,
    completePreopExplanation,
    setActiveTab,
  } = useStore()

  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [explained, setExplained] = useState(false)

  const customer = customers.find((c) => c.id === selectedCustomerId)
  const items = checklistItems.filter((i) => i.customerId === selectedCustomerId)
  const notes = oralNotes.filter((n) => n.customerId === selectedCustomerId)
  const checkedCount = items.filter((i) => i.status === '已核对').length
  const anomalyCount = items.filter((i) => i.status === '异常').length
  const allChecked = items.length > 0 && items.every((i) => i.status === '已核对')

  if (!customer) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <ClipboardCheck size={48} className="text-slate-200 mx-auto mb-4" />
          <p className="text-sm text-slate-400">请从今日手术队列中选择一位顾客</p>
          <button
            onClick={() => setActiveTab('queue')}
            className="mt-3 text-xs text-sky-500 hover:text-sky-600 font-medium transition-colors"
          >
            前往队列 →
          </button>
        </div>
      </div>
    )
  }

  const handleCheck = (itemId: string) => {
    checkChecklistItem(itemId, '护士小刘')
    const item = items.find((i) => i.id === itemId)
    if (item) {
      addHandoverEvent(customer.id, '核对', '护士小刘', '护士', `完成核对：${item.type}`)
    }
  }

  const handleAllComplete = () => {
    // 首次完成全部核对时写入术前说明（解释环节）
    if (allChecked && !explained) {
      const riskText = customer.riskAlerts.length > 0 ? `、风险提示（${customer.riskAlerts.join('；')}）` : ''
      const spText = customer.specialConditions.length > 0 ? `、特殊情况（${customer.specialConditions.join('；')}）` : ''
      completePreopExplanation(
        customer.id,
        '护士小刘',
        `护士完成术前说明：已向顾客讲解知情同意书内容${riskText}${spText}、术后注意事项，顾客已理解并签字`
      )
      setExplained(true)
    }
    if (allChecked && customer.isSensitive) {
      openSensitiveModal()
    } else if (allChecked) {
      setActiveTab('doctor-confirm')
    }
  }

  return (
    <div className="h-full flex">
      <div className="flex-1 flex flex-col">
        <div className="px-6 py-5 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">签署核对</h2>
              <p className="text-xs text-slate-400 mt-0.5">逐项核对顾客术前资料</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">
                已核对 {checkedCount}/{items.length}
              </span>
              {anomalyCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-red-500 font-medium">
                  <AlertTriangle size={12} />
                  异常 {anomalyCount}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-5">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-100 to-sky-200 flex items-center justify-center text-sky-600 text-base font-semibold">
                  {customer.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">{customer.name}</span>
                    <StatusBadge status={customer.status} size="sm" />
                    {customer.isSensitive && (
                      <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                        <ShieldAlert size={10} />
                        敏感项目
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{customer.projectName} · 操作部位：{customer.operationSite}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    <Clock size={10} className="inline mr-0.5" />
                    预约时间 {customer.appointmentTime}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`bg-white rounded-xl border p-4 transition-all ${
                  item.status === '异常'
                    ? 'border-red-200 bg-red-50/30'
                    : item.status === '已核对'
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : 'border-slate-200 hover:border-sky-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => item.status === '待核对' && handleCheck(item.id)}
                    disabled={item.status !== '待核对'}
                    className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                      item.status === '已核对'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : item.status === '异常'
                        ? 'bg-red-500 border-red-500 text-white'
                        : 'border-slate-300 hover:border-sky-400 cursor-pointer'
                    }`}
                  >
                    {item.status === '已核对' && <Check size={14} />}
                    {item.status === '异常' && <AlertTriangle size={14} />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${item.status === '异常' ? 'text-red-700' : 'text-slate-700'}`}>
                        {item.type}
                      </span>
                      {item.status === '已核对' && (
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          已核对 {item.checkedAt}
                        </span>
                      )}
                      {item.status === '异常' && (
                        <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded">异常</span>
                      )}
                    </div>
                    {item.checkedBy && (
                      <p className="text-[11px] text-slate-400 mt-0.5">核对人：{item.checkedBy}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {item.type === '收费项目' && item.status !== '异常' && (
                      <button
                        onClick={() => openAnomalyModal(item.id)}
                        className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-0.5 transition-colors"
                      >
                        <AlertTriangle size={12} />
                        标记异常
                      </button>
                    )}
                    {item.status === '异常' && (
                      <button
                        onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                        className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {expandedId === item.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    )}
                  </div>
                </div>

                {item.status === '异常' && item.anomalyNote && expandedId === item.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pl-9"
                  >
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-red-600 font-medium mb-1">异常描述</p>
                      <p className="text-xs text-red-500 leading-relaxed">{item.anomalyNote}</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>

          {allChecked && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 bg-emerald-50 rounded-xl border border-emerald-200 p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Check size={18} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-700">全部核对完成</span>
                </div>
                <button
                  onClick={handleAllComplete}
                  className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors"
                >
                  {customer.isSensitive ? '敏感项目再确认 →' : '进入医生确认 →'}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="w-[280px] border-l border-slate-100 bg-white flex flex-col shrink-0">
        <div className="px-4 py-4 border-b border-slate-100">
          <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">快捷操作</h3>
        </div>
        <div className="p-3 space-y-1.5">
          {customer.isSensitive && (
            <button
              onClick={openSensitiveModal}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-purple-50 text-purple-700 text-xs font-medium hover:bg-purple-100 transition-colors"
            >
              <ShieldAlert size={15} />
              敏感项目再确认
            </button>
          )}
          <button
            onClick={openOralNotePanel}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-medium hover:bg-sky-100 transition-colors"
          >
            <MessageSquare size={15} />
            记录口头补充说明
            {notes.length > 0 && (
              <span className="ml-auto bg-sky-200 text-sky-700 text-[10px] px-1.5 py-0.5 rounded-full">{notes.length}</span>
            )}
          </button>
        </div>

        <div className="px-4 py-3 border-t border-slate-100 mt-auto">
          <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">特殊情况</h4>
          {customer.specialConditions.length === 0 ? (
            <p className="text-xs text-slate-300">无特殊情况</p>
          ) : (
            <div className="space-y-1">
              {customer.specialConditions.map((cond, i) => (
                <div key={i} className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded flex items-center gap-1">
                  <AlertTriangle size={10} />
                  {cond}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
