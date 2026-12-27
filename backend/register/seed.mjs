// Fictional portfolios for local evaluation. Durations are illustrative, not legal deadlines.
const locations = `Andaman and Nicobar Islands|South Andaman|Port Blair
Andhra Pradesh|Guntur|Tadikonda
Arunachal Pradesh|Papum Pare|Doimukh
Assam|Kamrup|Hajo
Bihar|Patna|Bikram
Chandigarh|Chandigarh|Daria
Chhattisgarh|Raipur|Arang
Dadra and Nagar Haveli and Daman and Diu|Daman|Dabhel
Delhi|South West Delhi|Najafgarh
Goa|North Goa|Pernem
Gujarat|Ahmedabad|Sanand
Haryana|Gurugram|Pataudi
Himachal Pradesh|Kangra|Palampur
Jammu and Kashmir|Jammu|Akhnoor
Jharkhand|Ranchi|Kanke
Karnataka|Bengaluru Rural|Devanahalli
Kerala|Ernakulam|Aluva
Ladakh|Leh|Choglamsar
Lakshadweep|Lakshadweep|Kavaratti
Madhya Pradesh|Indore|Mhow
Maharashtra|Pune|Chakan
Manipur|Imphal West|Wangoi
Meghalaya|East Khasi Hills|Mawphlang
Mizoram|Aizawl|Sairang
Nagaland|Dimapur|Chumoukedima
Odisha|Khordha|Jatni
Puducherry|Puducherry|Villianur
Punjab|Ludhiana|Khanna
Rajasthan|Jaipur|Chomu
Sikkim|Gangtok|Ranipool
Tamil Nadu|Chennai|Manali
Telangana|Rangareddy|Shamshabad
Tripura|West Tripura|Mohanpur
Uttar Pradesh|Gautam Buddha Nagar|Jewar
Uttarakhand|Dehradun|Doiwala
West Bengal|Howrah|Uluberia`.split('\n').map(line=>line.split('|'))
const sectors = ["Highways","Railways","Irrigation","Renewable energy","Urban development","Industry"]
const titles = ['Outer Ring Road','Railway Doubling','Lift Irrigation Scheme','Solar Park','Township Extension','Industrial Corridor']
const agencies = ['Road Development Authority','Rail Infrastructure Board','Water Resources Department','Green Energy Agency','Urban Development Authority','Industrial Development Board']
const coverage = [1,3,2,4,2,2,1,3,5,2,4,2,4,2,3,5,3,1,1,2,4,3,1,4,2,3,2,3,5,2,4,3,2,3,3,5]
export function createSeed(now=Date.now()){
  const out=[]
  const at = offset=>new Date(now+Math.round(offset*86400000)).toISOString()
  // Target dates use Indian civil time, like the dashboard's "days left" calculation.
  const day = offset=>new Date(now + offset * 86400000 + 19800000).toISOString().slice(0,10)
  const add=(n,idx,round,custom=false)=>{
    const [state,district,village]=locations[idx]
    const sector=custom?2:(idx+round*5+1)%6
    const name=custom?'Guntur Canal Modernisation':(round%2?village:district)+' '+titles[sector]
    const stage=custom?'Approved':n%5===0?'Closed':n%9===0?'Submitted':'Approved'
    const age=custom?95:stage==='Submitted'?8+n%7:100+(n*23)%265
    const id='LA-'+at(-age).slice(0,4)+'-'+String(1201-n).padStart(5,'0')
    const due=custom?12:stage==='Closed'?-10:stage==='Submitted'?55:(n%7===0?-1-n%24:18+(n*7)%114)
    const events=[]
    const event=(action,actor,offset,note,parcelId,amount)=>events.push({action,actor,at:at(offset),note,parcelId,amount})
    event('submit','Agency',-age,'Project proposal and survey schedule submitted')
    if(stage!=='Submitted')event('approve','Collector',-age+4,'Proposal accepted for field verification')
    const count=custom?4:6
    const parcels=Array.from({length:count},(_,i)=>{
      const acquired=stage==='Closed'||(stage==='Approved'&&i<(custom?2:coverage[idx]))
      const done=stage==='Closed'||(acquired && i<(custom?1:Math.max(1,coverage[idx]-1)))
      const step=done?'Complete':acquired?(n%3===2?'Possession':'Settlement'):stage==='Submitted'||i===count-1?'Survey':i===count-2&&!custom?'Notification':'Award'
      const pid=id+'-'+String.fromCharCode(65+i)
      const area=custom?[6,2,2,2][i]:Math.round((1+((idx*181+n*29+i*101)%1390)/10)*100)/100
      const families=custom?[5,1,2,2][i]:Math.ceil(area*0.72)
      const displaced=custom?[2,1,0,1][i]:Math.floor(families*0.18)
      const assessed=acquired?Math.round(area*(2100000+idx*75000)):0
      const paid=step==='Settlement'&&!custom?Math.floor(assessed*.45):assessed
      const settled=acquired&&step!=='Settlement'?displaced:0
      const parcel={id:pid,step,area,village,survey:custom?['128/2','129/1','131/3','132/1'][i]:(140+round*7+i)+'/'+(idx%7+1),families,displaced,assessed,paid,settled}
      const when=f=>-age+Math.round(age*f)+i*.07
      if(step!=='Survey'){
        parcel.gps={lat:null,lng:null,accuracy:null,time:at(when(.22))}
        event('survey','Surveyor',when(.22),'Survey register checked. No device coordinates supplied.',pid)
      }
      if(step!=='Survey'&&step!=='Notification'){
        parcel.notifiedAt=at(when(.33))
        event('notify','Collector',when(.33),'Publication reference NT-'+pid,pid)
      }
      if(acquired){
        parcel.awardedAt=at(when(.49))
        event('award','Collector',when(.49),'Award AW-'+pid,pid,assessed)
        if(paid)event('pay','Finance',when(.6),'Payment reference TR-'+pid,pid,paid)
        if(settled)event('rehabilitate','Rehabilitation',when(.65),'Housing and relocation verified',pid,settled)
      }
      if(done){
        parcel.possessedAt=at(when(.79))
        event('possess','Collector',when(.79),'Possession memorandum PM-'+pid,pid)
      }
      if(custom&&i===2){
        parcel.objection='Notified boundary differs from the survey map'
        event('object','Collector',-0.03,parcel.objection,pid)
      }
      if(!custom&&step==='Award'&&n%8===0&&i===3){
        parcel.hold='Court stay pending district review'
        event('hold','Collector',-4-n%5,parcel.hold,pid)
      }
      return parcel
    })
    if(stage==='Closed')event('close','Collector',-16-n%4,'Handover acknowledged and file closed')
    events.sort((a,b)=>b.at.localeCompare(a.at))
    out.push({id,name,stage,version:events.length,agency:agencies[sector],purpose:'Acquire the scheduled land for '+name+'.',sector:sectors[sector],state,district,created:at(-age),updated:events[0].at,due:day(due),parcels,history:events,documents:[]})
  }
  add(1,1,0,true)
  for(let round=0;round<4;round++)for(let idx=0;idx<locations.length;idx++){
    if(round===3&&idx%2===0)continue
    add(out.length+1,idx,round)
  }
  return out
}
