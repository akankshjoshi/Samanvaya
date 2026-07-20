import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { generateAllRoutes, ROUTE_STYLE } from '../lib/safeRoutes';
import type { Alert, Village, Volunteer } from '../types';

interface InteractiveMapProps {
  showHeatmap: boolean;
  showTrails: boolean;
  showSafeZones: boolean;
  showVolunteers: boolean;
  /** Draw safe / risky / easiest evacuation routes around active danger alerts. */
  showSafeRoutes?: boolean;
  onSelectAlert?: (alert: Alert) => void;
  onSelectVillage?: (village: Village) => void;
  onSelectVolunteer?: (volunteer: Volunteer) => void;
  heightClass?: string;
  zoomable?: boolean;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  showHeatmap,
  showTrails,
  showSafeZones,
  showVolunteers,
  showSafeRoutes = false,
  onSelectAlert,
  onSelectVillage,
  onSelectVolunteer,
  heightClass = 'h-[360px] md:h-[500px]',
  zoomable = true
}) => {
  const { alerts, villages, volunteers, locale, darkMode } = useApp();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [leafletLoaded, setLeafletLoaded] = useState<boolean>(false);

  // References to Leaflet objects
  const mapRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);
  const circlesGroupRef = useRef<any>(null);
  const polylinesGroupRef = useRef<any>(null);
  const resizeTimeoutRef = useRef<any>(null);

  // 1. Load Leaflet CDN script and stylesheet dynamically with duplicate guard
  useEffect(() => {
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    const existingScript = document.getElementById('leaflet-cdn-js');
    if (existingScript) {
      const handleLoad = () => setLeafletLoaded(true);
      existingScript.addEventListener('load', handleLoad);
      return () => {
        existingScript.removeEventListener('load', handleLoad);
      };
    }

    // Append CSS if not exists
    if (!document.getElementById('leaflet-cdn-css')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.id = 'leaflet-cdn-css';
      document.head.appendChild(link);
    }

    // Append JS with crossorigin support
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.id = 'leaflet-cdn-js';
    script.crossOrigin = 'anonymous'; // Unmask script errors in console
    script.onload = () => {
      setLeafletLoaded(true);
    };

    document.head.appendChild(script);
  }, []);

  // 2. Clean up map on unmount to prevent container initialization conflicts
  useEffect(() => {
    return () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch (e) {
          console.warn('Error during Leaflet map cleanup:', e);
        }
        mapRef.current = null;
      }
    };
  }, []);

  // 3. Initialize and re-render Map Layer Groupings
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;

    // Strict safety check for window.L
    const Leaflet = (window as any).L;
    if (!Leaflet) {
      console.warn('Leaflet global object is loaded but not yet available on window namespace.');
      return;
    }

    // A. Initialize Leaflet Map Instance if not present
    if (!mapRef.current) {
      try {
        // Clear any previous leftover DOM bindings or IDs on this container
        if (mapContainerRef.current) {
          mapContainerRef.current.innerHTML = '';
          delete (mapContainerRef.current as any)._leaflet_id;
        }

        const centerCoords: [number, number] = [12.7742, 77.5838];
        
        const mapInstance = Leaflet.map(mapContainerRef.current, {
          center: centerCoords,
          zoom: 13,
          zoomControl: zoomable,
          scrollWheelZoom: zoomable,
          dragging: zoomable,
          attributionControl: false
        });

        // Initialize layer groups
        markersGroupRef.current = Leaflet.layerGroup().addTo(mapInstance);
        circlesGroupRef.current = Leaflet.layerGroup().addTo(mapInstance);
        polylinesGroupRef.current = Leaflet.layerGroup().addTo(mapInstance);

        mapRef.current = mapInstance;
      } catch (err) {
        console.error('Failed to initialize Leaflet Map:', err);
        return;
      }
    }

    const map = mapRef.current;

    // B. Bind basemap tile layer based on active darkMode
    if (tileLayerRef.current) {
      try {
        map.removeLayer(tileLayerRef.current);
      } catch (e) {
        // Safe check
      }
    }

    const tileUrl = darkMode
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' // CartoDB Dark Matter
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'; // CartoDB Voyager

    tileLayerRef.current = Leaflet.tileLayer(tileUrl, {
      maxZoom: 19
    }).addTo(map);

    // C. Clear old items
    if (markersGroupRef.current) markersGroupRef.current.clearLayers();
    if (circlesGroupRef.current) circlesGroupRef.current.clearLayers();
    if (polylinesGroupRef.current) polylinesGroupRef.current.clearLayers();

    // D. Fit bounds LatLng boundary tracker
    const latLngBounds: any[] = [];

    // 1. Draw User Location Dot
    const userLatLng: [number, number] = [12.7742, 77.5838];
    latLngBounds.push(userLatLng);

    const userPulseHtml = `
      <div class="relative flex items-center justify-center w-8 h-8">
        <style>
          @keyframes pulseRing {
            0% { transform: scale(0.65); opacity: 1; }
            100% { transform: scale(1.6); opacity: 0; }
          }
          .user-ring {
            animation: pulseRing 2s infinite ease-out;
          }
        </style>
        <div class="absolute w-8 h-8 rounded-full bg-blue-500/30 user-ring"></div>
        <div class="w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md"></div>
      </div>
    `;

    const userIcon = Leaflet.divIcon({
      html: userPulseHtml,
      className: 'custom-user-marker',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    Leaflet.marker(userLatLng, { icon: userIcon, zIndexOffset: 200 })
      .bindPopup(`<strong style="font-family: sans-serif; font-size: 11px;">📍 ${locale === 'en' ? 'My Current Location' : 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ'}</strong>`)
      .addTo(markersGroupRef.current);

    // 2. Draw Elephant Warnings
    alerts.forEach(alert => {
      if (alert.status === 'resolved') return;
      if (!alert.location || isNaN(alert.location.lat) || isNaN(alert.location.lng)) return;

      const position: [number, number] = [alert.location.lat, alert.location.lng];
      latLngBounds.push(position);

      let color = '#10b981'; // Green
      let radius = 500;

      if (alert.severity === 'DANGER') {
        color = '#ef4444'; // Red
        radius = 3000;
      } else if (alert.severity === 'CAUTION') {
        color = '#f59e0b'; // Orange
        radius = 1500;
      }

      // Draw danger warning circle boundary
      Leaflet.circle(position, {
        radius,
        color,
        fillColor: color,
        fillOpacity: 0.07,
        weight: 1.5,
        dashArray: '3, 4',
        interactive: false
      }).addTo(circlesGroupRef.current);

      // Create Custom Animated Elephant DivIcon
      const elephantHtml = `
        <div class="relative flex items-center justify-center w-11 h-11" style="filter: drop-shadow(0 4px 6px rgba(0,0,0,0.15));">
          <style>
            @keyframes bob {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-4px); }
            }
            .bob-icon {
              animation: bob 1.8s infinite ease-in-out;
            }
          </style>
          <div class="absolute w-9 h-9 rounded-full opacity-20" style="background-color: ${color};"></div>
          <div class="w-7.5 h-7.5 rounded-full flex items-center justify-center border border-white shadow-sm bob-icon text-sm" style="background-color: ${color}; color: white;">
            🐘
          </div>
        </div>
      `;

      const elephantIcon = Leaflet.divIcon({
        html: elephantHtml,
        className: 'custom-elephant-marker',
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });

      // Render details popover card
      const timeString = new Date(alert.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const infoHtml = `
        <div style="font-family: 'Inter', sans-serif; padding: 6px; max-width: 220px; text-align: left; line-height: 1.4;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span style="font-size: 9px; font-weight: 800; background: ${color}15; color: ${color}; padding: 1.5px 6px; border-radius: 999px; text-transform: uppercase;">
              ${alert.severity} Risk
            </span>
            <span style="font-size: 9px; color: #94a3b8; font-weight: bold;">${timeString}</span>
          </div>
          <h4 style="font-size: 13px; font-weight: 800; color: #1e293b; margin: 0 0 2px 0;">🏡 ${alert.villageName}</h4>
          <p style="font-size: 11px; color: #64748b; margin: 0 0 6px 0;">${alert.description || 'Elephants spotted nearby.'}</p>
          <div style="display: flex; gap: 8px; border-top: 1px solid #f1f5f9; padding-top: 6px; font-size: 10px; font-weight: bold; color: #475569;">
            <span>🐘 Size: ${alert.count}</span>
            <span>🧭 Heading: ${alert.direction}</span>
          </div>
        </div>
      `;

      Leaflet.marker(position, { icon: elephantIcon })
        .bindPopup(infoHtml, { closeButton: false })
        .on('click', () => {
          if (onSelectAlert) onSelectAlert(alert);
        })
        .addTo(markersGroupRef.current);
    });

    // 3. Draw Safe Zone Village Markers
    if (showSafeZones) {
      villages.forEach(v => {
        if (!v.location || isNaN(v.location.lat) || isNaN(v.location.lng)) return;
        const position: [number, number] = [v.location.lat, v.location.lng];
        latLngBounds.push(position);

        let pinColor = '#10b981'; // Safe
        if (v.riskLevel === 'DANGER') pinColor = '#ef4444';
        else if (v.riskLevel === 'CAUTION') pinColor = '#f59e0b';

        const villageHtml = `
          <div class="w-8 h-8 rounded-full border border-white flex items-center justify-center shadow-md text-xs" style="background-color: ${pinColor}; color: white;">
            🏡
          </div>
        `;

        const villageIcon = Leaflet.divIcon({
          html: villageHtml,
          className: 'custom-village-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const infoHtml = `
          <div style="font-family: sans-serif; padding: 4px; text-align: left;">
            <h5 style="margin: 0; font-size: 12px; font-weight: bold;">🏡 ${v.name}</h5>
            <span style="font-size: 10px; color: ${pinColor}; font-weight: bold; text-transform: uppercase;">Status: ${v.riskLevel}</span>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">Safety: ${v.safetyScore}%</p>
          </div>
        `;

        Leaflet.marker(position, { icon: villageIcon })
          .bindPopup(infoHtml)
          .on('click', () => {
            if (onSelectVillage) onSelectVillage(v);
          })
          .addTo(markersGroupRef.current);
      });
    }

    // 4. Draw Volunteers Location Markers
    if (showVolunteers) {
      volunteers.forEach(vol => {
        if (!vol.location || isNaN(vol.location.lat) || isNaN(vol.location.lng)) return;
        const position: [number, number] = [vol.location.lat, vol.location.lng];
        latLngBounds.push(position);

        const volHtml = `
          <div class="w-7.5 h-7.5 rounded-full border border-white flex items-center justify-center shadow-md bg-blue-500 text-xs">
            👮
          </div>
        `;

        const volIcon = Leaflet.divIcon({
          html: volHtml,
          className: 'custom-volunteer-marker',
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        });

        const infoHtml = `
          <div style="font-family: sans-serif; padding: 4px; text-align: left;">
            <h5 style="margin: 0; font-size: 12px; font-weight: bold;">👮 ${vol.name}</h5>
            <p style="margin: 2px 0 0 0; font-size: 10px; color: #64748b;">KFD Volunteer Lead</p>
            <p style="margin: 2px 0 0 0; font-size: 10px; font-weight: bold;">📞 ${vol.phone}</p>
          </div>
        `;

        Leaflet.marker(position, { icon: volIcon })
          .bindPopup(infoHtml)
          .on('click', () => {
            if (onSelectVolunteer) onSelectVolunteer(vol);
          })
          .addTo(markersGroupRef.current);
      });
    }

    // 5. Draw Trails (Polyline)
    if (showTrails) {
      const sortedAlerts = [...alerts]
        .filter(a => a.status !== 'resolved' && a.location && !isNaN(a.location.lat) && !isNaN(a.location.lng))
        .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

      if (sortedAlerts.length >= 2) {
        const pathCoords: [number, number][] = sortedAlerts.map(a => [a.location.lat, a.location.lng]);
        Leaflet.polyline(pathCoords, {
          color: '#f59e0b',
          weight: 3.5,
          dashArray: '5, 8',
          opacity: 0.75
        }).addTo(polylinesGroupRef.current);
      }
    }

    // 6. Draw Evacuation Routes (safe / risky / easiest) for active danger alerts
    if (showSafeRoutes) {
      const routes = generateAllRoutes(alerts, villages, 2);
      routes.forEach((route) => {
        const style = ROUTE_STYLE[route.kind];
        route.points.forEach((p) => latLngBounds.push(p));

        // Halo underneath so the line reads on any basemap.
        Leaflet.polyline(route.points, {
          color: '#ffffff', weight: 8, opacity: 0.55, interactive: false
        }).addTo(polylinesGroupRef.current);

        const title =
          route.kind === 'risk'
            ? (locale === 'en' ? 'RISKY ROUTE — AVOID' : 'ಅಪಾಯಕಾರಿ ಮಾರ್ಗ — ತಪ್ಪಿಸಿ')
            : route.kind === 'safe'
            ? (locale === 'en' ? 'SAFE ROUTE' : 'ಸುರಕ್ಷಿತ ಮಾರ್ಗ')
            : (locale === 'en' ? 'EASIEST ROUTE' : 'ಸುಲಭ ಮಾರ್ಗ');

        const popup = `
          <div style="font-family: sans-serif; padding: 4px; text-align: left; max-width: 210px;">
            <div style="font-size: 10px; font-weight: 800; color: ${style.color}; text-transform: uppercase; letter-spacing: .04em;">
              ${style.emoji} ${title}
            </div>
            <div style="font-size: 12px; font-weight: 800; color: #1e293b; margin-top: 3px;">
              ${route.from} → ${route.to}
            </div>
            <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
              ${locale === 'en' ? route.label : route.labelKn}
            </div>
            <div style="font-size: 10px; font-weight: 700; color: #475569; margin-top: 4px;">
              📏 ${route.distanceKm} km
            </div>
          </div>`;

        Leaflet.polyline(route.points, {
          color: style.color,
          weight: route.kind === 'risk' ? 4 : 4.5,
          opacity: 0.95,
          dashArray: style.dash,
          lineCap: 'round',
        })
          .bindPopup(popup, { closeButton: false })
          .addTo(polylinesGroupRef.current);

        // Destination shelter marker on non-risk routes.
        if (route.kind !== 'risk') {
          const end = route.points[route.points.length - 1];
          const icon = Leaflet.divIcon({
            html: `<div style="background:${style.color};color:#fff;border:1px solid #fff;border-radius:9999px;
                    padding:2px 7px;font-size:10px;font-weight:800;white-space:nowrap;
                    box-shadow:0 2px 5px rgba(0,0,0,.25);font-family:sans-serif;">
                    ${style.emoji} ${route.to}</div>`,
            className: 'custom-route-marker',
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          });
          Leaflet.marker(end, { icon, zIndexOffset: 150 }).addTo(markersGroupRef.current);
        }
      });
    }

    // E. Fitting bounds to screen
    //
    // The container is often still 0-height on first paint (cards animate in),
    // so a bare fitBounds computes a wildly zoomed-out view. Size the map FIRST,
    // then fit, and cap the zoom so a single marker doesn't snap to street level.
    const fitToMarkers = () => {
      if (latLngBounds.length === 0) return;
      try {
        map.invalidateSize();
        map.fitBounds(Leaflet.latLngBounds(latLngBounds), { padding: [30, 30], maxZoom: 14 });
      } catch (e) {
        // Bounds fail-safe
      }
    };
    fitToMarkers();

    // F. Clear old timer and schedule responsive sizing invalidation
    if (resizeTimeoutRef.current) {
      clearTimeout(resizeTimeoutRef.current);
    }
    resizeTimeoutRef.current = setTimeout(() => {
      if (mapRef.current) {
        try {
          // Re-fit once the container has settled at its real size.
          fitToMarkers();
        } catch (e) {
          // Ignore size call if unmounted mid-timeout
        }
      }
    }, 250);

  }, [leafletLoaded, alerts, villages, volunteers, showSafeZones, showVolunteers, showTrails, showSafeRoutes, darkMode, locale]);

  // Handle window resizing to keep map centered
  useEffect(() => {
    const handleResize = () => {
      if (mapRef.current) {
        try {
          mapRef.current.invalidateSize();
        } catch (e) {
          // Safe check
        }
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className={`w-full ${heightClass} relative select-none rounded-[28px] overflow-hidden`}>
      {!leafletLoaded ? (
        // Glassmorphic Map Skeleton Loader
        <div className="absolute inset-0 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[28px] flex flex-col justify-center items-center gap-4">
          <div className="relative flex items-center justify-center w-12 h-12">
            <div className="absolute w-8 h-8 rounded-full border border-forest-500/25" />
            <div className="w-8 h-8 rounded-full border-t-2 border-r-2 border-forest-500 animate-spin" />
          </div>
          <span className="text-xs text-slate-400 font-extrabold uppercase tracking-widest animate-pulse">
            Connecting Map Feeds...
          </span>
        </div>
      ) : (
        // Leaflet Mount Div
        <div ref={mapContainerRef} className="w-full h-full rounded-[28px] z-10" />
      )}
    </div>
  );
};
