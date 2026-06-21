import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X, Send } from 'lucide-react'
import { useStore } from '@/store/useStore'

export default function AnomalyModal() {
  const { anomalyModalOpen, anomalyChecklistId, closeAnomalyModal, markAnomaly, notifyConsultant, checklistItems, customers } = useStore()
  const [note, setNote] = useState('')

  const item = checklistItems.find((i) => i.id === anomalyChecklistId)
  const customer = item ? customers.find((c) => c.id === item.customerId) : null

  const handleSubmit = () => {
    if (!anomalyChecklistId || !note.trim()) return
    markAnomaly(anomalyChecklistId, note.trim())
    if (item) {
      notifyConsultant(item.customerId)
    }
    setNote('')
    closeAnomalyModal()
  }

  return (
    <AnimatePresence>
      {anomalyModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={closeAnomalyModal}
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
                <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle size={18} className="text-red-500" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-800">标记异常</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {customer?.name} - {item?.type}
                  </p>
                </div>
              </div>
              <button onClick={closeAnomalyModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="bg-red-50 rounded-lg p-3.5 mb-4">
              <p className="text-xs text-red-600 font-medium mb-1">项目名称与收费单不一致</p>
              <p className="text-xs text-red-500">请详细描述不一致之处，系统将自动通知咨询师处理。</p>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">异常描述</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="请描述项目名称与收费单不一致的具体情况..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 resize-none transition-all"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeAnomalyModal}
                className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!note.trim()}
                className="flex-1 py-2.5 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                <Send size={14} />
                标记并通知咨询师
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
