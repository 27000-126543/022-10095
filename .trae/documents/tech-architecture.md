## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 18 桌面端 SPA"]
        A1["今日手术队列"]
        A2["签署核对"]
        A3["术前资料"]
        A4["医生确认"]
        A5["交接记录"]
    end
    subgraph "数据层"
        B["Mock 数据服务"]
        B1["顾客数据"]
        B2["核对记录"]
        B3["交接时间线"]
    end
    A --> A1
    A --> A2
    A --> A3
    A --> A4
    A --> A5
    A1 --> B1
    A2 --> B2
    A3 --> B1
    A4 --> B2
    A5 --> B3
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：Vite (react-ts 模板)
- **后端**：无（使用 Mock 数据模拟）
- **数据库**：无（前端本地状态管理 + Mock 数据）
- **状态管理**：React Context + useReducer
- **动画库**：framer-motion
- **图标**：Lucide React
- **字体**：DM Sans + Noto Sans SC (Google Fonts)

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 工作台主界面，默认显示今日手术队列 |
| /queue | 今日手术队列窗口 |
| /checklist | 签署核对窗口 |
| /documents | 术前资料窗口 |
| /doctor-confirm | 医生确认窗口 |
| /handover | 交接记录窗口 |

## 4. API 定义

无后端 API，使用 Mock 数据服务。数据结构定义如下：

```typescript
interface Customer {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  avatar: string;
  appointmentTime: string;
  projectName: string;
  operationSite: string;
  status: '已签' | '待签' | '需补充' | '暂缓';
  isSensitive: boolean;
  sensitiveDetails?: {
    side?: '左' | '右' | '双侧';
    dosage?: string;
    brand?: string;
    batchNumber?: string;
  };
  specialConditions: string[];
  riskAlerts: string[];
}

interface ChecklistItem {
  id: string;
  customerId: string;
  type: '同意书签名' | '术前照' | '病史问卷' | '收费项目' | '操作部位';
  status: '已核对' | '待核对' | '异常';
  checkedAt?: string;
  checkedBy?: string;
  anomalyNote?: string;
}

interface OralNote {
  id: string;
  customerId: string;
  content: string;
  recordedBy: string;
  recordedAt: string;
}

interface HandoverEvent {
  id: string;
  customerId: string;
  type: '核对' | '解释' | '确认' | '放行';
  operatorName: string;
  operatorRole: '护士' | '医生' | '咨询师';
  timestamp: string;
  detail: string;
}

interface DoctorConfirmation {
  customerId: string;
  riskConfirmed: boolean;
  riskConfirmedAt?: string;
  specialConfirmed: boolean;
  specialConfirmedAt?: string;
  released: boolean;
  releasedAt?: string;
}
```

## 5. 服务器架构图

不适用，本项目为纯前端应用。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Customer ||--o{ ChecklistItem : "拥有"
    Customer ||--o{ OralNote : "拥有"
    Customer ||--o{ HandoverEvent : "拥有"
    Customer ||--o| DoctorConfirmation : "拥有"
    Customer {
        string id PK
        string name
        string gender
        int age
        string appointmentTime
        string projectName
        string operationSite
        string status
        boolean isSensitive
    }
    ChecklistItem {
        string id PK
        string customerId FK
        string type
        string status
        string checkedAt
        string checkedBy
        string anomalyNote
    }
    OralNote {
        string id PK
        string customerId FK
        string content
        string recordedBy
        string recordedAt
    }
    HandoverEvent {
        string id PK
        string customerId FK
        string type
        string operatorName
        string operatorRole
        string timestamp
        string detail
    }
    DoctorConfirmation {
        string customerId PK
        boolean riskConfirmed
        boolean specialConfirmed
        boolean released
    }
```

### 6.2 数据定义语言

不适用，使用前端 Mock 数据。
