import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './RouteResults.css';

interface RouteInfo {
  totalDistance: number;
  totalTime: number;
  route: Array<{ id: string; name: string; lat: number; lng: number }>;
  waypoints: Array<{ lat: number; lng: number }>;
}

interface RouteResultsProps {
  routeInfo: RouteInfo;
  onReset: () => void;
}

export default function RouteResults({ routeInfo, onReset }: RouteResultsProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    if (map.current === null) {
      map.current = L.map(mapContainer.current).setView(
        [routeInfo.waypoints[0].lat, routeInfo.waypoints[0].lng],
        12
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map.current);
    }

    // ルートの線を描画
    const latlngs = routeInfo.waypoints.map(wp => [wp.lat, wp.lng] as [number, number]);
    L.polyline(latlngs, {
      color: '#10b981',
      weight: 4,
      opacity: 0.8,
    }).addTo(map.current);

    // マーカーを追加
    routeInfo.route.forEach((loc, idx) => {
      L.marker([loc.lat, loc.lng], {
        icon: L.divIcon({
          html: `<div class="route-marker"><div class="marker-num">${idx + 1}</div></div>`,
          iconSize: [40, 40],
          className: 'route-marker-icon',
        }),
      })
        .bindPopup(`<strong>${loc.name}</strong>`)
        .addTo(map.current!);
    });

    // ビューを調整
    const group = new L.FeatureGroup(routeInfo.waypoints.map(wp => L.marker([wp.lat, wp.lng])));
    map.current.fitBounds(group.getBounds(), { padding: [50, 50] });
  }, [routeInfo]);

  const hours = Math.floor(routeInfo.totalTime / 60);
  const minutes = routeInfo.totalTime % 60;

  return (
    <div className="route-results">
      <div className="results-header">
        <h2>ルート計算完了</h2>
        <button className="btn-close" onClick={onReset}>✕</button>
      </div>

      <div className="route-stats">
        <div className="stat-card">
          <div className="stat-icon">📏</div>
          <div className="stat-content">
            <p className="stat-label">総距離</p>
            <p className="stat-value">{routeInfo.totalDistance.toFixed(1)} km</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-content">
            <p className="stat-label">推定時間</p>
            <p className="stat-value">
              {hours > 0 ? `${hours}時間${minutes}分` : `${minutes}分`}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📍</div>
          <div className="stat-content">
            <p className="stat-label">ロケーション数</p>
            <p className="stat-value">{routeInfo.route.length}箇所</p>
          </div>
        </div>
      </div>

      <div ref={mapContainer} className="result-map"></div>

      <div className="route-details">
        <h3>ルート詳細</h3>
        <div className="route-steps">
          {routeInfo.route.map((location, idx) => (
            <div key={location.id} className="route-step">
              <div className="step-marker">{idx + 1}</div>
              <div className="step-info">
                <p className="step-name">{location.name}</p>
                <p className="step-coords">
                  {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
                </p>
              </div>
              {idx < routeInfo.route.length - 1 && (
                <div className="step-distance">
                  次の地点まで
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="results-actions">
        <button className="btn btn-secondary" onClick={onReset}>
          新しいルートを作成
        </button>
        <button className="btn btn-primary" onClick={() => window.print()}>
          ルートを印刷
        </button>
      </div>
    </div>
  );
}
