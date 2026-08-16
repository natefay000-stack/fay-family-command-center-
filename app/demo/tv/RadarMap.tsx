'use client'

import { useEffect, useRef } from 'react'

const HERRIMAN: [number, number] = [40.5141, -112.0364]

export default function RadarMap() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let cleanup: (() => void) | null = null

    ;(async () => {
      const L = (await import('leaflet')).default
      // @ts-expect-error - leaflet css side-effect import
      await import('leaflet/dist/leaflet.css')

      if (cancelled || !mapRef.current) return

      const map = L.map(mapRef.current, {
        center: HERRIMAN,
        zoom: 7,
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        keyboard: false,
        touchZoom: false,
        boxZoom: false,
      })

      const transparentPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        { maxZoom: 19, subdomains: 'abcd', errorTileUrl: transparentPng }
      ).addTo(map)

      setTimeout(() => map.invalidateSize(), 100)

      const layers: Array<{ layer: any; path: string }> = []
      let frames: Array<{ path: string; time: number }> = []
      let idx = 0
      let timer: any = null

      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json')
        const data = await res.json()
        const radar = data?.radar?.past || []
        const nowcast = data?.radar?.nowcast || []
        frames = [...radar.slice(-8), ...nowcast].map((f: any) => ({
          path: data.host + f.path,
          time: f.time,
        }))
      } catch {
        // map still shows base
      }

      if (cancelled) {
        map.remove()
        return
      }

      frames.forEach((f) => {
        const layer = L.tileLayer(
          `${f.path}/512/{z}/{x}/{y}/2/1_1.png`,
          { opacity: 0, maxZoom: 19, tileSize: 512, errorTileUrl: transparentPng }
        ).addTo(map)
        layers.push({ layer, path: f.path })
      })

      const showFrame = (i: number) => {
        layers.forEach((l, j) => l.layer.setOpacity(j === i ? 0.85 : 0))
      }

      if (layers.length > 0) {
        showFrame(0)
        timer = setInterval(() => {
          idx = (idx + 1) % layers.length
          showFrame(idx)
        }, 600)
      }

      cleanup = () => {
        if (timer) clearInterval(timer)
        map.remove()
      }
    })()

    return () => {
      cancelled = true
      if (cleanup) cleanup()
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      style={{ width: '100%', height: '100%', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#0b0b0b', position: 'relative' }}
    >
      <div
        ref={mapRef}
        style={{
          position: 'absolute',
          top: 0, left: 0,
          width: '200%', height: '200%',
          transform: 'scale(0.5)',
          transformOrigin: 'top left',
        }}
      />
    </div>
  )
}
