import * as SQLite from 'expo-sqlite';
import { FuelStation } from './overpass';

const db = SQLite.openDatabase('fuelstations.db');

export const initDB = () => {
  const promise = new Promise<void>((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'CREATE TABLE IF NOT EXISTS stations (id INTEGER PRIMARY KEY NOT NULL, lat REAL NOT NULL, lon REAL NOT NULL, name TEXT NOT NULL, brand TEXT NOT NULL);',
        [],
        () => {
          resolve();
        },
        (_, err) => {
          reject(err);
          return false;
        }
      );
    });
  });
  return promise;
};

export const saveStations = (stations: FuelStation[]) => {
  const promise = new Promise<void>((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('DELETE FROM stations;', [], () => {}, (_, err) => {
        reject(err);
        return false;
      });
      stations.forEach(station => {
        tx.executeSql(
          'INSERT OR REPLACE INTO stations (id, lat, lon, name, brand) VALUES (?, ?, ?, ?, ?);',
          [station.id, station.lat, station.lon, station.name, station.brand],
          () => {},
          (_, err) => {
            reject(err);
            return false;
          }
        );
      });
      resolve();
    });
  });
  return promise;
};

export const getStations = (): Promise<FuelStation[]> => {
  const promise = new Promise<FuelStation[]>((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM stations;',
        [],
        (_, { rows: { _array } }) => {
          resolve(_array);
        },
        (_, err) => {
          reject(err);
          return false;
        }
      );
    });
  });
  return promise;
};
