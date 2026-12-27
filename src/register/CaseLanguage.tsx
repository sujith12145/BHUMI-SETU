import { useState } from 'react'
import { Languages } from 'lucide-react'
import { isDemo } from './session'

// Only labels change. Submitted identifiers and the API's enumerated values
// stay identical when users switch languages in the middle of a survey.
const terms = new Map(Object.entries({
  'Project details': 'परियोजना का विवरण',
  'Land parcels': 'भूखंड',
  'Review & submit': 'जाँचें और भेजें',
  'New proposal': 'नया प्रस्ताव',
  'Revise proposal': 'प्रस्ताव में सुधार करें',
  'Create a land acquisition case for district scrutiny.': 'जिला स्तर पर जाँच के लिए भूमि अधिग्रहण का प्रस्ताव तैयार करें।',
  'Update the proposal and resubmit it.': 'प्रस्ताव में सुधार करें और फिर भेजें।',
  'Back': 'वापस',
  'Back to case': 'मामले पर वापस जाएँ',
  'Proposal summary': 'प्रस्ताव का सारांश',
  'Untitled project': 'परियोजना का नाम दर्ज करें',
  'Location pending': 'स्थान दर्ज करें',
  'Parcels': 'भूखंड',
  'Area proposed': 'प्रस्तावित क्षेत्रफल',
  'Affected families': 'प्रभावित परिवार',
  'Project name': 'परियोजना का नाम',
  'e.g. North bank irrigation canal': 'जैसे उत्तरी तट सिंचाई नहर',
  'Requiring agency': 'भूमि की माँग करने वाली संस्था',
  'Department or organisation': 'विभाग या संस्था',
  'Sector': 'क्षेत्र',
  'Select sector': 'क्षेत्र चुनें',
  'Highways': 'राजमार्ग',
  'Railways': 'रेलवे',
  'Irrigation': 'सिंचाई',
  'Renewable energy': 'नवीकरणीय ऊर्जा',
  'Urban development': 'शहरी विकास',
  'Industry': 'उद्योग',
  'State or union territory': 'राज्य या केंद्र शासित प्रदेश',
  'Select state or UT': 'राज्य या केंद्र शासित प्रदेश चुनें',
  'District': 'जिला',
  'District name': 'जिले का नाम',
  'Your account sets the requiring agency and jurisdiction. Drafts stay in this form until submitted.':
    'आपके खाते से संस्था और अधिकार क्षेत्र तय होते हैं। प्रस्ताव भेजने तक जानकारी केवल इसी फ़ॉर्म में रहती है।',
  'Project purpose': 'परियोजना का उद्देश्य',
  'Describe the land requirement and the intended public benefit.': 'भूमि की आवश्यकता और जनहित का विवरण दें।',
  'Target date': 'लक्ष्य तिथि',
  'Continue': 'आगे बढ़ें',
  'Cancel': 'रद्द करें',
  'Previous': 'पिछला चरण',
  'Parcel': 'भूखंड',
  'Remove parcel': 'भूखंड हटाएँ',
  'Village': 'गाँव',
  'Village name': 'गाँव का नाम',
  'Survey number': 'सर्वेक्षण संख्या',
  'e.g. 148/2A': 'जैसे 148/2A',
  'Area (ha)': 'क्षेत्रफल (हेक्टेयर)',
  'ha': 'हेक्टेयर',
  'ULPIN (optional)': 'ULPIN (वैकल्पिक)',
  'Land parcel ID': 'भूखंड पहचान संख्या',
  'Add parcel': 'भूखंड जोड़ें',
  'Family entitlements': 'परिवार के देय लाभ',
  'Use case-specific codes only. Repeat a code on linked parcels with the same benefits. Leave empty if no families are affected.':
    'केवल इसी मामले के परिवार कोड का उपयोग करें। अन्य भूखंडों पर भी एक ही परिवार के लिए वही कोड और लाभ दर्ज करें। कोई परिवार प्रभावित न हो तो इसे खाली छोड़ें।',
  'Family code': 'परिवार का कोड',
  'Remove family': 'परिवार हटाएँ',
  'Displaced': 'विस्थापित',
  'Benefits due': 'देय लाभ',
  'Housing': 'आवास',
  'Relocation': 'स्थानांतरण',
  'Livelihood': 'आजीविका',
  'Other': 'अन्य',
  'Add affected family': 'प्रभावित परिवार जोड़ें',
  'Edit details': 'विवरण बदलें',
  'Agency': 'संस्था',
  'District, state': 'जिला, राज्य',
  'Land schedule': 'भूखंडों की सूची',
  'Edit parcels': 'भूखंडों में बदलाव करें',
  'linked families': 'संबंधित परिवार',
  'Correction note': 'सुधार का विवरण',
  'Revised plan': 'संशोधित योजना',
  'Proposal plan': 'प्रस्तावित योजना',
  'Required': 'अनिवार्य',
  'The district collector will review this proposal.': 'जिला कलेक्टर इस प्रस्ताव की जाँच करेंगे।',
  'Submitting…': 'भेजा जा रहा है…',
  'Resubmit proposal': 'प्रस्ताव दोबारा भेजें',
  'Submit proposal': 'प्रस्ताव भेजें',
  'Attach the proposed plan.': 'प्रस्तावित योजना संलग्न करें।',
  'Submission failed. Review the proposal and try again.': 'प्रस्ताव नहीं भेजा गया। जानकारी जाँचकर फिर प्रयास करें।',
  'A survey number appears twice in the same village. Enter a unique survey number or subdivision.':
    'एक ही गाँव में सर्वेक्षण संख्या दो बार दर्ज हुई है। अलग सर्वेक्षण संख्या या उपविभाग दर्ज करें।',
  'Use the same displacement status and benefits wherever a family appears.':
    'हर भूखंड पर एक ही परिवार के लिए विस्थापन की स्थिति और लाभ एक समान रखें।',
  'A family code appears twice on the same parcel.': 'एक भूखंड पर परिवार का कोड दो बार दर्ज हुआ है।',
  'Each ULPIN must identify one parcel.': 'हर भूखंड के लिए अलग ULPIN दर्ज करें।',
  'Choose file': 'फ़ाइल चुनें',
  'Attach evidence (optional)': 'प्रमाण संलग्न करें (वैकल्पिक)',
  'PDF, JPG or PNG up to 3 MB': 'PDF, JPG या PNG, अधिकतम 3 MB',
  'Reading file…': 'फ़ाइल पढ़ी जा रही है…',
  'Remove attachment': 'संलग्न फ़ाइल हटाएँ',
  'Choose a PDF, JPG or PNG file.': 'PDF, JPG या PNG फ़ाइल चुनें।',
  'Choose a non-empty file up to 3 MB.': '3 MB तक की ऐसी फ़ाइल चुनें जो खाली न हो।',
  'Could not read this file. Choose another file.': 'फ़ाइल नहीं पढ़ी जा सकी। दूसरी फ़ाइल चुनें।',
  'Next action': 'अगला कदम',
  'Action': 'कार्रवाई',
  'Surveyor': 'सर्वेक्षक',
  'Record field survey': 'स्थल सर्वेक्षण दर्ज करें',
  'Place stay': 'रोक आदेश दर्ज करें',
  'Extend target date': 'लक्ष्य तिथि बढ़ाएँ',
  'Verify the survey number and record observations at the site.': 'सर्वेक्षण संख्या जाँचें और स्थल पर किए गए अवलोकन दर्ज करें।',
  'Capture GPS': 'GPS स्थान दर्ज करें',
  'Clear location': 'स्थान हटाएँ',
  'Locating…': 'स्थान खोज रहे हैं…',
  'GPS is optional. Missing coordinates stay blank.': 'GPS वैकल्पिक है। स्थान उपलब्ध न हो तो इसे खाली छोड़ दें।',
  'GPS is unavailable. Location left blank.': 'GPS उपलब्ध नहीं है। स्थान खाली है।',
  'Location unavailable. Check permissions or save without a location.': 'स्थान नहीं मिला। अनुमति जाँचें या बिना स्थान के सहेजें।',
  'Field observations': 'स्थल पर अवलोकन',
  'Saving…': 'सहेजा जा रहा है…',
  'Survey pending sync': 'सर्वेक्षण का सिंक लंबित है',
  'This survey is saved on this device. Stay on this parcel as Surveyor to retry on reconnect.':
    'सर्वेक्षण इस उपकरण पर सहेजा गया है। कनेक्शन लौटने पर फिर प्रयास करने के लिए सर्वेक्षक के रूप में इसी भूखंड को खुला रखें।',
  'Sync survey': 'सर्वेक्षण सिंक करें',
  'Move to form for review': 'जाँच के लिए फ़ॉर्म में लाएँ',
  'Remove local copy': 'स्थानीय प्रति हटाएँ',
  'Unable to clear the local draft.': 'स्थानीय प्रति नहीं हट सकी।',
  'Saved to the case history.': 'मामले के इतिहास में सहेजा गया।',
  'Unable to save on this device. Keep this page open and retry when connected.':
    'इस उपकरण पर जानकारी नहीं सहेजी गई। पेज खुला रखें और कनेक्शन मिलने पर फिर प्रयास करें।',
  'This case has changed. Refresh and review the latest record.': 'मामले में बदलाव हुआ है। पेज फिर लोड करें और नवीनतम रिकॉर्ड जाँचें।',
  'Enter the decision or evidence reference.': 'निर्णय या प्रमाण का संदर्भ दर्ज करें।',
  'Unable to save. Try again.': 'सहेजा नहीं जा सका। फिर प्रयास करें।',
}))

export const translate = (text: string, hindi?: boolean) => hindi ? terms.get(text) ?? text : text
const preference = 'bhumi.forms.hi'
export function useFormLanguage() {
  const [hi, setHi] = useState(() => {
    try { return !isDemo() && localStorage.getItem(preference) === '1' }
    catch { return false }
  })
  function select(next: boolean) {
    setHi(next)
    try { localStorage.setItem(preference, next ? '1' : '0') }
    catch { /* The current form remains usable without persistent preferences. */ }
  }
  const control = !isDemo() && <div className="cw-language" role="group" aria-label={hi ? 'फ़ॉर्म की भाषा' : 'Form language'}>
    <Languages size={16}/>
    <button type="button" lang="en" aria-pressed={!hi} onClick={() => select(false)}>English</button>
    <button type="button" lang="hi" aria-pressed={hi} onClick={() => select(true)}>हिन्दी</button>
  </div>
  return { hi, control, t: (text: string) => translate(text, hi) }
}
