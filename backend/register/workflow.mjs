import { randomUUID } from 'node:crypto'

// These are the pilot's operating rules, not jurisdiction-specific legal rules.
const actions = {
  Agency: ['submit', 'resubmit', 'upload', 'handover'],
  Collector: ['approve', 'return', 'reject', 'notify', 'object', 'resolve', 'award', 'hold', 'release', 'possess', 'close', 'upload', 'consult', 'hearing', 'extend', 'assign'],
  Surveyor: ['survey', 'upload'],
  Finance: ['pay', 'reverse', 'upload', 'failed', 'tender', 'deposit'],
  Rehabilitation: ['rehabilitate', 'upload'],
  National: [], Auditor: [], State: [],
}

export class RegisterError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function check(condition, message, status = 400) {
  if (!condition) throw new RegisterError(status, message)
}

export function checkActor(actor) {
  check(Object.hasOwn(actions, actor), 'Invalid role.', 403)
}

export function checkAction(actor, action) {
  checkActor(actor)
  check(actions[actor].includes(action), 'This role cannot perform that action.', 403)
}

export function canRead(actor, project) {
  return actor !== 'State' || project.state === 'Andhra Pradesh'
}

function required(value, title, limit = 100) {
  check(typeof value === 'string' && value.trim() && value.length <= limit,
    `${title} is required and must not exceed ${limit} characters.`)
  return value.trim()
}

function normalized(value) {
  return value.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' ')
}

export function projectKey(project) {
  return JSON.stringify([project.state, project.district, project.name].map(normalized))
}

function count(value, title) {
  check(Number.isSafeInteger(value) && value >= 0 && value <= 10_000_000, `Invalid ${title} count.`)
  return value
}

const benefits = ['Housing', 'Relocation', 'Livelihood', 'Other']
const financeActions = ['pay', 'reverse', 'failed', 'tender', 'deposit']
const ruleVersion = 'Pilot 1.0'

function code(value, label) {
  const text = required(value, label, 64).toUpperCase()
  check(/^[A-Z0-9][A-Z0-9_./-]*$/.test(text), 'Use letters, digits, underscores, dashes, full stops or slashes for the ' + label + '.')
  return text
}

function day(value, label) {
  check(typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value, 'Enter a valid ' + label + '.')
  return value
}
const localDay = at => new Date(Date.parse(at) + 19800000).toISOString().slice(0, 10)

// The first parcel linked to each family owns its benefits and counts. Other
// parcels wait for those benefits too, so shared ownership cannot bypass R&R.
function familySchedule(item, families) {
  if (item.familyLinks === undefined) return {}
  check(Array.isArray(item.familyLinks) && item.familyLinks.length <= 5000, 'Invalid family schedule.')
  const seen = new Set()
  const familyLinks = item.familyLinks.map(f => {
    const id = code(f?.code, 'family code')
    check(!seen.has(id), 'A family code appears twice on the same parcel.')
    seen.add(id)
    check(typeof f.displaced === 'boolean' && Array.isArray(f.benefits) && f.benefits.every(b => benefits.includes(b)) &&
      new Set(f.benefits).size === f.benefits.length, 'Review the displacement status and benefit list.')
    const record = { code: id, displaced: f.displaced, benefits: [...f.benefits].sort() }
    const previous = families.get(id)
    if (previous) check(JSON.stringify(previous) === JSON.stringify(record),
      'Use the same displacement status and benefits wherever a family appears.')
    else families.set(id, record)
    return { ...record, primary: !previous, delivered: [] }
  })
  const primary = familyLinks.filter(f => f.primary)
  return {
    familyLinks, families: primary.length, displaced: primary.filter(f => f.displaced).length,
    entitled: primary.filter(f => f.benefits.length).length,
    pendingLinked: familyLinks.filter(f => !f.primary && f.benefits.length).length,
  }
}

function proposalFields(data, previous = []) {
  check(data && typeof data === 'object', 'A proposal is required.')
  check(typeof data.due === 'string' && /^\d{4}-\d\d-\d\d$/.test(data.due) &&
    Number.isFinite(Date.parse(data.due)) && new Date(data.due).toISOString().slice(0, 10) === data.due,
  'Enter a valid target date.')
  check(Array.isArray(data.parcels) && data.parcels.length >= 1 && data.parcels.length <= 250,
    'Include between 1 and 250 parcels.')
  const surveys = new Set()
  const ulpins = new Set()
  const familiesByCode = new Map()
  // A corrected submission may reorder or remove parcels. Evidence must never
  // migrate to a different survey just because it now occupies the same row.
  const surveyKey = (village, survey) => JSON.stringify([normalized(village), normalized(survey)])
  const existing = new Map(previous.map(p => [surveyKey(p.village, p.survey), p.id]))
  const parcels = data.parcels.map(item => {
    const survey = required(item?.survey, 'Survey number')
    const village = required(item.village, 'Village', 120)
    const key = surveyKey(village, survey)
    check(!surveys.has(key), 'The same village and survey number occur twice.')
    surveys.add(key)
    const ulpin = item.ulpin ? required(item.ulpin, 'ULPIN', 64) : undefined
    if (ulpin) {
      check(!ulpins.has(normalized(ulpin)), 'Each ULPIN must identify one parcel.')
      ulpins.add(normalized(ulpin))
    }
    const area = item.area
    check(Number.isFinite(area) && area > 0 && area <= 10_000_000 &&
      Math.round(area * 10_000) / 10_000 === area, 'Enter a positive area in hectares with up to four decimals.')
    const schedule = familySchedule(item, familiesByCode)
    const families = schedule.families ?? count(item.families, 'affected family')
    const displaced = schedule.displaced ?? count(item.displaced, 'displaced family')
    check(displaced <= families, 'Displaced families cannot exceed affected families.')
    return {
      id: existing.get(key) ?? randomUUID(), survey, village, area, families, displaced, ulpin,
      ...schedule, step: 'Survey', assessed: 0, paid: 0, settled: 0,
    }
  })
  return {
    name: required(data.name, 'Project name', 200),
    agency: required(data.agency, 'Agency', 200),
    sector: required(data.sector, 'Sector'),
    purpose: required(data.purpose, 'Purpose', 4000),
    state: required(data.state, 'State'),
    district: required(data.district, 'District'),
    due: data.due, parcels,
  }
}

export function newProject(proposal, at) {
  const code = randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()
  return {
    id: `LA-${at.slice(0, 4)}-${code}`,
    ...proposalFields(proposal), stage: 'Submitted', version: 0,
    created: at, updated: at, history: [], documents: [],
  }
}

function observation(gps) {
  check(gps && typeof gps.time === 'string' && gps.time.length <= 40 && Number.isFinite(Date.parse(gps.time)),
    'The survey capture time is missing or invalid.')
  const { lat, lng, accuracy } = gps
  const missing = lat === null && lng === null && accuracy === null
  check(missing || (Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180 &&
    (accuracy === null || (Number.isFinite(accuracy) && accuracy >= 0))), 'Invalid survey coordinates or accuracy.')
  return { lat, lng, accuracy, time: new Date(gps.time).toISOString() }
}

function apportion(amount, list) {
  check(Array.isArray(list) && list.length > 0 && list.length <= 5000, 'List the recipients of this award.')
  const recipients = new Set()
  let sum = 0
  const allocations = list.map(row => {
    const recipient = code(row?.recipient, 'recipient code')
    check(!recipients.has(recipient), 'Combine allocations for the same recipient.')
    recipients.add(recipient)
    check(Number.isSafeInteger(row.amount) && row.amount > 0, 'Enter a positive whole rupee allocation.')
    sum += row.amount
    return { recipient, amount: row.amount }
  })
  check(sum === amount, 'Recipient shares must equal the signed award.')
  return allocations
}

// Confirmations are reconciled to an external record. An unsuccessful attempt,
// a deposit or a tender is a distinct ledger event, never proof of payment.
function reconcile(parcel, command, change) {
  const { action, amount } = command
  const treasuryRef = code(command.treasuryRef, 'treasury reference')
  const recipient = code(command.recipient, 'recipient code')
  const award = parcel.allocations.find(row => row.recipient === recipient)
  check(award, 'Choose a recipient on the signed award.')
  const rows = parcel.transactions
  check(!rows.some(tx => tx.treasuryRef === treasuryRef), 'This treasury reference has already been recorded.', 409)
  const entry = { action, amount, recipient, treasuryRef, occurredOn: change.occurredOn }
  if (action === 'reverse') {
    const priorRef = code(command.priorRef, 'original payment reference')
    const payment = rows.find(tx => tx.action === 'pay' && tx.treasuryRef === priorRef && tx.recipient === recipient)
    check(payment && payment.occurredOn <= entry.occurredOn, 'Select an earlier payment to the same recipient.')
    const reversed = rows.filter(tx => tx.priorRef === priorRef).reduce((n, tx) => n + tx.amount, 0)
    check(amount <= payment.amount - reversed, 'The reversal exceeds the original payment balance.')
    entry.priorRef = priorRef
    parcel.paid -= amount
  } else {
    const paid = rows.filter(tx => tx.recipient === recipient)
      .reduce((n, tx) => n + (tx.action === 'pay' ? tx.amount : tx.action === 'reverse' ? -tx.amount : 0), 0)
    check(amount <= award.amount - paid, 'This amount exceeds the recipient’s unpaid balance.')
    const key = { pay: 'paid', deposit: 'deposited', failed: 'failed', tender: 'tendered' }[action]
    check(Number.isSafeInteger((parcel[key] || 0) + amount), 'Transaction total is too large.')
    parcel[key] = (parcel[key] || 0) + amount
  }
  rows.push(entry)
  Object.assign(change, entry)
}

function settlementStep(parcel) {
  return parcel.paid === parcel.assessed && parcel.settled === (parcel.entitled ?? parcel.displaced) &&
    !parcel.pendingLinked ? 'Possession' : 'Settlement'
}

function deliver(project, parcel, command, change) {
  const familyCode = code(command.familyCode, 'family code')
  const family = parcel.familyLinks.find(f => f.code === familyCode && f.primary)
  const benefit = command.benefit
  check(family && family.benefits.includes(benefit), 'Choose a benefit due on this parcel.')
  check(!family.delivered.includes(benefit), 'This benefit has already been delivered.', 409)
  for (const p of project.parcels) {
    const link = p.familyLinks.find(f => f.code === familyCode)
    if (!link) continue
    link.delivered.push(benefit)
    if (link.delivered.length === link.benefits.length) {
      if (link.primary) p.settled++
      else p.pendingLinked--
    }
    if (p.step === 'Settlement') p.step = settlementStep(p)
  }
  Object.assign(change, { familyCode, benefit, amount: family.delivered.length === family.benefits.length ? 1 : 0 })
}

function advanceParcel(project, parcel, command, note, at, change, secure) {
  const { action, amount } = command
  const step = (...allowed) => check(allowed.includes(parcel.step), 'That action is unavailable at this parcel stage.', 409)
  const quantity = (limit, unit) => check(Number.isSafeInteger(amount) && amount > 0 && amount <= limit,
    `Enter a whole number of ${unit} between 1 and ${limit}.`)
  if (action === 'handover') {
    step('Complete')
    check(!parcel.handoverAt, 'Handover is already confirmed.', 409)
    parcel.handoverAt = at
    return
  }
  check(parcel.step !== 'Complete', 'Possession is already recorded.', 409)
  if (action === 'release') {
    check(parcel.hold, 'There is no stay to release.', 409)
    delete parcel.hold
    return
  }
  check(!parcel.hold, 'Release the stay before proceeding with this parcel.', 409)
  switch (action) {
    case 'hold':
      parcel.hold = note
      return
    case 'survey':
      step('Survey')
      parcel.gps = observation(command.gps)
      parcel.step = 'Notification'
      return
    case 'consult':
      step('Notification')
      for (const key of ['assessment', 'consultation', 'consent']) {
        change[key] = required(command[key], key + ' record or exemption reason', 500)
      }
      parcel.consultedAt = at
      return
    case 'notify':
      step('Notification')
      check(!secure || parcel.consultedAt, 'Record the assessment and consultation first.', 409)
      parcel.notifiedAt = at
      parcel.step = 'Award'
      return
    case 'object':
      step('Award')
      check(!parcel.objection, 'Resolve the existing objection first.', 409)
      parcel.objection = note
      delete parcel.heardAt
      return
    case 'hearing':
      step('Award')
      check(parcel.objection, 'Log an objection before recording a hearing.', 409)
      parcel.heardAt = at
      return
    case 'resolve':
      step('Award')
      check(parcel.objection, 'There is no objection to resolve.', 409)
      check(!secure || parcel.heardAt, 'Record the hearing before resolving this objection.', 409)
      delete parcel.objection
      return
    case 'award':
      step('Award')
      check(!parcel.objection, 'Resolve the objection before issuing an award.', 409)
      quantity(Number.MAX_SAFE_INTEGER, 'rupees')
      if (secure) {
        parcel.allocations = apportion(amount, command.allocations)
        parcel.transactions = []
      }
      parcel.assessed = amount
      parcel.awardedAt = at
      parcel.step = 'Settlement'
      return
    case 'pay':
    case 'failed':
    case 'tender':
    case 'deposit':
    case 'reverse':
      if (action === 'reverse') step('Settlement', 'Possession')
      else step('Settlement')
      quantity(action === 'reverse' ? parcel.paid : parcel.assessed - parcel.paid, 'rupees')
      if (secure) reconcile(parcel, command, change)
      else parcel.paid += action === 'reverse' ? -amount : amount
      break
    case 'rehabilitate':
      step('Settlement')
      if (secure) deliver(project, parcel, command, change)
      else {
        quantity(parcel.displaced - parcel.settled, 'families')
        parcel.settled += amount
      }
      break
    case 'possess':
      step('Possession')
      check(parcel.assessed > 0 && settlementStep(parcel) === 'Possession' &&
        !parcel.objection, 'Resolve settlement and outstanding objections before possession.', 409)
      parcel.possessedAt = at
      parcel.step = 'Complete'
      return
    default:
      throw new RegisterError(400, 'Unknown parcel action.')
  }
  parcel.step = settlementStep(parcel)
}

const projectActions = ['submit', 'approve', 'return', 'reject', 'resubmit', 'close', 'extend']
const needsNote = ['return', 'reject', 'hold', 'release', 'object', 'resolve', 'notify', 'award', 'pay', 'reverse', 'rehabilitate', 'possess']
const secureActions = ['consult', 'hearing', 'handover', 'extend', 'failed', 'tender', 'deposit', 'assign']
const requiresEvidence = ['submit','resubmit','consult','notify','object','hearing','resolve','award','hold','release',
  'possess','handover','rehabilitate','extend',...financeActions]

function submission(project, principal) {
  check(project.parcels.every(p => p.familyLinks || (!p.families && !p.displaced)),
    'Enter a family code and benefit schedule for every affected family.')
  for (const p of project.parcels) {
    p.familyLinks ??= []
    p.entitled ??= 0
  }
  project.submitterId = principal.id
  project.ruleVersion = ruleVersion
  const { name, purpose, state, district, agency, sector, due, parcels } = project
  return { name, purpose, state, district, agency, sector, due, parcels: parcels.map(
    ({ village, survey, ulpin, area, families, displaced }) => ({ village, survey, ulpin, area, families, displaced })
  )}
}

export function applyCommand(project, actor, command, at, principal, assignee) {
  const { action, parcelId, amount } = command
  checkAction(actor, action)
  const secure = !!principal
  check(secure || (!project.ruleVersion && !secureActions.includes(action)), 'A verified identity is required.', 403)
  if (secure) {
    check(principal.role === actor && principal.id, 'Wrong principal for this action.', 403)
    check(action === 'submit' || project.ruleVersion === ruleVersion, 'This case needs a supported rule version.', 409)
  }
  check(command.version === project.version, 'This case has changed. Refresh and review the latest record.', 409)
  check(!['Closed', 'Rejected'].includes(project.stage), 'This case is read-only.', 409)
  const note = needsNote.includes(action) || command.note || (secure && !['submit','upload'].includes(action))
    ? required(command.note, 'Decision note', 4000) : ''
  const parcel = project.parcels.find(item => item.id === parcelId)
  if (parcelId !== undefined) check(parcel && !projectActions.includes(action), 'Invalid parcel for this action.')
  const change = { at, actor, action, parcelId, note }
  const assign=item=>{
    check(assignee?.id===command.surveyorId||command.surveyorId==='','Choose a verified field surveyor.',403)
    if(assignee){
      item.surveyorId=change.surveyorId=assignee.id
      item.surveyorName=change.surveyorName=assignee.name
    }else{
      delete item.surveyorId
      delete item.surveyorName
      change.surveyorName='District pool'
    }
  }
  if (secure) {
    if(actor==='Surveyor'){
      if(parcel)check(!parcel.surveyorId||parcel.surveyorId===principal.id,'This parcel is assigned to another field surveyor.',403)
      else if(action==='upload')check(!project.parcels.some(t=>t.surveyorId),'Choose a parcel for this survey document.',403)
    }
    Object.assign(change, { userId: principal.id, userName: principal.name, ruleVersion })
    if (requiresEvidence.includes(action)) check(command.file, 'Attach the supporting record.')
    if ((parcel || action === 'extend') && requiresEvidence.includes(action)) {
      const occurredOn = day(command.occurredOn, 'event date')
      check(occurredOn <= localDay(at), 'The event date cannot be in the future.')
      const prior = project.history.find(e => e.parcelId === parcelId && e.occurredOn)
      if (prior) check(occurredOn >= prior.occurredOn, 'The event date cannot precede ' + prior.occurredOn + '.')
      if (action === 'possess') {
        const codes = new Set(parcel.familyLinks.map(f => f.code))
        check(!project.history.some(e => e.action === 'rehabilitate' && codes.has(e.familyCode) && e.occurredOn > occurredOn),
          'The possession date cannot precede benefit delivery.')
      }
      change.occurredOn = occurredOn
    }
  }
  if (action === 'submit') {
    check(project.version === 0, 'This proposal has already been submitted.', 409)
    if (secure) change.proposal = submission(project, principal)
  } else if (action === 'upload') {
    check(command.file, 'Select a file to upload.')
  } else if (action === 'resubmit') {
    check(project.stage === 'Returned', 'Only returned proposals can be resubmitted.', 409)
    const revision = proposalFields(command.proposal, project.parcels)
    check(!secure || ['state','district','agency'].every(k => normalized(revision[k]) === normalized(project[k])),
      'A revision must remain in the original jurisdiction and agency.', 403)
    Object.assign(project, revision)
    if (secure) {
      change.proposal = submission(project, principal)
      delete project.correctionDue
    }
    project.stage = 'Submitted'
  } else if (['approve', 'return', 'reject'].includes(action)) {
    check(project.stage === 'Submitted', 'Only submitted proposals can be reviewed.', 409)
    check(!secure || !project.history.some(e => ['submit','resubmit'].includes(e.action) && e.userId === principal.id),
      'The submitting officer cannot review their own case.', 403)
    if (secure && action === 'return') {
      change.due = day(command.due, 'correction deadline')
      check(change.due >= localDay(at), 'Choose today or a later deadline.')
      project.correctionDue = change.due
    }
    if (secure && action === 'approve') project.originalDue = project.due
    if (secure && action === 'approve' && command.surveyorId) project.parcels.forEach(assign)
    project.stage = { approve: 'Approved', return: 'Returned', reject: 'Rejected' }[action]
  } else {
    check(project.stage === 'Approved', 'The proposal must be approved first.', 409)
    if (action === 'assign') {
      check(parcel && parcel.step==='Survey'&&!parcel.hold,'Only an open survey can be reassigned.',409)
      check((parcel.surveyorId||'')!==command.surveyorId,'Select a different officer or return the survey to the district pool.',409)
      assign(parcel)
    } else if (action === 'extend') {
      change.due = day(command.due, 'revised target date')
      check(change.due > project.due && change.due >= localDay(at), 'Choose a later target date that has not passed.')
      project.due = change.due
    } else if (action === 'close') {
      check(project.parcels.every(item => item.step === 'Complete' && !item.hold && !item.objection),
        'Record possession for every parcel before closing.', 409)
      check(!secure || project.parcels.every(item => item.handoverAt),
        'The receiving agency must confirm handover of every parcel.', 409)
      project.stage = 'Closed'
    } else {
      check(parcel, 'Select a parcel in this project.')
      advanceParcel(project, parcel, command, note, at, change, secure)
    }
  }
  if (['award', 'pay', 'reverse'].includes(action) || (!secure && action === 'rehabilitate')) change.amount = amount
  project.history.unshift(change)
  project.version += 1
  project.updated = at
}
