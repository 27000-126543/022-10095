import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, X, Send, Mic } from 'lucide-react'
import { useStore } from '@/store/useStore'

export default function OralNotePanel() {
  const { oralNotePanelOpen, closeOralNotePanel, selectedCustomerId, customers, oralNotes, addOralNote } = useStore()
  const [note, setNote] = useState('')
  const customer = customers.find((c) => c.id === selectedCustomerId)
  const notes = oralNotes.filter((n) => n.customerId === selectedCustomerId)

  const handleAdd = () => {
    if (!selectedCustomerId || !note.trim()) return
    addOralNote(selectedCustomerId, note.trim(), '护士小刘')
    setNote('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleAdd()
    }
  }

  return (
    <AnimatePresence>
      {oralNotePanelOpen && customer && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="fixed right-0 top-0 bottom-0 w-[380px] bg-white shadow-2xl z-40 flex flex-col border-l border-slate-200"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center">
                <MessageSquare size={16} className="text-sky-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">口头补充说明</h3>
                <p className="text-[11px] text-slate-400">{customer.name}</p>
              </div>
            </div>
            <button onClick={closeOralNotePanel} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notes.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare size={32} className="text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">暂无补充说明</p>
                <p className="text-xs text-slate-300 mt-1">在下方输入框添加说明</p>
              </div>
            ) : (
              notes.map((n) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-50 rounded-lg p-3"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-slate-600">{n.recordedBy}</span>
                    <span className="text-[10px] text-slate-400">{n.recordedAt}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{n.content}</p>
                </motion.div>
              ))
            )}
          </div>

          <div className="px-4 py-4 border-t border-slate-100">
            <div className="flex items-end gap-2">
              <button
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-sky-500 hover:border-sky-300 transition-colors shrink-0"
                title="语音输入"
              >
                <Mic size={16} />
              </button>
              <div className="flex-1 relative">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="记录顾客口头说明，如担心肿胀、要求降低剂量..."
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300 resize-none transition-all"
                />
              </div>
              <button
                onClick={handleAdd}
                disabled={!note.trim()}
                className="w-9 h-9 rounded-lg bg-sky-500 flex items-center justify-center text-white hover:bg-sky-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
