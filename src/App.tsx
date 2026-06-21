import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Sidebar from '@/components/Sidebar'
import TimeoutAlert from '@/components/TimeoutAlert'
import AnomalyModal from '@/components/AnomalyModal'
import SensitiveConfirmModal from '@/components/SensitiveConfirmModal'
import OralNotePanel from '@/components/OralNotePanel'
import TodayQueue from '@/pages/TodayQueue'
import Checklist from '@/pages/Checklist'
import Documents from '@/pages/Documents'
import DoctorConfirm from '@/pages/DoctorConfirm'
import Handover from '@/pages/Handover'
import { useStore } from '@/store/useStore'

function AppContent() {
  const activeTab = useStore((s) => s.activeTab)

  const renderPage = () => {
    switch (activeTab) {
      case 'queue':
        return <TodayQueue />
      case 'checklist':
        return <Checklist />
      case 'documents':
        return <Documents />
      case 'doctor-confirm':
        return <DoctorConfirm />
      case 'handover':
        return <Handover />
      default:
        return <TodayQueue />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFB]">
      <Sidebar />
      <main className="flex-1 overflow-hidden">{renderPage()}</main>
      <TimeoutAlert />
      <AnomalyModal />
      <SensitiveConfirmModal />
      <OralNotePanel />
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}
