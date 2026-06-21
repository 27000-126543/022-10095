import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldAlert, X, Check } from 'lucide-react'
import { useStore } from '@/store/useStore'

export default function SensitiveConfirmModal() {
  const { sensitiveModalOpen, closeSensitiveModal, selectedCustomerId, customers, confirmSensitive, addHandoverEvent, completePreopExplanation } = useStore()
  const customer = customers.find((c) => c.id === selectedCustomerId)
  const details = customer?.sensitiveDetails

  const [side, setSide] = useState<string>('')
  const [dosage, setDosage] = useState('')
  const [brand, setBrand] = useState('')
  const [batchNumber, setBatchNumber] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  // 每次打开弹窗时同步最新值
  useEffect(() => {
    if (sensitiveModalOpen && customer) {
      setSide(details?.side ?? '')
      setDosage(details?.dosage ?? '')
      setBrand(details?.brand ?? '')
      setBatchNumber(details?.batchNumber ?? '')
      setConfirmed(false)
    }
  }, [sensitiveModalOpen, customer, details])

  const allFilled = !!side && !!dosage.trim() && !!brand.trim() && !!batchNumber.trim()
  const canSubmit = confirmed && allFilled

  const handleConfirm = () => {
    if (!selectedCustomerId || !canSubmit) return
    confirmSensitive(selectedCustomerId, { side, dosage, brand, batchNumber })
    addHandoverEvent(
      selectedCustomerId,
      '确认',
      '护士小刘',
      '护士',
      `敏感项目再确认：部位${side}，剂量${dosage}，品牌${brand}，批号${batchNumber}`
    )
    completePreopExplanation(
      selectedCustomerId,
      '护士小刘',
      `术前说明完成：向顾客确认敏感项目信息（侧别${side}、剂量${dosage}、品牌${brand}、批号${batchNumber}）及术后注意事项`
    )
    closeSensitiveModal()
  }

  const handleClose = () => {
    closeSensitiveModal()
  }

  const fieldError = (val: string, label: string) =>
    confirmed && !val.trim() ? (
      <p className="text-[10px] text-red-500 mt-1">请填写{label}</p>
    ) : null

  return (
    <AnimatePresence>
      {sensitiveModalOpen && customer && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center">
                  <ShieldAlert size={18} className="text-purple-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-800">敏感项目二次确认</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{customer.name} - {customer.projectName}</p>
                </div>
              </div>
              <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="bg-purple-50 rounded-lg p-3.5 mb-5">
              <p className="text-xs text-purple-700 font-medium">
                此项目为敏感项目，请完整填写以下信息并再次确认
              </p>
              {confirmed && !allFilled && (
                <p className="text-[11px] text-red-500 mt-1">请将所有项目填写完整后方可提交</p>
              )}
            </div>

            <div className="space-y-4 mb-5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  操作侧 <span className="text-red-400">*</span>
                </label>
                <div className="flex gap-2">
                  {(['左', '右', '双侧'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSide(s)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                        side === s
                          ? 'bg-sky-50 border-sky-300 text-sky-600 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {confirmed && !side && (
                  <p className="text-[10px] text-red-500 mt-1">请选择操作侧</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  剂量 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="例：1.0ml / 100U"
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 transition-all ${
                    confirmed && !dosage.trim() ? 'border-red-300' : 'border-slate-200'
                  }`}
                />
                {fieldError(dosage, '剂量')}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  材料品牌 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="例：乔雅登 / 保妥适"
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 transition-all ${
                    confirmed && !brand.trim() ? 'border-red-300' : 'border-slate-200'
                  }`}
                />
                {fieldError(brand, '材料品牌')}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  批号 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  placeholder="例：JVD-2025-A0372"
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 transition-all ${
                    confirmed && !batchNumber.trim() ? 'border-red-300' : 'border-slate-200'
                  }`}
                />
                {fieldError(batchNumber, '批号')}
              </div>
            </div>

            <label className="flex items-center gap-2 mb-5 cursor-pointer select-none">
              <button
                onClick={() => setConfirmed(!confirmed)}
                className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition-all shrink-0 ${
                  confirmed ? 'bg-sky-500 border-sky-500' : 'bg-white border-slate-300'
                }`}
              >
                {confirmed && <Check size={11} className="text-white" />}
              </button>
              <span className="text-xs text-slate-600">我已核实以上信息准确无误（4项全部填完才能提交）</span>
            </label>

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                disabled={!canSubmit}
                className="flex-1 py-2.5 rounded-lg bg-purple-500 text-white text-sm font-medium hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认提交
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
