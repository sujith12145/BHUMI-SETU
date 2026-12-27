import { useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Info, Minus, Plus, Scan } from 'lucide-react'
import atlas from './india-atlas.json'
import './IndiaMap.css'

interface MapProps {
  values: Record<string, number>
  selected: string
  onSelect: (state: string) => void
  expanded?: boolean
  points?: { lat: number; lng: number; label: string; id: string }[]
  onPoint?: (id: string) => void
  selectedPoint?: string
}

const bands = ['#c3edd8', '#8ddcba', '#4ec79c', '#16946f', '#00664d']
const neighbours = Object.values(atlas.countries).join('')
const home = { scale: 1, x: 0, y: 0 }
const clamp = (x: number, limit: number) => Math.max(-limit, Math.min(limit, x))
const normalize = (name: string) => name.toLowerCase().replace(/&/g, 'and')
  .replace(/^nct of |^national capital territory of /, '').replace(/\W/g, '')

// The bundled paths use 100 units per degree. Marker halos keep tiny territories
// selectable at national zoom without enlarging their actual boundaries.
const markers: Record<string, [number, number]> = {
  Chandigarh: [76.78, 30.73], Delhi: [77.15, 28.62], Goa: [74.05, 15.39],
  Puducherry: [79.79, 11.93], Lakshadweep: [72.64, 10.57],
  'Andaman and Nicobar Islands': [92.74, 11.7],
  'Dadra and Nagar Haveli and Daman and Diu': [73.02, 20.21],
}
const longitude = (x: number) => (x - 65.5) * 100
const latitude = (y: number) => (38 - y) * 100
const labels: [string, number, number][] = [
  ['Pakistan', 68, 28.6], ['China', 92.2, 33.3], ['Nepal', 83.9, 28.1],
  ['Myanmar', 96.9, 20.7], ['Arabian Sea', 66, 15], ['Bay of Bengal', 87, 14],
]

type Tip = { name: string; value?: number; x: number; y: number; pin: boolean }

export function IndiaMap({ values, selected, onSelect, expanded, points = [], onPoint, selectedPoint }: MapProps) {
  const map = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number; moved: boolean; view: typeof home } | null>(null)
  const [tip, setTip] = useState<Tip>()
  const [view, setView] = useState(home)
  const [info, setInfo] = useState(false)
  const [cursor, setCursor] = useState('')
  const keys = new Map(Object.keys(values).map(key => [normalize(key), key]))
  const regions = Object.entries(atlas.states).map(([name, path]) => {
    const key = keys.get(normalize(name)) ?? name
    const value = values[key]
    const available = Number.isFinite(value)
    const color = available ? bands[Math.max(0, Math.min(4, Math.floor(value / 20)))] : '#c5d1d1'
    return { name, key, path, value, available, color }
  })
  const enabled = regions.filter(region => region.available)
  const activeKey = [cursor, selected].find(key => enabled.some(r => r.key === key)) ?? enabled[0]?.key
  const focused = regions.find(region => region.key === (tip && !tip.pin ? tip.name : selected))
  const pins = expanded ? points.filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng)) : []
  const currentPin = pins.find(p => p.id === selectedPoint)
  const { lat: focusLat, lng: focusLng } = currentPin ?? {}
  if (currentPin) pins.push(...pins.splice(pins.indexOf(currentPin), 1))
  const maxScale = pins.length ? 64 : expanded ? 14 : 6
  const [unitsPerPixel, setUnitsPerPixel] = useState(6)

  useLayoutEffect(() => {
    const svg = map.current!
    // Fit after layout, preserving manual pan and zoom on later panel resizes.
    let initial = true
    const observer = new ResizeObserver(() => {
      setUnitsPerPixel(3200 / Math.max(1, Math.min(svg.clientWidth, svg.clientHeight)))
      if (!initial) return
      initial = false
      setTip(undefined)
      if (!expanded) return
      if (focusLat != null && focusLng != null) {
        setView({ scale: 16, x: 1600 - longitude(focusLng), y: 1600 - latitude(focusLat) })
        return
      }
      const box = svg.querySelector<SVGGElement>('.ia-region[aria-pressed=true]')?.getBBox()
      if (!box) { setView(home); return }
      setView({
        scale: Math.min(12, 2380 / Math.max(box.width, box.height)),
        x: 1600 - box.x - box.width / 2,
        y: 1600 - box.y - box.height / 2,
      })
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [selected, expanded, selectedPoint, focusLat, focusLng])

  function zoom(factor: number) {
    setTip(undefined)
    const scale = Math.min(maxScale, Math.max(1, view.scale * factor))
    const limit = 1600 * (1 - 1 / scale)
    setView({ scale, x: clamp(view.x, limit), y: clamp(view.y, limit) })
  }

  function pan(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current
    if (!start || view.scale === 1) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.moved && Math.hypot(dx, dy) < 4) return
    start.moved = true
    const svg = event.currentTarget
    svg.setPointerCapture(event.pointerId)
    const units = 3200 / (Math.min(svg.clientWidth, svg.clientHeight) * view.scale)
    const limit = 1600 * (1 - 1 / view.scale)
    setTip(undefined)
    setView({ scale: view.scale, x: clamp(start.view.x + dx * units, limit), y: clamp(start.view.y + dy * units, limit) })
  }

  function showTip(name: string, value: number | undefined, x: number, y: number, pin = false) {
    if (!map.current || info) return
    const bounds = map.current.getBoundingClientRect()
    setTip({ name, value, pin, x: Math.max(95, Math.min(bounds.width - 95, x - bounds.left)), y: y - bounds.top })
  }

  function toggle(key: string) {
    setTip(undefined)
    onSelect(key === selected ? '' : key)
  }

  return <div className={'india-atlas' + (expanded ? ' is-expanded' : '')}
    onKeyDown={event => {
      if (event.key === 'Escape') { setInfo(false); setTip(undefined) }
    }}>
    <svg ref={map} className="ia-svg" role="group" aria-label="Land acquired by state and union territory"
      viewBox="0 0 3200 3200" style={{ touchAction: view.scale === 1 ? 'pan-y' : 'none', cursor: view.scale > 1 ? 'grab' : 'default' }}
      onPointerDown={e => {
        setInfo(false)
        drag.current = { x: e.clientX, y: e.clientY, moved: false, view }
      }}
      onPointerMove={pan} onPointerUp={() => { drag.current = null }}
      onPointerCancel={() => { drag.current = null; setTip(undefined) }}
      onPointerLeave={() => setTip(undefined)}>
      <g transform={`translate(1600 1600) scale(${view.scale}) translate(${view.x - 1600} ${view.y - 1600})`}>
        <g className="ia-neighbours" aria-hidden="true">
          <path d={neighbours}/>
          {labels.map(([text, x, y], i) => (view.scale > 1.4 || (i !== 2 && i !== 3)) &&
            <text key={text} x={longitude(x)} y={latitude(y)}
            className={i < 4 ? '' : 'ia-water'} fontSize={(expanded ? 65 : 88) / view.scale}>{text}</text>)}
        </g>
        {regions.map(({name, key, value, path, available, color}) => {
          const point = markers[name]
          return <g key={name} className="ia-region" role="button" aria-pressed={key === selected}
            aria-disabled={!available} aria-label={available ? `${name}, ${value.toFixed(1)}% acquired` : `${name}, no data`}
            tabIndex={activeKey === key ? 0 : -1} fill={color}
            opacity={selected && selected !== key && key !== tip?.name ? 0.54 : 1}
            onClick={() => { if (available) toggle(key) }}
            onPointerMove={e => {
              if (!drag.current && e.pointerType !== 'touch') showTip(key, value, e.clientX, e.clientY)
            }}
            onPointerLeave={() => setTip(undefined)}
            onBlur={() => setTip(undefined)}
            onFocus={e => {
              if (!available) return
              if (!e.currentTarget.matches(':focus-visible')) return
              setCursor(key)
              const box = e.currentTarget.getBBox()
              const x = box.x + box.width / 2, y = box.y + box.height / 2
              const screen = new DOMPoint(x, y).matrixTransform(map.current!.getScreenCTM()!)
              setView(home)
              showTip(key, value, screen.x, screen.y)
            }}
            onKeyDown={event => {
              if (!available) return
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                toggle(key)
              } else if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) {
                event.preventDefault()
                const buttons = map.current!.querySelectorAll<SVGGElement>('.ia-region[aria-disabled=false]')
                const index = enabled.findIndex(region => region.key === key)
                const direction = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1
                buttons[(index + direction + buttons.length) % buttons.length]?.focus({ preventScroll: true })
              }
            }}>
            <path d={path} fillRule="evenodd"/>
            {point && view.scale < 3 && <circle cx={longitude(point[0])} cy={latitude(point[1])}
              r={(expanded ? 18 : 28) / view.scale}/>}
          </g>
        })}
        {focused && <path className="ia-highlight" d={focused.path} pointerEvents="none" fill="none"/>}
        {pins.map(pin => {
          const active = currentPin?.id === pin.id
          const x = longitude(pin.lng), y = latitude(pin.lat)
          return <g key={pin.id} className="ia-pin" role="button" tabIndex={0}
            aria-label={pin.label} aria-pressed={active}
            transform={`translate(${x} ${y}) scale(${unitsPerPixel / view.scale})`}
            onClick={() => onPoint?.(pin.id)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPoint?.(pin.id) }
            }}
            onFocus={e => {
              if (e.currentTarget.matches(':focus-visible')) {
                setView({ scale: Math.max(view.scale, 10), x: 1600 - x, y: 1600 - y })
                const b = map.current!.getBoundingClientRect()
                showTip(pin.label, undefined, b.left + b.width / 2, b.top + b.height / 2 - 20, true)
              }
            }}
            onBlur={() => setTip(undefined)}
            onPointerMove={e => {
              if (!drag.current && e.pointerType !== 'touch') showTip(pin.label, undefined, e.clientX, e.clientY - 10, true)
            }}
            onPointerLeave={() => setTip(undefined)}>
            <path d="M0 0C-3-4-9-10-9-16a9 9 0 1 1 18 0C9-10 3-4 0 0Z"/>
            <circle cy="-16" r="3.5" fill="white"/>
            {active && !tip && <g>
              <rect x="-78" y="-58" width="156" height="26" rx="6" fill="#0a352f"/>
              <text x="0" y="-41" fill="white" textAnchor="middle" fontSize="11" fontWeight="600">
                {pin.label.length > 21 ? pin.label.slice(0, 20) + '…' : pin.label}
              </text>
            </g>}
          </g>
        })}
      </g>
    </svg>
    <div className="ia-zoom">
      <button type="button" aria-label="Zoom in" title="Zoom in" disabled={view.scale >= maxScale} onClick={() => zoom(1.6)}><Plus size={16}/></button>
      <button type="button" aria-label="Zoom out" title="Zoom out" disabled={view.scale === 1} onClick={() => zoom(1/1.6)}><Minus size={16}/></button>
      {view.scale > 1 && <button type="button" aria-label="Reset map zoom" title="Reset map zoom" onClick={() => setView(home)}><Scan size={15}/></button>}
    </div>
    <div className="ia-key" aria-label="Percent of land acquired">
      <div>{[0,20,40,60,80,100].map(n => <span key={n}>{n}%</span>)}</div>
      <div>{bands.map(color => <i key={color} style={{ background: color }}/>)}</div>
    </div>
    {tip && !info && <div className={'ia-tip' + (tip.y < 90 ? ' below' : '')} role="tooltip" style={{ left: tip.x, top: tip.y }}>
      <strong>{tip.name}</strong>
      {!tip.pin && (Number.isFinite(tip.value) ? `${tip.value!.toFixed(1)}% acquired` : 'No data')}
    </div>}
    <button className="ia-about" type="button" aria-label="Map data and licence" title="Map data and licence" aria-expanded={info} onClick={() => setInfo(!info)}><Info size={14}/></button>
    {info && <div className="ia-credit">
      <strong>Indicative boundaries</strong>
      Simplified for reference. Use approved surveys for parcel decisions. Grey regions have no data.
      <p>Adapted from <a href={atlas.source} target="_blank" rel="noreferrer">India Map Hub</a>, based on data by the DataMeet India community and Natural Earth. <a href={atlas.licenseUrl} target="_blank" rel="noreferrer">CC BY 4.0</a></p>
    </div>}
  </div>
}
