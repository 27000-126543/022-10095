import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X, ChevronRight } from 'lucide-react'
import { useStore } from '@/store/useStore'

export default function TimeoutAlert() {
  const { showTimeoutAlert, timeoutCustomerIds, customers, dismissTimeoutAlert, selectCustomer, setActiveTab } = useStore()

  const timeoutCustomers = customers.filter((c) => timeoutCustomerIds.includes(c.id))

  const handleProcess = (id: string) => {
    selectCustomer(id)
    setActiveTab('checklist')
    dismissTimeoutAlert()
  }

  return (
    <AnimatePresence>
      {showTimeoutAlert && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={dismissTimeoutAlert}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle size={18} className="text-red-500" />
                </div>
                <h3 className="text-base font-semibold text-slate-800">签署超时提醒</h3>
              </div>
              <button onClick={dismissTimeoutAlert} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              以下顾客临近开台时间仍未完成签署，请尽快处理：
            </p>

            <div className="space-y-2 mb-5">
              {timeoutCustomers.map((c) => (
                <div key={c.id} className="flex items-center justify-between bg-red-50 rounded-lg px-3.5 py-2.5">
                  <div>
                    <span className="text-sm font-medium text-slate-800">{c.name}</span>
                    <span className="text-xs text-slate-500 ml-2">{c.projectName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-600 font-medium">预约 {c.appointmentTime}</span>
                    <button
                      onClick={() => handleProcess(c.id)}
                      className="flex items-center gap-0.5 text-xs font-medium text-sky-600 hover:text-sky-700 transition-colors"
                    >
                      立即处理
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={dismissTimeoutAlert}
                className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                稍后提醒
              </button>
              <button
                onClick={() => {
                  if (timeoutCustomers.length > 0) {
                    handleProcess(timeoutCustomers[0].id)
                  }
                }}
                className="flex-1 py-2.5 rounded-lg bg-sky-500 text-white text-sm font-medium hover:bg-sky-600 transition-colors"
              >
                立即处理
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
