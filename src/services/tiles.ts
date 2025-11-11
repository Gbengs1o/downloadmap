import * as FileSystem from 'expo-file-system';

const TILE_DIRECTORY = `${FileSystem.documentDirectory}maptiles`;

export const downloadTiles = async (city: string, url: string) => {
  try {
    const fileUri = `${TILE_DIRECTORY}/${city}.mbtiles`;
    await FileSystem.makeDirectoryAsync(TILE_DIRECTORY, { intermediates: true });
    const downloadResult = await FileSystem.downloadAsync(url, fileUri);
    return downloadResult.uri;
  } catch (error) {
    console.error('Error downloading tiles:', error);
    return null;
  }
};

export const getOfflineTilePath = async (city: string) => {
  const fileUri = `${TILE_DIRECTORY}/${city}.mbtiles`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  return fileInfo.exists ? fileUri : null;
};
