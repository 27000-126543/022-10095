import { create } from 'zustand'
import type {
  Customer,
  ChecklistItem,
  OralNote,
  HandoverEvent,
  DoctorConfirmation,
  NavTab,
  CustomerStatus,
} from '@/types'
import {
  mockCustomers,
  mockChecklistItems,
  mockOralNotes,
  mockHandoverEvents,
  mockDoctorConfirmations,
} from '@/data/mockData'

interface AppState {
  customers: Customer[]
  checklistItems: ChecklistItem[]
  oralNotes: OralNote[]
  handoverEvents: HandoverEvent[]
  doctorConfirmations: DoctorConfirmation[]
  selectedCustomerId: string | null
  activeTab: NavTab
  statusFilter: CustomerStatus | '全部'
  showTimeoutAlert: boolean
  timeoutCustomerIds: string[]
  anomalyModalOpen: boolean
  anomalyChecklistId: string | null
  sensitiveModalOpen: boolean
  oralNotePanelOpen: boolean

  setActiveTab: (tab: NavTab) => void
  selectCustomer: (id: string | null) => void
  setStatusFilter: (filter: CustomerStatus | '全部') => void
  checkChecklistItem: (id: string, checkedBy: string) => void
  markAnomaly: (id: string, note: string) => void
  notifyConsultant: (customerId: string) => void
  confirmSensitive: (customerId: string, details: Record<string, string>) => void
  addOralNote: (customerId: string, content: string, recordedBy: string) => void
  confirmRisk: (customerId: string) => void
  confirmSpecial: (customerId: string) => void
  releasePatient: (customerId: string) => void
  addHandoverEvent: (customerId: string, type: HandoverEvent['type'], operatorName: string, operatorRole: HandoverEvent['operatorRole'], detail: string) => void
  dismissTimeoutAlert: () => void
  setTimeoutAlert: (ids: string[]) => void
  openAnomalyModal: (checklistId: string) => void
  closeAnomalyModal: () => void
  openSensitiveModal: () => void
  closeSensitiveModal: () => void
  openOralNotePanel: () => void
  closeOralNotePanel: () => void
  updateCustomerStatus: (id: string, status: CustomerStatus) => void
  completePreopExplanation: (customerId: string, operatorName: string, detail: string) => void
}

const upsertDoctorConfirm = (state: { doctorConfirmations: DoctorConfirmation[] }, customerId: string, patch: Partial<DoctorConfirmation>): DoctorConfirmation[] => {
  const existing = state.doctorConfirmations.find((d) => d.customerId === customerId)
  if (existing) {
    return state.doctorConfirmations.map((d) =>
      d.customerId === customerId ? { ...d, ...patch } : d
    )
  }
  return [
    ...state.doctorConfirmations,
    {
      customerId,
      riskConfirmed: false,
      specialConfirmed: false,
      released: false,
      ...patch,
    },
  ]
}

const now = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

export const useStore = create<AppState>((set, get) => ({
  customers: mockCustomers,
  checklistItems: mockChecklistItems,
  oralNotes: mockOralNotes,
  handoverEvents: mockHandoverEvents,
  doctorConfirmations: mockDoctorConfirmations,
  selectedCustomerId: null,
  activeTab: 'queue',
  statusFilter: '全部',
  showTimeoutAlert: false,
  timeoutCustomerIds: [],
  anomalyModalOpen: false,
  anomalyChecklistId: null,
  sensitiveModalOpen: false,
  oralNotePanelOpen: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  selectCustomer: (id) => set({ selectedCustomerId: id }),
  setStatusFilter: (filter) => set({ statusFilter: filter }),

  checkChecklistItem: (id, checkedBy) =>
    set((state) => ({
      checklistItems: state.checklistItems.map((item) =>
        item.id === id
          ? { ...item, status: '已核对' as const, checkedAt: now(), checkedBy }
          : item
      ),
    })),

  markAnomaly: (id, note) =>
    set((state) => ({
      checklistItems: state.checklistItems.map((item) =>
        item.id === id ? { ...item, status: '异常' as const, anomalyNote: note } : item
      ),
    })),

  notifyConsultant: (customerId) => {
    const customer = get().customers.find((c) => c.id === customerId)
    if (customer) {
      get().addHandoverEvent(customerId, '解释', '系统通知', '咨询师', `已通知咨询师处理${customer.name}的项目名称不一致问题`)
    }
  },

  confirmSensitive: (customerId, details) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              sensitiveDetails: {
                ...c.sensitiveDetails,
                side: details.side as '左' | '右' | '双侧',
                dosage: details.dosage,
                brand: details.brand,
                batchNumber: details.batchNumber,
              },
            }
          : c
      ),
    })),

  addOralNote: (customerId, content, recordedBy) => {
    const time = now()
    set((state) => ({
      oralNotes: [
        ...state.oralNotes,
        { id: `ON${Date.now()}`, customerId, content, recordedBy, recordedAt: time },
      ],
      handoverEvents: [
        ...state.handoverEvents,
        {
          id: `HE${Date.now()}`,
          customerId,
          type: '解释',
          operatorName: recordedBy,
          operatorRole: '护士',
          timestamp: time,
          detail: `口头补充说明：${content}`,
        },
      ],
    }))
  },

  confirmRisk: (customerId) => {
    const time = now()
    set((state) => ({
      doctorConfirmations: upsertDoctorConfirm(state, customerId, {
        riskConfirmed: true,
        riskConfirmedAt: time,
      }),
    }))
  },

  confirmSpecial: (customerId) => {
    const time = now()
    set((state) => ({
      doctorConfirmations: upsertDoctorConfirm(state, customerId, {
        specialConfirmed: true,
        specialConfirmedAt: time,
      }),
    }))
  },

  releasePatient: (customerId) => {
    const time = now()
    set((state) => ({
      doctorConfirmations: upsertDoctorConfirm(state, customerId, {
        released: true,
        releasedAt: time,
      }),
      customers: state.customers.map((c) =>
        c.id === customerId ? { ...c, status: '已签' as const } : c
      ),
    }))
    get().addHandoverEvent(customerId, '放行', '王医生', '医生', '医生确认放行，可进入操作间')
  },

  addHandoverEvent: (customerId, type, operatorName, operatorRole, detail) =>
    set((state) => ({
      handoverEvents: [
        ...state.handoverEvents,
        {
          id: `HE${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          customerId,
          type,
          operatorName,
          operatorRole,
          timestamp: now(),
          detail,
        },
      ],
    })),

  dismissTimeoutAlert: () => set({ showTimeoutAlert: false, timeoutCustomerIds: [] }),
  setTimeoutAlert: (ids) => set({ showTimeoutAlert: true, timeoutCustomerIds: ids }),
  openAnomalyModal: (checklistId) => set({ anomalyModalOpen: true, anomalyChecklistId: checklistId }),
  closeAnomalyModal: () => set({ anomalyModalOpen: false, anomalyChecklistId: null }),
  openSensitiveModal: () => set({ sensitiveModalOpen: true }),
  closeSensitiveModal: () => set({ sensitiveModalOpen: false }),
  openOralNotePanel: () => set({ oralNotePanelOpen: true }),
  closeOralNotePanel: () => set({ oralNotePanelOpen: false }),
  updateCustomerStatus: (id, status) =>
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? { ...c, status } : c)),
    })),

  completePreopExplanation: (customerId, operatorName, detail) => {
    const time = now()
    set((state) => ({
      handoverEvents: [
        ...state.handoverEvents,
        {
          id: `HE${Date.now()}-E`,
          customerId,
          type: '解释',
          operatorName,
          operatorRole: '护士',
          timestamp: time,
          detail,
        },
      ],
    }))
  },
}))
