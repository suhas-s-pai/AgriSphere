import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@geoman-io/leaflet-geoman-free';
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css';
import { Layers, Loader2 } from 'lucide-react';

if (typeof window !== 'undefined' && !window.L) {
  window.L = L;
}

const BELAGAVI_COORDS = [15.8497, 74.4977];

function extractLatLngRing(layer) {
  if (!layer || typeof layer.getLatLngs !== 'function') return [];
  const raw = layer.getLatLngs();
  const ring = Array.isArray(raw[0]) ? raw[0] : raw;
  if (!Array.isArray(ring)) return [];
  return ring
    .filter((pt) => pt && Number.isFinite(pt.lat) && Number.isFinite(pt.lng))
    .map((pt) => [Number(pt.lat.toFixed(7)), Number(pt.lng.toFixed(7))]);
}

function escapePopupHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const LeafletMap = ({
  center = BELAGAVI_COORDS,
  zoom = 12,
  markers = [],
  selectedId = null,
  onSelectMarker = null,
  allowLocationPick = false,
  onLocationSelect = null,
  pickedLocation = null,
  polygons = [],
  selectedPolygonId = null,
  onSelectPolygon = null,
  draftPolygon = null,
  drawMode = 'idle', // 'idle' | 'draw' | 'edit'
  onDraftPolygonChange = null,
  onDrawingProgress = null,
  fitPolygonBounds = null,
  showLayerToggle = false,
  height = '420px',
  className = '',
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersGroupRef = useRef(null);
  const polygonsGroupRef = useRef(null);
  const draftLayerRef = useRef(null);
  const pickedMarkerRef = useRef(null);

  const allowLocationPickRef = useRef(allowLocationPick);
  const onLocationSelectRef = useRef(onLocationSelect);
  const onDraftPolygonChangeRef = useRef(onDraftPolygonChange);
  const onDrawingProgressRef = useRef(onDrawingProgress);
  const onSelectPolygonRef = useRef(onSelectPolygon);

  const [mapReady, setMapReady] = useState(false);
  const [baseLayer, setBaseLayer] = useState('osm'); // 'osm' | 'satellite'

  allowLocationPickRef.current = allowLocationPick;
  onLocationSelectRef.current = onLocationSelect;
  onDraftPolygonChangeRef.current = onDraftPolygonChange;
  onDrawingProgressRef.current = onDrawingProgress;
  onSelectPolygonRef.current = onSelectPolygon;

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center,
      zoom,
      zoomControl: false,
      attributionControl: true,
    });

    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    tileLayerRef.current = osmLayer;
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    polygonsGroupRef.current = L.layerGroup().addTo(map);
    markersGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    map.on('click', (e) => {
      if (allowLocationPickRef.current && onLocationSelectRef.current) {
        const { lat, lng } = e.latlng;
        onLocationSelectRef.current([lat, lng]);
      }
    });

    // Geoman polygon creation listener
    map.on('pm:create', (e) => {
      const createdLayer = e.layer;
      const ring = extractLatLngRing(createdLayer);
      map.removeLayer(createdLayer);
      if (map.pm) {
        map.pm.disableDraw();
      }
      if (onDrawingProgressRef.current) {
        onDrawingProgressRef.current({ isDrawing: false, vertexCount: ring.length, coordinates: ring });
      }
      if (ring.length >= 3 && onDraftPolygonChangeRef.current) {
        onDraftPolygonChangeRef.current(ring);
      }
    });

    map.on('pm:drawstart', ({ workingLayer }) => {
      if (!workingLayer) return;
      const emitProgress = () => {
        const coords = extractLatLngRing(workingLayer);
        if (onDrawingProgressRef.current) {
          onDrawingProgressRef.current({
            isDrawing: true,
            vertexCount: coords.length,
            coordinates: coords,
          });
        }
      };
      workingLayer.on('pm:vertexadded', emitProgress);
      workingLayer.on('pm:vertexremoved', emitProgress);
    });

    map.on('pm:drawend', () => {
      if (onDrawingProgressRef.current) {
        onDrawingProgressRef.current({ isDrawing: false, vertexCount: 0, coordinates: [] });
      }
    });

    setMapReady(true);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      polygonsGroupRef.current = null;
      markersGroupRef.current = null;
      draftLayerRef.current = null;
      pickedMarkerRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Switch between OpenStreetMap Street and Satellite Imagery
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    if (baseLayer === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          attribution: 'Tiles © Esri — World Imagery',
        }
      ).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);
    }
  }, [baseLayer, mapReady]);

  // Sync center & zoom when prop changes
  useEffect(() => {
    if (mapInstanceRef.current && center && Array.isArray(center) && center.length === 2) {
      mapInstanceRef.current.setView(center, zoom, { animate: true });
    }
  }, [center?.[0], center?.[1], zoom]);

  // Fit bounds when requested (e.g., clicking "Focus on Map" on a plot card)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map || !Array.isArray(fitPolygonBounds) || fitPolygonBounds.length < 3) return;
    try {
      const bounds = L.latLngBounds(fitPolygonBounds);
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 18, animate: true });
      }
    } catch {
      // ignore invalid bounds
    }
  }, [fitPolygonBounds, mapReady]);

  // Render Saved Polygons
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = polygonsGroupRef.current;
    if (!mapReady || !map || !group) return;

    group.clearLayers();

    polygons.forEach((poly) => {
      if (!Array.isArray(poly.coordinates) || poly.coordinates.length < 3) return;
      const isSelected = selectedPolygonId === poly.id;
      const strokeColor = poly.color || '#15803D';
      const fillColor = poly.fillColor || '#22C55E';

      const layer = L.polygon(poly.coordinates, {
        color: isSelected ? '#14532D' : strokeColor,
        weight: isSelected ? 3.5 : 2.5,
        fillColor,
        fillOpacity: isSelected ? 0.35 : 0.2,
      });

      const popupHtml = `
        <div style="font-family: inherit; min-width: 190px; padding: 2px;">
          <span style="display:inline-block;font-size:10px;font-weight:700;text-transform:uppercase;color:#15803D;background:#DCFCE7;padding:2px 7px;border-radius:4px;margin-bottom:5px;">
            Measured Plot
          </span>
          <h4 style="margin:0;font-size:13px;font-weight:800;color:#1F2937;">${escapePopupHtml(poly.title || 'Farm Plot')}</h4>
          ${poly.cropName ? `<p style="margin:4px 0 0;font-size:11px;color:#475569;">Crop: <strong>${escapePopupHtml(poly.cropName)}</strong></p>` : ''}
          ${poly.areaLabel ? `<p style="margin:2px 0 0;font-size:11px;font-weight:700;color:#14532D;">Area: ${escapePopupHtml(poly.areaLabel)}</p>` : ''}
          <p style="margin:4px 0 0;font-size:10px;color:#64748B;">Approx. boundary measurement</p>
        </div>
      `;

      layer.bindPopup(popupHtml);
      layer.on('click', () => {
        if (onSelectPolygonRef.current) {
          onSelectPolygonRef.current(poly);
        }
      });

      group.addLayer(layer);
    });
  }, [polygons, selectedPolygonId, mapReady]);

  // Manage Draft Polygon + Geoman Draw/Edit Mode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map) return;

    // Clean previous draft polygon layer
    if (draftLayerRef.current) {
      if (draftLayerRef.current.pm) {
        draftLayerRef.current.pm.disable();
      }
      map.removeLayer(draftLayerRef.current);
      draftLayerRef.current = null;
    }

    // Reset any active draw mode first
    if (map.pm) {
      map.pm.disableDraw();
    }

    if (drawMode === 'draw' && map.pm) {
      map.pm.enableDraw('Polygon', {
        snappable: true,
        snapDistance: 15,
        allowSelfIntersection: false,
        finishOn: 'dblclick',
        templineStyle: { color: '#15803D', weight: 3 },
        hintlineStyle: { color: '#15803D', dashArray: [5, 5], weight: 2 },
        pathOptions: {
          color: '#15803D',
          fillColor: '#22C55E',
          fillOpacity: 0.25,
          weight: 3,
        },
      });
      return;
    }

    if (Array.isArray(draftPolygon) && draftPolygon.length >= 3) {
      const draftLayer = L.polygon(draftPolygon, {
        color: drawMode === 'edit' ? '#D97706' : '#0284C7',
        weight: 3,
        dashArray: drawMode === 'edit' ? undefined : '6, 4',
        fillColor: drawMode === 'edit' ? '#F59E0B' : '#38BDF8',
        fillOpacity: 0.28,
      }).addTo(map);

      draftLayerRef.current = draftLayer;

      if (drawMode === 'edit' && draftLayer.pm) {
        draftLayer.pm.enable({
          allowSelfIntersection: false,
          snappable: true,
          snapDistance: 15,
        });

        const handleVertexUpdate = () => {
          const updated = extractLatLngRing(draftLayer);
          if (onDraftPolygonChangeRef.current) {
            onDraftPolygonChangeRef.current(updated);
          }
        };

        draftLayer.on('pm:edit', handleVertexUpdate);
        draftLayer.on('pm:vertexadded', handleVertexUpdate);
        draftLayer.on('pm:vertexremoved', handleVertexUpdate);
        draftLayer.on('pm:markerdragend', handleVertexUpdate);
      }
    }
  }, [drawMode, draftPolygon, mapReady]);

  // Update Markers (preserved behavior for all pages)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersGroupRef.current;
    if (!mapReady || !map || !group) return;

    group.clearLayers();

    markers.forEach((item) => {
      if (!item.position || !Array.isArray(item.position)) return;

      const [lat, lng] = item.position;
      const isSelected = selectedId === item.id;
      const markerColor = item.color || '#15803D';

      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="
            background-color: ${isSelected ? '#14532D' : markerColor};
            width: ${isSelected ? '36px' : '30px'};
            height: ${isSelected ? '36px' : '30px'};
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 2px solid #FFFFFF;
            box-shadow: 0 4px 10px rgba(0,0,0,0.25);
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
          ">
            <div style="
              width: 8px;
              height: 8px;
              background-color: #FFFFFF;
              border-radius: 50%;
              transform: rotate(45deg);
            "></div>
          </div>
        `,
        iconSize: [isSelected ? 36 : 30, isSelected ? 36 : 30],
        iconAnchor: [isSelected ? 18 : 15, isSelected ? 36 : 30],
        popupAnchor: [0, isSelected ? -36 : -30],
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      const popupHtml = `
        <div style="font-family: inherit; min-width: 200px; padding: 2px;">
          ${item.type ? `
            <span style="
              display: inline-block;
              font-size: 10px;
              font-weight: 700;
              text-transform: uppercase;
              color: ${markerColor};
              background: #F1F5F9;
              padding: 2px 8px;
              border-radius: 4px;
              margin-bottom: 6px;
            ">${item.type}</span>
          ` : ''}
          <h4 style="margin: 0; font-size: 13px; font-weight: 800; color: #1F2937;">${item.title || 'Location'}</h4>
          ${item.description ? `<p style="margin: 4px 0 0; font-size: 11px; color: #64748B; line-height: 1.4;">${item.description}</p>` : ''}
          ${item.address ? `<p style="margin: 4px 0 0; font-size: 11px; color: #64748B;">📍 ${item.address}</p>` : ''}
          ${item.contact ? `<p style="margin: 2px 0 0; font-size: 11px; color: #64748B;">📞 ${item.contact}</p>` : ''}
          ${item.rate ? `<p style="margin: 4px 0 0; font-size: 11px; font-weight: 700; color: #15803D;">🏷️ ${item.rate}</p>` : ''}
          <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #E2E8F0; display: flex; justify-content: space-between; align-items: center;">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" rel="noopener noreferrer" style="
              font-size: 11px;
              font-weight: 700;
              color: #15803D;
              text-decoration: none;
            ">Get Directions ↗</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);

      if (onSelectMarker) {
        marker.on('click', () => onSelectMarker(item));
      }

      group.addLayer(marker);

      if (isSelected) {
        marker.openPopup();
      }
    });
  }, [markers, selectedId, onSelectMarker, mapReady]);

  // Update Picked Marker if allowLocationPick
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map) return;

    if (pickedMarkerRef.current) {
      map.removeLayer(pickedMarkerRef.current);
      pickedMarkerRef.current = null;
    }

    if (allowLocationPick && pickedLocation && Array.isArray(pickedLocation)) {
      const pinIcon = L.divIcon({
        className: 'picked-map-pin',
        html: `
          <div style="
            background-color: #DC2626;
            width: 32px;
            height: 32px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 2px solid #FFFFFF;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              width: 8px;
              height: 8px;
              background-color: #FFFFFF;
              border-radius: 50%;
            "></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      pickedMarkerRef.current = L.marker(pickedLocation, {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      pickedMarkerRef.current.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        if (onLocationSelectRef.current) {
          onLocationSelectRef.current([lat, lng]);
        }
      });

      pickedMarkerRef.current
        .bindPopup(
          '<b>Selected Field Location</b><br>Lat: ' +
            pickedLocation[0].toFixed(4) +
            ', Lng: ' +
            pickedLocation[1].toFixed(4) +
            '<br><span style="font-size:10px;color:#64748B;">Drag pin or click map to adjust</span>'
        )
        .openPopup();
    }
  }, [pickedLocation, allowLocationPick, mapReady]);

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 ${className}`}
      style={{ height }}
    >
      {!mapReady && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 backdrop-blur-xs text-[#64748B]">
          <Loader2 className="w-6 h-6 animate-spin text-[#15803D] mb-2" />
          <p className="text-xs font-semibold">Loading interactive map...</p>
        </div>
      )}

      {showLayerToggle && mapReady && (
        <div className="absolute top-3 right-3 z-[400] flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg p-1 shadow-sm text-[11px] font-semibold">
          <Layers className="w-3.5 h-3.5 text-[#15803D] ml-1.5 mr-0.5" />
          <button
            type="button"
            onClick={() => setBaseLayer('osm')}
            className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
              baseLayer === 'osm'
                ? 'bg-[#15803D] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Street Map
          </button>
          <button
            type="button"
            onClick={() => setBaseLayer('satellite')}
            className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
              baseLayer === 'satellite'
                ? 'bg-[#15803D] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Satellite
          </button>
        </div>
      )}

      <div ref={mapContainerRef} className="w-full h-full z-10" />
    </div>
  );
};

export default LeafletMap;
