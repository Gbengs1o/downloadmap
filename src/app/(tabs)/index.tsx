import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Button } from 'react-native';
import { useLocation } from '../../hooks/useLocation';
import MapView from '../../components/MapView';
import { fetchFuelStations, FuelStation } from '../../services/overpass';
import { saveStations, getStations } from '../../services/storage';
import { Link } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import Slider from '@react-native-community/slider';

const CITIES = ['Lagos', 'Abuja', 'Port Harcourt'];

export default function HomeScreen() {
  const { location, errorMsg } = useLocation();
  const [stations, setStations] = useState<FuelStation[]>([]);
  const [radius, setRadius] = useState(15);
  const [selectedCity, setSelectedCity] = useState<string | undefined>(undefined);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (location) {
      loadStations();
    }
  }, [location, radius]);

  const loadStations = async () => {
    if (!location) return;

    try {
      const fetchedStations = await fetchFuelStations(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
        radius,
      );
      setStations(fetchedStations);
      saveStations(fetchedStations);
    } catch (error) {
      const storedStations = await getStations();
      setStations(storedStations);
    }
  };

  const recenterMap = () => {
    if (location && mapRef.current) {
      mapRef.current.setCamera({
        centerCoordinate: [location.coords.longitude, location.coords.latitude],
        zoomLevel: 14,
      });
    }
  };

  if (!location) {
    return (
      <View style={styles.container}>
        <Text>{errorMsg || 'Fetching location...'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        location={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        }}
        stations={stations}
        city={selectedCity}
      />
      <View style={styles.controls}>
        <Text>Radius: {radius} km</Text>
        <Slider
          style={{ width: 200, height: 40 }}
          minimumValue={5}
          maximumValue={30}
          step={1}
          value={radius}
          onValueChange={setRadius}
        />
        <Button title="Refresh Stations" onPress={loadStations} />
        <Button title="Re-center Map" onPress={recenterMap} />
        <Picker
          selectedValue={selectedCity}
          style={{ height: 50, width: 200 }}
          onValueChange={(itemValue) => setSelectedCity(itemValue)}
        >
          <Picker.Item label="Online" value={undefined} />
          {CITIES.map(city => (
            <Picker.Item key={city} label={city} value={city} />
          ))}
        </Picker>
        <Link href="/modal">
          <Text style={styles.link}>Download Offline Data</Text>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controls: {
    padding: 10,
    backgroundColor: 'white',
  },
  link: {
    color: 'blue',
    textAlign: 'center',
    paddingVertical: 10,
  }
});
