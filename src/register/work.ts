import type { Actor, Parcel, Project } from './model'
import { complete, entitled, money, nextDue, number, today } from './data'

export type WorkItem = {
  project: Project
  parcel?: Parcel
  task: string
  detail: string
  section: 'parcels' | 'history'
  days: number | null
}

// This is a view of records already scoped and redacted by the server. The
// server rechecks the current role, assignment, project version and stage on save.
export function workItems(rows: Project[], actor: Actor, userId: string, day = today()): WorkItem[] {
  const result: WorkItem[] = []
  const now = Date.parse(day)
  for (const p of rows) {
    const finished = complete(p)
    const days = finished ? null : (Date.parse(nextDue(p)) - now) / 86400000
    const add = (task: string, detail: string, parcel?: Parcel, section: WorkItem['section']='parcels') => {
      result.push({project:p, parcel, task, detail, days, section})
    }
    if (actor === 'Auditor') {
      // A read-only audit list has no notion of a pending officer decision.
      const count = p.history.length
      add('Inspect case history', p.stage+' · '+number(count)+(count === 1 ? ' recorded event' : ' recorded events'), undefined, 'history')
      continue
    }
    if (finished) continue
    if (actor === 'State' || actor === 'National') {
      const held = p.parcels.find(t => t.hold)
      const objection = p.parcels.find(t => t.objection)
      const blocker = held || objection
      if (blocker) add('Review a blocked case', held ? 'Active stay' : 'Open objection', blocker, 'history')
      else if (days !== null && days <= 14) add(days < 0 ? 'Review a delay' : 'Review upcoming target',
        p.stage === 'Returned' ? 'Agency correction due' : 'Project target · '+p.stage, undefined, 'history')
      continue
    }
    if (actor === 'Agency' && p.stage === 'Returned') {
      add('Revise the proposal', 'Address the collector’s comments and resubmit the case.')
    }
    if (actor === 'Collector' && p.stage === 'Submitted' && p.submitterId !== userId &&
      !p.history.some(e => e.userId === userId && (e.action === 'submit' || e.action === 'resubmit'))) {
      add('Review the proposal', 'Check the plan and parcel schedule before deciding.')
    }
    if (p.stage !== 'Approved') continue
    if (actor === 'Collector' && p.parcels.length && p.parcels.every(t => t.step === 'Complete' && t.handoverAt && !t.hold && !t.objection)) {
      add('Review for closure', 'All parcels have a recorded handover.')
      continue
    }
    for (const t of p.parcels) {
      if (t.hold) {
        if (actor === 'Collector') add('Review the stay', 'Release only with a supporting order.', t)
        continue
      }
      if (actor === 'Agency' && t.step === 'Complete' && !t.handoverAt) {
        add('Acknowledge handover', 'Confirm receipt with a signed acknowledgement.', t)
      } else if (actor === 'Surveyor' && t.step === 'Survey' && (!t.surveyorId || t.surveyorId === userId)) {
        add('Survey the parcel', (t.surveyorId ? 'Assigned to you' : 'District pool')+' · '+number(t.area,4)+' ha', t)
      } else if (actor === 'Collector') {
        if (t.step === 'Survey' && !t.surveyorId) add('Assign a surveyor', 'Available to the district survey team until assigned.', t)
        if (t.step === 'Notification') {
          if (!t.consultedAt) add('Record proceedings', 'Document impact assessment, consultation and consent.', t)
          else add('Issue a notification', 'Record the publication reference and supporting file.', t)
        }
        if (t.step === 'Award') {
          if (t.objection && !t.heardAt) add('Document the hearing', 'An open objection blocks the award.', t)
          else if (t.objection) add('Decide the objection', 'Record the outcome and decision reference.', t)
          else add('Review the award', 'Record any objection before declaring recipient shares.', t)
        }
        if (t.step === 'Possession' && !t.objection) add('Document possession', 'Attach the signed possession memorandum.', t)
      } else if (t.step === 'Settlement') {
        if (actor === 'Finance' && t.assessed > t.paid) {
          add('Reconcile compensation', money(t.assessed-t.paid)+' outstanding', t)
        }
        // A shared entitlement can be completed only on the primary parcel.
        if (actor === 'Rehabilitation' && t.settled < entitled(t)) {
          const remaining = entitled(t) - t.settled
          add('Verify benefit delivery', number(remaining)+(remaining===1 ? ' family' : ' families')+' awaiting benefits', t)
        }
      }
    }
  }
  // Closed audit records have no pending target. Keep them searchable without
  // marking past targets as overdue or mixing completed cases into the counts.
  return result.sort((a,b) => (a.days ?? Infinity) - (b.days ?? Infinity) ||
    b.project.updated.localeCompare(a.project.updated) || a.project.id.localeCompare(b.project.id))
}

type RoleGuide = {
  title: string
  description: string
  empty: string
  shortcut: string
  destination: string
}

export const responsibilities: Record<Actor, RoleGuide> = {
  Agency: {
    title:'Proposals and handover',
    description:'Submit projects for your agency, respond to corrections and confirm receipt of land after possession.',
    empty:'Use New proposal to start a project. Returned cases and parcels awaiting your acknowledgement will appear here.',
    shortcut:'Track submissions', destination:'projects',
  },
  Collector: {
    title:'District decisions',
    description:'Review proposals, assign surveys and record proceedings, objections, awards and possession. Close cases after handover.',
    empty:'New submissions and parcels awaiting a district decision will appear here.',
    shortcut:'View district milestones', destination:'calendar',
  },
  Surveyor: {
    title:'Field verification',
    description:'Verify the survey number and area on site. Record observations and GPS where available. Open a parcel online before working offline.',
    empty:'After approval, the collector can assign parcels to you or make them available to the district survey team.',
    shortcut:'View survey records', destination:'field',
  },
  Finance: {
    title:'Compensation reconciliation',
    description:'Check recipient shares against the award and record treasury evidence. Track failures and reversals. No funds move through this register.',
    empty:'Outstanding compensation appears after the collector declares an award.',
    shortcut:'Check treasury records', destination:'exchange',
  },
  Rehabilitation: {
    title:'Family benefits',
    description:'Record each delivered benefit with dated proof. For families shared across parcels, record delivery on their first linked parcel.',
    empty:'Awarded parcels with outstanding family benefits will appear here.',
    shortcut:'View benefit records', destination:'families',
  },
  State: {
    title:'District oversight',
    description:'Review overdue cases, targets within 14 days, stays and objections across your state. Follow up with the district responsible. Case records are read-only.',
    empty:'No active cases have an approaching target, overdue action, stay or objection.',
    shortcut:'Compare districts', destination:'reports',
  },
  National: {
    title:'National oversight',
    description:'Review delays and blocked cases across states. Check national totals before approving a public bulletin. Case records are read-only.',
    empty:'No active cases have an approaching target, overdue action, stay or objection.',
    shortcut:'Review national totals', destination:'publication',
  },
  Auditor: {
    title:'Case review',
    description:'Inspect decisions, event dates and available evidence across India. This read-only list includes completed and rejected cases.',
    empty:'Case histories will appear as agencies submit proposals.',
    shortcut:'Browse workflow events', destination:'history',
  },
}

export type WindowName = 'all' | 'overdue' | 'soon'
export type WorkFilter = {window:WindowName;search:string;category:string;offset:number}
export const emptyFilter:WorkFilter={window:'all',search:'',category:'',offset:0}
