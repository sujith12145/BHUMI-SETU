import { useState } from 'react'
import { AlertCircle, ArrowRightLeft, CheckCircle2, FileText, Paperclip, X } from 'lucide-react'
import type { Actor, Command } from './model'
import { isDemo } from './session'
import { translate } from './CaseLanguage'

export function CaseNotice({ message, success = false }: { message: string; success?: boolean }) {
  if (!message) return null
  const Icon = success ? CheckCircle2 : AlertCircle
  return <div className={'cw-notice' + (success ? ' good' : '')} role={success ? 'status' : 'alert'}>
    <Icon size={17} /><span>{message}</span>
  </div>
}

export function SwitchRole({ role, onSwitch, label }: { role: Actor; onSwitch: (role: Actor) => void; label?: string }) {
  if (!isDemo()) return <small>Assigned to {role}. Your account cannot perform this action.</small>
  return <button type="button" className="cw-btn secondary" onClick={() => onSwitch(role)}>
    <ArrowRightLeft size={15} />{label || 'Switch to ' + role}
  </button>
}

interface AttachmentProps {
  file?: Command['file']
  change: (file?: Command['file']) => void
  onBusy: (busy: boolean) => void
  required?: boolean
  hi?: boolean
}
export function Attachment({ file, change, onBusy, required, hi }: AttachmentProps) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  function read(selected: File) {
    setError('')
    if (!/\.(pdf|jpe?g|png)$/i.test(selected.name) ||
        !['application/pdf','image/jpeg','image/png'].includes(selected.type)) {
      setError('Choose a PDF, JPG or PNG file.')
      return
    }
    if (!selected.size || selected.size > 3 * 1024 * 1024) {
      setError('Choose a non-empty file up to 3 MB.')
      return
    }
    const reader = new FileReader()
    setLoading(true)
    onBusy(true)
    reader.onload = () => change({ name: selected.name, data: String(reader.result) })
    reader.onerror = () => setError('Could not read this file. Choose another file.')
    reader.onloadend = () => { onBusy(false); setLoading(false) }
    reader.readAsDataURL(selected)
  }
  return <div className="cw-stack compact">
    {file ? <div className="cw-attached">
      <FileText size={18}/><span>{file.name}</span>
      <button type="button" aria-label={translate('Remove attachment',hi)} className="cw-icon-btn" onClick={() => change(undefined)}><X size={16}/></button>
    </div> : <label className="cw-upload">
      <input required={required} type="file" accept=".pdf,.jpg,.jpeg,.png" disabled={loading} onChange={e => {
        const chosen = e.target.files?.[0]
        e.target.value = ''
        if (chosen) read(chosen)
      }}/>
      <Paperclip size={17}/><span>{translate(loading ? 'Reading file…' : required ? 'Choose file' : 'Attach evidence (optional)',hi)}
      <small>{translate('PDF, JPG or PNG up to 3 MB',hi)}</small></span>
    </label>}
    <CaseNotice message={translate(error,hi)}/>
  </div>
}
