export type CustomerStatus = '已签' | '待签' | '需补充' | '暂缓'

export interface SensitiveDetails {
  side?: '左' | '右' | '双侧'
  dosage?: string
  brand?: string
  batchNumber?: string
}

export interface Customer {
  id: string
  name: string
  gender: '男' | '女'
  age: number
  avatar: string
  appointmentTime: string
  projectName: string
  operationSite: string
  status: CustomerStatus
  isSensitive: boolean
  sensitiveDetails?: SensitiveDetails
  specialConditions: string[]
  riskAlerts: string[]
}

export type ChecklistType = '同意书签名' | '术前照' | '病史问卷' | '收费项目' | '操作部位'
export type ChecklistStatus = '已核对' | '待核对' | '异常'

export interface ChecklistItem {
  id: string
  customerId: string
  type: ChecklistType
  status: ChecklistStatus
  checkedAt?: string
  checkedBy?: string
  anomalyNote?: string
}

export interface OralNote {
  id: string
  customerId: string
  content: string
  recordedBy: string
  recordedAt: string
}

export type HandoverEventType = '核对' | '解释' | '确认' | '放行'
export type OperatorRole = '护士' | '医生' | '咨询师'

export interface HandoverEvent {
  id: string
  customerId: string
  type: HandoverEventType
  operatorName: string
  operatorRole: OperatorRole
  timestamp: string
  detail: string
}

export interface DoctorConfirmation {
  customerId: string
  riskConfirmed: boolean
  riskConfirmedAt?: string
  specialConfirmed: boolean
  specialConfirmedAt?: string
  released: boolean
  releasedAt?: string
}

export type NavTab = 'queue' | 'checklist' | 'documents' | 'doctor-confirm' | 'handover'
