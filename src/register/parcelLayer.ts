import {simpleRing} from './ring.mjs'
import type { Parcel, Project } from './model'

type Point = [number, number]
type Link = { parcel: Parcel; project: Project }
export type Boundary = { id: string; ring: Point[] }

export function parcelIndex(projects: Project[]) {
  return new Map(projects.flatMap(project => project.parcels.map(parcel => [parcel.id, {project, parcel}] as const)))
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function parseBoundaries(source:unknown, register: Map<string,Link>):Boundary[] {
  if (!object(source) || source.type!=='FeatureCollection' || !Array.isArray(source.features) ||
      !source.features.length || source.features.length>200 || 'crs' in source) {
    throw new Error('Choose a WGS84 GeoJSON FeatureCollection with 1 to 200 features and no custom CRS.')
  }
  const codes = new Map<string,string|null>()
  for (const [id,{parcel}] of register){
    const code=parcel.ulpin?.trim().toUpperCase()
    if (code) codes.set(code, codes.has(code) ? null : id)
  }
  const seen=new Set<string>()
  return source.features.map((feature:unknown,i:number)=>{
    const line='Feature '+(i+1)
    if (!object(feature) || feature.type!=='Feature' || !object(feature.properties) ||
        !object(feature.geometry) || feature.geometry.type!=='Polygon' ||
        !Array.isArray(feature.geometry.coordinates) || feature.geometry.coordinates.length!==1 ||
        !simpleRing(feature.geometry.coordinates[0])) {
      throw new Error(line+' needs a simple closed polygon of 4–256 longitude/latitude pairs, without holes or crossings.')
    }
    const {parcelId,ulpin}=feature.properties
    const lookup=typeof ulpin==='string'&&ulpin.trim() ? codes.get(ulpin.trim().toUpperCase()) : undefined
    const id=parcelId ?? lookup
    if (typeof id!=='string' || !register.has(id) ||
        (ulpin!=null && ulpin!=='' && lookup!==id) || seen.has(id)) {
      throw new Error(line+' must match one unique parcelId or ulpin in this selection. Check duplicate or conflicting references.')
    }
    seen.add(id)
    return {id, ring:feature.geometry.coordinates[0]}
  })
}

// Fictional adjoining lots created solely to demonstrate selection and file exchange.
export function canalExample(project:Project):Boundary[] {
  const start=80.439, lat=16.418
  return project.parcels.map((parcel,i)=>{
    const x=i===0 ? start : start+.00282+(i-1)*.00094
    const end=x+(i===0 ? .00282 : .00094)
    return {id:parcel.id,ring:[[x,lat],[end,lat],[end+.00025,lat+.00199],[x+.00025,lat+.00199],[x,lat]]}
  })
}

export function exportLayer(register: Map<string,Link>, boundaries?: Boundary[], example=false) {
  const ids=boundaries?.map(item=>item.id) ?? Array.from(register.keys())
  return {type:'FeatureCollection',features:ids.flatMap((id,i)=>{
    const link=register.get(id)
    if (!link) return []
    const {project,parcel}=link
    const gps=parcel.gps
    if (!boundaries && (gps?.lng==null || gps.lat==null)) return []
    return [{
      type:'Feature',
      properties:{
        parcelId:id, ulpin:parcel.ulpin, projectId:project.id, survey:parcel.survey, village:parcel.village,
        source:boundaries ? example ? 'Fictional example' : boundaries[i].ring===parcel.boundary?.ring ? parcel.boundary.source : 'Unverified local boundary' : 'Register survey',
        ...(boundaries && boundaries[i].ring===parcel.boundary?.ring ? {batch:parcel.boundary.batch,asOf:parcel.boundary.asOf}:{}),
        ...(!boundaries && {accuracy_m:gps?.accuracy, captured:gps?.time}),
      },
      geometry:boundaries ? {type:'Polygon',coordinates:[boundaries[i].ring]} : {type:'Point',coordinates:[gps?.lng,gps?.lat]},
    }]
  })}
}
