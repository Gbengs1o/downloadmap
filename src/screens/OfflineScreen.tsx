import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, ProgressViewIOS } from 'react-native';
import { downloadTiles } from '../services/tiles';
import { fetchFuelStationsByCity } from '../services/overpass';
import { saveStations } from '../services/storage';
import { Picker } from '@react-native-picker/picker';

const CITIES = {
  Lagos: 'https://example.com/lagos.mbtiles',
  Abuja: 'https://example.com/abuja.mbtiles',
  'Port Harcourt': 'https://example.com/port-harcourt.mbtiles',
};

export default function OfflineScreen() {
  const [selectedCity, setSelectedCity] = useState('Lagos');
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState('');
  const [progress, setProgress] = useState(0);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadMessage(`Downloading ${selectedCity}...`);
    setProgress(0);

    try {
      // Download POIs
      setDownloadMessage(`Fetching POIs for ${selectedCity}...`);
      const stations = await fetchFuelStationsByCity(selectedCity);
      await saveStations(stations);
      setProgress(0.5);

      // Download Tiles
      setDownloadMessage(`Downloading tiles for ${selectedCity}...`);
      const url = CITIES[selectedCity];
      const tilePath = await downloadTiles(selectedCity, url);

      if (tilePath) {
        setProgress(1);
        setDownloadMessage(`${selectedCity} downloaded successfully!`);
      } else {
        throw new Error('Tile download failed');
      }
    } catch (error) {
      setDownloadMessage(`Failed to download ${selectedCity}.`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Download Offline Data</Text>
      <Picker
        selectedValue={selectedCity}
        style={{ height: 50, width: 200 }}
        onValueChange={(itemValue) => setSelectedCity(itemValue)}
      >
        {Object.keys(CITIES).map(city => (
          <Picker.Item key={city} label={city} value={city} />
        ))}
      </Picker>
      <Button title="Download" onPress={handleDownload} disabled={downloading} />
      {downloading && (
        <ProgressViewIOS progress={progress} style={{ width: 200, marginTop: 10 }} />
      )}
      {downloadMessage ? <Text>{downloadMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
  },
});
