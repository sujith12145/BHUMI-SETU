import { useId, useRef, useState } from 'react'
import { Accessibility, CircleAlert, Database, Languages, Mail, ShieldCheck, X } from 'lucide-react'
import './PrivacyHelp.css'

type Support = {contact?:string; operator?:string; retention?:string}

// Never include the current URL, session or case details in an external link.
function cleanContact(value:unknown) {
  return typeof value==='string' && value.length<=254 &&
    /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value) ? value : ''
}

export function PrivacyHelp({hindi=false}:{hindi?:boolean}) {
  const id=useId()
  const modal=useRef<HTMLDialogElement>(null)
  const title=useRef<HTMLHeadingElement>(null)
  const button=useRef<HTMLButtonElement>(null)
  const [hi,language]=useState(hindi)
  const [support,update]=useState<Support>()
  const request=useRef<AbortController | null>(null)
  const email=cleanContact(support?.contact)
  const name=hindi?'गोपनीयता और सुगम्यता':'Privacy & accessibility'
  async function open(){
    const dialog=modal.current!
    language(hindi)
    update(undefined)
    dialog.showModal()
    dialog.scrollTop=0
    title.current?.focus({preventScroll:true})
    request.current?.abort()
    const controller=new AbortController()
    request.current=controller
    const timeout=window.setTimeout(()=>controller.abort(),8000)
    try{
      const response=await fetch('/api/v1/support',{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal})
      if(!response.ok)throw Error()
      const data=await response.json()
      if(request.current===controller)update({
        contact:cleanContact(data?.contact),
        operator:typeof data?.operator==='string'?data.operator:'',
        retention:typeof data?.retention==='string'?data.retention:'',
      })
    }catch{if(request.current===controller)update({})}
    finally{window.clearTimeout(timeout)}
  }
  return <>
    <button type="button" className="bh-notice-button" ref={button} aria-haspopup="dialog" onClick={open}>
      <ShieldCheck size={16}/>{name}
    </button>
    <dialog className="bh-notice" ref={modal} lang={hi?'hi':'en'} aria-labelledby={id} onClose={()=>{
      request.current?.abort()
      request.current=null
      button.current?.focus()
    }}>
      <div className="bh-notice-top">
        <h2 tabIndex={-1} ref={title} id={id}>{hi?'गोपनीयता और सुगम्यता':'Privacy & accessibility'}</h2>
        <button type="button" onClick={()=>modal.current?.close()} aria-label={hi?'बंद करें':'Close privacy information'}><X size={20}/></button>
      </div>
      <div className="bh-notice-owner">
        <span>{support?.operator||'BhumiSetu'}</span>
        <button type="button" onClick={()=>language(!hi)} lang={hi?'en':'hi'}><Languages size={17}/>{hi?'English':'हिन्दी'}</button>
      </div>
      <section>
        <h3><Database size={17}/>{hi?'जानकारी का उपयोग':'What the register uses'}</h3>
        <p>{hi?'कर्मचारी का नाम, ईमेल, भूमिका और कार्यक्षेत्र तय करते हैं कि वह किन मामलों पर काम कर सकता है। प्रवेश, बदलाव और फ़ाइलों तक पहुँच का रिकॉर्ड रखा जाता है।':
          'Staff names, work emails, roles and jurisdictions control access. The register logs sign-ins, changes and document access.'}</p>
        <p>{hi?'अधिकृत कर्मचारी भूमि अधिग्रहण के लिए सर्वेक्षण, स्थान, दस्तावेज़, परिवार कोड, मुआवज़े और पुनर्वास के रिकॉर्ड का उपयोग करते हैं। सार्वजनिक बुलेटिन में राष्ट्रीय अधिकारी द्वारा जारी कुल आँकड़े और सूचना दिखते हैं।':
          'Authorised teams use parcel locations, surveys, documents, family codes, compensation and resettlement records to manage land acquisition. The public bulletin shows totals and notices released by a national officer.'}</p>
        <p>{hi?'साइन इन के लिए सत्र कुकी का उपयोग होता है। ब्राउज़र में ऐप की फ़ाइलें, प्राथमिकताएँ और एन्क्रिप्ट किए गए सर्वेक्षण ड्राफ़्ट रह सकते हैं। ड्राफ़्ट सिंक करने के बाद साझा डिवाइस से साइन आउट करें।':
          'A session cookie keeps staff signed in. This browser may keep app files, preferences and encrypted survey drafts. Sync drafts and sign out before leaving a shared device.'}</p>
        <p><strong>{hi?'रिकॉर्ड रखने की अवधि':'Record retention'}</strong> · {support?.retention||
          (hi?'अवधि की जानकारी के लिए ज़िम्मेदार कार्यालय से संपर्क करें।':'Ask the responsible office for the retention period for your record.')}</p>
      </section>
      <section>
        <h3><Accessibility size={19}/>{hi?'सुलभ सहायता':'Accessibility help'}</h3>
        <p>{hi?'Tab या Shift + Tab से आगे या पीछे जाएँ। Esc से यह विंडो बंद करें। टेक्स्ट बड़ा करने के लिए ब्राउज़र का ज़ूम इस्तेमाल करें। किसी अन्य प्रारूप या सहायता के लिए पृष्ठ का नाम और समस्या बताएँ।':
          'Use Tab or Shift + Tab to move between controls, Esc to close this window, and browser zoom to enlarge text. To request another format or report a barrier, describe the page and the task you need help with.'}</p>
      </section>
      <section className="bh-notice-support">
        <h3><Mail size={18}/>{hi?'अनुरोध और शिकायतें':'Requests and grievances'}</h3>
        <p>{hi?'जानकारी देखने, सुधारने या हटाने का अनुरोध करने या शिकायत दर्ज करने के लिए ज़िम्मेदार कार्यालय से संपर्क करें। पहचान सत्यापन और दस्तावेज़ के लिए सुरक्षित माध्यम पूछें।':
          'Contact the responsible office to request access, correction or erasure, or to raise a grievance. Ask how to verify your identity and share supporting documents securely.'}</p>
        <div role="status">
          {!support?(hi?'संपर्क जानकारी लोड हो रही है…':'Loading contact details…'):
            email?<a href={'mailto:'+email}>{email}</a>:<p>{hi?'यहाँ कोई ईमेल उपलब्ध नहीं है। संबंधित ज़िला कार्यालय की आधिकारिक निर्देशिका या अपने विभाग की सहायता सेवा का उपयोग करें।':
              'No email is available here. Use the relevant district office’s official directory or your department’s help desk.'}</p>}
        </div>
        <p className="bh-notice-alert"><CircleAlert size={17}/>{hi?'यदि आपको कोई निजी रिकॉर्ड ग़लती से दिखे, तो समय और पृष्ठ का नाम तुरंत बताएँ। पासवर्ड, कोड, पहचान संख्या या दस्तावेज़ ईमेल में न भेजें।':
          'If you see a private record by mistake, report the time and page immediately. Never email passwords, codes, identity numbers or case files.'}</p>
      </section>
    </dialog>
  </>
}
