import { motion } from 'framer-motion'
import {
  Stethoscope,
  ShieldCheck,
  AlertTriangle,
  Check,
  ChevronRight,
  Info,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import StatusBadge from '@/components/StatusBadge'
import { useEffect, useRef } from 'react'

export default function DoctorConfirm() {
  const {
    selectedCustomerId,
    customers,
    doctorConfirmations,
    confirmRisk,
    confirmSpecial,
    releasePatient,
    addHandoverEvent,
    setActiveTab,
    checklistItems,
    selectCustomer,
  } = useStore()

  // 若无选中顾客，自动选第一个无确认记录或待放行的顾客，便于立即演示
  const autoPickedRef = useRef(false)
  useEffect(() => {
    if (!selectedCustomerId && !autoPickedRef.current) {
      autoPickedRef.current = true
      const pick = customers.find(
        (c) => !doctorConfirmations.some((d) => d.customerId === c.id)
      ) || customers.find((c) => c.status !== '暂缓')
      if (pick) selectCustomer(pick.id)
    }
  }, [selectedCustomerId, customers, doctorConfirmations, selectCustomer])

  const customer = customers.find((c) => c.id === selectedCustomerId)
  const confirmation = doctorConfirmations.find((dc) => dc.customerId === selectedCustomerId)
  const items = checklistItems.filter((i) => i.customerId === selectedCustomerId)
  const allChecked = items.length > 0 && items.every((i) => i.status === '已核对')

  if (!customer) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Stethoscope size={48} className="text-slate-200 mx-auto mb-4" />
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

  const dc = confirmation || {
    customerId: customer.id,
    riskConfirmed: false,
    specialConfirmed: false,
    released: false,
    riskConfirmedAt: undefined as string | undefined,
    specialConfirmedAt: undefined as string | undefined,
    releasedAt: undefined as string | undefined,
  }

  const canRelease = dc.riskConfirmed && dc.specialConfirmed && !dc.released

  const handleRiskConfirm = () => {
    confirmRisk(customer.id)
    addHandoverEvent(customer.id, '确认', '王医生', '医生', '已阅读风险提示并确认')
  }

  const handleSpecialConfirm = () => {
    confirmSpecial(customer.id)
    addHandoverEvent(customer.id, '确认', '王医生', '医生', '已了解顾客特殊情况')
  }

  const handleRelease = () => {
    releasePatient(customer.id)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-5 border-b border-slate-100 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">医生确认</h2>
            <p className="text-xs text-slate-400 mt-0.5">操作前确认风险提示和顾客特殊情况</p>
          </div>
          <StatusBadge status={dc.released ? '已签' : customer.status} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-100 to-sky-200 flex items-center justify-center text-sky-600 text-lg font-semibold">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <span className="text-base font-semibold text-slate-800">{customer.name}</span>
                  <p className="text-xs text-slate-500 mt-0.5">{customer.projectName} · 操作部位：{customer.operationSite}</p>
                </div>
              </div>
              {!allChecked && (
                <div className="bg-amber-50 rounded-lg p-3 flex items-center gap-2">
                  <AlertTriangle size={14} className="text-amber-500" />
                  <span className="text-xs text-amber-700">签署核对尚未全部完成，请先完成核对</span>
                  <button
                    onClick={() => setActiveTab('checklist')}
                    className="ml-auto text-xs text-sky-500 font-medium hover:text-sky-600"
                  >
                    前往核对 →
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <motion.div
              key={`risk-${dc.riskConfirmed}-${dc.riskConfirmedAt || ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`bg-white rounded-xl border-2 p-5 transition-all ${
                dc.riskConfirmed ? 'border-emerald-200' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  dc.riskConfirmed ? 'bg-emerald-100' : 'bg-red-50'
                }`}>
                  {dc.riskConfirmed ? (
                    <Check size={20} className="text-emerald-600" />
                  ) : (
                    <ShieldCheck size={20} className="text-red-400" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-800 mb-1">风险提示确认</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    请仔细阅读以下风险提示，确认已充分了解并告知顾客
                  </p>

                  <div className="bg-slate-50 rounded-lg p-4 mb-4">
                    <p className="text-xs text-slate-400 font-medium mb-2">风险提示内容</p>
                    {customer.riskAlerts.length > 0 ? (
                      <ul className="space-y-1.5">
                        {customer.riskAlerts.map((alert, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                            <AlertTriangle size={12} className="text-amber-500 mt-0.5 shrink-0" />
                            {alert}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-400">无特殊风险提示</p>
                    )}
                  </div>

                  {dc.riskConfirmed ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-600">
                      <Check size={14} />
                      已确认 · {dc.riskConfirmedAt}
                    </div>
                  ) : (
                    <button
                      onClick={handleRiskConfirm}
                      disabled={!allChecked}
                      className="px-4 py-2 rounded-lg bg-sky-500 text-white text-xs font-medium hover:bg-sky-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      确认已阅读风险提示
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              key={`special-${dc.specialConfirmed}-${dc.specialConfirmedAt || ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`bg-white rounded-xl border-2 p-5 transition-all ${
                dc.specialConfirmed ? 'border-emerald-200' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  dc.specialConfirmed ? 'bg-emerald-100' : 'bg-amber-50'
                }`}>
                  {dc.specialConfirmed ? (
                    <Check size={20} className="text-emerald-600" />
                  ) : (
                    <AlertTriangle size={20} className="text-amber-400" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-800 mb-1">特殊情况确认</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    请确认已了解顾客的特殊情况
                  </p>

                  <div className="bg-slate-50 rounded-lg p-4 mb-4">
                    <p className="text-xs text-slate-400 font-medium mb-2">特殊情况</p>
                    {customer.specialConditions.length > 0 ? (
                      <ul className="space-y-1.5">
                        {customer.specialConditions.map((cond, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-amber-700">
                            <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                            {cond}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-400">无特殊情况</p>
                    )}
                  </div>

                  {dc.specialConfirmed ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-600">
                      <Check size={14} />
                      已确认 · {dc.specialConfirmedAt}
                    </div>
                  ) : (
                    <button
                      onClick={handleSpecialConfirm}
                      disabled={!allChecked}
                      className="px-4 py-2 rounded-lg bg-sky-500 text-white text-xs font-medium hover:bg-sky-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      确认已了解特殊情况
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            key={`release-${dc.released}-${dc.releasedAt || ''}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            {dc.released ? (
              <div className="bg-emerald-50 rounded-xl border-2 border-emerald-200 p-5 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                  <Check size={28} className="text-emerald-600" />
                </div>
                <h3 className="text-base font-semibold text-emerald-800 mb-1">已确认放行</h3>
                <p className="text-xs text-emerald-600">放行时间：{dc.releasedAt}</p>
                <button
                  onClick={() => setActiveTab('handover')}
                  className="mt-3 text-xs text-sky-500 font-medium hover:text-sky-600 flex items-center gap-1 mx-auto"
                >
                  查看交接记录 <ChevronRight size={12} />
                </button>
              </div>
            ) : (
              <>
                {canRelease ? (
                  <div className="mb-3 bg-sky-50 border border-sky-100 rounded-lg px-3 py-2 flex items-center gap-2">
                    <Info size={13} className="text-sky-500" />
                    <span className="text-[11px] text-sky-700">
                      两项确认均已完成，点击下方按钮放行，放行后将在交接记录中可查
                    </span>
                  </div>
                ) : null}
                <button
                  onClick={handleRelease}
                  disabled={!canRelease}
                  className={`w-full py-4 rounded-xl text-sm font-semibold transition-all ${
                    canRelease
                      ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-200'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {canRelease ? '确认放行，进入操作间' : '请先完成以上确认项'}
                </button>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
