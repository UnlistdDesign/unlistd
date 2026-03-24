'use client'

import { useEffect, useRef } from 'react'

interface PropertyMapProps {
  lat: number
  lng: number
  address: string
}

export default function PropertyMap({ lat, lng, address }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return

    const loadMap = async () => {
      const maplibregl = (await import('maplibre-gl')).default
      

      const map = new maplibregl.Map({
        container: mapRef.current!,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap',
            },
          },
          layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
        },
        center: [lng, lat],
        zoom: 15,
      })

      mapInstance.current = map

      // Custom marker
      const el = document.createElement('div')
      el.innerHTML = `
        <div style="
          background: #00C882;
          width: 20px;
          height: 20px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid #0A0A0A;
          box-shadow: 0 4px 20px rgba(0,200,130,0.4);
        "></div>
      `

      new maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .setPopup(
          new maplibregl.Popup({ offset: 20, closeButton: false })
            .setHTML(`<div style="background:#111;padding:8px;border-radius:6px;color:#F4F4F1;font-size:12px;">${address}</div>`)
        )
        .addTo(map)
    }

    loadMap()

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [lat, lng, address])

  return <div ref={mapRef} className="w-full h-full" />
}
