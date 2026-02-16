import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapPlanner.css';

interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface MapPlannerProps {
  selectedLocations: Location[];
  onAddLocation: (location: Location) => void;
}

export default function MapPlanner({
  selectedLocations,
  onAddLocation,
}: MapPlannerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<Record<string, L.Marker>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Location[]>([]);

  const popularLocations: Record<string, Location> = {
    tokyo: { id: 'tokyo', name: '東京駅', lat: 35.6762, lng: 139.7674 },
    shibuya: { id: 'shibuya', name: '渋谷スクランブル交差点', lat: 35.6595, lng: 139.7004 },
    shinjuku: { id: 'shinjuku', name: '新宿駅', lat: 35.6895, lng: 139.7033 },
    sensoji: { id: 'sensoji', name: '浅草寺', lat: 35.7148, lng: 139.7967 },
    meiji: { id: 'meiji', name: '明治神宮', lat: 35.6761, lng: 139.6982 },
    tsukiji: { id: 'tsukiji', name: '築地本願寺', lat: 35.6640, lng: 139.7707 },
    harajuku: { id: 'harajuku', name: '原宿駅', lat: 35.6654, lng: 139.7033 },
    teamlab: { id: 'teamlab', name: 'teamLab Borderless', lat: 35.6447, lng: 139.7358 },
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    if (map.current === null) {
      map.current = L.map(mapContainer.current).setView([35.6762, 139.7674], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current);

      map.current.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        const newLocation: Location = {
          id: `marker-${Date.now()}`,
          name: `新しいロケーション (${lat.toFixed(3)}°, ${lng.toFixed(3)}°)`,
          lat,
          lng,
        };
        onAddLocation(newLocation);
      });
    }

    // マーカーを更新
    Object.keys(markers.current).forEach((id) => {
      markers.current[id].remove();
      delete markers.current[id];
    });

    selectedLocations.forEach((loc, idx) => {
      const marker = L.marker([loc.lat, loc.lng], {
        icon: L.divIcon({
          html: `<div class="map-marker"><div class="marker-number">${idx + 1}</div></div>`,
          iconSize: [40, 40],
          className: 'custom-marker',
        }),
      })
        .bindPopup(`<strong>${loc.name}</strong><br>${loc.lat.toFixed(4)}°, ${loc.lng.toFixed(4)}°`)
        .addTo(map.current!);

      markers.current[loc.id] = marker;
    });

    // ポリラインを描画
    if (selectedLocations.length > 1) {
      const latlngs = selectedLocations.map(loc => [loc.lat, loc.lng] as [number, number]);
      L.polyline(latlngs, {
        color: '#3b82f6',
        weight: 3,
        opacity: 0.7,
        dashArray: '5, 5',
      }).addTo(map.current);
    }

    // ビューを調整
    if (selectedLocations.length > 0) {
      const group = new L.FeatureGroup(Object.values(markers.current));
      if (group.getLayers().length > 0) {
        map.current.fitBounds(group.getBounds(), { padding: [50, 50] });
      }
    }
  }, [selectedLocations, onAddLocation]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length === 0) {
      setSuggestions([]);
      return;
    }

    const results = Object.values(popularLocations).filter(
      loc => loc.name.toLowerCase().includes(query.toLowerCase())
    );
    setSuggestions(results);
  };

  const handleSelectLocation = (location: Location) => {
    onAddLocation(location);
    setSearchQuery('');
    setSuggestions([]);
  };

  return (
    <div className="map-planner">
      <div className="search-box">
        <input
          type="text"
          className="search-input"
          placeholder="場所を検索... (渋谷、浅草寺など)"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
        {suggestions.length > 0 && (
          <div className="suggestions">
            {suggestions.map((loc) => (
              <div
                key={loc.id}
                className="suggestion-item"
                onClick={() => handleSelectLocation(loc)}
              >
                📍 {loc.name}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="map-instructions">
        <p>💡 地図をクリックしてロケーションを追加、または検索から選択</p>
      </div>

      <div ref={mapContainer} className="map-container"></div>
    </div>
  );
}
