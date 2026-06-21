import { motion } from 'framer-motion'
import {
  FileText,
  Image,
  ClipboardList,
  Receipt,
  MapPin,
  AlertTriangle,
  ShieldAlert,
  Check,
  X,
  Clock,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import StatusBadge from '@/components/StatusBadge'

const docTypeConfig: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  '同意书签名': { icon: <FileText size={22} />, label: '知情同意书', color: 'text-sky-500' },
  '术前照': { icon: <Image size={22} />, label: '术前照片', color: 'text-violet-500' },
  '病史问卷': { icon: <ClipboardList size={22} />, label: '病史问卷', color: 'text-amber-500' },
  '收费项目': { icon: <Receipt size={22} />, label: '收费项目单', color: 'text-emerald-500' },
  '操作部位': { icon: <MapPin size={22} />, label: '操作部位确认', color: 'text-pink-500' },
}

export default function Documents() {
  const { selectedCustomerId, customers, checklistItems, setActiveTab } = useStore()

  const customer = customers.find((c) => c.id === selectedCustomerId)
  const items = checklistItems.filter((i) => i.customerId === selectedCustomerId)

  if (!customer) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <FileText size={48} className="text-slate-200 mx-auto mb-4" />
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

  const missingCount = items.filter((i) => i.status === '待核对').length
  const anomalyCount = items.filter((i) => i.status === '异常').length

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-5 border-b border-slate-100 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">术前资料</h2>
            <p className="text-xs text-slate-400 mt-0.5">{customer.name} 的全部术前文件与影像</p>
          </div>
          <div className="flex items-center gap-3">
            {missingCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-amber-600 font-medium">
                <AlertTriangle size={12} />
                {missingCount} 项待核对
              </span>
            )}
            {anomalyCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-red-500 font-medium">
                <X size={12} />
                {anomalyCount} 项异常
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
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{customer.projectName}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, index) => {
            const config = docTypeConfig[item.type]
            const isMissing = item.status === '待核对'
            const isAnomaly = item.status === '异常'

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className={`bg-white rounded-xl border-2 p-5 transition-all ${
                  isAnomaly
                    ? 'border-red-300 shadow-sm shadow-red-100'
                    : isMissing
                    ? 'border-amber-300 shadow-sm shadow-amber-50'
                    : 'border-slate-200 hover:border-sky-200 hover:shadow-md hover:shadow-sky-50'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    isAnomaly
                      ? 'bg-red-50 text-red-500'
                      : isMissing
                      ? 'bg-amber-50 text-amber-500'
                      : 'bg-slate-50 ' + config.color
                  }`}>
                    {config.icon}
                  </div>
                  {item.status === '已核对' && (
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Check size={12} className="text-emerald-600" />
                    </div>
                  )}
                  {isAnomaly && (
                    <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                      <AlertTriangle size={12} className="text-red-500" />
                    </div>
                  )}
                  {isMissing && (
                    <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center">
                      <Clock size={12} className="text-amber-500" />
                    </div>
                  )}
                </div>

                <h3 className={`text-sm font-semibold mb-1 ${
                  isAnomaly ? 'text-red-700' : isMissing ? 'text-amber-700' : 'text-slate-700'
                }`}>
                  {config.label}
                </h3>

                <p className="text-xs text-slate-400 mb-3">
                  {item.status === '已核对' && `已核对 · ${item.checkedAt}`}
                  {item.status === '待核对' && '待核对确认'}
                  {item.status === '异常' && '存在异常'}
                </p>

                {isAnomaly && item.anomalyNote && (
                  <div className="bg-red-50 rounded-lg p-2.5">
                    <p className="text-[11px] text-red-600 leading-relaxed">{item.anomalyNote}</p>
                  </div>
                )}

                {isMissing && (
                  <div className="bg-amber-50 rounded-lg p-2.5">
                    <p className="text-[11px] text-amber-600">此项目尚未完成核对</p>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

        {customer.isSensitive && customer.sensitiveDetails && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 bg-white rounded-xl border-2 border-purple-200 p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert size={18} className="text-purple-600" />
              <h3 className="text-sm font-semibold text-purple-800">敏感项目详情</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {customer.sensitiveDetails.side && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-[10px] text-purple-400 font-medium mb-0.5">操作侧</p>
                  <p className="text-sm font-semibold text-purple-700">{customer.sensitiveDetails.side}</p>
                </div>
              )}
              {customer.sensitiveDetails.dosage && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-[10px] text-purple-400 font-medium mb-0.5">剂量</p>
                  <p className="text-sm font-semibold text-purple-700">{customer.sensitiveDetails.dosage}</p>
                </div>
              )}
              {customer.sensitiveDetails.brand && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-[10px] text-purple-400 font-medium mb-0.5">材料品牌</p>
                  <p className="text-sm font-semibold text-purple-700">{customer.sensitiveDetails.brand}</p>
                </div>
              )}
              {customer.sensitiveDetails.batchNumber && (
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-[10px] text-purple-400 font-medium mb-0.5">批号</p>
                  <p className="text-sm font-semibold text-purple-700">{customer.sensitiveDetails.batchNumber}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
