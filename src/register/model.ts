export type Actor = 'National' | 'Agency' | 'Collector' | 'Surveyor' | 'Finance' | 'Rehabilitation' | 'Auditor' | 'State'
export type Stage = 'Submitted' | 'Returned' | 'Rejected' | 'Approved' | 'Closed'
export type Step = 'Survey' | 'Notification' | 'Award' | 'Settlement' | 'Possession' | 'Complete'
export type Action = 'approve' | 'return' | 'resubmit' | 'reject' | 'survey' | 'notify' | 'object' | 'resolve' | 'award' | 'pay' | 'reverse' | 'rehabilitate' | 'hold' | 'release' | 'possess' | 'close' | 'upload'
  | 'consult' | 'hearing' | 'handover' | 'extend' | 'failed' | 'tender' | 'deposit' | 'assign'
export const benefits = ['Housing', 'Relocation', 'Livelihood', 'Other'] as const
export type Benefit = typeof benefits[number]
export interface FamilyLink {
  code: string; displaced: boolean; benefits: Benefit[]; primary?: boolean; delivered?: Benefit[]
}
export interface Allocation { recipient: string; amount: number }
export interface Transaction extends Allocation {
  action: 'pay' | 'reverse' | 'failed' | 'deposit' | 'tender'
  treasuryRef: string; priorRef?: string; occurredOn: string
}
interface Decision {
  surveyorId?: string; surveyorName?: string
  occurredOn?: string; due?: string; treasuryRef?: string; recipient?: string; priorRef?: string
  familyCode?: string; benefit?: Benefit; allocations?: Allocation[]; assessment?: string; consultation?: string; consent?: string
}
export interface Survey { lat: number | null; lng: number | null; accuracy: number | null; time: string }
export interface NewParcel { survey: string; village: string; area: number; families: number; displaced: number; ulpin?: string; familyLinks?: FamilyLink[] }
export interface Parcel extends NewParcel {
  surveyorId?: string; surveyorName?: string
  id: string; step: Step; gps?: Survey; hold?: string; objection?: string; assessed: number; paid: number; settled: number
  boundary?: { source: string; ring: [number,number][]; asOf: string; batch: string }
  notifiedAt?: string; awardedAt?: string; possessedAt?: string
  consultedAt?: string; heardAt?: string; handoverAt?: string; entitled?: number; pendingLinked?: number
  allocations?: Allocation[]; transactions?: Transaction[]; tendered?: number; deposited?: number; failed?: number
}
export interface NewProject { name: string; agency: string; sector: string; purpose: string; state: string; district: string; due: string; parcels: NewParcel[] }
export interface Evidence { id: string; name: string; version: number; at: string; actor: Actor; parcelId?: string; hash: string; size: number; userId?: string; userName?: string }
export interface Change extends Decision { at: string; actor: Actor; action: Action | 'submit'; parcelId?: string; note: string; amount?: number; userId?: string; userName?: string; fileId?: string; ruleVersion?: string; proposal?: NewProject }
export interface Project extends NewProject {
  id: string; stage: Stage; version: number; created: string; updated: string; parcels: Parcel[]; history: Change[]; documents: Evidence[]
  correctionDue?: string; originalDue?: string; ruleVersion?: string; submitterId?: string
}
export interface Command extends Decision {
  action: Action; parcelId?: string; version: number; requestId: string; note: string; amount?: number; gps?: Survey
  file?: {name: string; data: string}; proposal?: NewProject
}
export interface CaseProps {
  actor: Actor; switchActor: (role: Actor)=>void; back: ()=>void
  create: (proposal: NewProject, requestId: string, file?: Command['file'])=>Promise<Project>
  execute: (id: string, command: Command)=>Promise<Project>
  open: (id: string, parcelId?:string)=>void
}
