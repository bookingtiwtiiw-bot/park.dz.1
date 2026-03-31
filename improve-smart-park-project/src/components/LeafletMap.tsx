import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ParkingLot, calcDistance, formatDistance } from '@/data/parkingData';
import { useApp } from '@/context/AppContext';

interface Props {
  lots: ParkingLot[];
  onSelectLot?: (lot: ParkingLot) => void;
  center?: [number, number];
  zoom?: number;
  height?: string;
  showRoute?: boolean;
  targetLot?: ParkingLot | null;
}

const LeafletMap = ({ lots, onSelectLot, center, zoom = 6, height = '500px', showRoute, targetLot }: Props) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const { userLocation } = useApp();
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const defaultCenter = center || (userLocation ? [userLocation.lat, userLocation.lng] : [28.0, 3.0]);

    const map = L.map(mapRef.current, {
      center: defaultCenter as [number, number],
      zoom,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'topleft' }).addTo(map);

    mapInstance.current = map;
    markersRef.current = L.layerGroup().addTo(map);
    setMapReady(true);

    return () => {
      map.remove();
      mapInstance.current = null;
      markersRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapReady || !markersRef.current || !mapInstance.current) return;
    markersRef.current.clearLayers();

    // User location
    if (userLocation) {
      const userIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="
          position:relative;width:36px;height:36px;
          display:flex;align-items:center;justify-content:center;
        ">
          <div style="
            position:absolute;inset:0;
            background:rgba(56,189,248,0.15);
            border-radius:50%;
            animation:pulse-ring 2s ease-out infinite;
          "></div>
          <div style="
            width:18px;height:18px;
            background:linear-gradient(135deg,#38bdf8,#0ea5e9);
            border:3px solid #030712;
            border-radius:50%;
            box-shadow:0 0 20px rgba(56,189,248,0.5);
            z-index:2;
          "></div>
        </div>
        <style>
          @keyframes pulse-ring{0%{transform:scale(0.7);opacity:0.8}100%{transform:scale(2.5);opacity:0}}
        </style>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .bindPopup(`<div style="text-align:center;font-family:Cairo;direction:rtl;padding:4px">
          <div style="font-size:13px;font-weight:700;margin-bottom:2px">📍 موقعك الحالي</div>
          <div style="font-size:10px;color:#6b7a8d">${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}</div>
        </div>`, { className: 'dark-popup' })
        .addTo(markersRef.current);
    }

    // Parking markers
    lots.forEach(lot => {
      const availPct = lot.totalSpots > 0 ? lot.availableSpots / lot.totalSpots : 0;
      const color = availPct > 0.3 ? '#00e676' : availPct > 0.1 ? '#fbbf24' : '#ef4444';

      const distText = userLocation
        ? formatDistance(calcDistance(userLocation.lat, userLocation.lng, lot.lat, lot.lng))
        : lot.distance;

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="
          position:relative;width:42px;height:42px;
          background:rgba(15,23,41,0.9);
          border:2px solid ${color};
          border-radius:14px;
          display:flex;align-items:center;justify-content:center;
          font-size:18px;
          box-shadow:0 4px 20px ${color}30;
          cursor:pointer;
          backdrop-filter:blur(8px);
          transition:transform 0.2s,box-shadow 0.2s;
        " onmouseover="this.style.transform='scale(1.15)';this.style.boxShadow='0 6px 30px ${color}50'"
           onmouseout="this.style.transform='scale(1)';this.style.boxShadow='0 4px 20px ${color}30'"
        >
          ${lot.image}
          <div style="
            position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);
            background:#0f1729;border:1.5px solid ${color};
            padding:0 5px;border-radius:6px;
            font-size:8px;font-weight:800;color:${color};
            white-space:nowrap;font-family:monospace;
          ">${lot.availableSpots}</div>
        </div>`,
        iconSize: [42, 48],
        iconAnchor: [21, 42],
      });

      const marker = L.marker([lot.lat, lot.lng], { icon }).addTo(markersRef.current!);

      marker.bindPopup(`
        <div style="font-family:Cairo,sans-serif;direction:rtl;text-align:right;min-width:200px;padding:6px">
          <div style="font-size:14px;font-weight:800;margin-bottom:4px;line-height:1.4">${lot.image} ${lot.nameAr}</div>
          <div style="font-size:10px;color:#6b7a8d;margin-bottom:8px;display:flex;align-items:center;gap:4px">
            <span>📍</span> ${lot.wilaya}
            ${distText ? `<span style="margin:0 4px">•</span><span>📏 ${distText}</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;align-items:center">
            <div style="flex:1;height:4px;background:#1b2a3f;border-radius:99px;overflow:hidden">
              <div style="width:${availPct*100}%;height:100%;background:${color};border-radius:99px"></div>
            </div>
            <span style="color:${color};font-weight:800;font-size:12px">${lot.availableSpots}</span>
            <span style="color:#6b7a8d;font-size:10px">/ ${lot.totalSpots}</span>
          </div>
          <div style="display:flex;gap:8px;font-size:11px;color:#6b7a8d">
            <span>⭐ ${lot.rating}</span>
            <span>💰 ${lot.pricePerHour} دج</span>
            <span>🏢 ${lot.floors} ط</span>
          </div>
        </div>
      `, { className: 'dark-popup', maxWidth: 280 });

      marker.on('click', () => onSelectLot?.(lot));

      // Draw distance line from user to lot on hover
      if (userLocation) {
        marker.on('mouseover', () => {
          if (!mapInstance.current || !markersRef.current) return;
          const line = L.polyline(
            [[userLocation.lat, userLocation.lng], [lot.lat, lot.lng]],
            { color: color, weight: 2, opacity: 0.4, dashArray: '6,4', className: 'distance-line' }
          );
          line.addTo(markersRef.current);
          (marker as any)._distLine = line;
        });
        marker.on('mouseout', () => {
          if ((marker as any)._distLine) {
            (marker as any)._distLine.remove();
            delete (marker as any)._distLine;
          }
        });
      }
    });
  }, [lots, mapReady, userLocation, onSelectLot]);

  // Route to target
  useEffect(() => {
    if (!mapReady || !mapInstance.current) return;
    if (routeRef.current) { routeRef.current.remove(); routeRef.current = null; }

    if (showRoute && targetLot && userLocation) {
      const points: [number, number][] = [
        [userLocation.lat, userLocation.lng],
        [targetLot.lat, targetLot.lng],
      ];
      const midLat = (points[0][0] + points[1][0]) / 2 + (Math.random() - 0.5) * 0.005;
      const midLng = (points[0][1] + points[1][1]) / 2 + (Math.random() - 0.5) * 0.005;
      points.splice(1, 0, [midLat, midLng]);

      routeRef.current = L.polyline(points, {
        color: '#00e676', weight: 4, opacity: 0.7, dashArray: '12, 8',
      }).addTo(mapInstance.current);

      mapInstance.current.fitBounds(L.latLngBounds(points), { padding: [60, 60] });
    }
  }, [showRoute, targetLot, userLocation, mapReady]);

  useEffect(() => {
    if (!mapReady || !mapInstance.current || !center) return;
    mapInstance.current.setView(center, zoom, { animate: true, duration: 0.8 });
  }, [center, zoom, mapReady]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[var(--c-border)] shadow-xl shadow-black/20">
      <div ref={mapRef} style={{ height, width: '100%' }} />
      {/* Map legend */}
      <div className="absolute bottom-3 right-3 z-[1000] glass rounded-xl px-2.5 py-2 flex items-center gap-3">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#00e676]" />
          <span className="text-[8px] text-[var(--c-muted)]">متاح</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#fbbf24]" />
          <span className="text-[8px] text-[var(--c-muted)]">محدود</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#ef4444]" />
          <span className="text-[8px] text-[var(--c-muted)]">ممتلئ</span>
        </div>
      </div>
      {userLocation && (
        <div className="absolute top-3 right-3 z-[1000]">
          <button
            onClick={() => mapInstance.current?.setView([userLocation.lat, userLocation.lng], 14, { animate: true })}
            className="glass rounded-xl p-2 hover:bg-[var(--c-primary)]/10 transition-all"
            title="العودة لموقعك"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default LeafletMap;
