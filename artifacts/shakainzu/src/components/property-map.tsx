import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { MessageCircle } from "lucide-react";
import type { Property } from "@workspace/api-client-react";
import { useLanguage } from "@/lib/i18n";

// Kigali center
const KIGALI_CENTER: [number, number] = [-1.9536, 30.0606];
const DEFAULT_ZOOM = 13;

const CATEGORY_COLORS: Record<string, string> = {
  Apartment: "#3B82F6",
  House:     "#10B981",
  Studio:    "#F59E0B",
  Office:    "#8B5CF6",
};

interface PropertyMapProps {
  properties: Property[];
}

export function PropertyMap({ properties }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [, setLocation] = useLocation();
  const { localize, t, language } = useLanguage();

  useEffect(() => {
    let L: any;
    let mounted = true;

    async function initMap() {
      if (!mapRef.current || leafletMapRef.current) return;

      L = await import("leaflet");
      if (!mounted) return;

      // Fix default icon issue with bundlers
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current, {
        center: KIGALI_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      leafletMapRef.current = map;
      if (mounted) updateMarkers(L, map);
    }

    function updateMarkers(L: any, map: any) {
      // Clear old markers
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const withCoords = properties.filter(
        (p) => p.latitude != null && p.longitude != null
      );

      if (withCoords.length === 0) return;

      withCoords.forEach((property) => {
        const color = CATEGORY_COLORS[property.category] ?? "#6B7280";
        const title = localize(property, "title") || property.titleEn;
        const waMsg = encodeURIComponent(
          language === "kn"
            ? `Muraho, nabonye inzu yanyu i ${property.district} kuri ShakaInzu ku giciro cya ${property.priceRwf.toLocaleString()} RWF.`
            : language === "fr"
            ? `Bonjour, j'ai vu votre ${property.category.toLowerCase()} à ${property.district} sur ShakaInzu pour ${property.priceRwf.toLocaleString()} RWF.`
            : `Hello, I saw your ${property.category.toLowerCase()} in ${property.district} on ShakaInzu for ${property.priceRwf.toLocaleString()} RWF. Is it still available?`
        );
        const waUrl = `https://wa.me/${property.whatsappNumber.replace(/\D/g, "")}?text=${waMsg}`;

        const svgIcon = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 40" width="32" height="40">
            <path d="M16 0C7.163 0 0 7.163 0 16c0 11.314 16 24 16 24s16-12.686 16-24C32 7.163 24.837 0 16 0z"
              fill="${color}" stroke="white" stroke-width="2"/>
            <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
          </svg>
        `;

        const icon = L.divIcon({
          className: "",
          html: svgIcon,
          iconSize: [32, 40],
          iconAnchor: [16, 40],
          popupAnchor: [0, -44],
        });

        const marker = L.marker([property.latitude!, property.longitude!], { icon });

        const popupHtml = `
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 220px; max-width: 260px;">
            <div style="background: linear-gradient(135deg, ${color}22, ${color}11); border-radius: 8px; padding: 4px 8px; margin-bottom: 8px; display: inline-block;">
              <span style="font-size: 11px; font-weight: 600; color: ${color};">${property.category}</span>
            </div>
            <div style="font-weight: 700; font-size: 14px; color: #1a1a1a; margin-bottom: 4px; line-height: 1.3;">${title}</div>
            <div style="font-size: 12px; color: #666; margin-bottom: 8px;">${property.sector}, ${property.district}</div>
            <div style="font-size: 18px; font-weight: 800; color: ${color}; margin-bottom: 10px;">
              ${property.priceRwf.toLocaleString()} <span style="font-size: 11px; font-weight: 500; color: #999;">RWF/mo</span>
            </div>
            <div style="display: flex; gap: 6px;">
              <a href="javascript:void(0)" 
                onclick="window.__shakaGoTo(${property.id})"
                style="flex: 1; padding: 7px 10px; background: ${color}; color: white; border-radius: 6px; font-size: 12px; font-weight: 600; text-align: center; text-decoration: none; display: block;">
                View Details
              </a>
              <a href="${waUrl}" target="_blank"
                style="padding: 7px 10px; background: #25D366; color: white; border-radius: 6px; font-size: 12px; font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </a>
            </div>
          </div>
        `;

        marker.bindPopup(popupHtml, { maxWidth: 280, className: "shakainzu-popup" });
        marker.addTo(map);
        markersRef.current.push(marker);
      });

      // Fit map to all markers
      if (withCoords.length > 0) {
        const group = L.featureGroup(markersRef.current);
        map.fitBounds(group.getBounds().pad(0.15));
      }
    }

    initMap();

    // Register global navigate helper for popup buttons
    (window as any).__shakaGoTo = (id: number) => {
      setLocation(`/properties/${id}`);
    };

    return () => {
      mounted = false;
      (window as any).__shakaGoTo = undefined;
    };
  }, []);

  // Update markers when properties change
  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;
    import("leaflet").then((L) => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const withCoords = properties.filter(
        (p) => p.latitude != null && p.longitude != null
      );

      withCoords.forEach((property) => {
        const color = CATEGORY_COLORS[property.category] ?? "#6B7280";
        const title = localize(property, "title") || property.titleEn;
        const waMsg = encodeURIComponent(
          `Hello, I saw your ${property.category.toLowerCase()} in ${property.district} on ShakaInzu for ${property.priceRwf.toLocaleString()} RWF. Is it still available?`
        );
        const waUrl = `https://wa.me/${property.whatsappNumber.replace(/\D/g, "")}?text=${waMsg}`;

        const svgIcon = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 40" width="32" height="40">
            <path d="M16 0C7.163 0 0 7.163 0 16c0 11.314 16 24 16 24s16-12.686 16-24C32 7.163 24.837 0 16 0z"
              fill="${color}" stroke="white" stroke-width="2"/>
            <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
          </svg>
        `;

        const icon = L.divIcon({
          className: "",
          html: svgIcon,
          iconSize: [32, 40],
          iconAnchor: [16, 40],
          popupAnchor: [0, -44],
        });

        const marker = L.marker([property.latitude!, property.longitude!], { icon });
        const popupHtml = `
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 220px; max-width: 260px;">
            <div style="background: linear-gradient(135deg, ${color}22, ${color}11); border-radius: 8px; padding: 4px 8px; margin-bottom: 8px; display: inline-block;">
              <span style="font-size: 11px; font-weight: 600; color: ${color};">${property.category}</span>
            </div>
            <div style="font-weight: 700; font-size: 14px; color: #1a1a1a; margin-bottom: 4px; line-height: 1.3;">${title}</div>
            <div style="font-size: 12px; color: #666; margin-bottom: 8px;">${property.sector}, ${property.district}</div>
            <div style="font-size: 18px; font-weight: 800; color: ${color}; margin-bottom: 10px;">
              ${property.priceRwf.toLocaleString()} <span style="font-size: 11px; font-weight: 500; color: #999;">RWF/mo</span>
            </div>
            <div style="display: flex; gap: 6px;">
              <a href="javascript:void(0)"
                onclick="window.__shakaGoTo(${property.id})"
                style="flex: 1; padding: 7px 10px; background: ${color}; color: white; border-radius: 6px; font-size: 12px; font-weight: 600; text-align: center; text-decoration: none; display: block;">
                View Details
              </a>
              <a href="${waUrl}" target="_blank"
                style="padding: 7px 10px; background: #25D366; color: white; border-radius: 6px; font-size: 12px; font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </a>
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml, { maxWidth: 280 });
        marker.addTo(map);
        markersRef.current.push(marker);
      });

      if (withCoords.length > 0) {
        const group = L.featureGroup(markersRef.current);
        map.fitBounds(group.getBounds().pad(0.15));
      }
    });
  }, [properties, language]);

  return (
    <>
      <style>{`
        .leaflet-container { font-family: 'Plus Jakarta Sans', sans-serif; }
        .shakainzu-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
          padding: 0;
          overflow: hidden;
        }
        .shakainzu-popup .leaflet-popup-content {
          margin: 14px;
        }
        .shakainzu-popup .leaflet-popup-tip-container {
          display: none;
        }
      `}</style>
      <div ref={mapRef} className="w-full h-full rounded-xl" data-testid="map-container" />
    </>
  );
}
