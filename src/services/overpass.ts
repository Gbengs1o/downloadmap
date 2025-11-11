const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter';

export interface FuelStation {
  id: number;
  lat: number;
  lon: number;
  name: string;
  brand: string;
}

export const fetchFuelStations = async (
  location: { latitude: number; longitude: number },
  radius: number,
): Promise<FuelStation[]> => {
  const query = `
    [out:json];
    node
      ["amenity"="fuel"]
      (around:${radius * 1000},${location.latitude},${location.longitude});
    out;
  `;

  return performOverpassQuery(query);
};

export const fetchFuelStationsByCity = async (city: string): Promise<FuelStation[]> => {
  const query = `
    [out:json];
    area["name"="${city}"]->.searchArea;
    node
      ["amenity"="fuel"]
      (area.searchArea);
    out;
  `;

  return performOverpassQuery(query);
};

const performOverpassQuery = async (query: string): Promise<FuelStation[]> => {
  try {
    const response = await fetch(OVERPASS_API_URL, {
      method: 'POST',
      body: query,
    });

    const data = await response.json();

    return data.elements.map((element: any) => ({
      id: element.id,
      lat: element.lat,
      lon: element.lon,
      name: element.tags?.name || 'Unknown',
      brand: element.tags?.brand || 'Unknown',
    }));
  } catch (error) {
    console.error('Error fetching fuel stations:', error);
    return [];
  }
};
