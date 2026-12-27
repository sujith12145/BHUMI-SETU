import { useMemo, useRef, useState } from 'react'
import { ArrowUpRight, ChevronRight, Download, LocateFixed, MapPin, MapPinOff, Search, X } from 'lucide-react'
import { date, mapValues, number, percent, summarise } from './data'
import { IndiaMap } from './IndiaMap'
import { ParcelMap, BoundaryTools } from './ParcelMap'
import { exportLayer, parcelIndex, type Boundary } from './parcelLayer'
import { saveBlob } from './api'
import { currentUser, isDemo, requestJSON } from './session'
import type { Navigation } from './Overview'
import type { Project } from './model'
import './LandMap.css'

function observations(projects: Project[]) {
  let missing = 0
  const pins = projects.flatMap(project => project.parcels.flatMap(parcel => {
    const gps = parcel.gps
    if (!gps) return []
    if (gps.lat == null || gps.lng == null || !Number.isFinite(gps.lat) || !Number.isFinite(gps.lng)) {
      missing++
      return []
    }
    return [{
      id: parcel.id, label: parcel.village + ' · ' + parcel.survey,
      lat: gps.lat, lng: gps.lng, accuracy: gps.accuracy, time: gps.time, project,
    }]
  }))
  return { missing, pins }
}

export function LandMap({ rows, context, region, setRegion, filter, go, open }: Navigation) {
  const [tab, setTab] = useState<'projects' | 'pins' | 'boundaries'>('projects')
  const [layer, setLayer] = useState<{ items:Boundary[]; example:boolean }>({items:[],example:false})
  const [selected, select] = useState('')
  const [exportError,setExportError]=useState('')
  const viewer=currentUser()
  const gpsAllowed=isDemo()||['Surveyor','Agency','Collector'].includes(viewer?.role||'')
  const register = useMemo(()=>parcelIndex(rows),[rows])
  const signed=useMemo(()=>rows.flatMap(p=>p.parcels.flatMap(t=>t.boundary?[{id:t.id,ring:t.boundary.ring}]:[])),[rows])
  const preview=layer.items.length>0
  const boundaries = preview ? layer.items.filter(b=>register.has(b.id)) : signed
  const fit = boundaries.find(b=>b.id===selected)
  const record = fit&&!preview?register.get(fit.id)?.parcel.boundary:undefined
  const shapeTab=tab==='boundaries'
  function focus(id:string) {
    select(id)
    if (panel.current && panel.current.getBoundingClientRect().top < 0) panel.current.scrollIntoView({block:'start'})
  }
  const [pointId, setPointId] = useState('')
  const [search, setSearch] = useState(filter || '')
  const panel = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const { missing, pins } = useMemo(() => observations(rows), [rows])
  const active = pins.find(pin => pin.id === pointId)
  const values = useMemo(() => mapValues(context), [context])
  const total = useMemo(() => summarise(rows), [rows])
  const needle = search.trim().toLowerCase()
  const contains = (...words: string[]) => words.some(word => word.toLowerCase().includes(needle))
  const projects = rows
    .filter(p => contains(p.name, p.district, p.state, p.id, p.agency))
    .sort((a, b) => a.state.localeCompare(b.state))
  const matches = pins.filter(p => contains(p.label, p.id, p.project.district, p.project.name, p.project.state))
  const pinTab = tab === 'pins'

  function resetList() {
    setSearch('')
    setPointId('')
    list.current?.scrollTo(0, 0)
  }

  function selectState(state: string) {
    resetList()
    setTab('projects')
    setRegion(state)
  }

  function selectPin(id: string) {
    setTab('pins')
    setSearch('')
    setPointId(id)
    if (panel.current && panel.current.getBoundingClientRect().top < 0) {
      panel.current.scrollIntoView({ block: 'start' })
    }
  }

  async function download(polygons:boolean){
    setExportError('')
    if(!polygons&&!gpsAllowed)return
    const geojson=exportLayer(register, polygons?boundaries:undefined, layer.example)
    try {
      if(!isDemo()){
        await requestJSON('/api/v1/export',{format:polygons?'boundary.geojson':'survey.geojson', count:geojson.features.length})
        if(currentUser()?.id!==viewer?.id)return
      }
      saveBlob(polygons ? (layer.example?'Guntur-example':preview?'Local-boundaries':'Register-boundaries')+'.geojson' : 'Field-surveys.geojson',
        new Blob([JSON.stringify(geojson)],{type:'application/geo+json'}))
    } catch(error){setExportError(error instanceof Error?error.message:'Export could not be recorded. Try again.')}
  }
  return <div className="lm-page">
    {exportError&&<p className="bs-warning" role="alert">{exportError}</p>}
    <div className="lm-grid">
      <section className="lm-panel lm-visual" ref={panel}>
        <header className="lm-head">
          <div>
            <h2>{shapeTab && boundaries.length ? 'Parcel boundaries' : 'Land acquisition by state'}</h2>
            <p>{shapeTab && boundaries.length ? layer.example?'Fictional example · Indicative only':preview?'Temporary local overlay · Unverified':'From signed cadastral records' : 'Share of proposed area acquired'}</p>
          </div>
          {gpsAllowed&&<button type="button" className="lm-pin-count" onClick={() => { resetList(); setTab('pins') }}>
            <MapPin size={15}/>{number(pins.length)} GPS {pins.length === 1 ? 'point' : 'points'}
          </button>}
        </header>
        <div className="lm-canvas">
          {shapeTab && boundaries.length ? <ParcelMap register={register} boundaries={boundaries} selected={fit} focus={focus}/> :
            <IndiaMap values={values} selected={region} onSelect={selectState} expanded
              points={pins} selectedPoint={active?.id} onPoint={selectPin}/>}
        </div>
        {shapeTab && boundaries.length ? <div className="lm-detail">
          <div><h3>{fit ? register.get(fit.id)!.project.name : number(boundaries.length)+' mapped parcels'}</h3>
          <p>{fit ? 'Survey '+register.get(fit.id)!.parcel.survey+' · '+number(register.get(fit.id)!.parcel.area,4)+' ha registered' : 'Select a boundary to fit it to the map.'}</p>
          {record&&<p>{record.source} · {date(record.asOf)} · Batch {record.batch}</p>}</div>
          {fit && <button className="lm-link" onClick={()=>open(register.get(fit.id)!.project.id,fit.id)}>Open parcel <ArrowUpRight size={15}/></button>}
        </div> : active ? <div className="lm-detail">
          <div>
            <h3>{active.label}</h3>
            <p>{active.lat.toFixed(5)}, {active.lng.toFixed(5)}
              {active.accuracy != null && ' ± ' + number(active.accuracy, 1) + ' m'} · {date(active.time)}</p>
          </div>
          <button className="lm-link" type="button" onClick={() => open(active.project.id, active.id)}>
            Open parcel <ArrowUpRight size={15}/>
          </button>
          <button className="lm-close" type="button" aria-label="Clear selected point" onClick={() => setPointId('')}><X size={16}/></button>
        </div> : <dl className="lm-totals" aria-label="Area in current selection">
          {([['Proposed', total.proposed], ['Acquired', total.acquired], ['Possession', total.possession]] as const)
            .map(([label, ha]) => <div key={label}><dt>{label}</dt><dd>{number(ha)} <small>ha</small></dd></div>)}
        </dl>}
      </section>
      <section className="lm-panel lm-side">
        <div className="lm-switch" role="group" aria-label="Browse map records" style={gpsAllowed?undefined:{gridTemplateColumns:'1fr 1fr'}}>
          <button type="button" aria-pressed={tab==='projects'} onClick={() => { resetList(); setTab('projects') }}>
            Projects <span>{number(rows.length)}</span>
          </button>
          {gpsAllowed&&<button type="button" aria-pressed={pinTab} onClick={() => { resetList(); setTab('pins') }}>
            GPS points <span>{number(pins.length)}</span>
          </button>}
          <button type="button" aria-pressed={shapeTab} onClick={() => {resetList();setTab('boundaries')}}>Boundaries</button>
        </div>
        {shapeTab ? <BoundaryTools rows={rows} register={register} boundaries={boundaries} selected={fit} focus={focus} preview={preview} signedCount={signed.length}
          load={(items,example)=>{setLayer({items,example});focus('')}} download={()=>download(true)}/> : <>
        {(!pinTab || pins.length > 0) && <label className="lm-search">
          <Search size={16}/>
          <input type="search" value={search}
            placeholder={pinTab ? 'Find a village or survey' : 'Find a project, state or district'}
            aria-label={pinTab ? 'Search GPS points' : 'Search map projects'}
            onChange={e => { setSearch(e.target.value); list.current?.scrollTo(0, 0) }}/>
        </label>}
        <div className="lm-list" ref={list}>
          {pinTab && pins.length>0 && <button className="lm-link lm-export" onClick={()=>download(false)}><Download size={15}/>Export all {pins.length} points as GeoJSON</button>}
          {pinTab && missing > 0 && <p className="lm-hint">
            {number(missing)} {missing === 1 ? 'survey has' : 'surveys have'} no GPS coordinates.
          </p>}
          {pinTab && matches.map(pin =>
            <div className="lm-pin-row" key={pin.id} data-active={pin.id === pointId}>
              <button type="button" className="lm-row" onClick={() => selectPin(pin.id)} aria-pressed={pin.id === pointId}>
                <LocateFixed size={17}/>
                <span><strong>{pin.label}</strong><small>{pin.project.name}</small></span>
              </button>
              <button type="button" className="lm-open" title="Open parcel" aria-label={'Open parcel ' + pin.label}
                onClick={() => open(pin.project.id, pin.id)}><ArrowUpRight size={16}/></button>
            </div>
          )}
          {!pinTab && projects.map((project, i) => {
            const area = summarise([project])
            const acquired = percent(area.acquired, area.proposed)
            return <div key={project.id}>
              {project.state !== projects[i - 1]?.state && <div className="lm-group">
                {region ? project.state : <button type="button" onClick={() => selectState(project.state)}>
                  {project.state}<ChevronRight size={13}/>
                </button>}
              </div>}
              <button type="button" className="lm-row" onClick={() => open(project.id)}>
                <span>
                  <strong>{project.name}</strong>
                  <small>{project.district} · {project.stage === 'Rejected' ? 'Rejected' : number(area.proposed) + ' ha'}</small>
                </span>
                {area.proposed > 0 && <span className="lm-amount" title={number(area.acquired) + ' ha acquired'}>
                  {acquired}%<progress max="100" value={acquired} aria-label="Area acquired"/>
                </span>}
                <ChevronRight size={15}/>
              </button>
            </div>
          })}
          {(pinTab ? matches : projects).length === 0 && <div className="lm-empty">
            <MapPinOff size={30} strokeWidth={1.4}/>
            {needle ? <>
              <h3>No matches</h3>
              <button type="button" className="lm-link" onClick={resetList}>Clear search</button>
            </> : pinTab ? <>
              <h3>No GPS points yet</h3>
              <p>Locations appear here when a field survey includes device coordinates.</p>
              <button type="button" className="lm-link" onClick={() => go('field')}>Open field surveys <ArrowUpRight size={14}/></button>
            </> : <>
              <h3>No projects in this selection</h3>
              <p>Try a different district or sector.</p>
            </>}
          </div>}
        </div>
        </>}
      </section>
    </div>
  </div>
}
