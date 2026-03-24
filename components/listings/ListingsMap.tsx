'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'

interface MapListing {
  id: string
  address: string
  currentBid: number
  lat?: number | null
  lng?: number | null
}

interface ListingsMapProps {
  listings: MapListing[]
}

export default function ListingsMap({ listings }: ListingsMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return

    const loadMap = async () => {
      const maplibregl = (await import('maplibre-gl')).default
      

      const validListings = listings.filter(l => l.lat && l.lng)
      const center: [number, number] = validListings.length > 0
        ? [validListings[0].lng!, validListings[0].lat!]
        : [-97.7431, 30.2672]

      const map = new maplibregl.Map({
        container: mapRef.current!,
        style: {
          version: 8,
          sources: {
            'osm': {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
        },
        center,
        zoom: 11,
      })

      mapInstance.current = map

      // Add markers
      validListings.forEach((listing) => {
        if (!listing.lat || !listing.lng) return

        const el = document.createElement('div')
        el.className = 'listing-marker'
        el.innerHTML = `
          <div style="
            background: #00C882;
            color: black;
            font-family: 'Familjen Grotesk', sans-serif;
            font-weight: 700;
            font-size: 12px;
            padding: 6px 10px;
            border-radius: 20px;
            white-space: nowrap;
            cursor: pointer;
            box-shadow: 0 4px 20px rgba(0,200,130,0.3);
            transform-origin: bottom center;
            transition: transform 0.2s;
          ">
            $${(listing.currentBid / 1000).toFixed(0)}K
          </div>
        `

        el.addEventListener('mouseenter', () => {
          el.querySelector('div')!.style.transform = 'scale(1.1)'
        })
        el.addEventListener('mouseleave', () => {
          el.querySelector('div')!.style.transform = 'scale(1)'
        })
        el.addEventListener('click', () => {
          window.location.href = `/listings/${listing.id}`
        })

        new maplibregl.Marker({ element: el })
          .setLngLat([listing.lng, listing.lat])
          .setPopup(
            new maplibregl.Popup({ offset: 25, closeButton: false })
              .setHTML(`
                <div style="background:#111;border:1px solid #1e1e1e;border-radius:8px;padding:12px;min-width:200px;">
                  <p style="font-family:'Familjen Grotesk',sans-serif;font-weight:600;color:#F4F4F1;font-size:13px;margin:0 0 4px;">${listing.address}</p>
                  <p style="color:#00C882;font-weight:700;font-size:16px;margin:0;">$${listing.currentBid.toLocaleString()}</p>
                </div>
              `)
          )
          .addTo(map)
      })
    }

    loadMap()

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [listings])

  return <div ref={mapRef} className="w-full h-full" />
}
