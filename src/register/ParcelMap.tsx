import { useRef, useState } from 'react'
import { ArrowUpFromLine, Download, LocateFixed, Scan, X } from 'lucide-react'
import { canalExample, parcelIndex, parseBoundaries, type Boundary } from './parcelLayer'
import type { Project } from './model'
import { isDemo } from './session'
import { date } from './data'

type Props = {
  register:ReturnType<typeof parcelIndex>
  boundaries:Boundary[]
  selected?:Boundary
  focus:(id:string)=>void
}

export function BoundaryTools({rows,register,boundaries,selected,focus,load,download,preview,signedCount}:Props & {
  rows:Project[]
  preview:boolean
  signedCount:number
  load:(items:Boundary[], example:boolean)=>void
  download:()=>void
}){
  const input=useRef<HTMLInputElement>(null)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const sample=isDemo()&&rows.find(p=>p.name==='Guntur Canal Modernisation' && p.parcels.length===4 && p.id.endsWith('-01200'))
  async function read(file:File){
    setBusy(true)
    setError('')
    try{
      if(file.size>1_048_576)throw new Error('Choose a GeoJSON file no larger than 1 MB.')
      const data=JSON.parse(await file.text())
      load(parseBoundaries(data,register),false)
    }catch(e){
      setError(e instanceof SyntaxError ? 'Invalid JSON. Check your file and try again.' : e instanceof Error ? e.message : 'Unable to read the file.')
    }finally{setBusy(false)}
  }
  return <div className="lm-list">
    <div className="lm-tools">
      <h3>{preview?'Local preview':signedCount?'Signed boundaries':'Overlay a parcel schedule'}</h3>
      {!isDemo()&&<p>{signedCount?signedCount+' parcels have a boundary from a signed import.':'No signed cadastral records in the current selection.'}</p>}
      <p>Load a WGS84 GeoJSON FeatureCollection of simple polygons. Match each feature to a parcel in this view using <b>parcelId</b> or <b>ulpin</b> in its properties.</p>
      <input hidden type="file" ref={input} accept=".geojson,.json" aria-label="Boundary file" onChange={e=>{
        const file=e.currentTarget.files?.[0]
        e.currentTarget.value=''
        if(file)void read(file)
      }}/>
      <div className="lm-toolrow">
        <button className="lm-pin-count" disabled={busy} onClick={()=>input.current?.click()}><ArrowUpFromLine size={15}/>Load GeoJSON</button>
        {sample && <button className="lm-link" disabled={busy} onClick={()=>{setError('');load(canalExample(sample),true)}}>Show example</button>}
      </div>
      {error && <p role="alert">{error}</p>}
      <p>Local files stay on this device. The preview ends when you leave the map. It never changes the register.</p>
      {isDemo()&&!boundaries.length && <p>{sample?'Try the four fictional Guntur parcels and export them as a template.':'Clear filters to try the Guntur example.'}</p>}
      {(preview||boundaries.length>0) && <div className="lm-toolrow">
        {boundaries.length>0&&<button className="lm-link" onClick={download}><Download size={14}/>Export GeoJSON</button>}
        {preview&&<button className="lm-link" onClick={()=>{setError('');load([],false)}}><X size={14}/>{signedCount?'Restore signed layer':'Clear layer'}</button>}
      </div>}
    </div>
    {boundaries.map(({id})=>{
      const {parcel,project}=register.get(id)!
      return <button className="lm-row lm-layer-row" key={id} aria-pressed={selected?.id===id} onClick={()=>focus(id)}>
        <LocateFixed size={17}/>
        <span><strong>{parcel.village} · {parcel.survey}</strong><small>{project.name}</small>
          {!preview&&parcel.boundary&&<small>{parcel.boundary.source} · {date(parcel.boundary.asOf)}</small>}</span>
        <b>{parcel.area} ha</b>
      </button>
    })}
  </div>
}

export function ParcelMap({register,boundaries,selected,focus}:Props){
  // Local equirectangular preview. Only the recorded register area is displayed.
  let west=180,south=90,east=-180,north=-90
  for (const shape of selected?[selected]:boundaries) for(const [lng,lat] of shape.ring){
    west=Math.min(west,lng);south=Math.min(south,lat);east=Math.max(east,lng);north=Math.max(north,lat)
  }
  const lon=(west+east)/2, lat=(south+north)/2
  const aspect=Math.max(.001,Math.cos(lat*Math.PI/180))
  const scale=330/Math.max((east-west)*aspect,north-south,.000001)
  const x=(v:number)=>220+(v-lon)*aspect*scale
  const y=(v:number)=>220-(v-lat)*scale
  return <div className="lm-preview">
    <svg viewBox="0 0 440 440" aria-label="Indicative parcel overlay" role="group">
      {boundaries.map(({id,ring})=>{
        const {parcel}=register.get(id)!
        const cx=(Math.max(...ring.map(p=>p[0]))+Math.min(...ring.map(p=>p[0])))/2
        const cy=(Math.max(...ring.map(p=>p[1]))+Math.min(...ring.map(p=>p[1])))/2
        return <g key={id} onClick={()=>focus(id)} className="lm-shape" data-active={id===selected?.id}>
          <polygon points={ring.map(([a,b])=>x(a)+','+y(b)).join(' ')}><title>{parcel.village} · {parcel.survey}</title></polygon>
          {(!selected && boundaries.length<=6 || id===selected?.id) &&
            <text x={x(cx)} y={y(cy)} textAnchor="middle" dominantBaseline="middle">{parcel.survey.slice(0,12)}</text>}
        </g>
      })}
      {boundaries.map(({id})=>{
        const gps=register.get(id)!.parcel.gps
        return gps?.lng!=null && gps.lat!=null && <circle key={id} cx={x(gps.lng)} cy={y(gps.lat)} r="6" fill="#d76826" stroke="#fff" strokeWidth="2"><title>Field observation</title></circle>
      })}
    </svg>
    <div className="lm-overlay-label">N ↑ &nbsp; {lat.toFixed(5)}°, {lon.toFixed(5)}°</div>
    {selected && <button className="lm-pin-count" onClick={()=>focus('')}><Scan size={14}/>Fit all</button>}
  </div>
}
