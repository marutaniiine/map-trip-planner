import { useState } from 'react';
import './App.css';
import MapPlanner from './components/MapPlanner';
import RouteResults from './components/RouteResults';

interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface RouteInfo {
  totalDistance: number;
  totalTime: number;
  route: Location[];
  waypoints: Array<{ lat: number; lng: number }>;
}

function App() {
  const [selectedLocations, setSelectedLocations] = useState<Location[]>([]);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleAddLocation = (location: Location) => {
    setSelectedLocations([...selectedLocations, location]);
    setShowResults(false);
  };

  const handleRemoveLocation = (id: string) => {
    setSelectedLocations(selectedLocations.filter(loc => loc.id !== id));
    setShowResults(false);
  };

  const handleGenerateRoute = () => {
    if (selectedLocations.length < 2) {
      alert('最低2つのロケーションを選択してください');
      return;
    }

    const route = calculateOptimalRoute(selectedLocations);
    setRouteInfo(route);
    setShowResults(true);
  };

  const calculateOptimalRoute = (locations: Location[]): RouteInfo => {
    let totalDistance = 0;
    const waypoints = locations.map(loc => ({ lat: loc.lat, lng: loc.lng }));

    for (let i = 0; i < locations.length - 1; i++) {
      const dist = haversineDistance(
        locations[i].lat,
        locations[i].lng,
        locations[i + 1].lat,
        locations[i + 1].lng
      );
      totalDistance += dist;
    }

    const totalTime = Math.round((totalDistance / 60) * 60);

    return {
      totalDistance: Math.round(totalDistance * 10) / 10,
      totalTime,
      route: locations,
      waypoints,
    };
  };

  const haversineDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleReset = () => {
    setSelectedLocations([]);
    setRouteInfo(null);
    setShowResults(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🗺️ マップベース旅行プランナー</h1>
        <p>地図上でスポットを選択して、最適なルートを自動生成</p>
      </header>

      <div className="app-container">
        {!showResults ? (
          <>
            <MapPlanner
              selectedLocations={selectedLocations}
              onAddLocation={handleAddLocation}
            />

            {selectedLocations.length > 0 && (
              <div className="locations-panel">
                <h2>選択されたロケーション ({selectedLocations.length})</h2>
                <div className="locations-list">
                  {selectedLocations.map((loc, idx) => (
                    <div key={loc.id} className="location-item">
                      <div className="location-number">{idx + 1}</div>
                      <div className="location-info">
                        <p className="location-name">{loc.name}</p>
                        <p className="location-coords">{loc.lat.toFixed(3)}°, {loc.lng.toFixed(3)}°</p>
                      </div>
                      <button
                        className="btn-remove"
                        onClick={() => handleRemoveLocation(loc.id)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary" onClick={handleGenerateRoute}>
                  ルートを生成
                </button>
              </div>
            )}
          </>
        ) : routeInfo ? (
          <RouteResults
            routeInfo={routeInfo}
            onReset={handleReset}
          />
        ) : null}
      </div>
    </div>
  );
}

export default App;
