import React, { useState, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { FuelStation } from '../services/overpass';
import { getOfflineTilePath } from '../services/tiles';

MapLibreGL.setAccessToken(null);

interface MapViewProps {
  location: {
    latitude: number;
    longitude: number;
  };
  stations: FuelStation[];
  city?: string;
}

const MapView: React.FC<MapViewProps> = ({ location, stations, city }) => {
  const [tilePath, setTilePath] = useState<string | null>(null);

  useEffect(() => {
    const loadTilePath = async () => {
      if (city) {
        const path = await getOfflineTilePath(city);
        setTilePath(path);
      }
    };
    loadTilePath();
  }, [city]);

  return (
    <MapLibreGL.MapView
      style={styles.map}
      styleURL={tilePath || `https://api.maptiler.com/maps/streets/style.json?key=get_your_own_OpIi9ZULNHzrESv6T2vL`}
    >
      <MapLibreGL.Camera
        centerCoordinate={[location.longitude, location.latitude]}
        zoomLevel={14}
      />
      <MapLibreGL.UserLocation />
      {stations.map(station => (
        <MapLibreGL.PointAnnotation
          key={station.id}
          id={station.id.toString()}
          coordinate={[station.lon, station.lat]}
        >
          <MapLibreGL.Callout title={station.name} />
        </MapLibreGL.PointAnnotation>
      ))}
    </MapLibreGL.MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});

export default MapView;
